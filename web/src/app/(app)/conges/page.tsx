import { Block, DataTable } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { LEAVE_STATUS, type LeaveStatus } from "@/domain/leave-types";
import { teamLeaves } from "@/domain/leaves";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { LeaveDecision } from "./decision";

export default async function TeamLeaves() {
  const user = await requireAccess("conges");
  const rows = await teamLeaves(user);
  const backOffice = user.roles.some((r) => ["SA", "AD", "ADV"].includes(r));
  return (
    <>
      <PageHeader eyebrow="RH" title="Congés de l’équipe" />
      <Block>
        <DataTable
          head={["Salarié", "Type", "Du", "Au", "Statut", "PayFit", "Décision"]}
          empty="Aucune demande dans votre périmètre."
          rows={rows.map((l) => ({
            key: l.id,
            cells: [
              <b key="n">{l.name}</b>,
              l.typeLabel,
              formatDate(l.startDate),
              formatDate(l.endDate),
              <Pill key="s" tone={LEAVE_STATUS[l.status as LeaveStatus].tone}>{LEAVE_STATUS[l.status as LeaveStatus].label}</Pill>,
              l.reportedAt ? "Reporté" : l.status === "validee" ? "À reporter" : "—",
              <LeaveDecision key={`${l.id}-${l.status}-${!!l.reportedAt}`} id={l.id} name={l.name} status={l.status} canReport={backOffice && !l.reportedAt} />,
            ],
          }))}
        />
      </Block>
    </>
  );
}
