import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { commission, commissionPlan, need, positioning, preInvoice, contract, user } from "@/db/schema";
import { audit } from "./audit";
import { commissionCents, parseTiers } from "./commission-rules";
import { DomainError } from "./errors";
import { allMargins } from "./margins";
import { listInvoices } from "./receivables";
import type { Viewer } from "./scope";

export async function createPlan(actorId: string, input: { userId: string; startDate: string; minMargin: number; tiers: string }) {
  const tiers = parseTiers(input.tiers);
  if (!input.userId || !input.startDate) throw new DomainError("Bénéficiaire et date de début obligatoires.");
  if (!tiers) throw new DomainError("Barème attendu sous la forme « 0:4, 20:8 » (marge : taux).");
  if (!(input.minMargin >= 0)) throw new DomainError("Marge minimum invalide.");
  await db.insert(commissionPlan).values({ userId: input.userId, startDate: input.startDate, minMargin: input.minMargin, tiers });
  await audit(actorId, "create", "commission_plan", { userId: input.userId });
}

/**
 * Une ligne par facture : potentielle → théorique (facturée) → acquise (soldée, RG-VAR-05) → validée.
 * Le plan applicable est celui en vigueur à la date d'émission de la facture (RG-VAR-15).
 */
export async function commissions(userId?: string) {
  const margins = await allMargins();
  const owners = new Map(
    (await db.select({ invoice: preInvoice.id, owner: need.ownerId }).from(preInvoice)
      .innerJoin(contract, eq(preInvoice.contractId, contract.id))
      .innerJoin(positioning, eq(contract.positioningId, positioning.id))
      .innerJoin(need, eq(positioning.needId, need.id))).map((r) => [r.invoice, r.owner]),
  );
  const invoices = new Map((await listInvoices()).map((i) => [i.id, i]));
  const plans = await db.select().from(commissionPlan).orderBy(asc(commissionPlan.startDate), asc(commissionPlan.id));
  const validated = new Map((await db.select().from(commission)).map((c) => [c.preInvoiceId, c]));
  const names = new Map((await db.select().from(user)).map((u) => [u.id, u.name]));
  return margins.flatMap((m) => {
    const owner = owners.get(m.key)!;
    if (userId && owner !== userId) return [];
    const invoice = invoices.get(m.key);
    const on = invoice?.issuedOn ?? `${m.month}-28`;
    const plan = plans.filter((p) => p.userId === owner && p.startDate <= on).at(-1);
    if (!plan) return [];
    const frozen = validated.get(m.key);
    const computed = commissionCents(m.marginCents, m.rate, plan);
    const status = frozen ? "validee" : !invoice ? "potentielle" : invoice.status === "soldee" ? "acquise" : "theorique";
    return [{ preInvoiceId: m.key, userId: owner, name: names.get(owner) ?? "—", month: m.month, company: m.company, person: m.person, marginRate: m.rate, rate: computed.rate, cents: frozen?.amountCents ?? computed.cents, status: status as "potentielle" | "theorique" | "acquise" | "validee" }];
  });
}

export async function validateCommission(viewer: Viewer, preInvoiceId: number) {
  if (!viewer.roles.some((r) => r === "AD" || r === "SA")) throw new DomainError("Une prime est validée par un administrateur.");
  const line = (await commissions()).find((c) => c.preInvoiceId === preInvoiceId);
  if (!line || line.status !== "acquise") throw new DomainError("Seule une prime acquise se valide.");
  if (line.userId === viewer.id) throw new DomainError("Une autre personne doit valider votre prime.");
  await db.insert(commission).values({ preInvoiceId, userId: line.userId, amountCents: line.cents, validatedBy: viewer.id }).onConflictDoNothing();
  await audit(viewer.id, "validate", `commission:${preInvoiceId}`, { cents: line.cents });
}
