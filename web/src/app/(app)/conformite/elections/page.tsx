import { ActionForm } from "@/components/action-form";
import { ComplianceTabs } from "@/components/compliance-tabs";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { listElections } from "@/domain/elections";
import { MANDATE_LABEL, SEATS, STATUS_LABEL, type StepState } from "@/domain/election-rules";
import { staffCandidates } from "@/domain/staff";
import { COLLEGES } from "@/domain/staff-rules";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

const STEP_TONE = { fait: "green", en_retard: "coral", a_venir: "sky" } as const;
const STEP_LABEL: Record<StepState, string> = { fait: "Fait", en_retard: "En retard", a_venir: "À venir" };
const MANDATE_TONE = { en_cours: "green", bientot: "amber", echu: "coral" } as const;

export default async function ElectionsPage() {
  await requireAccess("conformite");
  const [elections, people] = await Promise.all([listElections(), staffCandidates()]);
  return (
    <>
      <PageHeader eyebrow="Conformité" title="Élections du CSE" sub="Rétroplanning à partir de la date du premier tour, candidatures contrôlées, résultats, procès-verbal et mandats." />
      <ComplianceTabs current="elections" />
      <div className="grid gap-4">
        {elections.length === 0 && <p className="rounded-lg bg-slate px-3 py-2 text-slate-ink">Aucune élection enregistrée.</p>}
        {elections.map((e) => (
          <section key={e.id} aria-label={e.label} className="grid gap-4">
            <Block title={`${e.label} · premier tour le ${formatDate(e.firstRoundOn)}`}>
              <p className="mb-3 flex flex-wrap items-center gap-2"><Pill tone={e.status === "termine" ? "green" : e.status === "en_cours" ? "amber" : "sky"}>{STATUS_LABEL[e.status]}</Pill>
                {e.endOn && <span>Mandats jusqu’au {formatDate(e.endOn)} ({e.mandateYears} ans)</span>}</p>
              <DataTable plain head={["Étape", "Échéance", "État", "Action"]} empty="Aucune étape."
                rows={e.steps.map((s) => ({
                  key: s.id,
                  cells: [s.label, formatDate(s.dueOn), <Pill key="s" tone={STEP_TONE[s.state]}>{STEP_LABEL[s.state]}{s.doneOn ? ` le ${formatDate(s.doneOn)}` : ""}</Pill>,
                    s.doneOn ? (s.storedName ? <a key="a" className="text-green-ink underline" href={`/api/conformite/pv/${s.id}`}>{s.fileName}</a> : "") : e.status === "termine" ? "" : (
                      <ActionForm key="a" action="elections/completeStep" submit={s.kind === "pv" ? "Clôturer avec le PV" : "Clôturer"} size="sm" variant="outline" className="grid gap-2">
                        <input type="hidden" name="stepId" value={s.id} />
                        {(s.kind === "protocole" || s.kind === "pv") && <Field id={`file-${s.id}`} label={`Fichier (${s.kind === "pv" ? "PV, obligatoire" : "facultatif"})`} name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" />}
                        {s.kind === "pv" && <Field id={`proclaimed-${s.id}`} label="Date de proclamation" name="proclaimedOn" type="date" />}
                      </ActionForm>),
                  ],
                }))} />
              {e.status !== "termine" && !e.secondRoundOn && (
                <div className="mt-3"><ActionForm action="elections/secondRound" submit="Planifier un second tour" variant="outline" size="sm" className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="electionId" value={e.id} /><Field id={`second-${e.id}`} label="Date du second tour" name="secondRoundOn" type="date" required /></ActionForm></div>
              )}
            </Block>
            <Block title="Candidatures et résultats">
              <DataTable plain head={["Candidat", "Collège", "Liste", "Résultat", "Saisir"]} empty="Aucune candidature."
                rows={e.candidates.map((c) => ({
                  key: c.id,
                  cells: [c.name, COLLEGES[c.college as keyof typeof COLLEGES] ?? c.college, c.listName, c.outcome ? SEATS[c.outcome as keyof typeof SEATS] : "—",
                    e.status === "termine" ? "" : (
                      <ActionForm key="o" action="elections/outcome" submit="Enregistrer" size="sm" variant="outline" className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="candidateId" value={c.id} />
                        <SelectField id={`outcome-${c.id}`} label={`Résultat de ${c.name}`} name="outcome" options={Object.entries(SEATS)} />
                      </ActionForm>),
                  ],
                }))} />
              {e.status !== "termine" && (
                <div className="mt-3"><ActionForm action="elections/candidate" submit="Enregistrer la candidature">
                  <input type="hidden" name="electionId" value={e.id} />
                  <SelectField id={`candidate-${e.id}`} label="Candidat" name="userId" options={people.map((p) => [p.id, p.name])} />
                  <Field id={`list-${e.id}`} label="Liste" name="listName" placeholder="Liste libre" maxLength={80} />
                </ActionForm></div>
              )}
            </Block>
            {e.mandates.length > 0 && (
              <Block title="Élus et salariés protégés">
                <DataTable plain head={["Élu", "Collège", "Siège", "Mandat jusqu’au", "État", "Protégé jusqu’au"]} empty=""
                  rows={e.mandates.map((m) => ({ key: m.userId, cells: [m.name, COLLEGES[m.college as keyof typeof COLLEGES] ?? m.college, SEATS[m.seat], formatDate(m.endOn), <Pill key="s" tone={MANDATE_TONE[m.state]}>{MANDATE_LABEL[m.state]}</Pill>, formatDate(m.protectedUntil)] }))} />
              </Block>
            )}
          </section>
        ))}
        <Block title="Organiser une élection">
          <ActionForm action="elections/create" submit="Créer le calendrier électoral">
            <Field label="Intitulé" name="label" required maxLength={120} placeholder="Élections du CSE 2027" />
            <Field label="Premier tour" name="firstRoundOn" type="date" required />
            <Field label="Second tour (si déjà connu)" name="secondRoundOn" type="date" />
            <Field label="Durée du mandat (ans)" name="mandateYears" type="number" min={2} max={4} defaultValue={4} required />
          </ActionForm>
        </Block>
      </div>
    </>
  );
}
