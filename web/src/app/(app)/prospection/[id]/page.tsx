import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { listStatus, OUTCOMES, queue, type Outcome } from "@/domain/call-rules";
import { callJournal, lemlistPushes, lemlistSequences } from "@/domain/call-journal";
import { listDetail } from "@/domain/prospecting";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function CallModePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("prospection");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const list = await listDetail(user, id);
  if (!list) notFound();
  const next = queue(list.prospects)[0];
  const journal = await callJournal(user, id);
  const { sequences, error: lemlistError } = await lemlistSequences();
  const pushes = await lemlistPushes(id);
  return (
    <>
      <PageHeader eyebrow="Mode appels" title={list.name} sub={`${listStatus(list.prospects)} · ${queue(list.prospects).length} à appeler`} />
      <div className="grid gap-4">
        {next ? (
          <section aria-label="Prochain appel">
            <Block title={`${next.firstName} ${next.lastName} · ${next.companyName}`}>
              <p className="mb-3 flex flex-wrap items-center gap-2">
                {next.urgent && <Pill tone="coral">URGENT</Pill>}
                {next.jobTitle && <span>{next.jobTitle}</span>}
                <a className="font-bold text-green-ink underline" href={`tel:${next.phone}`}>{next.phone}</a>
                {next.email && <a className="underline" href={`mailto:${next.email}`}>{next.email}</a>}
                {next.calls > 0 && <span className="text-muted-foreground">{next.calls} appel(s) · {OUTCOMES[next.outcome as Outcome].label}</span>}
              </p>
              {next.notes && <p className="mb-3 rounded-lg bg-muted px-3 py-2">{next.notes}</p>}
              <ActionForm key={`${next.id}-${next.calls}`} action="prospection/call" submit="Enregistrer l’issue">
                <input type="hidden" name="id" value={next.id} />
                <input type="hidden" name="listId" value={list.id} />
                <SelectField label="Issue de l’appel" name="outcome" required empty="Choisir…" options={Object.entries(OUTCOMES).map(([k, o]) => [k, `${o.label} (${o.again ? "à rappeler" : "clôture"})`])} />
                <Field label="Note" name="notes" />
              </ActionForm>
            </Block>
          </section>
        ) : (
          <Block><p className="py-4 text-center">Tous les prospects sont traités.</p></Block>
        )}
        <Block title="Prospects">
          <DataTable
            head={["Prospect", "Société", "Téléphone", "Issue", "Appels", "Priorité"]}
            empty=""
            rows={list.prospects.map((p) => ({
              key: p.id,
              cells: [
                <b key="n">{p.firstName} {p.lastName}</b>, p.companyName, p.phone,
                p.outcome ? OUTCOMES[p.outcome as Outcome].label : "Pas encore appelé",
                p.calls,
                <ActionForm key={`${p.urgent}`} action="prospection/urgent" submit={p.urgent ? "Retirer l’urgence" : "Marquer urgent"} className="flex flex-col gap-1">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="listId" value={list.id} />
                  <input type="hidden" name="urgent" value={String(!p.urgent)} />
                </ActionForm>,
              ],
            }))}
          />
        </Block>
        <Block title="Journal d’appels (Aircall)">
          <ActionForm action="prospection/importCalls" submit="Importer les appels Aircall" variant="outline" size="sm" className="mb-3 flex flex-col gap-1">
            <input type="hidden" name="listId" value={list.id} />
          </ActionForm>
          <DataTable
            head={["Date", "Prospect", "Sens", "Durée", "Décroché"]}
            empty="Aucun appel importé."
            rows={journal.map((j) => ({ key: j.id, cells: [`${formatDate(j.startedAt.slice(0, 10))} ${j.startedAt.slice(11, 16)}`, j.prospect, j.direction === "sortant" ? "Sortant" : "Entrant", `${Math.floor(j.durationSec / 60)} min ${String(j.durationSec % 60).padStart(2, "0")} s`, j.answered ? "Oui" : "Non"] }))}
          />
        </Block>
        <Block title="Séquence Lemlist">
          {lemlistError && <p role="alert" className="mb-3 rounded-lg bg-amber px-3 py-2 text-amber-ink">Lemlist : {lemlistError}</p>}
          <ActionForm action="prospection/pushSequence" submit="Ajouter la liste à la séquence" className="mb-3 grid gap-3 md:grid-cols-3">
            <input type="hidden" name="listId" value={list.id} />
            <SelectField label="Séquence Lemlist" name="sequenceId" required empty="Choisir…" options={sequences.map((s) => [s.id, s.name])} />
          </ActionForm>
          <DataTable head={["Date", "Séquence", "Ajoutés", "Ignorés (sans email)"]} empty="Aucun ajout à une séquence." rows={pushes.map((p) => ({ key: p.id, cells: [formatDate(p.createdAt.toISOString().slice(0, 10)), p.sequenceName, p.added, p.skipped] }))} />
        </Block>
      </div>
    </>
  );
}
