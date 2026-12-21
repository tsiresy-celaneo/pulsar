"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { decideRequest } from "./actions";

export function LeaveDecision({ id, status, canReport, name }: { id: number; status: string; canReport: boolean; name: string }) {
  const [error, action, pending] = useActionState(decideRequest, "");
  if (status !== "demande" && !(status === "validee" && canReport)) return <span className="text-muted-foreground">—</span>;
  return (
    <form action={action} className="grid gap-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-2">
        {status === "demande" ? (
          <>
            <Button size="sm" name="intent" value="accept" disabled={pending}>Valider</Button>
            <Input name="reason" aria-label={`Motif du refus pour ${name}`} placeholder="Motif du refus" className="h-7 w-36" />
            <Button size="sm" variant="outline" name="intent" value="refuse" disabled={pending}>Refuser</Button>
          </>
        ) : (
          <Button size="sm" variant="outline" name="intent" value="report" disabled={pending}>Reporté dans PayFit</Button>
        )}
      </div>
      <FormError message={error} />
    </form>
  );
}
