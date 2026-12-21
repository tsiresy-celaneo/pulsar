import { Block } from "@/components/data-table";
import { DecisionForm } from "@/components/decision-form";
import { ExpenseTable } from "@/components/expense-table";
import { PageHeader } from "@/components/page-header";
import { expensesToReview } from "@/domain/expenses";
import { requireAccess } from "@/lib/session";
import { decideLine } from "./actions";

export default async function ExpenseReview() {
  const user = await requireAccess("frais");
  return (
    <>
      <PageHeader eyebrow="Activité" title="Validation des frais" sub="Une seule validation, jamais par l’auteur." />
      <Block>
        <ExpenseTable
          rows={await expensesToReview(user)}
          action={(row) => (row.status === "soumise" ? <DecisionForm action={decideLine} id={row.id} subject={row.name!} /> : "—")}
        />
      </Block>
    </>
  );
}
