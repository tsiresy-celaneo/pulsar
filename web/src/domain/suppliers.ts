import { and, asc, desc, eq, isNull, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { company, contract, preInvoice, purchaseOrder, supplier, supplierContract, user, vigilance } from "@/db/schema";
import { formatCents } from "@/lib/format";
import { sendMail } from "@/integrations/email";
import { audit } from "./audit";
import { today } from "./contracts";
import { DomainError } from "./errors";
import { listInvoices } from "./receivables";

const digits = (s: string) => s.replace(/\s/g, "");

/** Clé IBAN (ISO 13616, modulo 97). */
export function validIban(iban: string) {
  const s = digits(iban).toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  let rest = 0;
  for (const c of s.slice(4) + s.slice(0, 4)) for (const d of String(parseInt(c, 36))) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}

export async function createSupplier(actorId: string, input: { name: string; siret: string; iban: string; userId: string }) {
  const siret = digits(input.siret);
  if (!input.name.trim()) throw new DomainError("La raison sociale est obligatoire.");
  if (!/^\d{14}$/.test(siret)) throw new DomainError("SIRET obligatoire (14 chiffres).");
  if (!validIban(input.iban)) throw new DomainError("IBAN invalide.");
  const [account] = await db.select().from(user).where(eq(user.id, input.userId));
  if (!account?.roles.includes("FRL")) throw new DomainError("Choisissez un compte Freelance.");
  const [created] = await db.insert(supplier)
    .values({ name: input.name.trim(), siret, iban: digits(input.iban).toUpperCase(), userId: input.userId })
    .onConflictDoNothing().returning();
  if (!created) throw new DomainError("Ce fournisseur existe déjà.");
  await audit(actorId, "create", `supplier:${created.id}`);
  return created;
}

export async function setSupplierContract(actorId: string, input: { contractId: number; supplierId: number; buyRate: number; payWhenPaid: boolean }) {
  if (!Number.isInteger(input.buyRate) || input.buyRate <= 0) throw new DomainError("Le tarif d’achat est obligatoire.");
  const [c] = await db.select().from(contract).where(eq(contract.id, input.contractId));
  const [s] = await db.select().from(supplier).where(eq(supplier.id, input.supplierId));
  if (!c || !s) throw new DomainError("Contrat ou fournisseur introuvable.");
  if (c.status !== "brouillon") throw new DomainError("Le contrat de mission est déjà actif.");
  await db.insert(supplierContract).values(input)
    .onConflictDoUpdate({ target: supplierContract.contractId, set: input });
  await audit(actorId, "supplier_contract", `contract:${input.contractId}`, { buyRate: input.buyRate });
}

export async function addVigilance(actorId: string, input: { supplierId: number; type: string; issuedOn: string; verificationCode: string }) {
  if (!["urssaf", "kbis"].includes(input.type)) throw new DomainError("Type de pièce inconnu.");
  if (!input.issuedOn || input.issuedOn > today()) throw new DomainError("La date d’émission ne peut pas être dans le futur.");
  // CA-185 : une attestation URSSAF se vérifie par son code de sécurité.
  const code = input.verificationCode.trim();
  if (input.type === "urssaf" && !code) throw new DomainError("Vérification d’authenticité requise : saisissez le code de sécurité.");
  await db.insert(vigilance).values({ ...input, verificationCode: code || null, verified: true });
  await audit(actorId, "vigilance", `supplier:${input.supplierId}`, { type: input.type });
}

const plusMonths = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
};

/** RG-DOC-06 : URSSAF et Kbis valables 3 mois. Retourne les pièces manquantes ou expirées. */
export async function vigilanceIssues(supplierId: number, on = today()) {
  const rows = await db.select().from(vigilance).where(eq(vigilance.supplierId, supplierId)).orderBy(desc(vigilance.issuedOn));
  return [["urssaf", "Attestation URSSAF"], ["kbis", "Kbis"]].flatMap(([type, label]) => {
    const current = rows.find((r) => r.type === type && r.verified);
    return current && plusMonths(current.issuedOn, 3) > on ? [] : [`${label} ${current ? "expirée" : "manquante"}`];
  });
}

