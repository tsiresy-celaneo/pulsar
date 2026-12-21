"use client";

import { Button } from "@/components/ui/button";

/** Bouton d'un formulaire serveur, avec confirmation avant un acte qui engage. */
export function ConfirmButton({ message, ...props }: React.ComponentProps<typeof Button> & { message: string }) {
  return <Button {...props} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }} />;
}
