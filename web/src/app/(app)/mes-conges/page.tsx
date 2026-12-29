import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { LEAVE_STATUS, type LeaveStatus } from "@/domain/leave-types";
import { labelsOf, options } from "@/domain/referentials";
import { myLeaves } from "@/domain/leaves";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function MyLeaves() {
  const user = await requireAccess("mon-cra");
  const rows = await myLeaves(user.id);
  const typeLabel = await labelsOf("leave_type");
  return (
    <>
      <PageHeader title="Mes congés et absences" sub="Les soldes restent dans PayFit.">
        <FormDrawer trigger="Nouvelle demande" title="Nouvelle demande">
          <ActionForm action="mes-conges/ask" submit="Envoyer la demande">
            <SelectField label="Type" name="type" options={await options("leave_type")} />
            <Field label="Arrêt de travail (maladie)" name="proof" type="file" accept=".pdf,.png,.jpg,.jpeg" />
            <Field label="Du" name="startDate" type="date" required />
            <Field label="Au" name="endDate" type="date" required />
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Type", "Du", "Au", "Statut"]}
            empty="Aucune demande."
            rows={rows.map((l) => ({
              key: l.id,
              cells: [
                <b key="t">{typeLabel(l.type)}</b>,
                formatDate(l.startDate),
                formatDate(l.endDate),
                <span key="s"><Pill tone={LEAVE_STATUS[l.status as LeaveStatus].tone}>{LEAVE_STATUS[l.status as LeaveStatus].label}</Pill>{l.refusalReason && <span className="block text-coral-ink">{l.refusalReason}</span>}</span>,
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
