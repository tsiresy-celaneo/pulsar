import { DataTable } from "@/components/data-table";
import { Pill } from "@/components/page-header";
import type { commissions } from "@/domain/commissions";
import { formatCents } from "@/lib/format";
import { monthLabel } from "@/lib/timesheet-status";

const STATUS = { potentielle: ["slate", "Potentielle"], theorique: ["sky", "Théorique"], acquise: ["teal", "Acquise"], validee: ["green", "Validée"] } as const;

type Line = Awaited<ReturnType<typeof commissions>>[number];

export function CommissionTable({ lines, showName, action }: { lines: Line[]; showName?: boolean; action?: (line: Line) => React.ReactNode }) {
  return (
    <DataTable
      head={[...(showName ? ["Bénéficiaire"] : []), "Mois", "Mission", "Taux de marge", "Taux de prime", "Prime brute", "Statut", ...(action ? ["Validation"] : [])]}
      empty="Aucune prime : il faut un plan et une mission facturable."
      rows={lines.map((l) => ({
        key: l.preInvoiceId,
        cells: [
          ...(showName ? [<b key="n">{l.name}</b>] : []),
          monthLabel(l.month),
          `${l.person} · ${l.company}`,
          l.marginRate === null ? "—" : `${l.marginRate.toLocaleString("fr-FR")} %`,
          `${l.rate.toLocaleString("fr-FR")} %`,
          formatCents(l.cents),
          <Pill key="s" tone={STATUS[l.status][0]}>{STATUS[l.status][1]}</Pill>,
          ...(action ? [action(l)] : []),
        ],
      }))}
    />
  );
}
