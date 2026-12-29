import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { listMeetings, MEETING_KINDS, MEETING_STATE_LABEL } from "@/domain/cse";
import { SEATS } from "@/domain/election-rules";
import { listElections } from "@/domain/elections";
import { COLLEGES } from "@/domain/staff-rules";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

const TONE = { a_venir: "sky", cr_a_deposer: "coral", cr_depose: "green" } as const;

/** Espace CSE : élus et RH. Ni données de paie ni donnée individuelle de salarié : réunions, ordres du jour, comptes rendus, composition. */
export default async function CsePage() {
  const user = await requireAccess("cse");
  const write = can(user, "cse", "write");
  const [meetings, elections] = await Promise.all([listMeetings(), listElections()]);
  const members = elections.find((e) => e.endOn)?.mandates ?? [];
  const link = (id: number, name: string) => <a className="text-green-ink underline" href={`/api/cse/minutes/${id}`}>{name}</a>;
  return (
    <>
      <PageHeader title="Espace CSE" sub="Réunions, ordres du jour, comptes rendus déposés. Réservé aux élus et à la RH.">
        {write && (
          <FormDrawer trigger="Planifier une réunion" title="Planifier une réunion">
          <ActionForm action="cse/create" submit="Planifier la réunion">
            <Field label="Date de la réunion" name="heldOn" type="date" required />
            <SelectField label="Type de réunion" name="kind" options={Object.entries(MEETING_KINDS)} />
            <Field label="Lieu" name="place" required maxLength={150} />
            <div className="grid content-start gap-1.5 md:col-span-2">
              <label htmlFor="agenda-new" className="text-sm font-medium">Ordre du jour *</label>
              <textarea id="agenda-new" name="agenda" required rows={4} maxLength={5000} className="rounded-lg border border-input bg-card p-2.5 text-sm" />
            </div>
          </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block title="Réunions">
          <DataTable head={["Date", "Type", "Lieu", "Ordre du jour", "État", "Compte rendu"]} empty="Aucune réunion planifiée."
            rows={meetings.map((m) => ({
              key: m.id,
              cells: [formatDate(m.heldOn), MEETING_KINDS[m.kind as keyof typeof MEETING_KINDS] ?? m.kind, m.place,
                <span key="a" className="whitespace-pre-line">{m.agenda}</span>,
                <Pill key="s" tone={TONE[m.state]}>{MEETING_STATE_LABEL[m.state]}</Pill>,
                <span key="c" className="grid gap-1">
                  {m.minutes ? link(m.minutes.id, m.minutes.fileName) : "—"}
                  {m.olderMinutes.length > 0 && <span className="text-xs text-muted-foreground">{m.olderMinutes.length} version(s) précédente(s)</span>}
                </span>],
            }))} />
        </Block>
        {write && meetings.some((m) => m.state === "cr_a_deposer" || m.state === "cr_depose") && (
          <Block title="Déposer un compte rendu">
            <ActionForm action="cse/minutes" submit="Déposer le compte rendu">
              <SelectField label="Réunion" name="id" options={meetings.filter((m) => m.state !== "a_venir").map((m) => [m.id, `${formatDate(m.heldOn)} · ${m.place}`])} />
              <Field label="Fichier (PDF, PNG, JPG · 15 Mo)" name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" required />
            </ActionForm>
          </Block>
        )}
        {write && meetings.some((m) => m.state === "a_venir") && (
              <Block title="Modifier un ordre du jour">
                {meetings.filter((m) => m.state === "a_venir").map((m) => (
                  <ActionForm key={m.id} action="cse/agenda" submit={`Enregistrer l’ordre du jour du ${formatDate(m.heldOn)}`} variant="outline" size="sm" className="mb-3 grid gap-2">
                    <input type="hidden" name="id" value={m.id} />
                    <label htmlFor={`agenda-${m.id}`} className="text-sm font-medium">Ordre du jour du {formatDate(m.heldOn)}</label>
                    <textarea id={`agenda-${m.id}`} name="agenda" required rows={3} maxLength={5000} defaultValue={m.agenda} className="rounded-lg border border-input bg-card p-2.5 text-sm" />
                  </ActionForm>
                ))}
              </Block>
        )}
        <Block title="Composition du CSE">
          <DataTable plain head={["Élu", "Collège", "Siège", "Mandat jusqu’au"]} empty="Aucun élu proclamé : voir Conformité › Élections."
            rows={members.map((m) => ({ key: m.userId, cells: [m.name, COLLEGES[m.college as keyof typeof COLLEGES] ?? m.college, SEATS[m.seat], formatDate(m.endOn)] }))} />
        </Block>
      </div>
    </>
  );
}
