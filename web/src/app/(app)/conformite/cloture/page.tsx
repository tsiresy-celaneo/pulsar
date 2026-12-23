import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { ComplianceTabs } from "@/components/compliance-tabs";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { closeOverview, closeReport } from "@/domain/closing";
import { validPeriod, type CloseKind } from "@/domain/close-rules";
import { today } from "@/domain/contracts";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { shiftMonth } from "@/lib/timesheet-status";
import { requireAccess } from "@/lib/session";

const LABEL = { close: "Clos", a_cloturer: "À clôturer", rouverte: "Rouvert", en_cours: "En cours" } as const;

export default async function ClosingPage({ searchParams }: { searchParams: Promise<{ mois?: string; annee?: string }> }) {
  const user = await requireAccess("conformite");
  const { mois, annee } = await searchParams;
  const on = today();
  const kind: CloseKind = annee && validPeriod("year", annee) ? "year" : "month";
  const period = kind === "year" ? annee! : mois && validPeriod("month", mois) ? mois : shiftMonth(on.slice(0, 7), -1);
  const year = Number(period.slice(0, 4));
  const [overview, report] = await Promise.all([closeOverview(year), closeReport(kind, period)]);
  const reopen = can(user, "conformite-reouverture", "write");
  const nav = (href: string, label: string, state: keyof typeof LABEL, current: boolean) => (
    <Link key={href} href={href} aria-current={current ? "page" : undefined} className={`rounded-lg border px-3 py-2 text-sm ${current ? "border-green-ink bg-mint-2" : "bg-card hover:underline"}`}>
      <span className="block font-bold">{label}</span><span className="text-xs">{LABEL[state]}</span>
    </Link>
  );
  return (
    <>
      <PageHeader eyebrow="Conformité" title="Clôtures" sub="Checklist de clôture mensuelle et annuelle. Une période close refuse toute écriture datée dedans (CRA, frais, absences, paie, versements DAS2) jusqu’à sa réouverture par un administrateur." />
      <ComplianceTabs current="cloture" />
      <div className="grid gap-4">
        <nav aria-label="Périodes" className="flex flex-wrap items-stretch gap-2">
          <Link href={`/conformite/cloture?mois=${year - 1}-12`} className="self-center text-sm underline">{year - 1}</Link>
          {overview.months.map((m) => nav(`/conformite/cloture?mois=${m.period}`, m.period.slice(5) + "/" + year, m.state, kind === "month" && m.period === period))}
          {nav(`/conformite/cloture?annee=${year}`, `Exercice ${year}`, overview.year.state, kind === "year")}
          <Link href={`/conformite/cloture?mois=${year + 1}-01`} className="self-center text-sm underline">{year + 1}</Link>
        </nav>
        <Block title={`Clôture : ${report.label}`}>
          <p className="mb-3 flex flex-wrap items-center gap-2">
            <Pill tone={report.closed ? "green" : report.ended ? "amber" : "slate"}>{report.closed ? "Clôturée" : report.ended ? "À clôturer" : "Période en cours"}</Pill>
            {report.state?.closedAt && report.closed && <span>le {formatDate(report.state.closedAt)}</span>}
            {report.state && !report.closed && report.state.reopenedAt && <span>Rouverte le {formatDate(report.state.reopenedAt)} : {report.state.reopenReason}</span>}
          </p>
          <ul aria-label="Checklist de clôture" className="grid gap-2">
            {report.items.map((i) => (
              <li key={i.key} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <span className="flex items-center gap-2"><Pill tone={i.ok ? "green" : "amber"}>{i.ok ? "Validé" : i.mode === "auto" ? `${i.pending} en attente` : "À confirmer"}</Pill>{i.label}</span>
                {i.mode === "manual" && !report.closed && (
                  <ActionForm action="cloture/confirm" submit={i.ok ? "Annuler la confirmation" : "Confirmer"} variant="outline" size="sm" className="flex">
                    <input type="hidden" name="kind" value={kind} /><input type="hidden" name="period" value={period} /><input type="hidden" name="key" value={i.key} /><input type="hidden" name="done" value={i.ok ? "false" : "true"} />
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
          {!report.closed && (
            <div className="mt-4">
              <ActionForm action="cloture/close" submit={`Clôturer ${report.label}`} className="flex flex-wrap items-center gap-3">
                <input type="hidden" name="kind" value={kind} /><input type="hidden" name="period" value={period} />
                {!report.ended && <span className="text-sm text-muted-foreground">La période n’est pas terminée.</span>}
              </ActionForm>
            </div>
          )}
          {report.closed && reopen && (
            <div className="mt-4">
              <ActionForm action="cloture/reopen" submit={`Rouvrir ${report.label}`} variant="outline" className="grid gap-2 md:grid-cols-2" confirm="Rouvrir cette période autorise de nouveau les écritures datées dedans.">
                <input type="hidden" name="kind" value={kind} /><input type="hidden" name="period" value={period} />
                <Field label="Motif de réouverture" name="reason" required maxLength={500} />
              </ActionForm>
            </div>
          )}
          {report.closed && !reopen && <p className="mt-3 text-sm text-muted-foreground">Seul un administrateur peut rouvrir une période clôturée.</p>}
        </Block>
      </div>
    </>
  );
}
