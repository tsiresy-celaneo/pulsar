"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard, FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { passwordError } from "@/lib/password";

export function SetPassword({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState(token ? "" : "Lien incomplet.");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const refused = passwordError(password) ?? (password !== String(form.get("confirm")) ? "Les deux saisies diffèrent." : null);
    if (refused) return setError(refused);
    const { error } = await authClient.resetPassword({ newPassword: password, token });
    if (error) return setError(error.code === "INVALID_TOKEN" ? "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau." : (error.message ?? "Refusé."));
    setError("");
    setDone(true);
  }

  return (
    <AuthCard title="Choisissez votre mot de passe" subtitle="12 caractères minimum, avec une majuscule, un chiffre et un caractère spécial.">
      {done ? (
        <div className="grid gap-4">
          <p role="status">Mot de passe enregistré.</p>
          <Button asChild><Link href="/connexion">Se connecter</Link></Button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="password">Nouveau mot de passe</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" required autoFocus />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="confirm">Confirmation</Label>
            <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
          </div>
          <FormError message={error} />
          <Button type="submit" disabled={!token}>Enregistrer</Button>
          <Button asChild variant="link"><Link href="/mot-de-passe-oublie">Demander un nouveau lien</Link></Button>
        </form>
      )}
    </AuthCard>
  );
}
