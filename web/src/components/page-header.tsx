import { Crumbs } from "@/components/crumbs";

/**
 * En-tête de page (maquette .ph) : fil d'Ariane, titre, sous-titre et actions à droite.
 * `parent` ne sert que pour les écrans absents du menu, qui n'ont pas d'écran d'origine à relier.
 */
export function PageHeader({ title, sub, parent, eyebrow, children }: { title: string; sub?: string; parent?: string; /** ancien nom de `parent` */ eyebrow?: string; children?: React.ReactNode }) {
  return (
    <>
      <Crumbs title={title} parent={parent ?? eyebrow} />
      <header className="mb-5 flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1">
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight">{title}</h1>
          {sub && <p className="mt-1.5 max-w-[72ch] text-[13.5px] text-muted-foreground">{sub}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </header>
    </>
  );
}

export const TONES = {
  slate: "bg-slate text-slate-ink",
  sky: "bg-sky text-sky-ink",
  violet: "bg-violet text-violet-ink",
  teal: "bg-teal text-teal-ink",
  green: "bg-mint-2 text-green-ink",
  amber: "bg-amber text-amber-ink",
  coral: "bg-coral text-coral-ink",
};
export type Tone = keyof typeof TONES;

export const Pill = ({ tone = "slate", children }: { tone?: Tone; children: React.ReactNode }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${TONES[tone]}`}><span className="size-1.5 rounded-full bg-current" aria-hidden />{children}</span>
);
