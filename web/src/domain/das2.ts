import { and, between, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { purchaseOrder, supplier, supplierContract, thirdPartyPayment } from "@/db/schema";
import { audit } from "./audit";
import { today } from "./contracts";
import { aggregate, das2Date, das2Year, digits, ttcOf, type Payment } from "./das2-rules";
import { DomainError } from "./errors";
import { assertOpen } from "./period-lock";
import { assertActive, labelsOf } from "./referentials";
import { getSettings } from "./settings";

const inYear = (year: number) => between(thirdPartyPayment.paidOn, `${year}-01-01`, `${year}-12-31`);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function recordThirdPartyPayment(actorId: string, input: { beneficiary: string; siret: string; nature: string; paidOn: string; amountEuros: string; reference: string }) {
  const beneficiary = input.beneficiary.trim();
  if (!beneficiary || beneficiary.length > 120) throw new DomainError("Le bénéficiaire est obligatoire (120 caractères au plus).");
  const siret = digits(input.siret);
  if (siret && !/^\d{14}$/.test(siret)) throw new DomainError("SIRET : 14 chiffres, ou laissez vide.");
  await assertActive("das2_nature", input.nature, "Nature de versement inconnue.");
  if (!DATE.test(input.paidOn) || input.paidOn > today()) throw new DomainError("La date de versement ne peut pas être dans le futur.");
  await assertOpen(input.paidOn);
  const amountCents = Math.round(Number(input.amountEuros.trim().replace(",", ".")) * 100);
  if (!Number.isFinite(amountCents) || amountCents <= 0) throw new DomainError("Le montant TTC doit être positif.");
  const [created] = await db.insert(thirdPartyPayment).values({ beneficiary, siret: siret || null, nature: input.nature, paidOn: input.paidOn, amountCents, reference: input.reference.trim().slice(0, 120) || null, createdBy: actorId }).returning();
  await audit(actorId, "create", `third_party_payment:${created.id}`, { amountCents });
  return created;
}

/** Versements de l'année : règlements de freelances (bons payés, HT convertis en TTC) et saisies manuelles. */
export async function das2Payments(year: number): Promise<(Payment & { paidOn: string })[]> {
  const settings = await getSettings();
  const vat = settings["conformite.freelance_vat"];
  const [orders, manual] = await Promise.all([
    db.select({ o: purchaseOrder, s: supplier }).from(purchaseOrder).innerJoin(supplierContract, eq(supplierContract.contractId, purchaseOrder.contractId)).innerJoin(supplier, eq(supplier.id, supplierContract.supplierId))
      .where(and(isNotNull(purchaseOrder.paidOn), between(purchaseOrder.paidOn, `${year}-01-01`, `${year}-12-31`), isNotNull(purchaseOrder.invoiceCents))),
    db.select().from(thirdPartyPayment).where(inYear(year)),
  ]);
  return [
    ...orders.map((r) => ({ beneficiary: r.s.name, siret: r.s.siret, amountCents: ttcOf(r.o.invoiceCents!, vat), source: "freelance" as const, nature: "honoraires", paidOn: r.o.paidOn! })),
    ...manual.map((m) => ({ beneficiary: m.beneficiary, siret: m.siret, amountCents: m.amountCents, source: "manuel" as const, nature: m.nature, paidOn: m.paidOn })),
  ];
}

export async function das2Report(year: number) {
  const settings = await getSettings();
  const thresholdCents = Math.round(settings["conformite.das2_threshold"] * 100);
  const payments = await das2Payments(year);
  const lines = aggregate(payments, thresholdCents);
  const label = await labelsOf("das2_nature");
  return { year, thresholdCents, vatPercent: settings["conformite.freelance_vat"], generatedOn: das2Date(year), lines, declarable: lines.filter((l) => l.declarable), natureLabel: label, payments: payments.filter((p) => p.source === "manuel") };
}

export async function manualPayments(year: number) {
  return db.select().from(thirdPartyPayment).where(inYear(year)).orderBy(thirdPartyPayment.paidOn, thirdPartyPayment.id);
}

/** Ma journée : en décembre et jusqu'au 15 janvier, nombre de bénéficiaires à déclarer. */
export async function das2Alerts(on = today()) {
  const year = das2Year(on);
  if (year === null) return [];
  const { declarable, generatedOn } = await das2Report(year);
  return declarable.length ? [{ key: `das2-${year}`, title: `DAS2 ${year} : ${declarable.length} bénéficiaire(s) au-delà du seuil`, detail: `État à générer le ${generatedOn}.`, late: on >= generatedOn }] : [];
}
