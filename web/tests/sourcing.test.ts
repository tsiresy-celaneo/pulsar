import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { candidateLink } from "@/db/schema";
import { completeCandidateProfile, createCandidateLink, openCandidateLink } from "@/domain/candidate-links";
import { createCandidate } from "@/domain/candidates";
import { createCompany, createContact } from "@/domain/companies";
import { competenceFile } from "@/domain/cv";
import { createNeed } from "@/domain/needs";
import { hasSkill, linkState, matchNeed, parseSkills } from "@/domain/skill-rules";
import { addNeedSkill, matchCandidates, removeNeedSkill, setCandidateSkills, skillsByCandidate } from "@/domain/skills";
import { resetBusinessTables } from "./helpers";

const NOW = "2026-11-10T09:00:00Z";
afterAll(() => { process.env.PULSAR_NOW = NOW; });

describe("tags à niveaux", () => {
  it("parses tag:level, defaults to intermediate and keeps the last level of a duplicate", () => {
    expect(parseSkills("Java:expert, Spring, java:1 ; React:Confirmé")).toEqual([
      { tag: "java", level: 1 }, { tag: "Spring", level: 2 }, { tag: "React", level: 3 },
    ]);
  });
  it("refuses an unknown level", () => {
    expect(() => parseSkills("Java:maitre")).toThrow("Niveau inconnu");
  });
  it("filters by tag and minimum level", () => {
    const skills = [{ tag: "Java", level: 3 }, { tag: "SQL", level: 1 }];
    expect(hasSkill(skills, "jav", 3)).toBe(true);
    expect(hasSkill(skills, "java", 4)).toBe(false);
    expect(hasSkill(skills, "sql", 2)).toBe(false);
    expect(hasSkill(skills, "", 3)).toBe(true);
  });
});

describe("matching besoin / candidats", () => {
  const required = [{ tag: "Java", minLevel: 3 }, { tag: "Spring", minLevel: 2 }, { tag: "Kafka", minLevel: 2 }];
  it("scores 10 when every required tag reaches its level", () => {
    expect(matchNeed(required, [{ tag: "java", level: 4 }, { tag: "Spring", level: 2 }, { tag: "Kafka", level: 3 }])?.score).toBe(10);
  });
  it("gives partial credit for a low level, none for a missing tag, and explains each line", () => {
    const m = matchNeed(required, [{ tag: "Java", level: 2 }, { tag: "Spring", level: 3 }])!;
    expect(m.score).toBe(5.6); // (2/3 + 1 + 0) / 3 * 10 = 5.56, arrondi au dixième
    expect(m.lines.map((l) => l.status)).toEqual(["partiel", "ok", "manquant"]);
    expect(m.lines[2].text).toContain("absent");
  });
  it("has nothing to evaluate without required tags", () => {
    expect(matchNeed([], [{ tag: "Java", level: 4 }])).toBeNull();
  });
});

describe("lien candidat", () => {
  const at = (iso: string) => new Date(iso);
  it("is valid, then used, then expired", () => {
    const link = { expiresAt: at("2026-11-17T09:00:00Z"), usedAt: null };
    expect(linkState(link, at("2026-11-16T09:00:00Z"))).toBe("valide");
    expect(linkState(link, at("2026-11-17T09:00:00Z"))).toBe("expire");
    expect(linkState({ ...link, usedAt: at("2026-11-11T09:00:00Z") }, at("2026-11-12T09:00:00Z"))).toBe("utilise");
  });
});

