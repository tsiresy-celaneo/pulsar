"use client";

import { Activity, ChevronDown, ChevronLeft, ChevronRight, LogOut, Menu, MessagesSquare, Moon, Search, Sparkles, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GROUP_ICONS, ICONS } from "@/components/nav-icons";
import { NavPalette } from "@/components/nav-palette";
import { ShellContext, type NavEntry } from "@/components/shell-context";
import { usePersisted } from "@/components/use-persisted";
import { authClient } from "@/lib/auth-client";

type Group = { group: string; items: { href: string; label: string }[] };
type Props = { groups: Group[]; user: { name: string; role: string }; assistant: boolean; messages: boolean; simDate?: string; children: React.ReactNode };

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));

/** Coque de l'application (maquette) : barre latérale à groupes repliables, barre du haut, recherche Ctrl K, contenu. */
export function AppShell({ groups, user, assistant, messages, simDate, children }: Props) {
  const path = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [rail, setRail] = usePersisted("pulsar.nav.rail", false);
  const [openGroups, setOpenGroups] = usePersisted<Record<string, boolean>>("pulsar.nav.groups", {});
  const [dark, setDark] = useState(false);

  const entries: NavEntry[] = useMemo(() => groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group }))), [groups]);
  const activeGroup = groups.find((g) => g.group && g.items.some((i) => isOn(path, i.href)))?.group;

  // Le groupe de la page affichée s'ouvre dès qu'on y arrive ; l'utilisateur peut ensuite le refermer.
  useEffect(() => {
    if (activeGroup) setOpenGroups((prev) => (prev[activeGroup] ? prev : { ...prev, [activeGroup]: true }));
  }, [activeGroup, setOpenGroups]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- état initial lu dans le document
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((o) => !o); }
      else if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("pulsar.theme", next); } catch { /* ignoré */ }
    setDark(!dark);
  }, [dark]);
  const signOut = async () => { await authClient.signOut(); router.replace("/connexion"); };

  const link = (item: Group["items"][number], small = false) => {
    const on = isOn(path, item.href);
    const Icon = ICONS[item.href];
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={on ? "page" : undefined}
        title={rail ? item.label : undefined}
        onClick={() => setMobileOpen(false)}
        className={`group flex items-center gap-2.5 rounded-xl px-2 py-1.5 font-semibold whitespace-nowrap hover:bg-side-hover hover:text-white aria-[current=page]:bg-primary/15 aria-[current=page]:text-white ${small ? "text-[12.8px]" : "text-[13.5px]"} ${rail ? "md:justify-center md:px-1.5" : ""}`}
      >
        <span className={`grid shrink-0 place-items-center rounded-[9px] bg-white/5 group-aria-[current=page]:bg-primary group-aria-[current=page]:text-primary-foreground ${small ? "size-6" : "size-7"}`}>
          {Icon && <Icon className={small ? "size-3.5" : "size-4"} aria-hidden />}
        </span>
        <span className={rail ? "md:sr-only" : ""}>{item.label}</span>
      </Link>
    );
  };

  return (
    <ShellContext.Provider value={{ entries }}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-bold focus:text-primary-foreground">Aller au contenu</a>
      <div className="flex min-h-screen">
        {mobileOpen && <button type="button" tabIndex={-1} aria-label="Fermer le menu" className="fixed inset-0 z-40 bg-[#0A1017]/45 md:hidden" onClick={() => setMobileOpen(false)} />}
        <aside
          id="barre-laterale"
          className={`${mobileOpen ? "fixed inset-y-0 left-0 z-50 flex w-72" : "hidden"} shrink-0 flex-col gap-1 overflow-y-auto bg-side px-3.5 pt-[18px] pb-5 text-side-text md:sticky md:top-0 md:z-auto md:flex md:h-screen md:transition-[width] md:duration-200 ${rail ? "md:w-[76px] md:px-2.5" : "md:w-64"}`}
        >
          <div className={`flex items-center gap-2.5 px-2 pb-4 text-white ${rail ? "md:flex-col md:px-0" : ""}`}>
            <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label="Pulsar, Ma journée">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-primary shadow-[0_6px_16px_-8px_rgb(48_203_136/.9)]"><Activity className="size-5 text-primary-foreground" aria-hidden /></span>
              <span className={rail ? "md:sr-only" : ""}>
                <b className="block text-[17px] leading-[1.1] font-extrabold tracking-tight">Pulsar</b>
                <small className="text-[10.5px] font-bold tracking-[.09em] text-side-text uppercase">Celaneo Tech</small>
              </span>
            </Link>
            <button type="button" onClick={() => setRail(!rail)} aria-expanded={!rail} aria-controls="barre-laterale" aria-label={rail ? "Déplier la barre latérale" : "Replier la barre latérale"} className="ml-auto hidden size-[26px] place-items-center rounded-full border border-side-hover bg-side-hover text-side-text hover:text-white md:grid md:data-[rail=true]:mx-auto md:data-[rail=true]:ml-0" data-rail={rail}>
              {rail ? <ChevronRight className="size-3.5" aria-hidden /> : <ChevronLeft className="size-3.5" aria-hidden />}
            </button>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Fermer la navigation" className="ml-auto grid size-8 place-items-center rounded-lg hover:bg-side-hover md:hidden"><X className="size-5" aria-hidden /></button>
          </div>
          <nav aria-label="Navigation" className="flex flex-1 flex-col gap-0.5">
            {groups.map((g, index) => {
              if (!g.group) return <div key="top" className="flex flex-col gap-0.5">{g.items.map((i) => link(i))}</div>;
              const open = Boolean(openGroups[g.group]);
              const Icon = GROUP_ICONS[g.group];
              const panel = `nav-groupe-${index}`;
              return (
                <div key={g.group} className="contents">
                  {rail && <div className="mt-1.5 hidden flex-col gap-0.5 border-t border-side-hover pt-1.5 md:flex">{g.items.map((i) => link(i))}</div>}
                <div className={`mt-1 ${rail ? "md:hidden" : ""}`}>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panel}
                    onClick={() => setOpenGroups((prev) => ({ ...prev, [g.group]: !open }))}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-[13.5px] font-semibold hover:bg-side-hover hover:text-white"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-white/5">{Icon && <Icon className="size-4" aria-hidden />}</span>
                    <span className="flex-1">{g.group}</span>
                    {g.group === activeGroup && !open && <span className="size-1.5 rounded-full bg-primary" aria-hidden />}
                    <ChevronDown className={`size-3.5 opacity-70 transition-transform ${open ? "" : "-rotate-90"}`} aria-hidden />
                  </button>
                  <div id={panel} hidden={!open} className="flex flex-col gap-0.5 pt-0.5 pl-3.5">{g.items.map((i) => link(i, true))}</div>
                </div>
                </div>
              );
            })}
          </nav>
          {simDate && <p className={`mt-3 border-t border-side-hover px-2 pt-3 text-[11.5px] leading-snug ${rail ? "md:sr-only" : ""}`}>Données fictives · {simDate}</p>}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b bg-card px-4 py-3 md:px-8">
            <button type="button" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-controls="barre-laterale" className="grid size-[38px] place-items-center rounded-xl text-secondary-foreground hover:bg-secondary md:hidden">
              <Menu className="size-5" aria-hidden /><span className="sr-only">Menu</span>
            </button>
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Rechercher une page (Ctrl K)" className="flex size-[38px] shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border bg-secondary text-[13px] whitespace-nowrap text-muted-foreground hover:border-input sm:h-auto sm:w-auto sm:min-w-0 sm:flex-1 sm:justify-start sm:px-3.5 sm:py-2 sm:max-w-[300px] md:w-[300px] md:flex-none">
              <Search className="size-4 shrink-0" aria-hidden />
              <span className="hidden truncate sm:inline">Rechercher une page…</span>
              <kbd className="ml-auto hidden shrink-0 rounded-md border border-b-2 border-input bg-card px-1.5 font-mono text-[11px] text-secondary-foreground md:inline">Ctrl K</kbd>
            </button>
            <span className="flex-1" />
            {messages && <IconLink href="/messages" label="Messagerie" on={path.startsWith("/messages")}><MessagesSquare className="size-[18px]" aria-hidden /></IconLink>}
            <button type="button" onClick={toggleTheme} aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"} className={iconBtn}>
              {dark ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
            </button>
            {assistant && (
              <button type="button" onClick={() => window.dispatchEvent(new Event("pulsar:assistant"))} aria-label="Assistant" title="Assistant : posez une question sur vos données" className={iconBtn}>
                <Sparkles className="size-[18px]" aria-hidden />
              </button>
            )}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="flex items-center gap-2 rounded-full border bg-card p-1 pr-1 outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 md:pr-3" aria-label={`${user.name}, compte`}>
                <span className="grid size-8 place-items-center rounded-full bg-mint-2 text-xs font-extrabold text-green-ink" aria-hidden>{initials(user.name)}</span>
                <span className="hidden text-left leading-tight md:block"><b className="block text-[13px]">{user.name}</b><small className="block max-w-40 truncate text-[11.5px] text-muted-foreground">{user.role}</small></span>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={8} className="z-[140] min-w-56 rounded-[14px] border bg-popover p-1.5 text-popover-foreground shadow-[0_18px_40px_-16px_rgb(10_16_23/.35)]">
                  <DropdownMenu.Label className="px-2.5 py-2"><b className="block">{user.name}</b><span className="text-xs text-muted-foreground">{user.role}</span></DropdownMenu.Label>
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item onSelect={() => void signOut()} className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 font-semibold outline-none data-highlighted:bg-secondary"><LogOut className="size-4" aria-hidden />Se déconnecter</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </header>
          <main id="contenu" tabIndex={-1} className="w-full max-w-[1440px] min-w-0 flex-1 px-4 pt-6 pb-12 outline-none md:px-8">{children}</main>
        </div>
      </div>
      <NavPalette open={paletteOpen} onOpenChange={setPaletteOpen} entries={entries} />
    </ShellContext.Provider>
  );
}

const iconBtn = "relative grid size-[38px] place-items-center rounded-xl border border-transparent text-secondary-foreground hover:border-border hover:bg-secondary aria-[current=page]:bg-accent aria-[current=page]:text-green-ink";

function IconLink({ href, label, on, children }: { href: string; label: string; on: boolean; children: React.ReactNode }) {
  return <Link href={href} aria-label={label} title={label} aria-current={on ? "page" : undefined} className={iconBtn}>{children}</Link>;
}
