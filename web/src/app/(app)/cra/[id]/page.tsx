import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { DayGrid } from "@/components/day-grid";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { timesheet } from "@/db/schema";
import { sheetContext } from "@/domain/timesheets";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";
import { correct } from "../actions";

export default async function CorrectionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("cra-admin", "write");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [row] = await db.select().from(timesheet).where(eq(timesheet.id, id));
  if (!row || row.status !== "verrouille") notFound();
  const context = await sheetContext(row.contractId, row.month);
  return (
    <>
      <PageHeader eyebrow={`Correction · version ${row.version + 1}`} title={`${context.contract.person} · ${monthLabel(row.month)}`} sub="La version actuelle reste conservée." />
      <Block>
        <ActionForm action={correct} submit="Enregistrer la correction" className="grid gap-3">
          <input type="hidden" name="id" value={row.id} />
          <input type="hidden" name="month" value={row.month} />
          <DayGrid expected={context.expected} absences={context.absences} days={row.days} />
          <Field label="Motif de la correction" name="note" required />
        </ActionForm>
      </Block>
    </>
  );
}
