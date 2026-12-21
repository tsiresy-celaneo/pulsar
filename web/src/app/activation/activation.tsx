"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { AuthCard, FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type Setup = { totpURI: string; backupCodes: string[] };

export function Activation({ alreadyActive }: { alreadyActive: boolean }) {
  const router = useRouter();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [verified, setVerified] = useState(false);
  const [kept, setKept] = useState(false);
  const [error, setError] = useState("");

  async function start(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    const { data, error } = await authClient.twoFactor.enable({ password });
    if (error || !data || !("totpURI" in data)) return setError("Mot de passe incorrect.");
    setError("");
    setSetup(data as Setup);
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code")).trim();
    const { error } = await authClient.twoFactor.verifyTotp({ code });
    if (error) return setError("Code incorrect.");
    setError("");
    setVerified(true);
  }

  if (alreadyActive && !setup) {
    return (
      <AuthCard title="Déjà activée" subtitle="La double authentification est active sur ce compte.">
        <Button asChild className="w-full"><Link href="/">Continuer</Link></Button>
      </AuthCard>
    );
  }

  if (!setup) {
    return (
      <AuthCard title="Sécurisez votre compte" subtitle="La double authentification est obligatoire. Confirmez votre mot de passe.">
        <form onSubmit={start} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
          </div>
          <FormError message={error} />
          <Button type="submit">Continuer</Button>
        </form>
      </AuthCard>
    );
  }

  if (!verified) {
    const secret = new URL(setup.totpURI).searchParams.get("secret");
    return (
      <AuthCard title="Application d’authentification" subtitle="Scannez le QR code, puis saisissez le code affiché.">
        <form onSubmit={verify} className="grid gap-4">
          <div className="mx-auto rounded-lg bg-white p-3"><QRCodeSVG value={setup.totpURI} size={164} /></div>
          <p className="text-center text-muted-foreground">
            Clé : <code data-testid="totp-secret" className="font-mono break-all text-foreground">{secret}</code>
          </p>
          <div className="grid gap-1.5">
            <Label htmlFor="code">Code</Label>
            <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required />
          </div>
          <FormError message={error} />
          <Button type="submit">Activer</Button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Codes de secours" subtitle="Conservez-les : chacun ne sert qu’une fois.">
      <div className="grid gap-4">
        <ul className="grid grid-cols-2 gap-1 font-mono">{setup.backupCodes.map((c) => <li key={c}>{c}</li>)}</ul>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="size-4 accent-primary" checked={kept} onChange={(e) => setKept(e.target.checked)} />
          J’ai conservé mes codes
        </label>
        <Button disabled={!kept} onClick={() => router.replace("/")}>Terminer</Button>
      </div>
    </AuthCard>
  );
}
