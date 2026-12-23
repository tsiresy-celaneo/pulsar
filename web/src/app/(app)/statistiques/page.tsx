import { Download, Info } from "lucide-react";
import Link from "next/link";
import { Block } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { Spark } from "@/components/spark";
import { Button } from "@/components/ui/button";
import { today } from "@/domain/contracts";
import { statsReport, type StatsReport } from "@/domain/stats";
import { formatDelta, formatValue, GRANULARITIES, parsePeriod, shiftRange, tone, type Indicator } from "@/domain/stats-rules";
import { formatCents } from "@/lib/format";
import { requireAccess } from "@/lib/session";

const TONES = { good: "bg-mint-2 text-green-ink", bad: "bg-coral text-coral-ink", neutral: "bg-slate text-slate-ink" };
const WORDS = { good: "favorable", bad: "défavorable", neutral: "neutre" };

function Card({ i, periodLabel }: { i: Indicator; periodLabel: string }) {
  const t = tone(i.delta, i.goodWhen);
  const shown = i.series.map((v) => formatValue(i.format, v, formatCents)).join(", ");
  return (
    <article aria-label={i.label} className="grid content-start gap-2 rounded-xl border bg-card p-4 shadow-card">
      <h2 className="flex items-start justify-between gap-2 text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">
        {i.href ? <Link href={i.href} className="hover:underline">{i.label}</Link> : i.label}
        <details className="relative">
          <summary className="cursor-pointer list-none rounded p-0.5 hover:bg-accent"><Info className="size-4" aria-hidden /><span className="sr-only">Règle et source de {i.label}</span></summary>
          <p className="absolute right-0 z-10 mt-1 w-64 rounded-lg border bg-card p-3 text-xs font-normal tracking-normal text-foreground normal-case shadow-card">{i.info}</p>
        </details>
      </h2>
      <p className="text-[28px] leading-tight font-extrabold tracking-tight tabular-nums" data-testid={`valeur-${i.key}`}>{formatValue(i.format, i.value, formatCents)}</p>
      <p className="flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded-full px-2 py-0.5 font-bold ${TONES[t]}`} data-testid={`evolution-${i.key}`}>{formatDelta(i.delta)}<span className="sr-only"> ({WORDS[t]})</span></span>
        <span className="text-muted-foreground">vs {formatValue(i.format, i.previous, formatCents)} avant</span>
      </p>
      <Spark values={i.series} label={`${i.label}, 6 dernières périodes jusqu’à ${periodLabel} : ${shown}`} />
      <p className="text-xs text-muted-foreground">{i.detail}</p>
    </article>
  );
}

function Funnel({ title, rows }: { title: string; rows: NonNullable<StatsReport["needFunnel"]> }) {
  return (
    <Block title={title}>
      <table className="w-full text-sm">
        <thead><tr className="text-left text-xs text-muted-foreground"><th scope="col" className="pb-2 font-bold">Étape</th><th scope="col" className="pb-2 font-bold">Arrivés</th><th scope="col" className="pb-2 font-bold">Depuis l’étape précédente</th><th scope="col" className="pb-2 font-bold">Depuis le début</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t">
              <th scope="row" className="py-2 pr-3 text-left font-medium">{r.label}</th>
              <td className="py-2 pr-3 tabular-nums">
                <span className="flex items-center gap-2"><span className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(2, r.fromStart ?? 0) * 0.8}px` }} aria-hidden />{r.reached}</span>
              </td>
              <td className="py-2 pr-3 tabular-nums">{r.fromPrevious === null ? "—" : `${r.fromPrevious.toLocaleString("fr-FR")} %`}</td>
              <td className="py-2 tabular-nums">{r.fromStart === null ? "—" : `${r.fromStart.toLocaleString("fr-FR")} %`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Block>
  );
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ periode?: string; ref?: string }> }) {
  const user = await requireAccess("statistiques");
  const params = await searchParams;
  const current = today().slice(0, 7);
  const range = parsePeriod(params, current);
  const { indicators, needFunnel, dealFunnel } = await statsReport(user, range);
  const query = (key: string, kind = range.kind) => `?periode=${kind}&ref=${key}`;
  const previous = shiftRange(range, -1);
  const next = shiftRange(range, 1);
  return (
    <>
      <PageHeader eyebrow="Pilotage" title="Statistiques" sub={`${range.label} · évolution comparée à la période précédente. Seuls les indicateurs de votre périmètre sont affichés.`}>
        <Button asChild variant="outline" size="sm"><a href={`/api/statistiques${query(range.key)}`}><Download className="size-4" aria-hidden />Exporter en CSV</a></Button>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <form method="get" className="flex flex-wrap items-end gap-3">
            <SelectField label="Période" name="periode" defaultValue={range.kind} options={Object.entries(GRANULARITIES)} />
            <Field label="Mois de référence" name="ref" type="month" defaultValue={range.key} max={current} required />
            <Button variant="outline">Afficher</Button>
            <span className="ml-auto flex items-center gap-2">
              <Button asChild variant="outline" size="sm"><Link href={query(previous.key)}>Période précédente</Link></Button>
              <b>{range.label}</b>
              {next.key <= current && <Button asChild variant="outline" size="sm"><Link href={query(next.key)}>Période suivante</Link></Button>}
            </span>
          </form>
        </Block>
        {indicators.length === 0 ? (
          <Block><p className="text-muted-foreground">Aucun indicateur n’est ouvert à votre rôle.</p></Block>
        ) : (
          <section aria-label="Indicateurs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {indicators.map((i) => <Card key={i.key} i={i} periodLabel={range.label} />)}
          </section>
        )}
        {needFunnel && <Funnel title={`Pipeline besoins : conversion par étape (besoins reçus, ${range.label})`} rows={needFunnel} />}
        {dealFunnel && <Funnel title={`Pipeline Solution : conversion par étape (affaires créées, ${range.label})`} rows={dealFunnel} />}
      </div>
    </>
  );
}
