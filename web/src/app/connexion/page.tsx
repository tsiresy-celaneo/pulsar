"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard, FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type Step = "password" | "totp" | "backup";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("password");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    setPending(true);
    setError("");

    const result =
      step === "password"
        ? await authClient.signIn.email({ email: value("email"), password: String(form.get("password")) })
        : step === "totp"
          ? await authClient.twoFactor.verifyTotp({ code: value("code") })
          : await authClient.twoFactor.verifyBackupCode({ code: value("code") });

    if (result.error) {
      setPending(false);
      setError(
        result.error.code === "ACCOUNT_TEMPORARILY_LOCKED"
          ? "Compte verrouillé 15 minutes après trop de codes faux."
          : result.error.status === 429
            ? "Trop de tentatives. Patientez quelques secondes."
          : result.error.status === 403
            ? "Accès fermé."
            : step === "password" ? "Email ou mot de passe incorrect." : "Code incorrect.",
      );
      return;
    }
    if (step === "password" && result.data && "twoFactorRedirect" in result.data) {
      setPending(false);
      setStep("totp");
      return;
    }
    router.replace("/");
  }

  return (
    <AuthCard
      title={step === "password" ? "Bon retour sur Pulsar" : "Double authentification"}
      subtitle={
        step === "password" ? "Connectez-vous avec votre email professionnel."
        : step === "totp" ? "Saisissez le code à 6 chiffres de votre application."
        : "Saisissez un de vos codes de secours."
      }
    >
      <form key={step} onSubmit={submit} className="grid gap-4">
        {step === "password" ? (
          <>
            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Mot de passe</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
          </>
        ) : (
          <div className="grid gap-1.5">
            <Label htmlFor="code">{step === "totp" ? "Code" : "Code de secours"}</Label>
            <Input id="code" name="code" autoComplete="one-time-code" inputMode={step === "totp" ? "numeric" : "text"} required autoFocus />
          </div>
        )}
        <FormError message={error} />
        <Button type="submit" disabled={pending}>{step === "password" ? "Se connecter" : "Vérifier"}</Button>
        {step === "password" && (
          <Button asChild variant="link"><Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link></Button>
        )}
        {step !== "password" && (
          <Button type="button" variant="link" onClick={() => { setError(""); setStep(step === "totp" ? "backup" : "totp"); }}>
            {step === "totp" ? "Utiliser un code de secours" : "Utiliser l’application"}
          </Button>
        )}
      </form>
    </AuthCard>
  );
}
