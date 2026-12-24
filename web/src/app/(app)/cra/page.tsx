import { Block, DataTable } from "@/components/data-table";
import { MonthNav } from "@/components/month-nav";
import { PageHeader, Pill } from "@/components/page-header";
import { listContracts } from "@/domain/contract-list";
import { today } from "@/domain/contracts";
import { scopeOf, seesContract } from "@/domain/scope";
import { expectedDays, totalDays } from "@/domain/timesheet-rules";
import { latestSheet } from "@/domain/timesheets";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { SHEET_STATUS, type SheetStatus } from "@/lib/timesheet-status";
import { payfitIsStale } from "@/integrations/payfit";
import { Decisions } from "./decisions";

export default async function TimesheetBoard({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  const user = await requireAccess("cra-admin");
  const current = today().slice(0, 7);
  const asked = (await searchParams).mois ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(asked) && asked <= current ? asked : current;
  const scope = await scopeOf(user);
  const active = (await listContracts()).filter((c) => seesContract(scope, c) && c.status === "actif" && expectedDays(month, c.startDate, c.current.endDate).length > 0);
  const rows = await Promise.all(active.map(async (c) => ({ c, sheet: await latestSheet(c.id, month) })));
  const write = can(user, "cra-admin", "write");

  return (
    <>
      <PageHeader eyebrow="Activité" title="Tableau de bord CRA" sub="Les CRA sans anomalie sont contrôlés automatiquement.">
        <MonthNav path="/cra" month={month} current={current} />
      </PageHeader>
      {payfitIsStale() && (
        <p role="status" className="mb-4 rounded-lg bg-coral px-3 py-2 text-coral-ink">
          Données PayFit périmées : contrôle automatique des CRA suspendu.
        </p>
      )}
      <Block>
        <DataTable
          head={["Salarié", "Contrat", "Statut", "Jours", "Version", "Anomalie", ...(write ? ["Décision"] : [])]}
          empty="Aucune mission active ce mois-ci."
          rows={rows.map(({ c, sheet }) => {
            const status = sheet?.status as SheetStatus | undefined;
            return {
              key: c.id,
              cells: [
                <b key="p">{c.person}</b>,
                <span key="c" className="font-mono text-xs">{c.number}</span>,
                <Pill key="s" tone={status ? SHEET_STATUS[status].tone : "slate"}>{status ? SHEET_STATUS[status].label : "Non commencé"}</Pill>,
                sheet ? totalDays(sheet.days) : "—",
                sheet ? `v${sheet.version}` : "—",
                sheet?.anomalies.length ? <span key="a" className="text-coral-ink">{sheet.anomalies.join(" · ")}</span> : "—",
                ...(write ? [sheet ? <Decisions key={`${sheet.id}-${sheet.status}`} id={sheet.id} status={sheet.status} person={c.person} /> : "—"] : []),
              ],
            };
          })}
        />
      </Block>
    </>
  );
}
