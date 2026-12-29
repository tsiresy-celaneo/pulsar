import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { ExpenseTable } from "@/components/expense-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader } from "@/components/page-header";
import { CATEGORIES } from "@/domain/expense-rules";
import { myExpenses } from "@/domain/expenses";
import { getSettings, hotelCapCents } from "@/domain/settings";
import { requireAccess } from "@/lib/session";

export default async function MyExpenses() {
  const user = await requireAccess("mon-cra");
  return (
    <>
      <PageHeader title="Mes frais" sub="Un justificatif par dépense. Les indemnités kilométriques sont calculées.">
        <FormDrawer trigger="Nouvelle dépense" title="Nouvelle dépense">
          <ActionForm action="mes-frais/declare" submit="Déclarer la dépense">
            <Field label="Date" name="spentOn" type="date" required />
            <SelectField label="Catégorie" name="category" options={Object.entries(CATEGORIES).map(([k, v]) => [k, v.label])} />
            <Field label="Montant TTC (€)" name="ttc" inputMode="decimal" />
            <Field label="Dont TVA (€)" name="vat" inputMode="decimal" />
            <Field label="Kilomètres (indemnités)" name="km" type="number" min={1} />
            <Field label="Puissance fiscale (CV)" name="power" type="number" min={1} />
            <Field label="Justificatif (PDF, PNG, JPG)" name="proof" type="file" accept=".pdf,.png,.jpg,.jpeg" />
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block><ExpenseTable rows={await myExpenses(user.id)} hotelCapCents={hotelCapCents(await getSettings())} /></Block>
      </div>
    </>
  );
}
