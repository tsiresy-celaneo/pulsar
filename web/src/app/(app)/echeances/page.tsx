import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { listEmployees } from "@/domain/employees";
import { DEADLINES, listDeadlines } from "@/domain/follow-up";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { done, newDeadline } from "./actions";

export default async function DeadlinesPage() {
  const user = await requireAccess("echeances");
  const rows = await listDeadlines(user);
  const write = can(user, "echeances", "write");
  return (
    <>
      <PageHeader eyebrow="RH" title="Échéances RH" />
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Salarié", "Échéance", "Date", "État", ...(write ? ["Action"] : [])]}
            empty="Aucune échéance."
            rows={rows.map((d) => ({
              key: d.id,
              cells: [
                <b key="n">{d.name}</b>, DEADLINES[d.type as keyof typeof DEADLINES], formatDate(d.dueOn),
                <Pill key="s" tone={d.doneOn ? "green" : d.overdue ? "coral" : "amber"}>{d.doneOn ? "Traitée" : d.overdue ? "Dépassée" : "À venir"}</Pill>,
                ...(write ? [d.doneOn ? "—" : <ActionForm key="f" action={done} submit="Marquer traitée" className="flex flex-col gap-1"><input type="hidden" name="id" value={d.id} /></ActionForm>] : []),
              ],
            }))}
          />
        </Block>
        {write && (
          <Block title="Nouvelle échéance">
            <ActionForm action={newDeadline} submit="Ajouter l’échéance">
              <SelectField label="Salarié" name="userId" options={(await listEmployees()).map((u) => [u.id, u.name])} />
              <SelectField label="Type" name="type" options={Object.entries(DEADLINES)} />
              <Field label="Date" name="dueOn" type="date" required />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
