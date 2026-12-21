import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function Kpi({ label, value, icon: Icon, href }: { label: string; value: React.ReactNode; icon: LucideIcon; href: string }) {
  return (
    <Link href={href} className="rounded-xl border bg-card p-4 shadow-card transition-transform hover:-translate-y-0.5">
      <span className="flex items-center gap-2 text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">
        <span className="grid size-7 place-items-center rounded-[11px] bg-accent text-green-ink"><Icon className="size-4" aria-hidden /></span>
        {label}
      </span>
      <span className="mt-2 block text-[28px] leading-tight font-extrabold tracking-tight tabular-nums">{value}</span>
    </Link>
  );
}
