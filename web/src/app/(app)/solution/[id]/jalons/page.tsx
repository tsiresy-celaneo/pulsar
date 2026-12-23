import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { SolutionTabs } from "@/components/solution-tabs";
import { MILESTONE_STATUS, ttc, type MilestoneStatus } from "@/domain/solution-rules";
import { formatDate, formatEuros } from "@/lib/format";
import { loadSignedDeal } from "../load";

const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <div className="rounded-xl border bg-card p-4 shadow-card">
    <p className="text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">{label}</p>
    <p className="text-2xl font-extrabold tabular-nums">{value}</p>
    {sub && <p className="text-muted-foreground">{sub}</p>}
  </div>
);

const hidden = (id: number) => <input type="hidden" name="id" value={id} />;

export default async function MilestonesPage({ params }: { params: Promise<{ id: string }> }) {
  const { file, id, plan, follow, bill } = await loadSignedDeal(params);
  const { deal, summary, milestones } = file;
  return (
    <>
      <PageHeader eyebrow={`Affaire Solution · ${deal.code}`} title="Jalons et factures" sub={`${deal.title} · ${formatEuros(file.net)} HT`} />
      <SolutionTabs id={id} current="/jalons" />
      <div className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-4">
          <Stat label="Planifié HT" value={formatEuros(summary.planned)} sub={`sur ${formatEuros(summary.net)}`} />
          <Stat label="À facturer HT" value={formatEuros(summary.toInvoice)} />
          <Stat label="Facturé HT" value={formatEuros(summary.invoiced)} />
          <Stat label="À encaisser HT" value={formatEuros(summary.toCollect)} sub={`réglé ${formatEuros(summary.paid)}`} />
        </div>
        <Block title="Échéancier">
          <DataTable
            head={["Jalon", "Échéance", "Montant HT", "Statut", "Facture Pennylane", "Actions"]}
            empty="Aucun jalon planifié."
            rows={milestones.map((m) => ({
              key: m.id,
              cells: [
                <b key="l">{m.label}</b>,
                formatDate(m.dueOn),
                formatEuros(m.amount),
                <Pill key="s" tone={MILESTONE_STATUS[m.status as MilestoneStatus].tone}>{MILESTONE_STATUS[m.status as MilestoneStatus].label}</Pill>,
                m.invoice ? <div key="i"><p className="font-mono text-xs">{m.invoice.number}</p><p>{formatEuros(ttc(m.invoice.amount))} TTC · échéance {formatDate(m.invoice.dueOn)}{m.invoice.paidOn ? ` · réglée le ${formatDate(m.invoice.paidOn)}` : ""}</p></div> : "—",
                <div key="a" className="flex flex-wrap items-end gap-2">
                  {m.status === "prevu" && follow && <ActionForm action="solution/reachMilestone" submit="Marquer atteint" size="sm" variant="outline" className="flex">{hidden(m.id)}</ActionForm>}
                  {m.status === "prevu" && plan && <ActionForm action="solution/removeMilestone" submit="Supprimer" size="sm" variant="outline" confirm="Supprimer ce jalon ?" className="flex">{hidden(m.id)}</ActionForm>}
                  {m.status === "atteint" && bill && <ActionForm action="solution/issueInvoice" submit="Émettre la facture" size="sm" className="flex">{hidden(m.id)}</ActionForm>}
                  {m.status === "facture" && bill && (
                    <ActionForm action="solution/payInvoice" submit="Enregistrer le règlement" size="sm" className="flex flex-wrap items-end gap-2">
                      {hidden(m.id)}
                      <input type="date" name="paidOn" aria-label={`Date de règlement de ${m.label}`} required className="h-8 rounded-lg border border-input bg-card px-2 text-sm" />
                    </ActionForm>
                  )}
                </div>,
              ],
            }))}
          />
        </Block>
        {plan && (
          <Block title="Ajouter un jalon">
            <ActionForm action="solution/addMilestone" submit="Ajouter le jalon">
              <input type="hidden" name="dealId" value={deal.id} />
              <Field label="Intitulé du jalon" name="label" required />
              <Field label="Montant HT du jalon" name="amount" type="number" min={1} required />
              <Field label="Échéance" name="dueOn" type="date" required />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
