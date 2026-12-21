import { Block, DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { margin, marginsFor } from "@/domain/margins";
import { formatCents } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";

const percent = (rate: number | null) => (rate === null ? "—" : `${rate.toLocaleString("fr-FR")} %`);

export default async function MarginsPage() {
  const user = await requireAccess("marges");
  const rows = await marginsFor(user);
  const revenue = rows.reduce((s, r) => s + r.revenueCents, 0);
  const total = margin(revenue, rows.reduce((s, r) => s + r.costCents, 0), 0);
  return (
    <>
      <PageHeader eyebrow="Pilotage" title="Marges" sub={`CA ${formatCents(revenue)} HT · marge ${formatCents(total.marginCents)} (${percent(total.rate)}). Coûts PayFit simulés.`} />
      <Block>
        <DataTable
          head={["Mois", "Consultant", "Client", "Jours", "CA HT", "Coût direct", "Marge", "Taux", "Par jour"]}
          empty="Aucune marge : verrouillez un CRA."
          rows={rows.map((r) => ({
            key: r.key,
            cells: [monthLabel(r.month), <b key="p">{r.person}</b>, r.company, r.days.toLocaleString("fr-FR"), formatCents(r.revenueCents), formatCents(r.costCents), formatCents(r.marginCents), percent(r.rate), r.perDayCents === null ? "—" : formatCents(r.perDayCents)],
          }))}
        />
      </Block>
    </>
  );
}
