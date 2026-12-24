import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import type { meetingReport } from "@/db/schema";
import { formatDate } from "@/lib/format";

/** Comptes rendus de réunion (Read AI) d'un besoin ou d'une société, avec le dépôt d'un nouveau. */
export function MeetingReports({ reports, action, owner, write }: { reports: (typeof meetingReport.$inferSelect)[]; action: string; owner: { name: string; value: number }; write: boolean }) {
  return (
    <Block title="Comptes rendus de réunion (Read AI)">
      {write && (
        <ActionForm action={action} submit="Déposer le compte rendu" className="mb-4 grid gap-3 md:grid-cols-3">
          <input type="hidden" name={owner.name} value={owner.value} />
          <Field label="Référence de la réunion Read AI" name="meetingRef" required />
        </ActionForm>
      )}
      {reports.length === 0 && <p className="text-muted-foreground">Aucun compte rendu déposé.</p>}
      <div className="grid gap-3">
        {reports.map((r) => (
          <article key={r.id} className="rounded-lg border border-border p-3">
            <h3 className="font-bold">{r.title} <span className="font-normal text-muted-foreground">· {formatDate(r.heldAt)} · réf. {r.meetingRef}</span></h3>
            <p className="my-1">{r.summary}</p>
            {r.actionItems.length > 0 && <ul className="list-disc pl-5">{r.actionItems.map((a) => <li key={a}>{a}</li>)}</ul>}
          </article>
        ))}
      </div>
    </Block>
  );
}
