"use client";

import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { addUser } from "./actions";

export function NewUser({ roles }: { roles: [string, string][] }) {
  return (
    <ActionForm action={addUser} submit="Créer et inviter">
      <Field label="Nom" name="name" required />
      <Field label="Email" name="email" type="email" required />
      <fieldset className="col-span-full flex flex-wrap gap-3">
        <legend className="mb-1.5 font-medium">Rôles</legend>
        {roles.map(([code, label]) => (
          <label key={code} className="flex items-center gap-1.5"><input type="checkbox" name="roles" value={code} className="size-4 accent-primary" />{label}</label>
        ))}
      </fieldset>
    </ActionForm>
  );
}