/** Au verrouillage du relevé : bon à facturer envoyé au freelance (EM-46). */
export async function issuePurchaseOrder(contractId: number, month: string, days: number) {
  const [row] = await db.select({ terms: supplierContract, s: supplier, email: user.email }).from(supplierContract)
    .innerJoin(supplier, eq(supplierContract.supplierId, supplier.id))
    .innerJoin(user, eq(supplier.userId, user.id))
    .where(eq(supplierContract.contractId, contractId));
  if (!row) return;
  const earlier = and(eq(purchaseOrder.contractId, contractId), lt(purchaseOrder.month, month), ne(purchaseOrder.pendingDays, 0));
  const created = await db.transaction(async (tx) => {
    const carried = (await tx.select().from(purchaseOrder).where(earlier)).reduce((s, o) => s + o.pendingDays, 0);
    const total = days + carried;
    const [order] = await tx.insert(purchaseOrder).values({ contractId, month, days: total, amountCents: Math.round(total * row.terms.buyRate * 100) }).onConflictDoNothing().returning();
    if (order && carried) await tx.update(purchaseOrder).set({ pendingDays: 0 }).where(earlier);
    return order;
  });
  if (!created) return;
  const { amountCents } = created;
  await sendMail({
    recipient: row.email,
    subject: `Bon à facturer ${month}`,
    body: `${created.days} jour(s), ${formatCents(amountCents)} HT. Document non fiscal : ceci n’est pas une facture.`,
    link: `${process.env.BETTER_AUTH_URL}/mes-bons`,
  });
}

export async function listPurchaseOrders(userId?: string) {
  const rows = await db.select({ o: purchaseOrder, s: supplier, terms: supplierContract, number: contract.number, client: company.name })
    .from(purchaseOrder)
    .innerJoin(contract, eq(purchaseOrder.contractId, contract.id))
    .innerJoin(company, eq(contract.companyId, company.id))
    .innerJoin(supplierContract, eq(supplierContract.contractId, contract.id))
    .innerJoin(supplier, eq(supplierContract.supplierId, supplier.id))
    .where(userId ? eq(supplier.userId, userId) : undefined)
    .orderBy(desc(purchaseOrder.month), asc(purchaseOrder.id));
  const invoices = await listInvoices();
  const clientPaid = new Set((await db.select().from(preInvoice)).filter((p) => invoices.find((i) => i.id === p.id)?.status === "soldee").map((p) => `${p.contractId}:${p.month}`));
  return Promise.all(rows.map(async ({ o, s, terms, number, client }) => {
    const issues = await vigilanceIssues(s.id);
    const blockers: string[] = [];
    if (o.invoiceCents === null) blockers.push("Facture non reçue");
    else if (o.invoiceCents !== o.amountCents) blockers.push(`Écart de ${formatCents(o.invoiceCents - o.amountCents)}`);
    // RG-CONF-03 : la vigilance ne bloque que le virement.
    if (issues.length) blockers.push(`Ne pas faire le virement : ${issues.join(", ")}`);
    // RG-FAC-07 : payé quand payé.
    if (terms.payWhenPaid && !clientPaid.has(`${o.contractId}:${o.month}`)) blockers.push("En attente du règlement client");
    return { ...o, supplier: s.name, iban: s.iban, contract: number, client, blockers, payable: !o.paidOn && blockers.length === 0 };
  }));
}

/** Le freelance ne dépose que sur ses propres bons. */
export async function depositInvoice(userId: string, orderId: number, number: string, amountCents: number) {
  const order = (await listPurchaseOrders(userId)).find((o) => o.id === orderId);
  if (!order) throw new DomainError("Bon à facturer introuvable.");
  if (order.paidOn) throw new DomainError("Ce bon est déjà payé.");
  if (!number.trim() || !Number.isInteger(amountCents) || amountCents <= 0) throw new DomainError("Numéro et montant HT obligatoires.");
  await db.update(purchaseOrder).set({ invoiceNumber: number.trim(), invoiceCents: amountCents }).where(eq(purchaseOrder.id, orderId));
  await audit(userId, "deposit_invoice", `purchase_order:${orderId}`);
}

/** UC-24 : marque payées les lignes payables et retourne le lot de virements. */
export async function payBatch(actorId: string) {
  const payable = (await listPurchaseOrders()).filter((o) => o.payable);
  if (!payable.length) throw new DomainError("Aucune ligne payable.");
  const paid = [];
  for (const o of payable) {
    const [row] = await db.update(purchaseOrder).set({ paidOn: today() }).where(and(eq(purchaseOrder.id, o.id), isNull(purchaseOrder.paidOn))).returning();
    if (row) paid.push(o);
  }
  await audit(actorId, "sepa", "purchase_order", { ids: paid.map((o) => o.id) });
  return paid;
}

/** Correction d'un relevé verrouillé : bon encore sans facture → mis à jour ; sinon rattrapage sur le suivant. */
export async function correctPurchaseOrder(contractId: number, month: string, previousDays: number, days: number) {
  const [order] = await db.select().from(purchaseOrder).where(and(eq(purchaseOrder.contractId, contractId), eq(purchaseOrder.month, month)));
  const delta = days - previousDays;
  if (!order || !delta) return;
  if (order.invoiceNumber === null && !order.paidOn) {
    const total = order.days + delta;
    await db.update(purchaseOrder).set({ days: total, amountCents: Math.round((order.amountCents / order.days) * total) }).where(eq(purchaseOrder.id, order.id));
  } else {
    await db.update(purchaseOrder).set({ pendingDays: order.pendingDays + delta }).where(eq(purchaseOrder.id, order.id));
  }
}
