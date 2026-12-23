"use client";

import { cn } from "cn";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import * as React from "react";
import { Button } from "@/components/ui/button";

/** Panneau latéral (maquette DS-DRAWER) : calque modal, focus piégé, Échap et clic sur le fond ferment. */
const Drawer = DialogPrimitive.Root;
const DrawerTrigger = DialogPrimitive.Trigger;
const DrawerClose = DialogPrimitive.Close;

function DrawerContent({ title, description, className, children, ...props }: Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "title"> & { title: string; description?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0A1017]/45 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
      <DialogPrimitive.Content
        data-slot="drawer-content"
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-[min(440px,100%)] flex-col border-l bg-popover text-popover-foreground shadow-[0_18px_40px_-16px_rgb(10_16_23/.35)] outline-none duration-200 data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right",
          className,
        )}
        {...props}
      >
        <header className="flex items-center gap-2.5 border-b px-[18px] py-4">
          <div className="flex-1">
            <DialogPrimitive.Title className="text-[15.5px] font-extrabold">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="text-muted-foreground">{description}</DialogPrimitive.Description>}
          </div>
          <DialogPrimitive.Close asChild>
            <Button variant="ghost" size="icon-sm"><XIcon /><span className="sr-only">Fermer</span></Button>
          </DialogPrimitive.Close>
        </header>
        <div className="flex-1 overflow-y-auto px-[18px] py-4">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Drawer, DrawerClose, DrawerContent, DrawerTrigger };
