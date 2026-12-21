"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";

export type FormAction = (previous: string, form: FormData) => Promise<string>;

/** Formulaire branché sur une action serveur qui retourne un message de refus. */
export function ActionForm({ action, submit, className, children }: { action: FormAction; submit: string; className?: string; children?: React.ReactNode }) {
  const [error, formAction, pending] = useActionState(action, "");
  return (
    <form action={formAction} className={className ?? "grid gap-3 md:grid-cols-2"}>
      {children}
      <div className="col-span-full grid gap-2">
        <FormError message={error} />
        <Button type="submit" disabled={pending} className="justify-self-start">{submit}</Button>
      </div>
    </form>
  );
}
