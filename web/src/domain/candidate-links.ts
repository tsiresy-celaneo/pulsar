import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { candidate, candidateLink, contact } from "@/db/schema";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { emailIsSimulated, sendMail } from "@/integrations/email";
import { LINK_DAYS, LINK_REFUSAL, linkState, parseSkills } from "./skill-rules";
import { replaceCandidateSkills } from "./skills";

export const candidateLinkUrl = (token: string) => `${process.env.BETTER_AUTH_URL}/candidat/${token}`;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Crée un lien à usage unique (7 jours). Le jeton n'est rendu qu'ici : seul son hash est stocké. */
export async function createCandidateLink(actorId: string, candidateId: number) {
  const [row] = await db.select().from(candidate).where(eq(candidate.id, candidateId));
  if (!row) throw new DomainError("Candidat introuvable.");
  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(now().getTime() + LINK_DAYS * 24 * 3600 * 1000);
  await db.insert(candidateLink).values({ candidateId, tokenHash: hash(token), createdBy: actorId, expiresAt });
  await audit(actorId, "link", `candidate:${candidateId}`);
  if (row.email && emailIsSimulated()) {
    await sendMail({
      recipient: row.email, subject: "Complétez votre profil CELANEO",
      body: `Bonjour ${row.firstName}, ce lien à usage unique est valable ${LINK_DAYS} jours.`, link: candidateLinkUrl(token),
    });
  }
  return { token, expiresAt };
}

/** Candidat derrière un lien encore valable ; sinon refus explicite (inconnu, utilisé, expiré). */
export async function openCandidateLink(token: string) {
  const [link] = token ? await db.select().from(candidateLink).where(eq(candidateLink.tokenHash, hash(token))) : [];
  if (!link) throw new DomainError("Ce lien n’est pas valide.");
  const state = linkState(link, now());
  if (state !== "valide") throw new DomainError(LINK_REFUSAL[state]);
  const [person] = await db.select().from(candidate).where(eq(candidate.id, link.candidateId));
  return { link, candidate: person };
}

export type ProfileInput = { phone?: string; city?: string; summary?: string; skills?: string; targetRate?: number };

/**
 * Le candidat complète son profil. Le lien est consommé dans la même transaction que la mise à jour :
 * une saisie refusée ne le brûle pas, et deux envois simultanés ne passent pas tous les deux.
 */
export async function completeCandidateProfile(token: string, input: ProfileInput) {
  const { link, candidate: person } = await openCandidateLink(token);
  const phone = input.phone?.replace(/[^\d+]/g, "") || null;
  const summary = input.summary?.trim().slice(0, 2000) || null;
  const skills = parseSkills(input.skills);
  if (skills.length === 0) throw new DomainError("Indiquez au moins une compétence.");
  if (phone && phone !== person.phone) {
    const [c] = await db.select({ id: candidate.id }).from(candidate).where(eq(candidate.phone, phone));
    const [p] = await db.select({ id: contact.id }).from(contact).where(eq(contact.phone, phone));
    if (c || p) throw new DomainError("Ce téléphone existe déjà dans Pulsar.");
  }
  await db.transaction(async (tx) => {
    const claimed = await tx.update(candidateLink).set({ usedAt: now() })
      .where(and(eq(candidateLink.id, link.id), isNull(candidateLink.usedAt), gt(candidateLink.expiresAt, now())))
      .returning({ id: candidateLink.id });
    if (claimed.length === 0) throw new DomainError(LINK_REFUSAL.utilise);
    await tx.update(candidate).set({
      phone: phone ?? person.phone, city: input.city?.trim() || person.city, summary,
      targetRate: input.targetRate || person.targetRate,
    }).where(eq(candidate.id, person.id));
    await replaceCandidateSkills(person.id, skills, tx);
  });
  await audit(`candidate:${person.id}`, "profile", `candidate:${person.id}`);
}
