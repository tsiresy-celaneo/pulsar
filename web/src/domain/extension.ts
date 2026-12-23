import { and, asc, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { candidate, company, contact, extensionToken, lead, prospect, user } from "@/db/schema";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { normalizePhone } from "./call-rules";
import { createCandidate } from "./candidates";
import { createContact } from "./companies";
import { DomainError } from "./errors";
import { hashToken, looksLikeToken, newToken, normalizeProfileUrl, SOURCE_EXTENSION, tokenDaysOf, tokenState, TOKEN_PREFIX } from "./extension-rules";
import { addLead } from "./prospecting";

const DAY = 86_400_000;

/** Crée un jeton personnel. Le jeton en clair n'est retourné qu'ici : seule son empreinte est conservée. */
export async function createExtensionToken(actorId: string, input: { label: string; days: number }) {
  const label = input.label.trim();
  if (!label) throw new DomainError("Donnez un nom au jeton (par exemple « Chrome du portable »).");
  if (label.length > 60) throw new DomainError("Nom de jeton trop long (60 caractères).");
  const token = newToken();
  const createdAt = now();
  const [row] = await db.insert(extensionToken).values({
    userId: actorId, label, prefix: token.slice(0, TOKEN_PREFIX.length + 4), tokenHash: hashToken(token),
    createdAt, expiresAt: new Date(createdAt.getTime() + tokenDaysOf(input.days) * DAY),
  }).returning();
  await audit(actorId, "create", `extension_token:${row.id}`, { label, expiresAt: row.expiresAt });
  return { token, id: row.id, expiresAt: row.expiresAt };
}

export async function listExtensionTokens(userId: string) {
  const rows = await db.select().from(extensionToken).where(eq(extensionToken.userId, userId)).orderBy(desc(extensionToken.id));
  const at = now();
  return rows.map((r) => ({ ...r, state: tokenState(r, at) }));
}

/** Seul le propriétaire révoque son jeton ; la révocation est immédiate et définitive. */
export async function revokeExtensionToken(actorId: string, id: number) {
  const [row] = await db.select().from(extensionToken).where(and(eq(extensionToken.id, id), eq(extensionToken.userId, actorId)));
  if (!row) throw new DomainError("Jeton introuvable.");
  if (row.revokedAt) throw new DomainError("Ce jeton est déjà révoqué.");
  await db.update(extensionToken).set({ revokedAt: now() }).where(eq(extensionToken.id, id));
  await audit(actorId, "revoke", `extension_token:${id}`, { label: row.label });
}

export type TokenAuth =
  | { ok: true; tokenId: number; expiresAt: Date; user: { id: string; name: string; email: string; roles: string[] } }
  | { ok: false; reason: "invalide" | "revoque" | "expire" | "compte" };

/** Jeton valide, non révoqué, non expiré, et compte toujours actif avec double authentification. Les rôles sont relus à chaque appel. */
export async function authenticateToken(raw: string): Promise<TokenAuth> {
  if (!looksLikeToken(raw)) return { ok: false, reason: "invalide" };
  const [row] = await db.select({ t: extensionToken, u: user }).from(extensionToken)
    .innerJoin(user, eq(extensionToken.userId, user.id)).where(eq(extensionToken.tokenHash, hashToken(raw)));
  if (!row) return { ok: false, reason: "invalide" };
  const at = now();
  const state = tokenState(row.t, at);
  if (state !== "actif") return { ok: false, reason: state === "revoque" ? "revoque" : "expire" };
  if (!row.u.active || !row.u.twoFactorEnabled) return { ok: false, reason: "compte" };
  if (!row.t.lastUsedAt || at.getTime() - row.t.lastUsedAt.getTime() > 60_000) {
    await db.update(extensionToken).set({ lastUsedAt: at }).where(eq(extensionToken.id, row.t.id));
  }
  return { ok: true, tokenId: row.t.id, expiresAt: row.t.expiresAt, user: { id: row.u.id, name: row.u.name, email: row.u.email, roles: row.u.roles } };
}

/** `profileUrl` est déjà normalisé (`normalizeProfileUrl`). */
export type Identity = { email?: string; phone?: string; profileUrl?: string };
export type Seen = "email" | "telephone" | "profil";

/** Email, téléphone ou profil déjà connus dans les leads, candidats, contacts ou prospects ; on ne dit que *quel* champ, jamais *qui*. */
export async function findSeen(input: Identity): Promise<Seen | null> {
  const email = input.email?.trim().toLowerCase();
  const raw = input.phone?.replace(/[^\d+]/g, "");
  const phones = raw ? [...new Set([raw, normalizePhone(raw)])] : [];
  const profile = input.profileUrl;
  if (email) {
    for (const t of [lead, candidate, contact, prospect]) {
      const [hit] = await db.select({ id: t.id }).from(t).where(eq(t.email, email)).limit(1);
      if (hit) return "email";
    }
  }
  if (phones.length) {
    for (const t of [lead, candidate, contact, prospect]) {
      const [hit] = await db.select({ id: t.id }).from(t).where(inArray(t.phone, phones)).limit(1);
      if (hit) return "telephone";
    }
  }
  if (profile) {
    for (const t of [lead, candidate, contact]) {
      const [hit] = await db.select({ id: t.id }).from(t).where(eq(t.profileUrl, profile)).limit(1);
      if (hit) return "profil";
    }
  }
  return null;
}

/** Accusé d'une capture : jamais d'identifiant ni de donnée de la base. */
export type Ack = { ok: true; created: boolean; duplicate?: Seen };

type Actor = { id: string };
type Capture = { tokenId: number };

async function flagged(actor: Actor, kind: string, on: Seen, tokenId: number): Promise<Ack> {
  await audit(actor.id, "extension_duplicate", kind, { on, tokenId });
  return { ok: true, created: false, duplicate: on };
}

export type LeadCapture = { firstName: string; lastName: string; companyName: string; jobTitle?: string; city?: string; email?: string; phone?: string; profileUrl?: string; note?: string };

export async function captureLead(actor: Actor, cap: Capture, input: LeadCapture): Promise<Ack> {
  const profileUrl = normalizeProfileUrl(input.profileUrl);
  const dup = await findSeen({ ...input, profileUrl });
  if (dup) return flagged(actor, "lead", dup, cap.tokenId);
  const message = [input.jobTitle && `Poste : ${input.jobTitle}`, input.city && `Ville : ${input.city}`, input.note].filter(Boolean).join("\n") || "";
  const created = await addLead(actor.id, {
    firstName: input.firstName, lastName: input.lastName, companyName: input.companyName, phone: input.phone ?? "", email: input.email ?? "",
    source: SOURCE_EXTENSION, message, profileUrl,
  });
  await audit(actor.id, "extension_capture", `lead:${created.id}`, { tokenId: cap.tokenId });
  return { ok: true, created: true };
}

export type CandidateCapture = { firstName: string; lastName: string; title: string; city?: string; email?: string; phone?: string; profileUrl?: string; note?: string };

export async function captureCandidate(actor: Actor, cap: Capture, input: CandidateCapture): Promise<Ack> {
  const profileUrl = normalizeProfileUrl(input.profileUrl);
  const dup = await findSeen({ ...input, profileUrl });
  if (dup) return flagged(actor, "candidate", dup, cap.tokenId);
  const created = await createCandidate(actor.id, { ...input, profileUrl, summary: input.note });
  await audit(actor.id, "extension_capture", `candidate:${created.id}`, { tokenId: cap.tokenId });
  return { ok: true, created: true };
}

export type ContactCapture = { companyId: number; firstName: string; lastName: string; jobTitle?: string; email?: string; phone?: string; profileUrl?: string };

/** « Rattacher à une société existante » : le profil devient un contact de cette société. */
export async function captureContact(actor: Actor, cap: Capture, input: ContactCapture): Promise<Ack> {
  const [target] = await db.select({ id: company.id }).from(company).where(eq(company.id, input.companyId));
  if (!target) throw new DomainError("Société introuvable.");
  const profileUrl = normalizeProfileUrl(input.profileUrl);
  const dup = await findSeen({ ...input, profileUrl });
  if (dup) return flagged(actor, "contact", dup, cap.tokenId);
  const created = await createContact(actor.id, { ...input, profileUrl });
  await audit(actor.id, "extension_capture", `contact:${created.id}`, { tokenId: cap.tokenId });
  return { ok: true, created: true };
}

const like = (q: string) => `%${q.replace(/[%_\\]/g, "\\$&")}%`;

/** Recherche de société à rattacher : identifiant, nom et ville seulement, 8 résultats au plus. */
export async function searchCompanies(q: string) {
  const term = q.trim();
  if (term.length < 2) return [];
  return db.select({ id: company.id, name: company.name, city: company.city }).from(company)
    .where(or(ilike(company.name, like(term)), ilike(company.domain, like(term)))).orderBy(asc(company.name)).limit(8);
}
