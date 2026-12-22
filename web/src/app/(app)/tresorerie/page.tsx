import { Block, DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { treasury } from "@/domain/treasury";
import { formatCents } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";

export default async function TreasuryPage({ searchParams }: { searchParams: Promise<{ solde?: string }> }) {
  await requireAccess("tresorerie");
  const raw = Number(((await searchParams).solde ?? "0").replace(",", "."));
  const opening = Number.isFinite(raw) ? Math.round(raw * 100) : 0;
  const lines = await treasury(opening);
  return (
    <>
      <PageHeader eyebrow="Finance" title="Trésorerie prévisionnelle" sub="3 mois. Central : encaissement à l’échéance. Prudent : échéance plus le délai moyen d’encaissement. Coûts salariés simulés." />
      <div className="grid gap-4">
        <Block>
          <form className="flex max-w-sm items-end gap-2">
            <label className="grid gap-1.5 font-medium">Solde bancaire d’ouverture (€)<Input name="solde" defaultValue={opening / 100} inputMode="decimal" /></label>
            <Button variant="outline">Recalculer</Button>
          </form>
        </Block>
        <Block>
          <DataTable
            head={["Mois", "Encaissements", "Décaissements", "Solde central", "Solde prudent"]}
            empty=""
            rows={lines.map((l) => ({
              key: l.month,
              cells: [monthLabel(l.month), formatCents(l.inflow), formatCents(l.outflow), <b key="c" className={l.central < 0 ? "text-coral-ink" : ""}>{formatCents(l.central)}</b>, <b key="p" className={l.cautious < 0 ? "text-coral-ink" : ""}>{formatCents(l.cautious)}</b>],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
