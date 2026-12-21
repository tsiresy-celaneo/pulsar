"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { handleLead } from "../prospection/actions";

export function LeadActions({ id, lists }: { id: number; lists: [number, string][] }) {
  const [error, action, pending] = useActionState(handleLead, "");
  return (
    <form action={action} className="grid gap-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-2">
        {lists.length > 0 && (
          <>
            <select name="listId" aria-label="Liste d’appels" className="h-7 rounded-lg border border-input bg-card px-2 text-sm">
              {lists.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
            <Button size="sm" name="intent" value="assign" disabled={pending}>Attribuer</Button>
          </>
        )}
        <Button size="sm" variant="outline" name="intent" value="archive" disabled={pending}>Archiver</Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
