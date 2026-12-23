"use client";

import { useCallback, useState } from "react";
import { FormDoneContext } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";

/** Bouton qui ouvre un formulaire dans un panneau latéral ; le panneau se referme quand l'enregistrement a réussi. */
export function FormDrawer({ trigger, title, description, children }: { trigger: string; title: string; description?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild><Button>{trigger}</Button></DrawerTrigger>
      <DrawerContent title={title} description={description}>
        <FormDoneContext.Provider value={close}>{children}</FormDoneContext.Provider>
      </DrawerContent>
    </Drawer>
  );
}
