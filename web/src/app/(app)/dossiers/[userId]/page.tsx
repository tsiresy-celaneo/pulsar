import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { DossierState, PieceTable } from "@/components/piece-table";
import { db } from "@/db";
import { user } from "@/db/schema";
import { dossierOf } from "@/domain/dossiers";
import { isEmployee } from "@/domain/employees";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { nationality, waiver } from "../actions";
import { PieceDecision } from "../decision";

export default async function DossierPage({ params }: { params: Promise<{ userId: string }> }) {
  const actor = await requireAccess("dossiers");
  const [person] = await db.select().from(user).where(eq(user.id, (await params).userId));
  if (!person || !isEmployee(person)) notFound();
  const d = await dossierOf(person.id);
  const write = can(actor, "dossiers", "write");
  return (
    <>
      <PageHeader eyebrow="Dossier salarié" title={person.name} sub={`Nationalité : ${d.nationality}`} />
      <div className="grid gap-4">
        <DossierState missing={d.missing} waiverUntil={d.waiverUntil} />
        <Block title="Pièces">
          <PieceTable rows={d.versions} action={write ? (row) => (row.status === "recue" ? <PieceDecision id={row.id} userId={person.id} /> : "—") : undefined} />
        </Block>
        {write && (
          <Block title="Nationalité">
            <ActionForm action={nationality} submit="Enregistrer" className="grid gap-3 md:max-w-sm">
              <input type="hidden" name="userId" value={person.id} />
              <Field label="Nationalité (pays)" name="nationality" defaultValue={d.nationality} required />
            </ActionForm>
          </Block>
        )}
        {write && d.missing.length > 0 && (
          <Block title="Dérogation (60 jours maximum)">
            <ActionForm action={waiver} submit="Accorder la dérogation">
              <input type="hidden" name="userId" value={person.id} />
              <Field label="Jusqu’au" name="until" type="date" required />
              <Field label="Motif" name="reason" required />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
