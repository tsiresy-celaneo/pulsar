export function PageHeader({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-extrabold tracking-widest text-green-ink uppercase">{eyebrow}</p>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="text-muted-foreground">{sub}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </header>
  );
}

const TONES = {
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
