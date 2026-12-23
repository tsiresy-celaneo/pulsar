"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useId, useRef } from "react";
import { resolveTab, tabForKey, TAB_PARAM, withTab } from "@/lib/tabs";

export type TabItem = { key: string; label: string; count?: number; content: React.ReactNode };

/**
 * Onglets de fiche (maquette DS-TABS) : l'onglet actif vit dans l'adresse (?onglet=), les flèches,
 * Début et Fin naviguent, chaque panneau reste dans la page (les formulaires gardent leur état).
 */
export function Tabs({ tabs, label = "Sections de la fiche" }: { tabs: TabItem[]; label?: string }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const keys = tabs.map((t) => t.key);
  const active = resolveTab(keys, params.get(TAB_PARAM));

  const select = (key: string) => {
    window.history.replaceState(null, "", `${pathname}${withTab(params.toString(), keys[0], key)}`);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = tabForKey(keys, active, e.key);
    if (!next) return;
    e.preventDefault();
    select(next);
    list.current?.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
  };

  return (
    <div className="grid gap-4">
      <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`${base}-tab-${t.key}`}
            data-tab={t.key}
            aria-selected={t.key === active}
            aria-controls={`${base}-panel-${t.key}`}
            tabIndex={t.key === active ? 0 : -1}
            onClick={() => select(t.key)}
            className="-mb-px inline-flex items-center gap-1.5 rounded-t-lg border-b-2 border-transparent px-3 py-2 text-[13px] font-semibold whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:border-primary aria-selected:font-bold aria-selected:text-foreground"
          >
            {t.label}
            {t.count !== undefined && (
              <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-mint-2 px-1.5 text-[11px] font-extrabold text-green-ink tabular-nums">{t.count}</span>
            )}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" id={`${base}-panel-${t.key}`} aria-labelledby={`${base}-tab-${t.key}`} hidden={t.key !== active} tabIndex={0} className="grid gap-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {t.content}
        </div>
      ))}
    </div>
  );
}
