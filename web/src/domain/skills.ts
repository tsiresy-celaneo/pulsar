import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { candidate, candidateSkill, need, needSkill, positioning } from "@/db/schema";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { matchNeed, parseSkills, type Skill } from "./skill-rules";

type Tx = Pick<typeof db, "delete" | "insert" | "update">;

/** Remplace les compétences d'un candidat et recopie les noms dans `candidate.skills`. */
export async function replaceCandidateSkills(candidateId: number, skills: Skill[], tx: Tx = db) {
  await tx.delete(candidateSkill).where(eq(candidateSkill.candidateId, candidateId));
  if (skills.length) await tx.insert(candidateSkill).values(skills.map((s) => ({ candidateId, ...s })));
  await tx.update(candidate).set({ skills: skills.map((s) => s.tag) }).where(eq(candidate.id, candidateId));
}

export async function setCandidateSkills(actorId: string, candidateId: number, input: string) {
  const [row] = await db.select({ id: candidate.id }).from(candidate).where(eq(candidate.id, candidateId));
  if (!row) throw new DomainError("Candidat introuvable.");
  await replaceCandidateSkills(candidateId, parseSkills(input));
  await audit(actorId, "skills", `candidate:${candidateId}`);
}

export async function skillsByCandidate(ids?: number[]) {
  const rows = await db.select().from(candidateSkill)
    .where(ids ? inArray(candidateSkill.candidateId, ids) : undefined)
    .orderBy(asc(candidateSkill.tag));
  const map = new Map<number, Skill[]>();
  for (const r of rows) map.set(r.candidateId, [...(map.get(r.candidateId) ?? []), { tag: r.tag, level: r.level }]);
  return map;
}

export async function addNeedSkill(actorId: string, needId: number, tag: string, level: string) {
  const [target] = await db.select({ id: need.id }).from(need).where(eq(need.id, needId));
  if (!target) throw new DomainError("Besoin introuvable.");
  const [parsed] = parseSkills(`${tag.replace(/[:,;]/g, " ")}:${level}`);
  if (!parsed) throw new DomainError("Indiquez un tag.");
  // Un même tag ne se saisit qu'une fois, quelle que soit la casse : le nouveau niveau remplace l'ancien.
  await db.transaction(async (tx) => {
    await tx.delete(needSkill).where(and(eq(needSkill.needId, needId), sql`lower(${needSkill.tag}) = ${parsed.tag.toLowerCase()}`));
    await tx.insert(needSkill).values({ needId, tag: parsed.tag, minLevel: parsed.level });
  });
  await audit(actorId, "need-skill", `need:${needId}`, { tag: parsed.tag, minLevel: parsed.level });
}

export async function removeNeedSkill(actorId: string, needId: number, id: number) {
  const [row] = await db.delete(needSkill).where(and(eq(needSkill.id, id), eq(needSkill.needId, needId))).returning();
  if (!row) throw new DomainError("Tag introuvable.");
  await audit(actorId, "need-skill-remove", `need:${row.needId}`, { tag: row.tag });
}

export const needRequirements = (needId: number) => db.select().from(needSkill).where(eq(needSkill.needId, needId)).orderBy(asc(needSkill.tag));

/** Candidats classés par score décroissant (ceux déjà positionnés sur ce besoin sont signalés, pas retirés). */
export async function matchCandidates(needId: number, limit = 10) {
  const required = await needRequirements(needId);
  if (required.length === 0) return { required, results: [] };
  const [people, owned, placed] = await Promise.all([
    db.select().from(candidate),
    skillsByCandidate(),
    db.select({ candidateId: positioning.candidateId }).from(positioning).where(eq(positioning.needId, needId)),
  ]);
  const taken = new Set(placed.map((p) => p.candidateId));
  const results = people
    .map((c) => ({ candidate: c, positioned: taken.has(c.id), match: matchNeed(required, owned.get(c.id) ?? [])! }))
    .filter((r) => r.match.score > 0)
    .sort((a, b) => b.match.score - a.match.score || a.candidate.lastName.localeCompare(b.candidate.lastName))
    .slice(0, limit);
  return { required, results };
}
