import { Download } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { budgetReport, listFixedCharges, YEARS } from "@/domain/budget";
import { POSTS, type Status } from "@/domain/budget-rules";
import { today } from "@/domain/contracts";
import { formatCents } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";

const STATUS: Record<Exclude<Status, "ok">, { label: string; tone: "coral" | "amber" }> = {
  depassement: { label: "Dépassement", tone: "coral" },
  sous_realisation: { label: "Sous-réalisation", tone: "amber" },
};
const input = "h-8 w-24 rounded-lg border border-input bg-card px-2 text-right text-sm";
const th = "px-2 py-1.5 text-right text-xs font-bold text-muted-foreground";
const td = "px-2 py-1.5 text-right tabular-nums whitespace-nowrap";
const pct = (v: number | null) => (v === null ? "—" : `${v.toLocaleString("fr-FR")} %`);
const euros = (cents: number) => String(cents / 100).replace(".", ",");
const tone = (cents: number) => (cents < 0 ? "text-coral-ink" : "");

export default async function BudgetPage({ searchParams }: { searchParams: Promise<{ annee?: string }> }) {
  const user = await requireAccess("budget");
  const canWrite = can(user, "budget", "write");
  const asked = Number((await searchParams).annee);
  const year = Number.isInteger(asked) && asked >= YEARS.min && asked <= YEARS.max ? asked : Number(today().slice(0, 4));
  const r = await budgetReport(year);
  const charges = await listFixedCharges();
  const grid = (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" aria-label={`Budget ${year}`}>
        <thead><tr><th scope="col" className="px-2 py-1.5 text-left text-xs font-bold text-muted-foreground">Poste (€ HT)</th>{r.months.map((m) => <th key={m.month} scope="col" className={th}>{monthLabel(m.month)}</th>)}</tr></thead>
        <tbody>
          {POSTS.map((p) => (
            <tr key={p.key}>
              <th scope="row" className="px-2 py-1 text-left font-medium">{p.label}</th>
              {r.months.map((m, i) => (
                <td key={m.month} className={canWrite ? "px-1 py-1" : td}>
                  {canWrite
                    ? <input name={`${p.key}_${i + 1}`} aria-label={`${p.label}, ${monthLabel(m.month)}`} inputMode="decimal" defaultValue={euros(r.budget[p.key][i])} className={input} />
                    : formatCents(r.budget[p.key][i])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <>
      <PageHeader eyebrow="Pilotage" title="Résultat et budget" sub={`Exercice ${year}, montants HT. Réalisé jusqu’au dernier mois clos ; à partir du mois en cours, projection des missions actives et des jalons Solution prévus. Masse salariale simulée.`}>
        <Button asChild variant="outline" size="sm"><a href={`/api/budget?annee=${year}`}><Download className="size-4" aria-hidden />Exporter en CSV</a></Button>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <form method="get" className="flex flex-wrap items-end gap-3">
            <Field label="Exercice" name="annee" type="number" min={YEARS.min} max={YEARS.max} defaultValue={year} className="w-28" />
            <Button variant="outline">Afficher</Button>
          </form>
        </Block>

        <Block title="Alertes de dépassement">
          {!r.budgetEntered ? (
            <p className="text-muted-foreground">Aucun budget saisi pour {year} : pas d’alerte possible.</p>
          ) : r.alerts.length === 0 ? (
            <p className="text-muted-foreground">Aucun écart au-delà de {r.threshold.toLocaleString("fr-FR")} % sur les mois clos.</p>
          ) : (
            <ul className="grid gap-2" aria-label="Alertes">
              {r.alerts.map((a) => (
                <li key={a.key} className="flex flex-wrap items-center gap-2">
                  <Pill tone={STATUS[a.status as Exclude<Status, "ok">].tone}>{STATUS[a.status as Exclude<Status, "ok">].label}</Pill>
                  <b>{a.label}</b>
                  <span>{formatCents(a.varianceCents)} ({pct(a.variancePct)}) par rapport au budget</span>
                </li>
              ))}
            </ul>
          )}
        </Block>

        <Block title="Compte de résultat prévisionnel">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="px-2 py-1.5 text-left text-xs font-bold text-muted-foreground">Poste</th>
                  {r.months.map((m) => <th key={m.month} scope="col" className={th}>{monthLabel(m.month)}{m.forecast && <span className="block font-normal">prévu</span>}</th>)}
                  <th scope="col" className={th}>Total</th>
                </tr>
              </thead>
              <tbody>
                {POSTS.map((p) => (
                  <tr key={p.key} className="border-b">
                    <th scope="row" className="px-2 py-1.5 text-left font-medium">{p.label}</th>
                    {r.months.map((m) => <td key={m.month} className={td}>{formatCents(m.amounts[p.key])}</td>)}
                    <td className={`${td} font-bold`}>{formatCents(r.total.amounts[p.key])}</td>
                  </tr>
                ))}
                <tr className="border-b bg-muted/40 font-bold" data-testid="ligne-resultat">
                  <th scope="row" className="px-2 py-1.5 text-left">Résultat</th>
                  {r.months.map((m) => <td key={m.month} className={`${td} ${tone(m.resultCents)}`}>{formatCents(m.resultCents)}</td>)}
                  <td className={`${td} ${tone(r.total.resultCents)}`}>{formatCents(r.total.resultCents)}</td>
                </tr>
                <tr>
                  <th scope="row" className="px-2 py-1.5 text-left font-medium">Marge</th>
                  {r.months.map((m) => <td key={m.month} className={td}>{pct(m.marginRate)}</td>)}
                  <td className={td}>{pct(r.total.marginRate)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Block>

        <Block title={`Budget contre réalisé (${r.closed.length} mois clos)`}>
          {r.closed.length === 0 ? (
            <p className="text-muted-foreground">Aucun mois clos sur {year} : la comparaison commence le mois suivant.</p>
          ) : (
            <table className="w-full text-sm" aria-label="Budget contre réalisé">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="px-2 py-1.5 text-left text-xs font-bold text-muted-foreground">Poste</th>
                  {["Budget", "Réalisé", "Écart (€)", "Écart (%)", "Alerte"].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {r.comparison.map((c) => (
                  <tr key={c.key} className="border-b">
                    <th scope="row" className="px-2 py-1.5 text-left font-medium">{c.label}</th>
                    <td className={td}>{formatCents(c.budgetCents)}</td>
                    <td className={td}>{formatCents(c.actualCents)}</td>
                    <td className={td}>{formatCents(c.varianceCents)}</td>
                    <td className={td}>{pct(c.variancePct)}</td>
                    <td className={td}>{c.status !== "ok" && r.budgetEntered ? <Pill tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Pill> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mt-2 text-xs text-muted-foreground">Écart = réalisé − budget. Dépassement : charge au-dessus du budget de plus de {r.threshold.toLocaleString("fr-FR")} % ; sous-réalisation : produit en dessous. Seuil modifiable dans Paramètres.</p>
        </Block>

        <Block title={`Budget ${year}`}>
          {canWrite ? <ActionForm action="budget/save" submit="Enregistrer le budget" className="grid gap-3"><input type="hidden" name="year" value={year} />{grid}</ActionForm> : grid}
        </Block>

        <Block title="Charges fixes">
          <div className="grid gap-3">
            {charges.length === 0 ? <p className="text-muted-foreground">Aucune charge fixe saisie.</p> : (
              <ul className="grid gap-2">
                {charges.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-3">
                    <b>{c.label}</b>
                    <span>{formatCents(c.amountCents)} par mois</span>
                    <span className="text-muted-foreground">de {monthLabel(c.fromMonth)}{c.toMonth ? ` à ${monthLabel(c.toMonth)}` : ", sans fin"}</span>
                    {canWrite && (
                      <ActionForm action="budget/removeCharge" submit="Supprimer" variant="outline" size="sm" confirm={`Supprimer la charge « ${c.label} » ?`} className="flex items-start gap-2">
                        <input type="hidden" name="id" value={c.id} />
                      </ActionForm>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {canWrite && (
              <ActionForm action="budget/addCharge" submit="Ajouter la charge" className="grid items-end gap-3 md:grid-cols-4">
                <Field label="Intitulé" name="label" required />
                <Field label="Montant mensuel (€ HT)" name="amount" inputMode="decimal" required />
                <Field label="Premier mois" name="fromMonth" type="month" required />
                <Field label="Dernier mois (facultatif)" name="toMonth" type="month" />
              </ActionForm>
            )}
          </div>
        </Block>
      </div>
    </>
  );
}
