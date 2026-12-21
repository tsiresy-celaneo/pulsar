import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { document, employee } from "@/db/schema";
import { storeFile } from "@/lib/storage";
import { audit } from "./audit";
import { today } from "./contracts";
import { dateError, inForce, missingPieces, needsPermit, PIECES, type Piece } from "./dossier-rules";
import { DomainError } from "./errors";

export async function dossierOf(userId: string, on = today()) {
  const [profile] = await db.select().from(employee).where(eq(employee.userId, userId));
  const versions = await db.select().from(document).where(eq(document.userId, userId)).orderBy(desc(document.id));
  const nationality = profile?.nationality ?? "France";
  const waived = !!profile?.waiverUntil && profile.waiverUntil >= on;
  return {
    nationality,
    waiverUntil: waived ? profile.waiverUntil : null,
    waiverReason: waived ? profile.waiverReason : null,
    versions,
    missing: missingPieces(versions, nationality, on),
  };
}

/** RG-ETR-03 : titre de séjour requis et non valide à la date donnée. */
export async function permitError(userId: string, on: string) {
  const { nationality, versions } = await dossierOf(userId);
  if (!needsPermit(nationality)) return null;
  const permit = inForce(versions, "titre_sejour");
  return !permit || (permit.expiresOn && permit.expiresOn < on) ? `Aucun titre de séjour valide au ${on}.` : null;
}

export async function depositPiece(actorId: string, userId: string, input: { type: string; issuedOn: string; expiresOn: string | null; fileName: string; bytes: Uint8Array }) {
  if (!(input.type in PIECES)) throw new DomainError("Type de pièce inconnu.");
  const error = dateError(input.issuedOn, input.expiresOn, today());
  if (error) throw new DomainError(error);
  if (input.type === "titre_sejour" && !input.expiresOn) throw new DomainError("Un titre de séjour a une date d’expiration.");
  const storedName = await storeFile(input.bytes);
  const [created] = await db.insert(document).values({
    userId, type: input.type as Piece, issuedOn: input.issuedOn, expiresOn: input.expiresOn,
    fileName: input.fileName.slice(0, 200), storedName,
  }).returning();
  await audit(actorId, "deposit", `document:${created.id}`, { type: input.type, for: userId });
  return created;
}

export async function reviewPiece(actorId: string, id: number, accept: boolean, reason = "") {
  const [row] = await db.select().from(document).where(eq(document.id, id));
  if (!row || row.status !== "recue") throw new DomainError("Cette pièce n’est pas à valider.");
  if (row.userId === actorId) throw new DomainError("Une autre personne doit valider votre pièce.");
  if (!accept && !reason.trim()) throw new DomainError("Le motif du refus est obligatoire.");
  await db.update(document).set({ status: accept ? "validee" : "refusee", refusalReason: accept ? null : reason.trim() }).where(eq(document.id, id));
  await audit(actorId, accept ? "validate" : "refuse", `document:${id}`);
}

const upsert = (userId: string, values: Partial<typeof employee.$inferInsert>) =>
  db.insert(employee).values({ userId, ...values }).onConflictDoUpdate({ target: employee.userId, set: values });

export async function setNationality(actorId: string, userId: string, nationality: string) {
  if (!nationality.trim()) throw new DomainError("La nationalité est obligatoire.");
  await upsert(userId, { nationality: nationality.trim() });
  await audit(actorId, "nationality", `user:${userId}`);
}

/** UC-06 : dérogation datée, motivée, 60 jours maximum. */
export async function grantWaiver(actorId: string, userId: string, until: string, reason: string) {
  const limit = new Date(`${today()}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + 60);
  if (!until || until < today() || until > limit.toISOString().slice(0, 10)) throw new DomainError("La dérogation dure au plus 60 jours à partir d’aujourd’hui.");
  if (!reason.trim()) throw new DomainError("Le motif est obligatoire.");
  await upsert(userId, { waiverUntil: until, waiverReason: reason.trim() });
  await audit(actorId, "waiver", `user:${userId}`, { until, reason });
}
