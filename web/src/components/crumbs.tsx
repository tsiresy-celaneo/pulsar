"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShell } from "@/components/shell-context";

/** Fil d'Ariane (maquette .crumbs) : Accueil › écran d'origine › page courante. */
export function Crumbs({ title, parent }: { title: string; parent?: string }) {
  const path = usePathname();
  const { entries } = useShell();
  const section = path === "/" ? undefined : entries.filter((e) => e.href !== "/" && (path === e.href || path.startsWith(`${e.href}/`))).sort((a, b) => b.href.length - a.href.length)[0];
  const deeper = section && path !== section.href;
  const current = path === "/" ? "Ma journée" : title;
  return (
    <nav aria-label="Fil d’Ariane" className="mb-2.5 flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground">
      <Link href="/" className="rounded font-semibold hover:text-green-ink">Accueil</Link>
      {path !== "/" && deeper && (<><ChevronRight className="size-3 opacity-60" aria-hidden /><Link href={section.href} className="rounded font-semibold hover:text-green-ink">{section.label}</Link></>)}
      {path !== "/" && !section && parent && (<><ChevronRight className="size-3 opacity-60" aria-hidden /><span>{parent}</span></>)}
      <ChevronRight className="size-3 opacity-60" aria-hidden />
      <span aria-current="page" className="max-w-[60ch] truncate font-bold text-secondary-foreground">{current}</span>
    </nav>
  );
}
