import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { SolutionTabs } from "@/components/solution-tabs";
import { INCIDENT_STATUS } from "@/domain/follow-up";
import { formatDate } from "@/lib/format";
import { loadSignedDeal } from "../load";

export default async function SolutionIncidentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { file, id, follow } = await loadSignedDeal(params);
  const { deal } = file;
  return (
    <>
      <PageHeader eyebrow={`Affaire Solution · ${deal.code}`} title="Incidents" sub={`${deal.title} · suivi interne : le client n’y accède pas.`} />
      <SolutionTabs id={id} current="/incidents" />
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Incident", "Ouvert le", "Statut", ...(follow ? ["Suivi"] : [])]}
            empty="Aucun incident."
            rows={file.incidents.map((i) => ({
              key: i.id,
              cells: [
                <div key="t"><b>{i.title}</b>{i.plan && <p className="text-muted-foreground">{i.plan}</p>}</div>,
                formatDate(i.openedOn),
                <Pill key="s" tone={i.status === "clos" ? "green" : "amber"}>{INCIDENT_STATUS[i.status as keyof typeof INCIDENT_STATUS]}</Pill>,
                ...(follow ? [i.status === "clos" ? "—" : (
                  <ActionForm key={i.status} action="solution/followIncident" submit="Mettre à jour" className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="id" value={i.id} />
                    <select name="status" aria-label={`Statut de ${i.title}`} defaultValue={i.status} className="h-8 rounded-lg border border-input bg-card px-2 text-sm">
                      {Object.entries(INCIDENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <input name="plan" aria-label={`Plan d’actions de ${i.title}`} placeholder="Plan d’actions" className="h-8 w-44 rounded-lg border border-input bg-card px-2 text-sm" />
                  </ActionForm>
                )] : []),
              ],
            }))}
          />
        </Block>
        {follow && (
          <Block title="Déclarer un incident">
            <ActionForm action="solution/declareIncident" submit="Déclarer">
              <input type="hidden" name="dealId" value={deal.id} />
              <Field label="Description" name="title" required />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
