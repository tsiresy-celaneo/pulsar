import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { DealFields } from "@/components/deal-fields";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { listDeals } from "@/domain/deals";
import { DEAL_STAGES, type DealStage } from "@/domain/solution-pipeline";
import { formatEuros } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function DealsPage() {
  const user = await requireAccess("solution");
  const deals = await listDeals(user);
  const open = deals.filter((d) => d.stage !== "signe" && d.stage !== "perdu");
  return (
    <>
      <PageHeader title="Affaires Solution" sub={`Pipeline ${formatEuros(open.reduce((s, d) => s + d.net, 0))} HT · pondéré ${formatEuros(open.reduce((s, d) => s + d.weighted, 0))}`}>
        {can(user, "solution", "write") && (
          <FormDrawer trigger="Nouvelle affaire" title="Nouvelle affaire">
            <ActionForm action="solution/addDeal" submit="Créer l’affaire"><DealFields /></ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Affaire", "Client", "Offre", "Étape", "Montant HT", "Pondéré HT"]}
            empty="Aucune affaire."
            rows={deals.map((d) => ({
              key: d.id,
              cells: [
                <div key="t"><Link className="font-bold text-green-ink hover:underline" href={`/solution/${d.id}`}>{d.title}</Link>{d.code && <p className="font-mono text-xs">{d.code}</p>}</div>,
                d.company, d.offer ?? "Autre",
                <Pill key="s" tone={DEAL_STAGES[d.stage as DealStage].tone}>{DEAL_STAGES[d.stage as DealStage].label}</Pill>,
                formatEuros(d.net), formatEuros(d.weighted),
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
