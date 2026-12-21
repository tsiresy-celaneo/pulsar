"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard, FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    const { error } = await authClient.requestPasswordReset({ email });
    if (error) return setError(error.status === 429 ? "Trop de demandes. Patientez un instant." : "Envoi impossible.");
    setSent(true);
  }

  return (
    <AuthCard title="Mot de passe oublié" subtitle="Recevez un lien pour en choisir un nouveau.">
      <div className="grid gap-4">
        {sent ? (
          // Même message que le compte existe ou non.
          <p role="status">Si cet email correspond à un compte, un lien vient de lui être envoyé. Il est valable 1 heure.</p>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoFocus />
            </div>
            <FormError message={error} />
            <Button type="submit">Envoyer le lien</Button>
          </form>
        )}
        <Button asChild variant="link"><Link href="/connexion">Retour à la connexion</Link></Button>
      </div>
    </AuthCard>
  );
}
