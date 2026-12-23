import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { callList, company, contact, lead, prospect, user } from "@/db/schema";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { normalizePhone, OUTCOMES, parseProspects, type Outcome } from "./call-rules";
import { personName } from "./companies";
import { DomainError } from "./errors";
import { SOURCE_EXTENSION } from "./extension-rules";
import { assertActive } from "./referentials";
import type { Viewer } from "./scope";

const ALL = ["SA", "AD", "DD"];
/** D93 : la direction affecte à tout profil commercial, les autres à eux-mêmes. */
export const canAssignOthers = (viewer: Viewer) => viewer.roles.some((r) => ALL.includes(r));
export const seesList = (viewer: Viewer, list: { assigneeId: string }) => canAssignOthers(viewer) || list.assigneeId === viewer.id;

export async function importList(viewer: Viewer, input: { name: string; assigneeId: string; csv: string }) {
  if (!input.name.trim()) throw new DomainError("Le nom de la liste est obligatoire.");
  if (input.assigneeId !== viewer.id && !canAssignOthers(viewer)) throw new DomainError("Vous ne pouvez affecter une liste qu’à vous-même.");
  const { rows, rejected } = parseProspects(input.csv);
  if (!rows.length) throw new DomainError("Aucune ligne importable : téléphone et société sont obligatoires.");
  if (rows.length > 2000) throw new DomainError("2 000 lignes au maximum.");
  const list = await db.transaction(async (tx) => {
    const [created] = await tx.insert(callList).values({ name: input.name.trim(), assigneeId: input.assigneeId, createdBy: viewer.id }).returning();
    await tx.insert(prospect).values(rows.map((r) => ({ ...r, ...personName(r.firstName, r.lastName), jobTitle: r.jobTitle || null, email: r.email || null, listId: created.id })));
    return created;
  });
  await audit(viewer.id, "import", `call_list:${list.id}`, { imported: rows.length, rejected: rejected.length });
  return { list, imported: rows.length, rejected };
}

export async function listsFor(viewer: Viewer) {
  const lists = await db.select({ list: callList, assignee: user.name }).from(callList).leftJoin(user, eq(callList.assigneeId, user.id)).orderBy(desc(callList.id));
  const prospects = await db.select().from(prospect);
  return lists.filter((l) => seesList(viewer, l.list)).map(({ list, assignee }) => ({ ...list, assignee, prospects: prospects.filter((p) => p.listId === list.id) }));
}

export async function listDetail(viewer: Viewer, id: number) {
  const [list] = await db.select().from(callList).where(eq(callList.id, id));
  if (!list || !seesList(viewer, list)) return null;
  return { ...list, prospects: await db.select().from(prospect).where(eq(prospect.listId, id)).orderBy(asc(prospect.id)) };
}

async function ownProspect(viewer: Viewer, id: number) {
  const [row] = await db.select({ p: prospect, assigneeId: callList.assigneeId }).from(prospect)
    .innerJoin(callList, eq(prospect.listId, callList.id)).where(eq(prospect.id, id));
  if (!row || !seesList(viewer, row)) throw new DomainError("Ce prospect n’est pas dans votre périmètre.");
  return row.p;
}

export async function setUrgent(viewer: Viewer, id: number, urgent: boolean) {
  await ownProspect(viewer, id);
  await db.update(prospect).set({ urgent }).where(eq(prospect.id, id));
}

/** D165 : un prospect n'entre dans le CRM qu'après un contact réel. */
const REAL_CONTACT: Outcome[] = ["interesse", "pas_maintenant", "rdv"];

export async function recordCall(viewer: Viewer, id: number, outcome: string, notes = "") {
  if (!(outcome in OUTCOMES)) throw new DomainError("Issue d’appel inconnue.");
  const p = await ownProspect(viewer, id);
  await db.update(prospect).set({
    outcome, calls: p.calls + 1, lastCallAt: now(), notes: notes.trim() || p.notes,
    urgent: OUTCOMES[outcome as Outcome].again && p.urgent,
  }).where(eq(prospect.id, id));
  if (REAL_CONTACT.includes(outcome as Outcome)) await enterCrm(viewer.id, p);
  await audit(viewer.id, "call", `prospect:${id}`, { outcome });
}

async function enterCrm(actorId: string, p: typeof prospect.$inferSelect) {
  const phone = normalizePhone(p.phone);
  const [known] = await db.select().from(contact).where(p.email ? sql`${contact.phone} = ${phone} or ${contact.email} = ${p.email}` : eq(contact.phone, phone));
  if (known) return;
  let [client] = await db.select().from(company).where(sql`lower(${company.name}) = ${p.companyName.toLowerCase()}`);
  // Société absente du CRM : créée sans SIREN, à confirmer par la base INSEE (D149).
  client ??= (await db.insert(company).values({ name: p.companyName }).returning())[0];
  await db.insert(contact).values({ companyId: client.id, firstName: p.firstName || "—", lastName: p.lastName || "—", jobTitle: p.jobTitle, email: p.email, phone });
  await audit(actorId, "create", `contact_from_prospect:${p.id}`);
}

export async function addLead(actorId: string, input: { firstName: string; lastName: string; companyName: string; phone: string; email: string; source: string; message: string; profileUrl?: string }) {
  const phone = normalizePhone(input.phone);
  if (!input.firstName.trim() || !input.lastName.trim() || !input.companyName.trim()) throw new DomainError("Prénom, nom et société sont obligatoires.");
  if (!phone && !input.email.trim() && !input.profileUrl) throw new DomainError("Un téléphone ou un email est obligatoire.");
  // La source « extension » est posée par l'extension Chrome, hors référentiel administrable.
  if (input.source !== SOURCE_EXTENSION) await assertActive("lead_source", input.source, "Source inconnue.");
  const [created] = await db.insert(lead).values({
    ...personName(input.firstName, input.lastName), companyName: input.companyName.trim(), source: input.source,
    phone: phone || null, email: input.email.trim().toLowerCase() || null, message: input.message.trim() || null, profileUrl: input.profileUrl || null, receivedAt: now(),
  }).returning();
  await audit(actorId, "create", `lead:${created.id}`);
  return created;
}

/** D118 : attribuer un lead l'ajoute à une liste non terminée de la personne, avec un téléphone. */
export async function assignLead(viewer: Viewer, leadId: number, listId: number) {
  const [l] = await db.select().from(lead).where(eq(lead.id, leadId));
  if (!l || l.status !== "a_traiter") throw new DomainError("Ce lead n’est plus à traiter.");
  const list = await listDetail(viewer, listId);
  if (!list) throw new DomainError("Choisissez une de vos listes.");
  if (!l.phone) throw new DomainError("Ce lead n’a pas de téléphone.");
  await db.insert(prospect).values({ listId, firstName: l.firstName, lastName: l.lastName, companyName: l.companyName, phone: l.phone, email: l.email, urgent: true, notes: `Lead entrant : ${l.source}` }).onConflictDoNothing();
  await db.update(lead).set({ status: "traite" }).where(eq(lead.id, leadId));
  await audit(viewer.id, "assign", `lead:${leadId}`, { listId });
}

/** D184 : un lead ne se supprime pas, il s'archive. */
export async function archiveLead(actorId: string, id: number) {
  await db.update(lead).set({ status: "archive" }).where(eq(lead.id, id));
  await audit(actorId, "archive", `lead:${id}`);
}

export const listLeads = () => db.select().from(lead).orderBy(desc(lead.id));
