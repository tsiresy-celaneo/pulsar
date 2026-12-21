"use client";

import { Banknote, TriangleAlert, Laptop, Clock, Gift, SlidersHorizontal, Phone, Inbox, Layers, BookOpen, Percent, TrendingUp, History, Mail, Truck, ScrollText, ClipboardList, HandCoins, Coins, Receipt, ReceiptText, CalendarDays, Palmtree, FolderCheck, FolderOpen, Briefcase, Building2, CalendarCheck, FileSignature, House, IdCard, LogOut, Table2, UsersRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const ICONS: Record<string, LucideIcon> = {
  "/": House, "/societes": Building2, "/prospection": Phone, "/leads": Inbox, "/besoins": Briefcase, "/candidats": IdCard, "/incidents": TriangleAlert, "/materiel": Laptop, "/echeances": Clock, "/ma-variable": Gift, "/plans-variable": SlidersHorizontal, "/solution": Layers, "/offres": BookOpen, "/forecast": TrendingUp, "/marges": Percent, "/contrats": FileSignature,
  "/mon-cra": CalendarCheck, "/mes-conges": Palmtree, "/conges": CalendarDays, "/mes-frais": Receipt, "/frais": ReceiptText, "/mon-dossier": FolderOpen, "/dossiers": FolderCheck, "/cra": Table2, "/paie": Coins, "/facturation": Banknote, "/factures": HandCoins, "/fournisseurs": Truck, "/mon-releve": ClipboardList, "/mes-bons": ScrollText, "/utilisateurs": UsersRound, "/audit": History, "/emails": Mail,
};

export function SideNav({ items, user }: { items: { href: string; label: string }[]; user: { name: string; role: string } }) {
  const path = usePathname();
  const router = useRouter();
  return (
    <aside className="flex shrink-0 flex-col gap-4 bg-side p-3 text-side-text md:sticky md:top-0 md:h-screen md:w-64 md:overflow-y-auto">
      <p className="px-2 text-base font-extrabold text-white">
        Pulsar <span className="block text-[10px] tracking-widest text-side-text uppercase">CELANEO TECH</span>
      </p>
      <nav aria-label="Navigation" className="flex gap-1 overflow-x-auto md:flex-col">
        {items.map((item) => {
          const on = item.href === "/" ? path === "/" : path === item.href || path.startsWith(`${item.href}/`);
          const Icon = ICONS[item.href];
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={on ? "page" : undefined}
              className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 font-semibold whitespace-nowrap hover:bg-side-hover aria-[current=page]:bg-side-hover aria-[current=page]:text-white"
            >
              <span className="grid size-7 place-items-center rounded-[9px] group-aria-[current=page]:bg-primary group-aria-[current=page]:text-primary-foreground">
                {Icon && <Icon className="size-4" aria-hidden />}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-2 text-xs">
        <p className="font-bold text-white">{user.name}</p>
        <p>{user.role}</p>
        <button
          type="button"
          className="mt-2 flex items-center gap-1.5 hover:text-white"
          onClick={async () => { await authClient.signOut(); router.replace("/connexion"); }}
        >
          <LogOut className="size-3.5" aria-hidden />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
