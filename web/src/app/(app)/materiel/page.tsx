import { asc } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { user as users } from "@/db/schema";
import { listEquipment } from "@/domain/follow-up";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function EquipmentPage() {
  await requireAccess("materiel");
  const rows = await listEquipment();
  const people = (await db.select().from(users).orderBy(asc(users.name))).filter((u) => u.active && !u.roles.includes("FRL"));
  return (
    <>
      <PageHeader title="Matériel" sub="Prêts et restitutions. Aucun don.">
        <FormDrawer trigger="Ajouter du matériel" title="Ajouter du matériel">
          <ActionForm action="materiel/add" submit="Ajouter">
            <Field label="Libellé" name="label" required />
            <Field label="Numéro de série" name="serialNumber" required />
            <Field label="Fin de garantie" name="warrantyUntil" type="date" />
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Matériel", "N° de série", "Garantie", "Détenteur", "Action"]}
            empty="Aucun matériel."
            rows={rows.map(({ item, holder }) => ({
              key: item.id,
              cells: [
                <b key="l">{item.label}</b>, <span key="s" className="font-mono">{item.serialNumber}</span>,
                item.warrantyUntil ? formatDate(item.warrantyUntil) : "—",
                holder ? `${holder} depuis le ${formatDate(item.lentOn!)}` : <Pill key="d" tone="green">Disponible</Pill>,
                <ActionForm key={`${item.holderId}`} action="materiel/lend" submit={item.holderId ? "Restituer" : "Prêter"} className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="id" value={item.id} />
                  {!item.holderId && (
                    <select name="holderId" aria-label={`Prêter ${item.label} à`} className="h-8 rounded-lg border border-input bg-card px-2 text-sm">
                      {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  )}
                </ActionForm>,
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
