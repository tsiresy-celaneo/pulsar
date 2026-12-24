/** Marges par mission et par mois (RG-COUT-05 à 08, 10). */
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { adjustment, preInvoice, supplierContract, user } from "@/db/schema";
import { monthlyEmployerCost } from "@/integrations/payfit";
import { listContracts } from "./contract-list";
import { netCents } from "./expense-rules";
import { scopeOf, seesContract, type Viewer } from "./scope";
import { totalDays } from "./timesheet-rules";
import { latestSheet } from "./timesheets";

/** Marge brute = CA régie − coût direct − frais non refacturés. Les frais refacturés sont hors CA. */
export function margin(revenueCents: number, costCents: number, days: number) {
  const marginCents = revenueCents - costCents;
  return {
    marginCents,
    /** Arrondi à 0,01 point. */
    rate: revenueCents ? Math.round((marginCents / revenueCents) * 10_000) / 100 : null,
    perDayCents: days ? Math.round(marginCents / days) : null,
  };
}

export async function marginsFor(viewer: Viewer) {
  const scope = await scopeOf(viewer);
  return marginRows((await listContracts()).filter((c) => seesContract(scope, c)));
}

/** Toutes les missions : réservé aux calculs internes (variable). */
export const allMargins = async () => marginRows(await listContracts());

async function marginRows(contracts: Awaited<ReturnType<typeof listContracts>>) {
  if (!contracts.length) return [];
  const ids = contracts.map((c) => c.id);
  const invoices = await db.select().from(preInvoice).where(inArray(preInvoice.contractId, ids));
  const expenses = await db.query.expense.findMany({ where: (e, { and, inArray }) => and(inArray(e.contractId, ids), inArray(e.status, ["validee", "remboursee"])) });
  const adjustments = await db.select().from(adjustment).where(inArray(adjustment.contractId, ids));
  const rows = [];
  for (const invoice of invoices) {
    const c = contracts.find((x) => x.id === invoice.contractId)!;
    const sheet = await latestSheet(c.id, invoice.month);
    if (!sheet) continue;
    const days = totalDays(sheet.days);
    const [freelance] = await db.select().from(supplierContract).where(eq(supplierContract.contractId, c.id));
    let cost: number;
    if (freelance) cost = Math.round(days * freelance.buyRate * 100); // RG-COUT-08
    else {
      const [person] = await db.select().from(user).where(eq(user.id, c.consultantId!));
      cost = Math.round((await monthlyEmployerCost(person.email)) * 100);
    }
    const expenseCents = expenses.filter((e) => e.contractId === c.id && !e.billable && e.spentOn.startsWith(invoice.month)).reduce((s, e) => s + netCents(e), 0);
    cost += expenseCents;
    // CA du mois : ses lignes propres et ses corrections, pas les rattrapages d'autres mois.
    const own = invoice.lines.filter((l) => !l.label.startsWith("Rattrapage")).reduce((s, l) => s + l.amount, 0);
    const corrections = adjustments.filter((a) => a.contractId === c.id && a.sourceMonth === invoice.month).reduce((s, a) => s + a.amount, 0);
    const revenue = (own + corrections) * 100;
    rows.push({ key: invoice.id, month: invoice.month, person: c.person, company: c.company, contract: c.number, days, revenueCents: revenue, costCents: cost, expenseCents, freelance: !!freelance, ...margin(revenue, cost, days) });
  }
  return rows.sort((a, b) => b.month.localeCompare(a.month) || a.person.localeCompare(b.person));
}
