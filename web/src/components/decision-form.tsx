"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import type { FormAction } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Valider ou refuser avec motif, en ligne dans un tableau. */
export function DecisionForm({ action, id, subject }: { action: FormAction; id: number; subject: string }) {
  const [error, formAction, pending] = useActionState(action, "");
  return (
    <form action={formAction} className="grid gap-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" name="intent" value="accept" disabled={pending}>Valider</Button>
        <Input name="reason" aria-label={`Motif du refus pour ${subject}`} placeholder="Motif du refus" className="h-7 w-36" />
        <Button size="sm" variant="outline" name="intent" value="refuse" disabled={pending}>Refuser</Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
