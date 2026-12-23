import { DataTable } from "@/components/data-table";
import { Pill } from "@/components/page-header";
import { CATEGORIES, netCents, overCap, type Category } from "@/domain/expense-rules";
import { formatCents, formatDate } from "@/lib/format";

const STATUS = { soumise: ["sky", "À valider"], validee: ["green", "Validée"], refusee: ["coral", "Refusée"], remboursee: ["teal", "Remboursée"] } as const;

type Row = { id: number; spentOn: string; category: string; ttcCents: number; vatCents: number; status: string; billable: boolean; refusalReason: string | null; storedName: string | null; name?: string };

export function ExpenseTable({ rows, action, hotelCapCents }: { rows: Row[]; action?: (row: Row) => React.ReactNode; hotelCapCents?: number }) {
  const named = rows.some((r) => r.name);
  return (
    <DataTable
      head={[...(named ? ["Personne"] : []), "Date", "Catégorie", "TTC", "HT", "Justificatif", "Statut", ...(action ? ["Décision"] : [])]}
      empty="Aucune dépense."
      rows={rows.map((e) => {
        const [tone, label] = STATUS[e.status as keyof typeof STATUS];
        return {
          key: e.id,
          cells: [
            ...(named ? [<b key="n">{e.name}</b>] : []),
            formatDate(e.spentOn),
            <span key="c">{CATEGORIES[e.category as Category].label}{e.billable && <span className="block text-muted-foreground">refacturable</span>}</span>,
            <span key="t">{formatCents(e.ttcCents)}{overCap(e, hotelCapCents) && <span className="block text-coral-ink">au-delà du plafond</span>}</span>,
            formatCents(netCents(e)),
            e.storedName ? <a key="j" className="text-green-ink underline" href={`/api/frais/${e.id}`}>Voir</a> : "—",
            <span key="s"><Pill tone={tone}>{label}</Pill>{e.refusalReason && <span className="block text-coral-ink">{e.refusalReason}</span>}</span>,
            ...(action ? [action(e)] : []),
          ],
        };
      })}
    />
  );
}
