import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { MonthNav } from "@/components/month-nav";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { today } from "@/domain/contracts";
import { payrollRecap, pendingRectifications } from "@/domain/payroll";
import { formatCents } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";
import { enter, rectified } from "./actions";

export default async function PayrollPage({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  await requireAccess("paie");
  const current = today().slice(0, 7);
  const asked = (await searchParams).mois ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(asked) && asked <= current ? asked : current;
  const rows = await payrollRecap(month);
  const pending = await pendingRectifications();
  return (
    <>
      <PageHeader eyebrow="Activité" title="Éléments variables de paie" sub="À saisir à la main dans PayFit.">
        <MonthNav path="/paie" month={month} current={current} />
        <Button asChild variant="outline" size="sm"><a href={`/api/paie?mois=${month}`} download>Exporter en CSV</a></Button>
      </PageHeader>
      <div className="grid gap-4">
        {pending.length > 0 && (
          <Block title="Rectificatifs à faire">
            <DataTable
              head={["Salarié", "Mois", "Nature", "Écart", "Action"]}
              empty=""
              rows={pending.map(({ r, name }) => ({
                key: r.id,
                cells: [
                  <b key="n">{name}</b>,
                  monthLabel(r.month),
                  r.kind === "paie" ? "Paie (jours)" : "Titres-restaurant",
                  `${r.delta > 0 ? "+" : ""}${r.delta.toLocaleString("fr-FR")}`,
                  <ActionForm key="f" action={rectified} submit="Rectificatif fait" className="flex flex-col gap-1"><input type="hidden" name="id" value={r.id} /></ActionForm>,
                ],
              }))}
            />
          </Block>
        )}
        <Block>
          <DataTable
            head={["Salarié", "Jours CRA", "Absences", "Titres-restaurant", "Frais à rembourser", "Primes brutes", "PayFit"]}
            empty="Aucun salarié."
            rows={rows.map((r) => ({
              key: r.userId,
              cells: [
                <b key="n">{r.name}</b>,
                r.days === null ? <span key="d" className="text-muted-foreground">CRA non validé</span> : r.days.toLocaleString("fr-FR"),
                r.absences.toLocaleString("fr-FR"),
                r.vouchers,
                formatCents(r.expensesCents),
                formatCents(r.commissionCents),
                r.entered ? <Pill key="p" tone="green">Saisi</Pill> : r.days === null && r.needsSheet ? "—" : (
                  <ActionForm key={`${r.userId}-${month}`} action={enter} submit="Marquer saisi" className="flex flex-col gap-1">
                    <input type="hidden" name="userId" value={r.userId} />
                    <input type="hidden" name="month" value={month} />
                  </ActionForm>
                ),
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
