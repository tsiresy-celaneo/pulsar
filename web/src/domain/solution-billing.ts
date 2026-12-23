/** Jalons de facturation, factures Pennylane simulées, incidents et fiche contrat d'une affaire Solution. */
import { asc, desc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import { deal, milestone, solutionIncident, solutionInvoice } from "@/db/schema";
import { IntegrationConfigError, IntegrationDisabledError } from "@/integrations/core";
import { deferred } from "@/integrations/outbox";
import { connector } from "@/integrations/runner";
import { audit } from "./audit";
import { today } from "./contracts";
import { own } from "./deals";
import { DomainError } from "./errors";
import { INCIDENT_STATUS } from "./follow-up";
import type { Viewer } from "./scope";
import { billingSummary, remainingToPlan, ttc } from "./solution-rules";
import { netAmount } from "./solution-pipeline";

async function signedDeal(viewer: Viewer, dealId: number) {
  const row = await own(viewer, dealId);
  if (row.stage !== "signe" || !row.code) throw new DomainError("Seule une affaire signée a des jalons de facturation.");
  return row as typeof row & { code: string };
}

async function milestoneOf(viewer: Viewer, id: number) {
  const [row] = await db.select().from(milestone).where(eq(milestone.id, id));
  if (!row) throw new DomainError("Jalon introuvable.");
  return { row, deal: await signedDeal(viewer, row.dealId) };
}

export async function addMilestone(viewer: Viewer, dealId: number, input: { label: string; amount: number; dueOn: string }) {
  const d = await signedDeal(viewer, dealId);
  if (!input.label.trim()) throw new DomainError("L’intitulé du jalon est obligatoire.");
  if (!Number.isInteger(input.amount) || input.amount <= 0) throw new DomainError("Le montant du jalon est obligatoire.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueOn)) throw new DomainError("La date d’échéance est obligatoire.");
  const created = await db.transaction(async (tx) => {
    // Sérialise les ajouts concurrents sur la même affaire.
    await tx.select().from(deal).where(eq(deal.id, dealId)).for("update");
    const existing = await tx.select().from(milestone).where(eq(milestone.dealId, dealId));
    if (input.amount > remainingToPlan(netAmount(d.amount, d.discount), existing)) throw new DomainError("Le total des jalons dépasse le montant de l’affaire.");
    return (await tx.insert(milestone).values({ dealId, label: input.label.trim(), amount: input.amount, dueOn: input.dueOn }).returning())[0];
  });
  await audit(viewer.id, "create", `milestone:${created.id}`);
  return created;
}

export async function removeMilestone(viewer: Viewer, id: number) {
  const { row } = await milestoneOf(viewer, id);
  if (row.status !== "prevu") throw new DomainError("Seul un jalon prévu se supprime.");
  await db.delete(milestone).where(and(eq(milestone.id, id), eq(milestone.status, "prevu")));
  await audit(viewer.id, "delete", `milestone:${id}`);
}

export async function reachMilestone(viewer: Viewer, id: number) {
  await milestoneOf(viewer, id);
  const [done] = await db.update(milestone).set({ status: "atteint", reachedOn: today() }).where(and(eq(milestone.id, id), eq(milestone.status, "prevu"))).returning();
  if (!done) throw new DomainError("Ce jalon est déjà atteint.");
  await audit(viewer.id, "reach", `milestone:${id}`);
}

/** D15 : la facture est émise dans Pennylane (simulé) ; Pulsar en garde le numéro. */
export async function issueInvoice(viewer: Viewer, id: number) {
  const { row, deal: d } = await milestoneOf(viewer, id);
  if (row.status !== "atteint") throw new DomainError("Seul un jalon atteint se facture.");
  let invoice;
  try {
    invoice = await connector("pennylane", `milestone:${id}`).emitInvoice({ milestoneId: id, dealCode: d.code, on: today(), paymentDays: d.paymentDays });
  } catch (error) {
    // Configuration manquante ou connecteur coupé : le motif est lisible. Une panne laisse le jalon « atteint », à refacturer plus tard.
    if (error instanceof IntegrationConfigError || error instanceof IntegrationDisabledError) throw new DomainError(error.message);
    throw new DomainError("Pennylane est indisponible : réessayez plus tard.");
  }
  await db.transaction(async (tx) => {
    const [moved] = await tx.update(milestone).set({ status: "facture" }).where(and(eq(milestone.id, id), eq(milestone.status, "atteint"))).returning();
    if (!moved) throw new DomainError("Ce jalon est déjà facturé.");
    await tx.insert(solutionInvoice).values({ milestoneId: id, ...invoice, amount: row.amount });
  });
  await audit(viewer.id, "invoice", `milestone:${id}`, { number: invoice.number });
}

export async function payInvoice(viewer: Viewer, id: number, paidOn: string) {
  const { row } = await milestoneOf(viewer, id);
  const [invoice] = await db.select().from(solutionInvoice).where(eq(solutionInvoice.milestoneId, id));
  if (row.status !== "facture" || !invoice) throw new DomainError("Ce jalon n’a pas de facture à régler.");
  if (!paidOn || paidOn > today() || paidOn < invoice.issuedOn) throw new DomainError("La date de règlement ne peut pas précéder la facture ni être dans le futur.");
  await db.transaction(async (tx) => {
    const [moved] = await tx.update(milestone).set({ status: "regle" }).where(and(eq(milestone.id, id), eq(milestone.status, "facture"))).returning();
    if (!moved) throw new DomainError("Cette facture est déjà réglée.");
    await tx.update(solutionInvoice).set({ paidOn }).where(eq(solutionInvoice.id, invoice.id));
  });
  await audit(viewer.id, "payment", `milestone:${id}`, { paidOn });
  // Encaissement et rapprochement chez Pennylane : une panne n'annule pas le règlement, l'envoi passe « à renvoyer ».
  const payload = { number: invoice.number, paidOn, amountCents: ttc(row.amount) * 100 };
  await deferred("pennylane", "registerPayment", { payload, ref: `milestone:${id}`, actorId: viewer.id }, async (key) => {
    await connector("pennylane", `milestone:${id}`).registerPayment({ ...payload, idempotencyKey: key });
  });
}

export type ContractSheet = { startOn: string; endOn: string; paymentDays: number; scopeNote: string };

export async function saveContractSheet(viewer: Viewer, dealId: number, input: ContractSheet) {
  await signedDeal(viewer, dealId);
  if (input.startOn && input.endOn && input.endOn < input.startOn) throw new DomainError("La fin ne peut pas précéder le début.");
  if (!Number.isInteger(input.paymentDays) || input.paymentDays < 0 || input.paymentDays > 120) throw new DomainError("Délai de paiement entre 0 et 120 jours.");
  await db.update(deal).set({ startOn: input.startOn || null, endOn: input.endOn || null, paymentDays: input.paymentDays, scopeNote: input.scopeNote.trim() || null }).where(eq(deal.id, dealId));
  await audit(viewer.id, "update", `deal:${dealId}`, { sheet: true });
}

export async function openSolutionIncident(viewer: Viewer, dealId: number, title: string) {
  await signedDeal(viewer, dealId);
  if (!title.trim()) throw new DomainError("Décrivez l’incident.");
  const [created] = await db.insert(solutionIncident).values({ dealId, title: title.trim(), openedOn: today() }).returning();
  await audit(viewer.id, "create", `solution_incident:${created.id}`);
  return created;
}

export async function updateSolutionIncident(viewer: Viewer, id: number, status: string, plan: string) {
  const [row] = await db.select().from(solutionIncident).where(eq(solutionIncident.id, id));
  if (!row) throw new DomainError("Incident introuvable.");
  await signedDeal(viewer, row.dealId);
  const ranks = Object.keys(INCIDENT_STATUS);
  if (!ranks.includes(status)) throw new DomainError("Statut inconnu.");
  if (ranks.indexOf(status) < ranks.indexOf(row.status)) throw new DomainError("Un incident ne revient pas en arrière.");
  if (status === "clos" && !(plan.trim() || row.plan)) throw new DomainError("Un plan d’actions est nécessaire avant la clôture.");
  await db.update(solutionIncident).set({ status, plan: plan.trim() || row.plan }).where(eq(solutionIncident.id, id));
  await audit(viewer.id, "status", `solution_incident:${id}`, { status });
}

/** Tout ce que la fiche d'une affaire affiche : jalons avec leur facture, synthèse, incidents. */
export async function dealFile(viewer: Viewer, dealId: number) {
  const d = await own(viewer, dealId);
  const rows = await db.select({ m: milestone, invoice: solutionInvoice }).from(milestone)
    .leftJoin(solutionInvoice, eq(solutionInvoice.milestoneId, milestone.id))
    .where(eq(milestone.dealId, dealId)).orderBy(asc(milestone.dueOn), asc(milestone.id));
  const milestones = rows.map(({ m, invoice }) => ({ ...m, invoice }));
  const net = netAmount(d.amount, d.discount);
  const incidents = await db.select().from(solutionIncident).where(eq(solutionIncident.dealId, dealId)).orderBy(desc(solutionIncident.id));
  return { deal: d, net, milestones, summary: billingSummary(net, milestones), incidents };
}