describe("sourcing (base)", () => {
  let needId: number;
  let strong: number;
  let weak: number;
  beforeAll(async () => {
    process.env.PULSAR_NOW = NOW;
    await resetBusinessTables();
    const companyId = (await createCompany("u", { foreign: false, siren: "552100554" })).id;
    const contactId = (await createContact("u", { companyId, firstName: "Claire", lastName: "Morvan" })).id;
    needId = (await createNeed("u", { title: "Java", companyId, contactId, receivedAt: new Date("2026-11-09T09:00:00Z"), channel: "Salon", targetRate: 600, months: 6, positions: 1 })).id;
    strong = (await createCandidate("u", { firstName: "Manon", lastName: "Picard", title: "Dev Java", email: "manon@x.test", skills: "Java:expert, Spring:confirme" })).id;
    weak = (await createCandidate("u", { firstName: "Antoine", lastName: "Morin", title: "Dev", skills: "Java:debutant" })).id;
    await createCandidate("u", { firstName: "Zoe", lastName: "Nadir", title: "Designer", skills: "Figma" });
  });

  it("ranks candidates by score and leaves out those with no common tag", async () => {
    await addNeedSkill("u", needId, "Java", "confirme");
    await addNeedSkill("u", needId, "Spring", "intermediaire");
    const { results } = await matchCandidates(needId);
    expect(results.map((r) => [r.candidate.id, r.match.score])).toEqual([[strong, 10], [weak, 1.7]]);
  });
  it("replaces a tag level instead of duplicating it, and removes only within its need", async () => {
    await addNeedSkill("u", needId, "java", "expert");
    const { required } = await matchCandidates(needId);
    expect(required.filter((r) => r.tag.toLowerCase() === "java")).toHaveLength(1);
    await expect(removeNeedSkill("u", needId + 1, required[0].id)).rejects.toThrow("introuvable");
  });
  it("keeps candidate.skills in sync with the tags", async () => {
    await setCandidateSkills("u", weak, "Java:confirme, SQL:expert");
    expect((await skillsByCandidate([weak])).get(weak)).toEqual([{ tag: "Java", level: 3 }, { tag: "SQL", level: 4 }]);
  });
  it("builds the CELANEO file with initials and skills grouped by level", async () => {
    const file = (await competenceFile(strong))!;
    expect(file.initials).toBe("M.P.");
    expect(file.groups.map((g) => [g.level.key, g.tags])).toEqual([["expert", ["Java"]], ["confirme", ["Spring"]]]);
  });

  it("lets the candidate complete the profile once with a valid link", async () => {
    const { token } = await createCandidateLink("u", strong);
    const [stored] = await db.select().from(candidateLink);
    expect(stored.tokenHash).not.toContain(token); // seul le hash est conservé
    await completeCandidateProfile(token, { city: "Nantes", summary: "Dév Java", skills: "Java:expert, Kafka:confirme", phone: "06 12 34 56 78" });
    expect((await skillsByCandidate([strong])).get(strong)?.map((s) => s.tag)).toEqual(["Java", "Kafka"]);
    await expect(completeCandidateProfile(token, { skills: "Java" })).rejects.toThrow("déjà été utilisé");
    await expect(openCandidateLink(token)).rejects.toThrow("déjà été utilisé");
  });
  it("does not burn the link on a refused entry", async () => {
    const { token } = await createCandidateLink("u", weak);
    await expect(completeCandidateProfile(token, { skills: "" })).rejects.toThrow("au moins une compétence");
    await expect(completeCandidateProfile(token, { skills: "Java", phone: "06 12 34 56 78" })).rejects.toThrow("existe déjà");
    await expect(openCandidateLink(token)).resolves.toBeTruthy();
  });
  it("refuses an expired link and an unknown token", async () => {
    const { token } = await createCandidateLink("u", weak);
    process.env.PULSAR_NOW = "2026-11-17T09:00:01Z";
    await expect(openCandidateLink(token)).rejects.toThrow("expiré");
    await expect(completeCandidateProfile(token, { skills: "Java" })).rejects.toThrow("expiré");
    process.env.PULSAR_NOW = NOW;
    await expect(openCandidateLink("nimportequoi")).rejects.toThrow("pas valide");
    expect(await db.select().from(candidateLink).where(eq(candidateLink.candidateId, weak))).toHaveLength(2);
  });
});
