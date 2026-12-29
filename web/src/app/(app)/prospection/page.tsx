import { asc } from "drizzle-orm";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { user as users } from "@/db/schema";
import { listStatus } from "@/domain/call-rules";
import { canAssignOthers, listsFor } from "@/domain/prospecting";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function CallListsPage() {
  const user = await requireAccess("prospection");
  const lists = await listsFor(user);
  const assignees = canAssignOthers(user)
    ? (await db.select().from(users).orderBy(asc(users.name))).filter((u) => u.active && can(u, "prospection", "write"))
    : [];
  return (
    <>
      <PageHeader title="Listes d’appels">
        <FormDrawer trigger="Importer une liste" title="Importer une liste">
          <ActionForm action="prospection/createList" submit="Créer la liste et importer">
            <Field label="Nom de la liste" name="name" required />
            <Field label="Fichier CSV" name="file" type="file" accept=".csv,text/csv" required />
            {assignees.length > 0 && <SelectField label="Affectée à" name="assigneeId" defaultValue={user.id} options={assignees.map((u) => [u.id, u.name])} />}
            <p className="col-span-full text-muted-foreground">Colonnes : first_name;last_name;job_title;company;siret;phone;email. Téléphone et société obligatoires.</p>
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Liste", "Affectée à", "Statut", "Appelés", "RDV"]}
            empty="Aucune liste."
            rows={lists.map((l) => ({
              key: l.id,
              cells: [
                <Link key="n" className="font-bold text-green-ink hover:underline" href={`/prospection/${l.id}`}>{l.name}</Link>,
                l.assignee ?? "—",
                <Pill key="s" tone="sky">{listStatus(l.prospects)}</Pill>,
                `${l.prospects.filter((p) => p.calls > 0).length} / ${l.prospects.length}`,
                l.prospects.filter((p) => p.outcome === "rdv").length,
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
