import { Inbox } from "lucide-react";

/** État vide (maquette DS-EMPTY) : cadre en pointillés, pastille, message et, au besoin, la suite à donner. */
export function Empty({ children, hint }: { children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-[14px] border-[1.5px] border-dashed border-input px-5 py-7 text-center text-muted-foreground">
      <span className="grid size-14 place-items-center rounded-[18px] bg-accent text-green-ink" aria-hidden><Inbox className="size-6" /></span>
      <p className="text-[14.5px] font-bold text-foreground">{children}</p>
      {hint && <p>{hint}</p>}
    </div>
  );
}
