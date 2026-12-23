"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSubmit } from "@/components/action-form";
import { FormError } from "@/components/auth-card";
import { ConfirmButton } from "@/components/confirm-button";
import { Field, SelectField } from "@/components/field";
import { Button } from "@/components/ui/button";

/** Crée un jeton ; le jeton en clair n'existe que dans cette réponse et disparaît au rechargement. */
export function TokenCreator({ days }: { days: [number, string][] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div className="grid gap-3">
      <form
        className="grid gap-3 md:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setPending(true);
          setError("");
          const res = await fetch("/api/extension-tokens", {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ label: String(form.get("label") ?? ""), days: Number(form.get("days")) }),
          });
          const body: { token?: string; error?: string } = await res.json().catch(() => ({}));
          setPending(false);
          if (!res.ok || !body.token) return setError(body.error === "introuvable" ? "Action non autorisée." : body.error ?? "Erreur serveur.");
          setToken(body.token);
          router.refresh();
        }}
      >
        <Field label="Nom du jeton" name="label" placeholder="Chrome du portable" required maxLength={60} />
        <SelectField label="Validité" name="days" options={days} defaultValue="30" />
        <div className="col-span-full grid gap-2">
          <FormError message={error} />
          <Button type="submit" disabled={pending} className="justify-self-start">{pending ? "En cours…" : "Générer un jeton"}</Button>
        </div>
      </form>
      {token && (
        <div role="status" className="grid gap-1 rounded-lg bg-mint-2 px-3 py-2 text-green-ink">
          <p className="font-bold">Copiez ce jeton maintenant : il ne sera plus affiché.</p>
          <code data-testid="extension-token" className="font-mono text-xs break-all">{token}</code>
        </div>
      )}
    </div>
  );
}

export function TokenRevoke({ id, label }: { id: number; label: string }) {
  const [error, action, pending] = useSubmit("extension/revoke");
  return (
    <form action={action} className="grid gap-1">
      <input type="hidden" name="id" value={id} />
      <ConfirmButton size="sm" variant="outline" disabled={pending} message={`Révoquer le jeton « ${label} » ? L’extension qui l’utilise ne pourra plus rien envoyer.`} aria-label={`Révoquer ${label}`}>Révoquer</ConfirmButton>
      <FormError message={error} />
    </form>
  );
}
