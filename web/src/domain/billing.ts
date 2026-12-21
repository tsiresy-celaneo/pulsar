import { and, eq, isNull, lt } from "drizzle-orm";
import { db } from "@/db";
import { adjustment, preInvoice, type InvoiceLine } from "@/db/schema";
import { audit } from "./audit";
import { serviceLines, sumLines } from "./billing-rules";
import { listContracts } from "./contract-list";
import { consolidated } from "./contract-terms";
import { DomainError } from "./errors";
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
  const [created] = await tx.insert(preInvoice).values({ contractId, month, lines: all, total: sumLines(all).total, lostDays }).returning();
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
  if (!number.trim() || !Number.isInteger(amount)) throw new DomainError("Numéro et montant de la facture obligatoires.");
  const [row] = await db.select().from(preInvoice).where(eq(preInvoice.id, id));
  if (!row) throw new DomainError("Pré-facture introuvable.");
  const status = amount === row.total ? "facturee" : "ecart";
  await db.update(preInvoice).set({ status, pennylaneNumber: number.trim(), pennylaneAmount: amount }).where(eq(preInvoice.id, id));
  await audit(actorId, "reconcile", `pre_invoice:${id}`, { number, amount, status });
  return status;
}
