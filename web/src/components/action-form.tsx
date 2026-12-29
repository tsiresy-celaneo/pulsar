"use client";

import { useRouter } from "next/navigation";
import { createContext, useActionState, useContext, useEffect, useRef, useState } from "react";
import { FormError } from "@/components/auth-card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

/** Fourni par un calque (FormDrawer) : appelé quand le formulaire a réussi, pour refermer le calque. */
export const FormDoneContext = createContext<(() => void) | null>(null);

/**
 * Envoie le formulaire à l'API Hono (POST /api/forms/<to>) ; "" = succès.
 * Succès : rafraîchit la page, ou va à l'adresse renvoyée par l'API.
 */
export function useSubmit(to: string) {
  const router = useRouter();
  return useActionState(async (_: string, form: FormData) => {
    const res = await fetch(`/api/forms/${to}`, { method: "POST", body: form });
    const body: { error?: string; redirect?: string } = await res.json().catch(() => ({}));
    if (!res.ok) return body.error === "introuvable" ? "Action non autorisée." : body.error ?? "Erreur serveur.";
    if (body.error) return body.error;
    if (body.redirect) router.push(body.redirect);
    else router.refresh();
    return "";
  }, "");
}

/** Formulaire branché sur une action serveur qui retourne un message de refus ; "" = succès, confirmé à l'écran. */
export function ActionForm({ action, submit, className, confirm, variant, size, children }: { action: string; submit: string; className?: string; confirm?: string; variant?: "outline" | "link"; size?: "sm"; children?: React.ReactNode }) {
  const [error, formAction, pending] = useSubmit(action);
  const [saved, setSaved] = useState(false);
  const was = useRef(false);
  const [asking, setAsking] = useState(false);
  const approved = useRef(false);
  const done = useContext(FormDoneContext);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (was.current && !pending && !error) {
      setSaved(true);
      done?.();
      const timer = setTimeout(() => setSaved(false), 4000);
      return () => clearTimeout(timer);
    }
    was.current = pending;
  }, [pending, error, done]);
  return (
    <form
      ref={form}
      action={formAction}
      className={className ?? (done ? "grid gap-3" : "grid gap-3 md:grid-cols-2")}
      onSubmit={(e) => {
        if (!confirm) return;
        if (approved.current) { approved.current = false; return; }
        e.preventDefault();
        setAsking(true);
      }}
    >
      {children}
      <div className="col-span-full grid gap-2">
        <FormError message={error} />
        {saved && <p role="status" className="rounded-lg bg-mint-2 px-3 py-2 text-green-ink">Enregistré.</p>}
        <Button type="submit" variant={variant} size={size} disabled={pending} className="justify-self-start">{pending ? "En cours…" : submit}</Button>
      </div>
      {confirm && (
        <ConfirmDialog
          open={asking}
          message={confirm}
          onCancel={() => setAsking(false)}
          onConfirm={() => { approved.current = true; setAsking(false); form.current?.requestSubmit(); }}
        />
      )}
    </form>
  );
}
