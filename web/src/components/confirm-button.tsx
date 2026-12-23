"use client";

import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

/** Bouton d'un formulaire serveur, avec confirmation (calque) avant un acte qui engage. */
export function ConfirmButton({ message, ...props }: React.ComponentProps<typeof Button> & { message: string }) {
  const [asking, setAsking] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const approved = useRef(false);
  return (
    <>
      <Button
        {...props}
        ref={ref}
        onClick={(e) => {
          if (approved.current) { approved.current = false; return; }
          e.preventDefault();
          setAsking(true);
        }}
      />
      <ConfirmDialog
        open={asking}
        message={message}
        onCancel={() => setAsking(false)}
        onConfirm={() => { approved.current = true; setAsking(false); ref.current?.click(); }}
      />
    </>
  );
}
