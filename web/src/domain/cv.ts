import { eq } from "drizzle-orm";
import { db } from "@/db";
import { candidate } from "@/db/schema";
import { LEVELS, type Skill } from "./skill-rules";
import { skillsByCandidate } from "./skills";

/** Initiales : le dossier de compétences présenté au client n'expose pas l'identité complète. */
export const initials = (first: string, last: string) => `${first.trim()[0] ?? ""}.${last.trim()[0] ?? ""}.`.toUpperCase();

/** Compétences regroupées par niveau, du plus fort au plus faible ; les niveaux vides sont omis. */
export function groupByLevel(skills: Skill[]) {
  return [...LEVELS].reverse()
    .map((l) => ({ level: l, tags: skills.filter((s) => s.level === l.value).map((s) => s.tag).sort((a, b) => a.localeCompare(b)) }))
    .filter((g) => g.tags.length > 0);
}

/** Données du dossier de compétences au format CELANEO. */
export async function competenceFile(candidateId: number) {
  const [person] = await db.select().from(candidate).where(eq(candidate.id, candidateId));
  if (!person) return null;
  const skills = (await skillsByCandidate([candidateId])).get(candidateId) ?? [];
  return {
    ref: `CV-${String(person.id).padStart(4, "0")}`,
    initials: initials(person.firstName, person.lastName),
    title: person.title, city: person.city, summary: person.summary,
    groups: groupByLevel(skills),
  };
}
