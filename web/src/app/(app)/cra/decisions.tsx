"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { decide } from "./actions";

export function Decisions({ id, status, person }: { id: number; status: string; person: string }) {
  const [error, action, pending] = useActionState(decide, "");
  if (status === "brouillon") return <span className="text-muted-foreground">—</span>;
  if (status === "verrouille") return <Button asChild variant="outline" size="sm"><Link href={`/cra/${id}`}>Corriger</Link></Button>;
  return (
    <form action={action} className="grid gap-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-2">
        {status === "soumis" && <Button size="sm" name="intent" value="control" disabled={pending}>Contrôler</Button>}
        {status === "controle" && <Button size="sm" name="intent" value="lock" disabled={pending}>Verrouiller</Button>}
        <Input name="note" aria-label={`Motif du refus pour ${person}`} placeholder="Motif du refus" className="h-7 w-40" />
        <Button size="sm" variant="outline" name="intent" value="refuse" disabled={pending}>Refuser</Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
