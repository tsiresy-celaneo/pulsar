import { asc, desc } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { CommissionTable } from "@/components/commission-table";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { commissionPlan, user as users } from "@/db/schema";
import { commissions } from "@/domain/commissions";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function PlansPage() {
  await requireAccess("plans-variable");
  const people = await db.select().from(users).orderBy(asc(users.name));
  const names = new Map(people.map((u) => [u.id, u.name]));
  const plans = await db.select().from(commissionPlan).orderBy(desc(commissionPlan.startDate));
  return (
    <>
      <PageHeader title="Plans et primes" sub="Commission acquise au paiement complet de la facture.">
        <FormDrawer trigger="Nouveau plan" title="Nouveau plan">
          <ActionForm action="plans-variable/add" submit="Créer le plan">
            <SelectField label="Bénéficiaire" name="userId" required empty="Choisir…" options={people.filter((u) => u.active && can(u, "ma-variable")).map((u) => [u.id, u.name])} />
            <Field label="À partir du" name="startDate" type="date" required />
            <Field label="Marge minimum par mission (%)" name="minMargin" type="number" min={0} step="0.1" defaultValue={15} />
            <Field label="Paliers « marge:taux »" name="tiers" defaultValue="0:4, 20:8" required />
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block title="Primes">
          <CommissionTable
            lines={await commissions()}
            showName
            action={(l) => (l.status === "acquise" ? (
              <ActionForm key="f" action="plans-variable/validate" submit="Valider la prime" className="flex flex-col gap-1"><input type="hidden" name="id" value={l.preInvoiceId} /></ActionForm>
            ) : "—")}
          />
        </Block>
        <Block title="Plans de commission">
          <DataTable
            head={["Bénéficiaire", "À partir du", "Marge minimum", "Paliers (marge : taux)"]}
            empty="Aucun plan."
            rows={plans.map((p) => ({ key: p.id, cells: [<b key="n">{names.get(p.userId)}</b>, formatDate(p.startDate), `${p.minMargin} %`, p.tiers.map((t) => `${t.from} % : ${t.rate} %`).join(" · ")] }))}
          />
        </Block>
      </div>
    </>
  );
}
