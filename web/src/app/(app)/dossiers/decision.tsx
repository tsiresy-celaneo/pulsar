"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { review } from "./actions";

export function PieceDecision({ id, userId }: { id: number; userId: string }) {
  const [error, action, pending] = useActionState(review, "");
  return (
    <form action={action} className="grid gap-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="userId" value={userId} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" name="intent" value="accept" disabled={pending}>Valider</Button>
        <Input name="reason" aria-label="Motif du refus" placeholder="Motif du refus" className="h-7 w-36" />
        <Button size="sm" variant="outline" name="intent" value="refuse" disabled={pending}>Refuser</Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
