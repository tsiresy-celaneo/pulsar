import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { listContracts } from "@/domain/contract-list";
import { INCIDENT_STATUS, listIncidents } from "@/domain/follow-up";
import { scopeOf, seesContract } from "@/domain/scope";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function IncidentsPage() {
  const user = await requireAccess("incidents");
  const rows = await listIncidents(user);
  const scope = await scopeOf(user);
  const contracts = (await listContracts()).filter((c) => seesContract(scope, c));
  const write = can(user, "incidents", "write");
  return (
    <>
      <PageHeader title="Incidents qualité" sub="Suivi interne : le client n’y accède pas.">
        {write && contracts.length > 0 && (
          <FormDrawer trigger="Déclarer un incident" title="Déclarer un incident">
            <ActionForm action="incidents/declare" submit="Déclarer">
              <SelectField label="Mission" name="contractId" options={contracts.map((c) => [c.id, `${c.number} · ${c.person} · ${c.company}`])} />
              <Field label="Description" name="title" required />
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Incident", "Mission", "Ouvert le", "Statut", ...(write ? ["Suivi"] : [])]}
            empty="Aucun incident."
            rows={rows.map((i) => ({
              key: i.id,
              cells: [
                <div key="t"><b>{i.title}</b>{i.plan && <p className="text-muted-foreground">{i.plan}</p>}</div>,
                `${i.contract.person} · ${i.contract.company}`,
                formatDate(i.openedOn),
                <Pill key="s" tone={i.status === "clos" ? "green" : i.late ? "coral" : "amber"}>{INCIDENT_STATUS[i.status as keyof typeof INCIDENT_STATUS]}{i.late ? " · plus de 30 j" : ""}</Pill>,
                ...(write ? [i.status === "clos" ? "—" : (
                  <ActionForm key={`${i.status}`} action="incidents/follow" submit="Mettre à jour" className="flex flex-wrap items-end gap-2">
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
      </div>
    </>
  );
}
