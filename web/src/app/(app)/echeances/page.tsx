import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { listEmployees } from "@/domain/employees";
import { listDeadlines } from "@/domain/follow-up";
import { labelsOf, options } from "@/domain/referentials";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function DeadlinesPage() {
  const user = await requireAccess("echeances");
  const rows = await listDeadlines(user);
  const write = can(user, "echeances", "write");
  const typeLabel = await labelsOf("deadline_type");
  return (
    <>
      <PageHeader title="Échéances RH">
        {write && (
          <FormDrawer trigger="Nouvelle échéance" title="Nouvelle échéance">
            <ActionForm action="echeances/add" submit="Ajouter l’échéance">
              <SelectField label="Salarié" name="userId" options={(await listEmployees()).map((u) => [u.id, u.name])} />
              <SelectField label="Type" name="type" options={await options("deadline_type")} />
              <Field label="Date" name="dueOn" type="date" required />
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Salarié", "Échéance", "Date", "État", ...(write ? ["Action"] : [])]}
            empty="Aucune échéance."
            rows={rows.map((d) => ({
              key: d.id,
              cells: [
                <b key="n">{d.name}</b>, typeLabel(d.type), formatDate(d.dueOn),
                <Pill key="s" tone={d.doneOn ? "green" : d.overdue ? "coral" : "amber"}>{d.doneOn ? "Traitée" : d.overdue ? "Dépassée" : "À venir"}</Pill>,
                ...(write ? [d.doneOn ? "—" : <ActionForm key="f" action="echeances/done" submit="Marquer traitée" className="flex flex-col gap-1"><input type="hidden" name="id" value={d.id} /></ActionForm>] : []),
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
