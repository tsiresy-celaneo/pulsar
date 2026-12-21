import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { LEAVE_STATUS, LEAVE_TYPES, type LeaveStatus, type LeaveType } from "@/domain/leave-types";
import { myLeaves } from "@/domain/leaves";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { ask } from "./actions";

export default async function MyLeaves() {
  const user = await requireAccess("mon-cra");
  const rows = await myLeaves(user.id);
  return (
    <>
      <PageHeader eyebrow="Mon espace" title="Mes congés et absences" sub="Les soldes restent dans PayFit." />
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Type", "Du", "Au", "Statut"]}
            empty="Aucune demande."
            rows={rows.map((l) => ({
              key: l.id,
              cells: [
                <b key="t">{LEAVE_TYPES[l.type as LeaveType]}</b>,
                formatDate(l.startDate),
                formatDate(l.endDate),
                <span key="s"><Pill tone={LEAVE_STATUS[l.status as LeaveStatus].tone}>{LEAVE_STATUS[l.status as LeaveStatus].label}</Pill>{l.refusalReason && <span className="block text-coral-ink">{l.refusalReason}</span>}</span>,
              ],
            }))}
          />
        </Block>
        <Block title="Nouvelle demande">
          <ActionForm action={ask} submit="Envoyer la demande">
            <SelectField label="Type" name="type" options={Object.entries(LEAVE_TYPES)} />
            <Field label="Arrêt de travail (maladie)" name="proof" type="file" accept=".pdf,.png,.jpg,.jpeg" />
            <Field label="Du" name="startDate" type="date" required />
            <Field label="Au" name="endDate" type="date" required />
          </ActionForm>
        </Block>
      </div>
    </>
  );
}
