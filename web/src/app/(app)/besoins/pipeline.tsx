import Link from "next/link";
import type { listNeeds } from "@/domain/need-list";
import { STAGES, type Stage } from "@/domain/pipeline";
import { formatEuros } from "@/lib/format";

type Need = Awaited<ReturnType<typeof listNeeds>>[number];

/** D305 : une colonne par étape, avec nombre, montant et probabilité. */
export function Pipeline({ needs, money }: { needs: Need[]; money: boolean }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {(Object.keys(STAGES) as Stage[]).map((stage) => {
        const cards = needs.filter((n) => n.stage === stage);
        return (
          <section key={stage} aria-label={STAGES[stage].label} className="w-60 shrink-0 rounded-xl border bg-muted p-2">
            <header className="px-1 pb-2">
              <b>{STAGES[stage].label}</b> <span className="text-muted-foreground">{cards.length} · {STAGES[stage].probability} %</span>
              {money && <p className="text-xs text-muted-foreground">{formatEuros(cards.reduce((s, n) => s + n.amount, 0))} HT · pondéré {formatEuros(cards.reduce((s, n) => s + n.weighted, 0))}</p>}
            </header>
            <ul className="grid gap-2">
              {cards.map((n) => (
                <li key={n.id} className="rounded-lg border bg-card p-3 shadow-card">
                  <Link href={`/besoins/${n.id}`} className="font-bold text-green-ink hover:underline">{n.title}</Link>
                  <p className="text-muted-foreground">{n.company}</p>
                  {money && <p className="font-extrabold">{formatEuros(n.amount)}</p>}
                  {n.late && <p className="text-xs font-bold text-coral-ink">{n.delayHours} h sans CV</p>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
