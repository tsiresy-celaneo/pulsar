import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { candidate, contact, need, positioning } from "@/db/schema";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { createDraftContract } from "./contracts";
import { personName } from "./companies";
import { DomainError } from "./errors";
import { parseSkills } from "./skill-rules";
import { replaceCandidateSkills } from "./skills";
import { POSITIONING_STATUS, type PositioningStatus } from "./pipeline";

export type CandidateInput = { firstName: string; lastName: string; title: string; email?: string; phone?: string; city?: string; skills?: string; targetRate?: number; profileUrl?: string; summary?: string };

export async function createCandidate(actorId: string, input: CandidateInput) {
  const name = personName(input.firstName, input.lastName);
  const title = input.title.trim();
  if (!name.firstName || !name.lastName || !title) throw new DomainError("Prénom, nom et titre sont obligatoires.");
  const email = input.email?.trim().toLowerCase() || null;
  const phone = input.phone?.replace(/[^\d+]/g, "") || null;
  // D278 : email et téléphone uniques entre contacts et candidats.
  for (const [value, column] of [[email, "email"], [phone, "phone"]] as const) {
    if (!value) continue;
    const [c] = await db.select({ id: candidate.id }).from(candidate).where(eq(candidate[column], value));
    const [p] = await db.select({ id: contact.id }).from(contact).where(eq(contact[column], value));
    if (c || p) throw new DomainError(`${column === "email" ? "Cet email" : "Ce téléphone"} existe déjà dans Pulsar.`);
  }
  const skills = parseSkills(input.skills);
  const created = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(candidate)
      .values({ ...name, title, email, phone, city: input.city?.trim() || null, profileUrl: input.profileUrl || null, summary: input.summary?.trim() || null, targetRate: input.targetRate || null })
      .returning();
    await replaceCandidateSkills(row.id, skills, tx);
    return { ...row, skills: skills.map((s) => s.tag) };
  });
  await audit(actorId, "create", `candidate:${created.id}`);
  return created;
}

export async function positionCandidate(actorId: string, needId: number, candidateId: number) {
  const [target] = await db.select().from(need).where(eq(need.id, needId));
  if (!target || target.manualStage === "perdu") throw new DomainError("Ce besoin n’est plus ouvert.");
  const [who] = await db.select({ id: candidate.id }).from(candidate).where(eq(candidate.id, candidateId));
  if (!who) throw new DomainError("Candidat introuvable.");
  const [created] = await db.insert(positioning).values({ needId, candidateId }).onConflictDoNothing().returning();
  // CA-243 : double présentation bloquée, quel que soit l'auteur.
  if (!created) throw new DomainError("Candidat déjà positionné sur ce besoin.");
  await audit(actorId, "position", `need:${needId}`, { candidateId });
  return created;
}

export async function setPositioningStatus(actorId: string, id: number, status: string) {
  if (!(status in POSITIONING_STATUS)) throw new DomainError("Statut inconnu.");
  const [row] = await db.select().from(positioning).where(eq(positioning.id, id));
  if (!row) throw new DomainError("Positionnement introuvable.");
  if (row.status === "signe") throw new DomainError("Un contrat est signé : ce positionnement ne change plus.");
  if (status === "signe") {
    if (row.status !== "retenu") throw new DomainError("Seul un candidat retenu peut passer en contrat signé.");
    const [other] = await db.select({ id: positioning.id }).from(positioning)
      .where(and(eq(positioning.needId, row.needId), eq(positioning.status, "signe"), ne(positioning.id, id)));
    const [target] = await db.select().from(need).where(eq(need.id, row.needId));
    if (other && target.positions === 1) throw new DomainError("Le poste est déjà pourvu.");
  }
  const reached = !["propose", "perdu"].includes(status as PositioningStatus);
  await db.update(positioning)
    .set({ status, presentedAt: row.presentedAt ?? (reached ? now() : null) })
    .where(eq(positioning.id, id));
  await audit(actorId, "status", `positioning:${id}`, { status });
  if (status === "signe") await createDraftContract(actorId, id);
}
