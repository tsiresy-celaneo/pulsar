import { Download, Info } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { Spark } from "@/components/spark";
import { Button } from "@/components/ui/button";
import { today } from "@/domain/contracts";
import { attainment, canSetObjectives } from "@/domain/objectives";
import { statsReport, type StatsReport } from "@/domain/stats";
import { INDICATORS, formatDelta, formatValue, GRANULARITIES, parsePeriod, shiftRange, tone, type Indicator } from "@/domain/stats-rules";
import { teamComparison, VUES, type Vue } from "@/domain/stats-teams";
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

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ periode?: string; ref?: string; vue?: string }> }) {
  const user = await requireAccess("statistiques");
  const params = await searchParams;
  const current = today().slice(0, 7);
  const range = parsePeriod(params, current);
  const { indicators, needFunnel, dealFunnel } = await statsReport(user, range);
  const year = Number(range.key.slice(0, 4));
  const goals = await attainment(user, range);
  const canObjectives = canSetObjectives(user);
  const vue: Vue = params.vue && params.vue in VUES ? (params.vue as Vue) : "commercial";
  const teams = await teamComparison(user, range, vue);
  const total = (pick: (t: (typeof teams)[number]) => number) => teams.reduce((s, t) => s + pick(t), 0);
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

        {(goals.length > 0 || canObjectives) && (
          <Block title={`Objectifs ${year}`}>
            {goals.length > 0 ? (
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-muted-foreground">{["Indicateur", "Objectif", "Réalisé à date", "Atteint", "Reste à faire", "Rythme hebdo"].map((h) => <th key={h} scope="col" className="pb-2 font-bold">{h}</th>)}</tr></thead>
                <tbody>
                  {goals.map((g) => (
                    <tr key={g.key} className="border-t">
                      <th scope="row" className="py-2 pr-3 text-left font-medium">{g.label}</th>
                      <td className="py-2 pr-3 tabular-nums">{formatValue(g.format, g.target, formatCents)}</td>
                      <td className="py-2 pr-3 tabular-nums">{formatValue(g.format, g.realise, formatCents)}</td>
                      <td className="py-2 pr-3"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${TONES[g.tone]}`} data-testid={`atteint-${g.key}`}>{g.pct === null ? "—" : `${g.pct} %`}</span></td>
                      <td className="py-2 pr-3 tabular-nums">{g.remaining === null ? "—" : formatValue(g.format, g.remaining, formatCents)}</td>
                      <td className="py-2 tabular-nums">{g.weeklyRate === null ? "—" : formatValue(g.format, g.weeklyRate, formatCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-muted-foreground">Aucun objectif {year} défini.</p>}
            {canObjectives && (
              <ActionForm action="statistiques/setObjective" submit={`Enregistrer l’objectif ${year}`} className="mt-4 grid gap-3 border-t pt-4 md:grid-cols-3">
                <input type="hidden" name="year" value={year} />
                <SelectField label="Indicateur" name="metric" options={INDICATORS.map((i) => [i.key, i.label])} />
                <Field label="Objectif annuel (€ pour un montant, nombre sinon)" name="target" type="number" min={0} step="any" required />
              </ActionForm>
            )}
          </Block>
        )}

        <Block title="Comparaison d’équipes">
          <form method="get" className="mb-3 flex flex-wrap items-end gap-3">
            <input type="hidden" name="periode" value={range.kind} />
            <input type="hidden" name="ref" value={range.key} />
            <SelectField label="Vue" name="vue" defaultValue={vue} options={Object.entries(VUES)} />
            <Button variant="outline">Comparer</Button>
          </form>
          {teams.length > 0 ? (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-muted-foreground">{["Équipe", "Effectif", "Besoins reçus", "Besoins signés", "Solution CA signé", "Appels"].map((h) => <th key={h} scope="col" className="pb-2 font-bold">{h}</th>)}</tr></thead>
              <tbody>
                {teams.map((t) => (
                  <tr key={t.id} className="border-t">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">{t.name}</th>
                    <td className="py-2 pr-3 tabular-nums">{t.size}</td>
                    <td className="py-2 pr-3 tabular-nums">{t.needsReceived}</td>
                    <td className="py-2 pr-3 tabular-nums">{t.needsSigned}</td>
                    <td className="py-2 pr-3 tabular-nums">{formatCents(t.solutionCents)}</td>
                    <td className="py-2 tabular-nums">{t.calls}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="border-t-2 font-bold"><th scope="row" className="py-2 pr-3 text-left">Consolidé</th><td className="py-2 pr-3 tabular-nums">{total((t) => t.size)}</td><td className="py-2 pr-3 tabular-nums">{total((t) => t.needsReceived)}</td><td className="py-2 pr-3 tabular-nums">{total((t) => t.needsSigned)}</td><td className="py-2 pr-3 tabular-nums">{formatCents(total((t) => t.solutionCents))}</td><td className="py-2 tabular-nums">{total((t) => t.calls)}</td></tr></tfoot>
            </table>
          ) : <p className="text-muted-foreground">Aucune équipe de votre périmètre pour cette vue.</p>}
          <p className="mt-2 text-xs text-muted-foreground">CA, marge et occupation ne sont pas rattachés à une personne : non comparés ici.</p>
        </Block>
      </div>
    </>
  );
}
