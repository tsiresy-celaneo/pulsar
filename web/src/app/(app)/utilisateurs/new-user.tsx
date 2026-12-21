"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addUser } from "./actions";

export function NewUser({ roles }: { roles: [string, string][] }) {
  const [error, action, pending] = useActionState(addUser, "");
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <div className="grid gap-1.5"><Label htmlFor="name">Nom</Label><Input id="name" name="name" required /></div>
      <div className="grid gap-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
      <fieldset className="flex flex-wrap gap-3 md:col-span-2">
        <legend className="mb-1.5 font-medium">Rôles</legend>
        {roles.map(([code, label]) => (
          <label key={code} className="flex items-center gap-1.5"><input type="checkbox" name="roles" value={code} className="size-4 accent-primary" />{label}</label>
        ))}
      </fieldset>
      <div className="grid gap-2 md:col-span-2">
        <FormError message={error} />
        <Button type="submit" disabled={pending} className="justify-self-start">Créer et inviter</Button>
      </div>
    </form>
  );
}
