/** Messagerie interne : fils entre utilisateurs, visibles de leurs seuls participants. */
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { contract, thread, threadMessage, threadParticipant, user } from "@/db/schema";
import { can } from "@/lib/permissions";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { needRef } from "./needs";
import { assertContract, assertNeed, type Viewer } from "./scope";

export const MAX_SUBJECT = 150;
export const MAX_BODY = 5000;

export const ENTITY_TYPES = { besoin: "Besoin", contrat: "Contrat", candidat: "Candidat" } as const;
export type EntityType = keyof typeof ENTITY_TYPES;
export const entityHref = (type: string, id: number) => `/${type === "besoin" ? "besoins" : type === "contrat" ? "contrats" : "candidats"}/${id}`;

/** Un freelance n'a pas de messagerie interne (RG-CONF-01) ; un compte fermé non plus. */
const canReceive = (u: { roles: string[]; active: boolean }) => u.active && !u.roles.includes("FRL");

export async function recipients(excludeId: string) {
  const rows = await db.select({ id: user.id, name: user.name, roles: user.roles, active: user.active }).from(user).where(ne(user.id, excludeId)).orderBy(user.name);
  return rows.filter(canReceive).map((u) => ({ id: u.id, name: u.name }));
}

/** Le lien n'est posé que vers une entité que l'auteur voit lui-même (droit + périmètre). */
async function assertEntity(viewer: Viewer, type: string, id: number) {
  const refused = "Vous ne pouvez pas lier cet élément.";
  if (type === "besoin") {
    if (!can(viewer, "besoins")) throw new DomainError(refused);
    await assertNeed(viewer, id);
  } else if (type === "contrat") {
    if (!can(viewer, "contrats")) throw new DomainError(refused);
    await assertContract(viewer, id);
  } else if (type === "candidat") {
    if (!can(viewer, "candidats") || !(await db.query.candidate.findFirst({ where: (c, { eq }) => eq(c.id, id) }))) throw new DomainError(refused);
  } else throw new DomainError("Type de lien inconnu.");
}

export async function createThread(author: Viewer, input: { subject: string; recipientIds: string[]; body: string; entityType?: string; entityId?: number }) {
  const subject = input.subject.trim();
  const body = input.body.trim();
  if (!subject) throw new DomainError("Le sujet est obligatoire.");
  if (subject.length > MAX_SUBJECT) throw new DomainError(`Sujet trop long (${MAX_SUBJECT} caractères maximum).`);
  if (!body) throw new DomainError("Le message est vide.");
  if (body.length > MAX_BODY) throw new DomainError(`Message trop long (${MAX_BODY} caractères maximum).`);
  const ids = [...new Set(input.recipientIds)].filter((id) => id !== author.id);
  if (ids.length === 0) throw new DomainError("Choisissez au moins un destinataire.");
  const people = await db.select().from(user).where(inArray(user.id, ids));
  if (people.length !== ids.length || !people.every(canReceive)) throw new DomainError("Destinataire inconnu ou sans messagerie.");
  const linked = !!input.entityType;
  if (linked) {
    if (!input.entityId || !Number.isInteger(input.entityId)) throw new DomainError("Choisissez l’élément à lier.");
    await assertEntity(author, input.entityType!, input.entityId);
  }
  const created = await db.transaction(async (tx) => {
    const [t] = await tx.insert(thread).values({ subject, createdBy: author.id, entityType: linked ? input.entityType! : null, entityId: linked ? input.entityId! : null }).returning();
    const [m] = await tx.insert(threadMessage).values({ threadId: t.id, authorId: author.id, body }).returning();
    await tx.insert(threadParticipant).values([{ threadId: t.id, userId: author.id, lastReadId: m.id }, ...ids.map((userId) => ({ threadId: t.id, userId }))]);
    return t;
  });
  await audit(author.id, "create", `thread:${created.id}`, { recipients: ids.length, entity: linked ? `${input.entityType}:${input.entityId}` : null });
  return created;
}

