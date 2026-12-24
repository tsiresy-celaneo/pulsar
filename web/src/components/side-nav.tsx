"use client";

import { Banknote, GanttChart, Landmark, Briefcase, Building2, ChartColumn, CalendarCheck, CalendarDays, ClipboardList, Clock, Coins, FileSignature, FolderCheck, FolderOpen, Gift, HandCoins, History, House, IdCard, Inbox, Laptop, Layers, LogOut, Mail, ListChecks, Menu, MessagesSquare, Palmtree, Percent, Scale, Phone, Plug, Puzzle, Receipt, ReceiptText, ScrollText, SlidersHorizontal, Table2, TrendingUp, TriangleAlert, Truck, UserPlus, UsersRound, X, BookOpen, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const ICONS: Record<string, LucideIcon> = {
  "/": House, "/societes": Building2, "/prospection": Phone, "/leads": Inbox, "/besoins": Briefcase, "/forecast": TrendingUp,
  "/candidats": IdCard, "/solution": Layers, "/offres": BookOpen, "/contrats": FileSignature, "/incidents": TriangleAlert,
  "/cra": Table2, "/conges": CalendarDays, "/frais": ReceiptText, "/paie": Coins, "/dossiers": FolderCheck, "/echeances": Clock, "/materiel": Laptop, "/onboarding": UserPlus, "/mon-onboarding": ListChecks, "/messages": MessagesSquare, "/documents-societe": Landmark,
  "/facturation": Banknote, "/factures": HandCoins, "/fournisseurs": Truck, "/marges": Percent, "/statistiques": ChartColumn, "/planning": GanttChart, "/tresorerie": Landmark, "/resultat-budget": Scale, "/plans-variable": SlidersHorizontal,
  "/mon-cra": CalendarCheck, "/mon-releve": ClipboardList, "/mes-bons": ScrollText, "/mes-conges": Palmtree, "/mes-frais": Receipt,
  "/mon-dossier": FolderOpen, "/ma-variable": Gift, "/mon-compte/extension": Puzzle, "/utilisateurs": UsersRound, "/integrations": Plug, "/audit": History, "/emails": Mail,
};

type Group = { group: string; items: { href: string; label: string }[] };

export function SideNav({ groups, user }: { groups: Group[]; user: { name: string; role: string } }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <aside className="flex shrink-0 flex-col gap-3 bg-side p-3 text-side-text md:sticky md:top-0 md:h-screen md:w-64 md:overflow-y-auto">
      <div className="flex items-center justify-between">
        <p className="px-2 text-base font-extrabold text-white">
          Pulsar <span className="block text-[10px] tracking-widest text-side-text uppercase">CELANEO TECH</span>
        </p>
        <button type="button" className="rounded-lg p-2 hover:bg-side-hover md:hidden" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          <span className="sr-only">Menu</span>
        </button>
      </div>
      <div id="main-nav" className={`${open ? "flex" : "hidden"} flex-col gap-3 md:flex`}>
        <nav aria-label="Navigation" className="flex flex-col gap-3">
          {groups.map((g) => (
            <div key={g.group || "top"} className="flex flex-col gap-0.5">
              {g.group && <p className="px-2 pt-1 text-[10.5px] font-extrabold tracking-widest text-side-text/70 uppercase">{g.group}</p>}
              {g.items.map((item) => {
                const on = item.href === "/" ? path === "/" : path === item.href || path.startsWith(`${item.href}/`);
                const Icon = ICONS[item.href];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={on ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 font-semibold whitespace-nowrap hover:bg-side-hover aria-[current=page]:bg-side-hover aria-[current=page]:text-white"
                  >
                    <span className="grid size-7 place-items-center rounded-[9px] group-aria-[current=page]:bg-primary group-aria-[current=page]:text-primary-foreground">
                      {Icon && <Icon className="size-4" aria-hidden />}
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="mt-2 border-t border-side-hover px-2 pt-3 text-xs">
          <p className="font-bold text-white">{user.name}</p>
          <p>{user.role}</p>
          <button type="button" className="mt-2 flex items-center gap-1.5 hover:text-white" onClick={async () => { await authClient.signOut(); router.replace("/connexion"); }}>
            <LogOut className="size-3.5" aria-hidden />
            Se déconnecter
          </button>
        </div>
      </div>
    </aside>
  );
}
