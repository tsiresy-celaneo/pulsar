"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";

export type FormAction = (previous: string, form: FormData) => Promise<string>;

/** Formulaire branché sur une action serveur qui retourne un message de refus ; "" = succès, confirmé à l'écran. */
export function ActionForm({ action, submit, className, confirm, children }: { action: FormAction; submit: string; className?: string; confirm?: string; children?: React.ReactNode }) {
  const [error, formAction, pending] = useActionState(action, "");
  const [saved, setSaved] = useState(false);
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !pending && !error) {
      setSaved(true);
      const timer = setTimeout(() => setSaved(false), 4000);
      return () => clearTimeout(timer);
    }
    was.current = pending;
  }, [pending, error]);
  return (
    <form
      action={formAction}
      className={className ?? "grid gap-3 md:grid-cols-2"}
      onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}
    >
      {children}
      <div className="col-span-full grid gap-2">
        <FormError message={error} />
        {saved && <p role="status" className="rounded-lg bg-mint-2 px-3 py-2 text-green-ink">Enregistré.</p>}
        <Button type="submit" disabled={pending} className="justify-self-start">{pending ? "En cours…" : submit}</Button>
      </div>
    </form>
  );
}
