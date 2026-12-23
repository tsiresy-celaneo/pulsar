import { desc, eq, like, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { company, contact, deal, offer } from "@/db/schema";
import { audit } from "./audit";
import { today } from "./contracts";
import { DomainError } from "./errors";
import type { Viewer } from "./scope";
import { DISCOUNT_LIMIT, netAmount, nextStage, DEAL_STAGES, type DealStage } from "./solution-pipeline";

export async function createOffer(actorId: string, input: { name: string; floorPrice: number; targetPrice: number }) {
  const { floorPrice, targetPrice } = input;
  if (!input.name.trim() || !(floorPrice > 0) || !(targetPrice >= floorPrice)) throw new DomainError("Nom obligatoire ; le prix plancher ne dépasse pas le prix cible.");
  const [created] = await db.insert(offer).values({ name: input.name.trim(), floorPrice, targetPrice }).onConflictDoNothing().returning();
  if (!created) throw new DomainError("Cette offre existe déjà.");
  await audit(actorId, "create", `offer:${created.id}`);
  return created;
}

export type DealInput = { title: string; companyId: number; contactId: number; offerId: number | null; amount: number; discount: number; pain?: string };

async function checked(input: DealInput) {
  if (!input.title.trim()) throw new DomainError("L’intitulé est obligatoire.");
  if (!Number.isInteger(input.amount) || input.amount <= 0) throw new DomainError("Le montant est obligatoire.");
  if (!Number.isInteger(input.discount) || input.discount < 0 || input.discount >= 100) throw new DomainError("Remise invalide.");
  const [person] = await db.select().from(contact).where(eq(contact.id, input.contactId));
  if (!person || person.companyId !== input.companyId) throw new DomainError("Choisissez un contact de cette société.");
  if (input.offerId) {
    const [o] = await db.select().from(offer).where(eq(offer.id, input.offerId));
    if (!o || netAmount(input.amount, input.discount) < o.floorPrice) throw new DomainError("Montant sous le prix plancher de l’offre.");
  }
  return { ...input, title: input.title.trim(), pain: input.pain?.trim() || null };
}

export async function createDeal(actorId: string, input: DealInput) {
  const [created] = await db.insert(deal).values({ ...(await checked(input)), ownerId: actorId }).returning();
  await audit(actorId, "create", `deal:${created.id}`);
  return created;
}

const SEES_ALL = ["SA", "AD", "DD", "DLS", "AVS", "ADV"];
export const seesDeal = (viewer: Viewer, d: { ownerId: string }) => d.ownerId === viewer.id || viewer.roles.some((r) => SEES_ALL.includes(r));

export async function own(viewer: Viewer, id: number) {
  const [row] = await db.select().from(deal).where(eq(deal.id, id));
  if (!row || !seesDeal(viewer, row)) throw new DomainError("Cette affaire n’est pas dans votre périmètre.");
  return row;
}

export async function updateDeal(viewer: Viewer, id: number, input: DealInput) {
  const row = await own(viewer, id);
  if (row.stage === "signe" || row.stage === "perdu") throw new DomainError("Cette affaire est close.");
  const values = await checked(input);
  // Une remise modifiée repasse par la validation.
  await db.update(deal).set({ ...values, discountApprovedBy: values.discount === row.discount ? row.discountApprovedBy : null }).where(eq(deal.id, id));
  await audit(viewer.id, "update", `deal:${id}`);
}

export async function approveDiscount(viewer: Viewer, id: number) {
  if (!viewer.roles.some((r) => r === "DD" || r === "SA")) throw new DomainError("Seul le Directeur du développement valide une remise.");
  await own(viewer, id);
  await db.update(deal).set({ discountApprovedBy: viewer.id }).where(eq(deal.id, id));
  await audit(viewer.id, "approve_discount", `deal:${id}`);
}

/** D369 : « Faire avancer » d'une étape, avec les contrôles de sortie. */
export async function advanceDeal(viewer: Viewer, id: number) {
  const row = await own(viewer, id);
  const next = nextStage(row.stage as DealStage);
  if (!next) throw new DomainError("Cette affaire est close.");
  if (next === "proposition") {
    if (!row.pain) throw new DomainError("Documentez la douleur et l’enjeu client avant la proposition.");
    if (row.discount > DISCOUNT_LIMIT && !row.discountApprovedBy) throw new DomainError(`Remise de plus de ${DISCOUNT_LIMIT} % à faire valider.`);
  }
  if (next !== "signe") await db.update(deal).set({ stage: next }).where(eq(deal.id, id));
  else {
    // D68 : code affaire SOL-AAAA-NNNN, attribué à la signature et jamais réutilisé.
    await db.transaction(async (tx) => {
      const prefix = `SOL-${today().slice(0, 4)}-`;
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${prefix}))`);
      const [{ last }] = await tx.select({ last: max(deal.code) }).from(deal).where(like(deal.code, `${prefix}%`));
      const code = `${prefix}${String((last ? Number(last.slice(prefix.length)) : 0) + 1).padStart(4, "0")}`;
      await tx.update(deal).set({ stage: "signe", code, signedOn: today() }).where(eq(deal.id, id));
    });
  }
  await audit(viewer.id, "advance", `deal:${id}`, { to: DEAL_STAGES[next].label });
}

export async function loseDeal(viewer: Viewer, id: number, reason: string) {
  const row = await own(viewer, id);
  if (row.stage === "signe") throw new DomainError("Une affaire signée ne se perd plus.");
  if (!reason.trim()) throw new DomainError("Le motif de perte est obligatoire.");
  await db.update(deal).set({ stage: "perdu", lossReason: reason.trim() }).where(eq(deal.id, id));
  await audit(viewer.id, "lose", `deal:${id}`, { reason });
}

export async function listDeals(viewer: Viewer, id?: number) {
  const rows = await db.select({ deal, company: company.name, offer: offer.name }).from(deal)
    .innerJoin(company, eq(deal.companyId, company.id))
    .leftJoin(offer, eq(deal.offerId, offer.id))
    .where(id === undefined ? undefined : eq(deal.id, id))
    .orderBy(desc(deal.id));
  return rows.filter((r) => seesDeal(viewer, r.deal)).map(({ deal: d, company, offer }) => {
    const net = netAmount(d.amount, d.discount);
    return { ...d, company, offer, net, weighted: Math.round((net * DEAL_STAGES[d.stage as DealStage].probability) / 100) };
  });
}
