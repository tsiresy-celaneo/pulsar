import { asc } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { offer } from "@/db/schema";
import { formatEuros } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function OffersPage() {
  const user = await requireAccess("solution");
  const offers = await db.select().from(offer).orderBy(asc(offer.name));
  return (
    <>
      <PageHeader title="Catalogue d’offres">
        {user.roles.some((r) => r === "DD" || r === "AD" || r === "SA") && (
          <FormDrawer trigger="Nouvelle offre" title="Nouvelle offre">
            <ActionForm action="solution/addOffer" submit="Ajouter l’offre">
              <Field label="Nom" name="name" required />
              <Field label="Prix plancher (€ HT)" name="floorPrice" type="number" min={1} required />
              <Field label="Prix cible (€ HT)" name="targetPrice" type="number" min={1} required />
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable head={["Offre", "Prix plancher HT", "Prix cible HT"]} empty="Aucune offre." rows={offers.map((o) => ({ key: o.id, cells: [<b key="n">{o.name}</b>, formatEuros(o.floorPrice), formatEuros(o.targetPrice)] }))} />
        </Block>
      </div>
    </>
  );
}
