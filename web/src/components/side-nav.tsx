"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SideNav({ items, user }: { items: { href: string; label: string }[]; user: { name: string; role: string } }) {
  const path = usePathname();
  const router = useRouter();
  return (
    <aside className="flex shrink-0 flex-col gap-4 bg-side p-3 text-side-text md:min-h-screen md:w-60">
      <p className="px-2 text-base font-extrabold text-white">
        Pulsar <span className="block text-[10px] tracking-widest text-side-text uppercase">CELANEO TECH</span>
      </p>
      <nav aria-label="Navigation" className="flex gap-1 overflow-x-auto md:flex-col">
        {items.map((item) => {
          const on = item.href === "/" ? path === "/" : path.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={on ? "page" : undefined}
              className="rounded-lg px-3 py-2 font-semibold whitespace-nowrap hover:bg-side-hover aria-[current=page]:bg-side-hover aria-[current=page]:text-white"
            >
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
          className="mt-2 underline underline-offset-2 hover:text-white"
          onClick={async () => { await authClient.signOut(); router.replace("/connexion"); }}
        >
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
