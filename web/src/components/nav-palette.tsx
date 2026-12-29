"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useMemo, useState } from "react";
import { ICONS } from "@/components/nav-icons";
import type { NavEntry } from "@/components/shell-context";

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Recherche Ctrl/Cmd+K : saute vers l'une des pages auxquelles l'utilisateur a droit. */
export function NavPalette({ open, onOpenChange, entries }: { open: boolean; onOpenChange: (open: boolean) => void; entries: NavEntry[] }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[90] bg-[#0A1017]/45 data-open:animate-in data-open:fade-in-0" />
        <DialogPrimitive.Content aria-describedby={undefined} className="fixed top-[12vh] left-1/2 z-[91] w-[min(560px,calc(100%-2rem))] -translate-x-1/2 overflow-hidden rounded-[22px] border bg-popover text-popover-foreground shadow-[0_18px_40px_-16px_rgb(10_16_23/.35)] outline-none">
          <DialogPrimitive.Title className="sr-only">Rechercher une page</DialogPrimitive.Title>
          {open && <Palette entries={entries} close={() => onOpenChange(false)} />}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Palette({ entries, close }: { entries: NavEntry[]; close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const found = useMemo(() => {
    const needle = fold(query.trim());
    return needle ? entries.filter((e) => fold(`${e.label} ${e.group}`).includes(needle)) : entries;
  }, [entries, query]);
  const current = Math.min(active, Math.max(found.length - 1, 0));
  const go = (e: NavEntry) => { close(); router.push(e.href); };
  return (
    <div>
      <div className="flex items-center gap-2.5 border-b px-4">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls="palette-liste"
          aria-activedescendant={found[current] ? `palette-${current}` : undefined}
          aria-label="Rechercher une page"
          placeholder="Aller à une page…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive(Math.min(current + 1, found.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive(Math.max(current - 1, 0)); }
            else if (e.key === "Enter" && found[current]) { e.preventDefault(); go(found[current]); }
          }}
          className="h-12 w-full bg-transparent text-[14.5px] outline-none placeholder:text-muted-foreground"
        />
      </div>
      <ul id="palette-liste" role="listbox" aria-label="Pages" className="max-h-[50vh] overflow-y-auto p-2">
        {found.map((e, i) => {
          const Icon = ICONS[e.href];
          return (
            <li
              key={e.href}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === current}
              onMouseMove={() => setActive(i)}
              onClick={() => go(e)}
              className="flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 font-semibold aria-selected:bg-accent aria-selected:text-accent-foreground"
            >
              <span className="grid size-7 place-items-center rounded-[9px] bg-secondary text-green-ink">{Icon && <Icon className="size-4" aria-hidden />}</span>
              <span className="flex-1">{e.label}</span>
              {e.group && <span className="text-xs font-medium text-muted-foreground">{e.group}</span>}
            </li>
          );
        })}
        {found.length === 0 && <li role="presentation" className="px-3 py-6 text-center text-muted-foreground">Aucune page ne correspond à « {query} ».</li>}
      </ul>
    </div>
  );
}
