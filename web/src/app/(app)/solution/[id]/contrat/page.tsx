import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { SolutionTabs } from "@/components/solution-tabs";
import { forecastByYear, unsettled } from "@/domain/solution-rules";
import { formatDate, formatEuros } from "@/lib/format";
import { loadSignedDeal } from "../load";
import { listDeals } from "@/domain/deals";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div><dt className="text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">{label}</dt><dd>{children}</dd></div>
);

export default async function ContractSheetPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, file, id, plan } = await loadSignedDeal(params);
  const { deal, summary } = file;
  const [listed] = await listDeals(user, id);
  const open = unsettled(file.milestones);
  return (
    <>
      <PageHeader eyebrow={`Affaire Solution · ${deal.code}`} title="Fiche contrat" sub={`${listed.company} · signée le ${formatDate(deal.signedOn!)}`} />
      <SolutionTabs id={id} current="/contrat" />
      <div className="grid gap-4">
        <Block title="Contrat">
          <dl className="grid gap-3 md:grid-cols-3">
            <Row label="Offre">{listed.offer ?? "Autre"}</Row>
            <Row label="Montant vendu HT">{formatEuros(deal.amount)}</Row>
            <Row label="Remise">{deal.discount} %</Row>
            <Row label="Montant net HT">{formatEuros(file.net)}</Row>
            <Row label="Période">{deal.startOn ? formatDate(deal.startOn) : "—"} → {deal.endOn ? formatDate(deal.endOn) : "—"}</Row>
            <Row label="Délai de paiement">{deal.paymentDays} jours</Row>
            <Row label="Périmètre">{deal.scopeNote ?? "Non renseigné."}</Row>
            <Row label="Douleur et enjeu">{deal.pain ?? "Non documentée."}</Row>
          </dl>
        </Block>
        <Block title="Facturation prévisionnelle HT par année civile">
          <DataTable head={["Année", "Montant HT"]} empty="Aucun jalon planifié." rows={forecastByYear(file.milestones).map((y) => ({ key: y.year, cells: [y.year, formatEuros(y.amount)] }))} />
          <p className="mt-3 text-muted-foreground">
            Planifié {formatEuros(summary.planned)} sur {formatEuros(summary.net)} · facturé {formatEuros(summary.invoiced)} · réglé {formatEuros(summary.paid)}.
            {open.length > 0 && ` ${open.length} jalon(s) non réglé(s).`}
          </p>
        </Block>
        {plan && (
          <Block title="Modifier la fiche">
            <ActionForm action="solution/saveSheet" submit="Enregistrer la fiche">
              <input type="hidden" name="dealId" value={deal.id} />
              <Field label="Début du contrat" name="startOn" type="date" defaultValue={deal.startOn ?? ""} />
              <Field label="Fin du contrat" name="endOn" type="date" defaultValue={deal.endOn ?? ""} />
              <Field label="Délai de paiement (jours)" name="paymentDays" type="number" min={0} max={120} defaultValue={deal.paymentDays} required />
              <Field label="Périmètre" name="scopeNote" defaultValue={deal.scopeNote ?? ""} />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
