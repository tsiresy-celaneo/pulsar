import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { DealFields } from "@/components/deal-fields";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { SolutionTabs } from "@/components/solution-tabs";
import { listDeals } from "@/domain/deals";
import { DEAL_STAGES, DISCOUNT_LIMIT, nextStage, type DealStage } from "@/domain/solution-pipeline";
import { formatDate, formatEuros } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("solution");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [d] = await listDeals(user, id);
  if (!d) notFound();
  const write = can(user, "solution", "write");
  const next = nextStage(d.stage as DealStage);
  const pending = d.discount > DISCOUNT_LIMIT && !d.discountApprovedBy;
  return (
    <>
      <PageHeader eyebrow={`Affaire Solution${d.code ? ` · ${d.code}` : ""}`} title={d.title} sub={`${d.company} · ${formatEuros(d.net)} HT${d.signedOn ? ` · signée le ${formatDate(d.signedOn)}` : ""}`}>
        <Pill tone={DEAL_STAGES[d.stage as DealStage].tone}>{DEAL_STAGES[d.stage as DealStage].label}</Pill>
        {write && next && <ActionForm action="solution/advance" submit={`Passer à « ${DEAL_STAGES[next].label} »`} className="flex flex-col gap-1"><input type="hidden" name="id" value={d.id} /></ActionForm>}
        {pending && user.roles.some((r) => r === "DD" || r === "SA") && <ActionForm action="solution/approve" submit="Valider la remise" className="flex flex-col gap-1"><input type="hidden" name="id" value={d.id} /></ActionForm>}
      </PageHeader>
      {d.stage === "signe" && <SolutionTabs id={d.id} current="" />}
      <div className="grid gap-4">
        {d.lossReason && <p className="rounded-lg bg-coral px-3 py-2 text-coral-ink">Perdue : {d.lossReason}</p>}
        {pending && <p className="rounded-lg bg-amber px-3 py-2 text-amber-ink">Remise de {d.discount} % en attente de validation.</p>}
        {write && next ? (
          <>
            <Block title="Besoin, douleur et chiffrage">
              <ActionForm action="solution/saveDeal" submit="Enregistrer"><input type="hidden" name="id" value={d.id} /><DealFields deal={d} /></ActionForm>
            </Block>
            <Block title="Marquer perdue">
              <ActionForm action="solution/lose" submit="Marquer perdue" confirm="Marquer cette affaire comme perdue ?" className="grid gap-3 md:max-w-sm"><input type="hidden" name="id" value={d.id} /><Field label="Motif" name="reason" required /></ActionForm>
            </Block>
          </>
        ) : (
          <Block title="Douleur et enjeu client"><p>{d.pain ?? "Non documentée."}</p></Block>
        )}
      </div>
    </>
  );
}
