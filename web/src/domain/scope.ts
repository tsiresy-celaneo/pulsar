/** Périmètre de visibilité (RG-SEC-02) : rôle + organigramme à la date du jour. */
import { and, eq, gt, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { contract, need, positioning, reporting } from "@/db/schema";
import { can } from "@/lib/permissions";
import { audit } from "./audit";
import { today } from "./contracts";
import { DomainError } from "./errors";

export type Viewer = { id: string; roles: readonly string[] };
export type Scope = { all: boolean; ids: Set<string> };

/** Direction, ADV et Delivery travaillent sur l'ensemble des dossiers. */
const SEES_ALL = ["SA", "AD", "DD", "ADV", "DL", "AV"];

const activeLinks = (on: string) =>
  db.select().from(reporting).where(and(lte(reporting.startDate, on), or(isNull(reporting.endDate), gt(reporting.endDate, on))));

/** La personne et toute son équipe, en cascade. */
export async function team(userId: string) {
  const links = await activeLinks(today());
  const ids = new Set([userId]);
  for (const id of ids) for (const link of links) if (link.managerId === id) ids.add(link.userId);
  return ids;
}

export async function scopeOf(viewer: Viewer): Promise<Scope> {
  if (viewer.roles.some((r) => SEES_ALL.includes(r))) return { all: true, ids: new Set() };
  return { all: false, ids: await team(viewer.id) };
}

export const seesNeed = (scope: Scope, need: { ownerId: string }) => scope.all || scope.ids.has(need.ownerId);

/** Par le commercial du besoin, ou par le consultant (manager opérationnel). */
export const seesContract = (scope: Scope, c: { ownerId: string; consultantId: string | null }) =>
  scope.all || scope.ids.has(c.ownerId) || (!!c.consultantId && scope.ids.has(c.consultantId));

const OUTSIDE = "Ce dossier n’est pas dans votre périmètre.";

export async function assertNeed(viewer: Viewer, needId: number) {
  const [row] = await db.select({ ownerId: need.ownerId }).from(need).where(eq(need.id, needId));
  if (!row || !seesNeed(await scopeOf(viewer), row)) throw new DomainError(OUTSIDE);
}

export async function assertPositioning(viewer: Viewer, positioningId: number) {
  const [row] = await db.select({ needId: positioning.needId }).from(positioning).where(eq(positioning.id, positioningId));
  if (!row) throw new DomainError(OUTSIDE);
  await assertNeed(viewer, row.needId);
}

export async function assertContract(viewer: Viewer, contractId: number) {
  const [row] = await db
    .select({ ownerId: need.ownerId, consultantId: contract.consultantId })
    .from(contract)
    .innerJoin(positioning, eq(contract.positioningId, positioning.id))
    .innerJoin(need, eq(positioning.needId, need.id))
    .where(eq(contract.id, contractId));
  if (!row || !seesContract(await scopeOf(viewer), row)) throw new DomainError(OUTSIDE);
}

/** Rattache une personne à son responsable à partir d'aujourd'hui ; l'historique est conservé. */
export async function setManager(actor: Viewer, userId: string, managerId: string | null) {
  if (!can(actor, "utilisateurs", "write")) throw new DomainError("Action réservée aux administrateurs.");
  if (managerId && (await team(userId)).has(managerId)) throw new DomainError("Rattachement circulaire.");
  const on = today();
  await db.transaction(async (tx) => {
    await tx.update(reporting).set({ endDate: on }).where(and(eq(reporting.userId, userId), isNull(reporting.endDate)));
    if (managerId) await tx.insert(reporting).values({ userId, managerId, startDate: on });
  });
  await audit(actor.id, "reporting", `user:${userId}`, { managerId });
}

/** ADV et direction pour tous ; manager et BU pour leur équipe ; commercial pour ses consultants. Jamais soi-même. */
export async function supervises(viewer: Viewer, userId: string) {
  if (viewer.id === userId) return false;
  if (viewer.roles.some((r) => ["SA", "AD", "DD", "ADV"].includes(r))) return true;
  if ((await team(viewer.id)).has(userId)) return true;
  const missions = await db.select({ ownerId: need.ownerId }).from(contract)
    .innerJoin(positioning, eq(contract.positioningId, positioning.id))
    .innerJoin(need, eq(positioning.needId, need.id))
    .where(eq(contract.consultantId, userId));
  return missions.some((m) => m.ownerId === viewer.id);
}
