"use client";

import { useActionState } from "react";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { saveSheet } from "./actions";

export function SheetForm({ children, freelance }: { children: React.ReactNode; freelance?: boolean }) {
  const [error, action, pending] = useActionState(saveSheet, "");
  return (
    // key : React réinitialise le formulaire après une action ; les valeurs enregistrées reviennent du serveur.
    <form action={action} className="grid gap-3">
      {children}
      <FormError message={error} />
      {!freelance && <label className="flex items-center gap-2"><input type="checkbox" name="attested" className="size-4 accent-primary" />J’atteste l’exactitude de mon compte rendu d’activité</label>}
      <div className="flex gap-2">
        <Button type="submit" name="intent" value="save" variant="outline" disabled={pending}>Enregistrer le brouillon</Button>
        <Button type="submit" name="intent" value="submit" disabled={pending}>{freelance ? "Soumettre mon relevé" : "Soumettre mon CRA"}</Button>
      </div>
    </form>
  );
}
