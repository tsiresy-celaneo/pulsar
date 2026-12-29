import { ActionForm } from "@/components/action-form";
import { ComplianceTabs } from "@/components/compliance-tabs";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { headcountAlerts, headcountReport, staffCandidates } from "@/domain/staff";
import { COLLEGES, EXCLUDED_CONTRACTS, STATE_LABEL, type ThresholdState } from "@/domain/staff-rules";
import { labelsOf, options } from "@/domain/referentials";
import { formatDate } from "@/lib/format";
import { formatNumber } from "@/lib/numbers";
import { monthLabel } from "@/lib/timesheet-status";
import { requireAccess } from "@/lib/session";

const TONE = { active: "green", en_cours: "amber", projetee: "amber", non_concernee: "slate" } as const satisfies Record<ThresholdState, string>;

export default async function HeadcountPage() {
  await requireAccess("conformite");
  const [r, people, contractOptions, contractLabel] = await Promise.all([headcountReport(), staffCandidates(), options("staff_contract_type"), labelsOf("staff_contract_type")]);
  const alerts = headcountAlerts(r);
  return (
    <>
      <PageHeader title="Effectif et seuils" sub="Effectif au sens du droit du travail : ETP au prorata de la quotité et de la présence, hors contrats exclus.">
        <FormDrawer trigger="Saisir une fiche" title="Saisir ou modifier une fiche">
          <ActionForm action="effectif/save" submit="Enregistrer la fiche">
            <SelectField label="Personne" name="userId" options={people.map((p) => [p.id, p.name])} required />
            <Field label="Emploi" name="jobTitle" required maxLength={100} />
            <SelectField label="Type de contrat" name="contractType" options={contractOptions} />
            <Field label="Quotité (%)" name="fte" type="number" min={10} max={100} defaultValue={100} required />
            <SelectField label="Collège" name="college" options={Object.entries(COLLEGES)} />
            <Field label="Date d’entrée" name="entryOn" type="date" required />
            <Field label="Dernier jour de présence (sortie)" name="exitOn" type="date" />
          </ActionForm>
          <p className="mt-2 text-xs text-muted-foreground">Une entrée ou une sortie à venir alimente la projection des seuils.</p>
        </FormDrawer>
      </PageHeader>
      <ComplianceTabs current="effectif" />
      <div className="grid gap-4">
        {alerts.length > 0 && (
          <ul aria-label="Alertes de seuil" className="grid gap-2">
            {alerts.map((a) => <li key={a.key} className="rounded-lg bg-amber px-3 py-2 text-amber-ink"><b>{a.title}.</b> {a.detail}</li>)}
          </ul>
        )}
        {r.missing.length > 0 && (
          <p role="status" className="rounded-lg bg-coral px-3 py-2 text-coral-ink">
            {r.missing.length} salarié(s) actif(s) sans fiche de personnel, donc non comptés : {r.missing.map((m) => m.name).join(", ")}.
          </p>
        )}
        <section aria-label="Indicateurs" className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-4 shadow-card"><p className="text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">Effectif au {formatDate(r.on)}</p><p className="text-[28px] font-extrabold tabular-nums" data-testid="effectif-date">{formatNumber(r.current)}</p><p className="text-xs text-muted-foreground">ETP présents ce jour</p></div>
          <div className="rounded-xl border bg-card p-4 shadow-card"><p className="text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">Effectif mensuel ({monthLabel(r.month)})</p><p className="text-[28px] font-extrabold tabular-nums" data-testid="effectif-mois">{formatNumber(r.monthToDate)}</p><p className="text-xs text-muted-foreground">ETP au prorata des jours de présence</p></div>
          <div className="rounded-xl border bg-card p-4 shadow-card"><p className="text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">Effectif annuel {Number(r.on.slice(0, 4)) - 1}</p><p className="text-[28px] font-extrabold tabular-nums" data-testid="effectif-annuel">{r.previousYear === null ? "—" : formatNumber(r.previousYear)}</p><p className="text-xs text-muted-foreground">Moyenne des 12 effectifs mensuels</p></div>
        </section>
        <Block title="Seuils et obligations">
          <DataTable plain head={["Seuil", "Obligations", "Règle", "État", "Depuis ou prévision"]} empty="Aucun seuil."
            rows={r.thresholds.map((t) => ({
              key: t.size,
              cells: [<b key="s">{t.size} salariés</b>, t.obligations.join(" · "), t.mode === "mois" ? "12 mois consécutifs" : "5 années consécutives",
                <Pill key="e" tone={TONE[t.state]}>{STATE_LABEL[t.state]}</Pill>,
                t.state === "active" ? t.since : t.state === "projetee" ? `${t.projectedMonth} (entrées prévues)` : t.state === "en_cours" ? `${t.streak}/${t.mode === "mois" ? 12 : 5}, encore ${t.remaining}` : ""],
            }))} />
        </Block>
        <Block title="Effectif mensuel (ETP), réel puis prévu">
          <DataTable plain head={["Mois", "ETP", "Nature"]} empty="Pas encore de fiche de personnel."
            rows={[...r.past.slice(-12).map((m) => ({ ...m, planned: false })), ...r.future.map((m) => ({ ...m, planned: true }))].map((m) => ({ key: m.month, cells: [monthLabel(m.month), formatNumber(m.value), m.planned ? "Prévu (entrées et sorties connues)" : "Réalisé"] }))} />
        </Block>
        <Block title="Fiches de personnel">
          <DataTable head={["Nom", "Emploi", "Contrat", "Quotité", "Collège", "Entrée", "Sortie", "Décompté"]} empty="Aucune fiche : saisissez-en une ci-dessous."
            rows={r.lines.map((l) => ({ key: l.userId, cells: [l.name, l.jobTitle, contractLabel(l.contractType), `${l.fte} %`, COLLEGES[l.college as keyof typeof COLLEGES] ?? l.college, formatDate(l.entryOn), l.exitOn ? formatDate(l.exitOn) : "—", EXCLUDED_CONTRACTS.has(l.contractType) ? "Non (exclu)" : "Oui"] }))} />
        </Block>
      </div>
    </>
  );
}
