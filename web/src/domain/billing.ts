import { and, eq, inArray, isNull, lt, lte } from "drizzle-orm";
import { db } from "@/db";
import { adjustment, company, contract, expense, preInvoice, type InvoiceLine } from "@/db/schema";
import { netCents } from "./expense-rules";
import { monthDays } from "@/lib/calendar";
import { audit } from "./audit";
import { today } from "./contracts";
import { dueDate, type Terms } from "./dunning-rules";
import { serviceLines, sumLines } from "./billing-rules";
import { listContracts } from "./contract-list";
import { consolidated } from "./contract-terms";
import { DomainError } from "./errors";
import { assertOpen } from "./period-lock";
import { splitAtCap, type Days } from "./timesheet-rules";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Lignes de prestation d'un CRA : TJM du jour, jours au-delà du plafond exclus (RG-ACT-05). */
export async function billableLines(contractId: number, days: Days, consumedBefore: number) {
  const [c] = await listContracts(contractId);
  if (!c) throw new DomainError("Contrat introuvable.");
  const { billable, excess } = splitAtCap(days, c.current.capDays, consumedBefore);
  return { lines: serviceLines(billable, (day) => consolidated(c, c.amendments, day).rate), excess };
}

const monthName = (month: string) => new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(new Date(`${month}-01`));

/** Créée au verrouillage du CRA. Pulsar n'émet aucune facture. */
export async function createPreInvoice(tx: Tx, contractId: number, month: string, lines: InvoiceLine[], lostDays: number) {
  const pending = await tx.select().from(adjustment)
    .where(and(eq(adjustment.contractId, contractId), isNull(adjustment.appliedTo), lt(adjustment.sourceMonth, month)))
    .orderBy(adjustment.id);
  const catchUp = pending.map((a) => ({
    label: `Rattrapage ${monthName(a.sourceMonth)} : ${a.days > 0 ? "+" : "−"}${Math.abs(a.days).toLocaleString("fr-FR")} jours`,
    days: a.days,
    rate: a.days ? Math.round(a.amount / a.days) : 0,
    amount: a.amount,
  }));
  const all = [...lines, ...catchUp];
  // RG-NDF-02 : frais refacturables validés, en sus du chiffre d'affaires.
  const billable = await tx.select().from(expense).where(and(
    eq(expense.contractId, contractId), eq(expense.billable, true), eq(expense.status, "validee"),
    isNull(expense.preInvoiceId), lte(expense.spentOn, monthDays(month).at(-1)!),
  ));
  const expensesCents = billable.reduce((s, e) => s + netCents(e), 0);
  const [created] = await tx.insert(preInvoice).values({ contractId, month, lines: all, total: sumLines(all).total, lostDays, expensesCents }).returning();
  if (billable.length) await tx.update(expense).set({ preInvoiceId: created.id }).where(inArray(expense.id, billable.map((e) => e.id)));
  for (const a of pending) await tx.update(adjustment).set({ appliedTo: created.id }).where(eq(adjustment.id, a.id));
  return created;
}

/** Après correction : écart entre ce qui est déjà facturé ou reporté pour le mois et la nouvelle version. */
export async function recordAdjustment(tx: Tx, contractId: number, month: string, lines: InvoiceLine[]) {
  const [invoice] = await tx.select().from(preInvoice).where(and(eq(preInvoice.contractId, contractId), eq(preInvoice.month, month)));
  if (!invoice) return;
  // Les lignes de rattrapage portées par cette pré-facture concernent d'autres mois.
  const own = sumLines(invoice.lines.filter((l) => !l.label.startsWith("Rattrapage")));
  const carried = await tx.select().from(adjustment).where(and(eq(adjustment.contractId, contractId), eq(adjustment.sourceMonth, month)));
  const next = sumLines(lines);
  const days = next.days - own.days - carried.reduce((s, a) => s + a.days, 0);
  const amount = next.total - own.total - carried.reduce((s, a) => s + a.amount, 0);
  if (days !== 0 || amount !== 0) await tx.insert(adjustment).values({ contractId, sourceMonth: month, days, amount });
}

/** Rapprochement avec la facture lue dans Pennylane (simulée). */
export async function reconcile(actorId: string, id: number, number: string, amount: number) {
  if (!number.trim() || !Number.isFinite(amount)) throw new DomainError("Numéro et montant de la facture obligatoires.");
  const [row] = await db.select().from(preInvoice).where(eq(preInvoice.id, id));
  if (!row) throw new DomainError("Pré-facture introuvable.");
  const status = Math.round(amount * 100) === expectedCents(row) ? "facturee" : "ecart";
  const [client] = await db.select({ days: company.paymentDays, terms: company.paymentTerms }).from(contract)
    .innerJoin(company, eq(contract.companyId, company.id)).where(eq(contract.id, row.contractId));
  const issuedOn = row.issuedOn ?? today();
  // Un mois clôturé ne se re-rapproche pas (le chiffre d'affaires du mois est figé).
  await assertOpen(issuedOn);
  await db.update(preInvoice).set({ status, pennylaneNumber: number.trim(), pennylaneAmount: amount, issuedOn, dueOn: dueDate(issuedOn, client.days, client.terms as Terms) }).where(eq(preInvoice.id, id));
  await audit(actorId, "reconcile", `pre_invoice:${id}`, { number, amount, status });
  return status;
}

/** Montant attendu dans Pennylane : prestation et frais refacturés. */
export const expectedCents = (p: { total: number; expensesCents: number }) => p.total * 100 + p.expensesCents;
