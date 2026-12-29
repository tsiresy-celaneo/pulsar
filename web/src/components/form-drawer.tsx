"use client";

import { Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FormDoneContext } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";

/** Bouton qui ouvre un formulaire dans un panneau latéral ; le panneau se referme quand l'enregistrement a réussi. */
export function FormDrawer({ trigger, title = trigger, description, variant, children }: { trigger: string; variant?: "outline"; title?: string; description?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Enregistrement réussi : le panneau se referme et une confirmation reste visible quelques secondes.
  const close = useCallback(() => {
    setOpen(false);
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 4000);
  }, []);
  return (
    <>
    {saved && <span role="status" className="rounded-full bg-mint-2 px-3 py-1 text-xs font-bold text-green-ink">Enregistré.</span>}
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild><Button variant={variant}><Plus aria-hidden />{trigger}</Button></DrawerTrigger>
      <DrawerContent title={title} description={description}>
        <FormDoneContext.Provider value={close}>{children}</FormDoneContext.Provider>
      </DrawerContent>
    </Drawer>
    </>
  );
}