export async function assertParticipant(viewerId: string, threadId: number) {
  const [row] = await db.select().from(threadParticipant).where(and(eq(threadParticipant.threadId, threadId), eq(threadParticipant.userId, viewerId)));
  // Même message pour un fil inexistant et un fil étranger : rien ne se devine.
  if (!row) throw new DomainError("Fil introuvable.");
}

export async function reply(author: Viewer, threadId: number, rawBody: string) {
  await assertParticipant(author.id, threadId);
  const body = rawBody.trim();
  if (!body) throw new DomainError("Le message est vide.");
  if (body.length > MAX_BODY) throw new DomainError(`Message trop long (${MAX_BODY} caractères maximum).`);
  await db.transaction(async (tx) => {
    const [m] = await tx.insert(threadMessage).values({ threadId, authorId: author.id, body }).returning();
    await tx.update(threadParticipant).set({ lastReadId: m.id }).where(and(eq(threadParticipant.threadId, threadId), eq(threadParticipant.userId, author.id)));
  });
}

/** Mes fils, du plus récent au plus ancien, avec le nombre de messages non lus. */
export async function listThreads(viewer: Viewer) {
  const rows = await db.select({
    id: thread.id, subject: thread.subject,
    lastAt: sql<Date>`(select max(m.created_at) from thread_message m where m.thread_id = ${thread.id})`.mapWith((v) => new Date(v)),
    unread: sql<number>`(select count(*) from thread_message m where m.thread_id = ${thread.id} and m.id > ${threadParticipant.lastReadId} and m.author_id <> ${threadParticipant.userId})`.mapWith(Number),
    count: sql<number>`(select count(*) from thread_message m where m.thread_id = ${thread.id})`.mapWith(Number),
  }).from(threadParticipant).innerJoin(thread, eq(thread.id, threadParticipant.threadId)).where(eq(threadParticipant.userId, viewer.id));
  return rows.sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());
}

export async function unreadThreads(viewer: Viewer) {
  return (await listThreads(viewer)).filter((t) => t.unread > 0);
}

/** Lecture d'un fil : réservée aux participants ; la lecture marque tout comme lu. */
export async function openThread(viewer: Viewer, threadId: number) {
  await assertParticipant(viewer.id, threadId);
  const [t] = await db.select().from(thread).where(eq(thread.id, threadId));
  const messages = await db.select({ id: threadMessage.id, body: threadMessage.body, at: threadMessage.createdAt, authorId: threadMessage.authorId, author: user.name })
    .from(threadMessage).leftJoin(user, eq(user.id, threadMessage.authorId)).where(eq(threadMessage.threadId, threadId)).orderBy(threadMessage.id);
  const participants = await db.select({ id: user.id, name: user.name }).from(threadParticipant).innerJoin(user, eq(user.id, threadParticipant.userId)).where(eq(threadParticipant.threadId, threadId)).orderBy(user.name);
  const [mine] = await db.select({ lastReadId: threadParticipant.lastReadId }).from(threadParticipant).where(and(eq(threadParticipant.threadId, threadId), eq(threadParticipant.userId, viewer.id)));
  const last = messages.at(-1)?.id ?? 0;
  if (last > mine.lastReadId) await db.update(threadParticipant).set({ lastReadId: last }).where(and(eq(threadParticipant.threadId, threadId), eq(threadParticipant.userId, viewer.id)));
  return { thread: t, messages: messages.map((m) => ({ ...m, unread: m.id > mine.lastReadId && m.authorId !== viewer.id })), participants, link: await entityLabel(t.entityType, t.entityId) };
}

/** Intitulé neutre (référence seulement) : ne divulgue ni titre ni nom à un participant sans droit. */
async function entityLabel(type: string | null, id: number | null) {
  if (!type || !id) return null;
  if (type === "besoin") return { href: entityHref(type, id), label: `Besoin ${needRef(id)}` };
  if (type === "contrat") {
    const [row] = await db.select({ number: contract.number }).from(contract).where(eq(contract.id, id));
    return { href: entityHref(type, id), label: `Contrat ${row?.number ?? id}` };
  }
  return { href: entityHref(type, id), label: `Candidat n° ${id}` };
}

