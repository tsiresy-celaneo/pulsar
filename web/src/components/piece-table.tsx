import { DataTable } from "@/components/data-table";
import { Pill } from "@/components/page-header";
import { PIECES, type Piece } from "@/domain/dossier-rules";
import { formatDate } from "@/lib/format";

const STATUS = { recue: ["sky", "À valider"], validee: ["green", "Validée"], refusee: ["coral", "Refusée"] } as const;

type Row = { id: number; type: string; status: string; issuedOn: string; expiresOn: string | null; fileName: string; refusalReason: string | null };

export function PieceTable({ rows, action }: { rows: Row[]; action?: (row: Row) => React.ReactNode }) {
  return (
    <DataTable
      head={["Pièce", "Fichier", "Établie le", "Expire le", "Statut", ...(action ? ["Décision"] : [])]}
      empty="Aucune pièce déposée."
      rows={rows.map((d) => {
        const [tone, label] = STATUS[d.status as keyof typeof STATUS];
        return {
          key: d.id,
          cells: [
            <b key="t">{PIECES[d.type as Piece]}</b>,
            <a key="f" className="text-green-ink underline" href={`/api/documents/${d.id}`}>{d.fileName}</a>,
            formatDate(d.issuedOn),
            d.expiresOn ? formatDate(d.expiresOn) : "—",
            <span key="s"><Pill tone={tone}>{label}</Pill>{d.refusalReason && <span className="block text-coral-ink">{d.refusalReason}</span>}</span>,
            ...(action ? [action(d)] : []),
          ],
        };
      })}
    />
  );
}

export function DossierState({ missing, waiverUntil }: { missing: string[]; waiverUntil: string | null }) {
  if (missing.length === 0) return <p><Pill tone="green">Dossier complet</Pill></p>;
  return (
    <div className={`rounded-lg px-3 py-2 ${waiverUntil ? "bg-amber text-amber-ink" : "bg-coral text-coral-ink"}`}>
      <b>{waiverUntil ? `Dossier incomplet, soumission autorisée jusqu’au ${formatDate(waiverUntil)}` : "Dossier incomplet : la soumission du CRA est bloquée"}</b>
      <ul className="list-disc pl-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
    </div>
  );
}
