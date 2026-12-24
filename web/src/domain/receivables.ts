import { and, asc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { company, contact, contract, payment, preInvoice, reminder } from "@/db/schema";
import { formatCents, formatDate } from "@/lib/format";
import { sendMail } from "@/integrations/email";
import { deferred } from "@/integrations/outbox";
import { connector } from "@/integrations/runner";
import { audit } from "./audit";
import { today } from "./contracts";
import { dunningLevels, getSettings } from "./settings";
import { daysBetween, dso, levelAt, paymentStatus } from "./dunning-rules";
import { DomainError } from "./errors";
import { assertOpen } from "./period-lock";

/** TVA à 20 % sur la prestation et les frais refacturés. */
const ttcCents = (amountHt: number) => Math.round(amountHt * 120);

/** Factures présentes dans Pennylane, avec leur encaissement. */
export async function listInvoices() {
  const rows = await db.select({ p: preInvoice, companyId: company.id, company: company.name, pausedUntil: company.dunningPausedUntil })
    .from(preInvoice)
    .innerJoin(contract, eq(preInvoice.contractId, contract.id))
    .innerJoin(company, eq(contract.companyId, company.id))
    .where(isNotNull(preInvoice.issuedOn))
    .orderBy(asc(preInvoice.dueOn), asc(preInvoice.id));
  const payments = await db.select().from(payment);
  const reminders = await db.select().from(reminder).orderBy(asc(reminder.id));
  return rows.map(({ p, ...client }) => {
    const own = payments.filter((x) => x.preInvoiceId === p.id);
    const total = ttcCents(p.pennylaneAmount!);
    const paid = own.reduce((s, x) => s + x.amountCents, 0);
    const status = paymentStatus(total, paid);
    return {
      id: p.id, number: p.pennylaneNumber!, issuedOn: p.issuedOn!, dueOn: p.dueOn!, ...client,
      totalCents: total, paidCents: paid, status, payments: own,
      lateDays: status === "soldee" ? 0 : Math.max(0, daysBetween(p.dueOn!, today())),
      lastReminder: reminders.filter((r) => r.preInvoiceId === p.id).at(-1) ?? null,
    };
  });
}

export async function recordPayment(actorId: string, id: number, paidOn: string, amountCents: number) {
  const invoice = (await listInvoices()).find((i) => i.id === id);
  if (!invoice) throw new DomainError("Facture introuvable.");
  if (!paidOn || paidOn > today()) throw new DomainError("La date d’encaissement ne peut pas être dans le futur.");
  // Un encaissement ne modifie pas un mois clôturé (comme tout autre écrit daté).
  await assertOpen(paidOn);
  if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents > invoice.totalCents - invoice.paidCents) {
    throw new DomainError("Le montant doit être positif et ne pas dépasser le solde.");
  }
  await db.insert(payment).values({ preInvoiceId: id, paidOn, amountCents });
  await audit(actorId, "payment", `pre_invoice:${id}`, { amountCents });
  // Encaissement signalé à Pennylane (rapprochement) ; une panne passe l'envoi « à renvoyer » sans annuler l'encaissement.
  const payload = { number: invoice.number, paidOn, amountCents };
  await deferred("pennylane", "registerPayment", { payload, ref: `pre_invoice:${id}`, actorId }, async (key) => {
    await connector("pennylane", `pre_invoice:${id}`).registerPayment({ ...payload, idempotencyKey: key });
  });
}

export async function pauseDunning(actorId: string, companyId: number, until: string, reason: string) {
  if (!until || until < today() || !reason.trim()) throw new DomainError("Une date à venir et un motif sont obligatoires.");
  await db.update(company).set({ dunningPausedUntil: until, dunningPauseReason: reason.trim() }).where(eq(company.id, companyId));
  await audit(actorId, "pause_dunning", `company:${companyId}`, { until, reason });
}

/** JOB-09 : envoie à chaque facture non soldée le palier atteint, une seule fois. La mise en demeure attend une validation. */
export async function runDunning() {
  const on = today();
  let sent = 0;
  const levels = dunningLevels(await getSettings());
  for (const invoice of await listInvoices()) {
    const level = levelAt(invoice.dueOn, on, levels);
    if (invoice.status === "soldee" || !level || level.key === "mise_en_demeure") continue;
    if (invoice.pausedUntil && invoice.pausedUntil >= on) continue;
    const [already] = await db.select().from(reminder).where(and(eq(reminder.preInvoiceId, invoice.id), eq(reminder.level, level.key)));
    if (already) continue;
    const [to] = await db.select().from(contact).where(and(eq(contact.companyId, invoice.companyId), isNotNull(contact.email))).orderBy(asc(contact.id)).limit(1);
    if (!to) continue;
    await sendMail({
      recipient: to.email!,
      subject: `Facture ${invoice.number} : ${level.label.toLowerCase()}`,
      body: `Solde de ${formatCents(invoice.totalCents - invoice.paidCents)} TTC, échéance du ${formatDate(invoice.dueOn)}.`,
      link: `${process.env.BETTER_AUTH_URL}/connexion`,
    });
    await db.insert(reminder).values({ preInvoiceId: invoice.id, level: level.key, sentOn: on });
    sent++;
  }
  return sent;
}

export async function receivablesSummary() {
  const invoices = await listInvoices();
  return {
    open: invoices.reduce((s, i) => s + i.totalCents - i.paidCents, 0),
    overdue: invoices.filter((i) => i.lateDays > 0).reduce((s, i) => s + i.totalCents - i.paidCents, 0),
    dso: dso(invoices.flatMap((i) => i.payments.map((p) => ({ issuedOn: i.issuedOn, paidOn: p.paidOn, amountCents: p.amountCents })))),
  };
}
