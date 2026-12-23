import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { aiMessage, aiUsage, auditLog, candidateSkill, leave, preInvoice, user } from "@/db/schema";
import { reconcile } from "@/domain/billing";
import { ask, assistantState, clearHistory, giveFeedback, history, runTask, usageReport } from "@/domain/ai";
import { BUILTIN_TAGS, detectTools, mentionsHealth, mentionsSalary, scrubHealth } from "@/domain/ai-rules";
import { createCandidate } from "@/domain/candidates";
import { createCompany, createContact } from "@/domain/companies";
import { activateContract, updateDraft } from "@/domain/contracts";
import { createThread } from "@/domain/messages";
import { createNeed } from "@/domain/needs";
import { resetSetting, setSetting } from "@/domain/settings";
import { app } from "@/lib/http/app";
import { complete } from "@/sim/ai";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const person = (id: string, name: string, roles: string[]) => ({ id, name, roles });
const coA = person("ai-co-a", "Alice COMMERCIALE", ["CO"]);
const coB = person("ai-co-b", "Bruno COMMERCIAL", ["CO"]);
const adv = person("ai-adv", "Isabelle ADV", ["ADV"]);
const emp = person("ai-emp", "Léa SALARIÉE", ["SAL"]);
const admin = person("ai-ad", "Admin ADMIN", ["AD"]);
const frl = person("ai-frl", "Romain FREELANCE", ["FRL"]);

let needA: number;
let invoiceId: number;
let threadId: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values([coA, coB, adv, emp, admin, frl].map((u) => ({ ...u, email: `${u.id}@celaneo.test` }))).onConflictDoNothing();
  const company = await createCompany("u", { foreign: false, siren: "552100554" });
  const contact = await createContact("u", { companyId: company.id, firstName: "Claire", lastName: "Morvan" });
  const base = { companyId: company.id, contactId: contact.id, receivedAt: new Date("2026-11-02T09:00:00Z"), channel: "Salon", targetRate: 600, months: 6, positions: 1 };
  needA = (await createNeed(coA.id, { ...base, title: "Java Alice" })).id;
  await createNeed(coB.id, { ...base, title: "Cobol Bruno" });
  // Une facture échue, visible de l'ADV seulement.
  await completeDossier(emp.id);
  const c = await signedMission("Ai");
  await updateDraft("adv", c.id, { consultantId: emp.id, startDate: "2026-09-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-08-20", questionnaireOk: true });
  await activateContract("adv", c.id);
  [{ id: invoiceId }] = await db.insert(preInvoice).values({ contractId: c.id, month: "2026-09", lines: [], total: 10_000 }).returning();
  await reconcile("adv", invoiceId, "F-AI-1", 10_000);
  await db.update(preInvoice).set({ dueOn: "2026-10-01" }).where(eq(preInvoice.id, invoiceId));
  threadId = (await createThread(coA, { subject: "Staffing Java", recipientIds: [adv.id], body: "Peux-tu regarder le besoin ? Merci." })).id;
});

describe("rules and simulator", () => {
  it("recognises the tools a question asks for", () => {
    expect(detectTools("Quelles sont mes tâches ?")).toEqual(["tasks"]);
    expect(detectTools("Besoins ouverts et factures en retard")).toEqual(["needs", "invoices"]);
    expect(detectTools("Bonjour")).toEqual([]);
  });
  it("spots health and salary topics", () => {
    expect(mentionsHealth("Mon arrêt maladie")).toBe(true);
    expect(mentionsHealth("Visite médicale")).toBe(true);
    expect(mentionsSalary("Quel est son salaire ?")).toBe(true);
    expect(mentionsHealth("Besoin Java")).toBe(false);
    expect(scrubHealth(["Absence validée", "Arrêt maladie de Paul"])).toEqual(["Absence validée"]);
  });
  it("extracts tags with levels from pasted CV text, only known ones", async () => {
    const text = "Développeur senior, 9 ans de Java et Spring Boot ; notions de Kubernetes ; React depuis 3 ans ; C++ et .NET ; javascriptfoo.";
    const out = await complete("extract_tags", { text, vocabulary: BUILTIN_TAGS });
    expect(out.tags).toBe("Java:expert, Spring Boot:expert, Kubernetes:debutant, React:intermediaire, C++:intermediaire, .NET:intermediaire");
    expect(out.tags).not.toContain("JavaScript");
    expect((await complete("extract_tags", { text: "Cuisinier", vocabulary: BUILTIN_TAGS })).tags).toBe("");
  });
  it("is deterministic", async () => {
    const input = { subject: "Point", me: "Alice C", last: { author: "Bob D", body: "Es-tu disponible ?" } };
    expect(await complete("suggest_reply", input)).toEqual(await complete("suggest_reply", input));
    expect((await complete("suggest_reply", input)).text).toContain("Bonjour Bob");
  });
  it("refuses to pretend a real provider exists when a key is set without an implementation", async () => {
    process.env.AI_PROVIDER = "acme";
    process.env.AI_API_KEY = "k";
    await expect(complete("answer", { question: "x", sections: [], refusals: [] })).rejects.toThrow("non branché");
    delete process.env.AI_PROVIDER;
    delete process.env.AI_API_KEY;
  });
});

describe("assistant chat: tools within the user's rights and scope", () => {
  it("answers from the user's own scope and cites the source screen", async () => {
    const { answer } = await ask(coA, "Quels besoins sont ouverts ?");
    expect(answer.content).toContain("Java Alice");
    expect(answer.content).not.toContain("Cobol Bruno");
    expect(answer.sources).toEqual([{ label: "Besoins ESN", href: "/besoins" }]);
    expect((await ask(admin, "besoins ouverts")).answer.content).toContain("Cobol Bruno");
  });
  it("refuses a topic whose screen the user cannot open, and says so", async () => {
    const out = await ask(emp, "Quels besoins sont ouverts ?");
    expect(out.refused).toBe(true);
    expect(out.answer.content).toContain("pas accessible avec vos droits");
    expect(out.answer.content).not.toContain("Java Alice");
    expect((await ask(coA, "Quelles factures sont en retard ?")).answer.content).toContain("pas accessible");
    const billing = await ask(adv, "Quelles factures sont en retard ?");
    expect(billing.answer.content).toContain("F-AI-1");
    expect(billing.answer.sources[0].href).toBe("/factures");
  });
  it("lists my tasks from Ma journée and unread messages", async () => {
    expect((await ask(adv, "Quelles sont mes tâches et messages non lus ?")).answer.content).toMatch(/message\(s\) non lu\(s\)/);
  });
  it("never mentions the type of a sick leave", async () => {
    await db.insert(leave).values({ userId: emp.id, type: "maladie", startDate: "2026-11-20", endDate: "2026-11-22", status: "validee" });
    const { answer } = await ask(emp, "Mes congés à venir");
    expect(answer.content).toContain("Du 20 nov. 2026 au 22 nov. 2026");
    expect(answer.content).not.toMatch(/maladie/i);
  });
  it("blocks health topics outright and keeps salaries behind the payroll right", async () => {
    expect((await ask(emp, "Combien de jours d’arrêt maladie a Paul ?")).answer.content).toContain("données de santé");
    expect((await ask(coA, "Quel est le salaire de Paul ?")).answer.content).toContain("pas accessibles avec vos droits");
    const redirect = await ask(adv, "Quelle est la rémunération de Paul ?");
    expect(redirect.answer.content).toContain("Éléments de paie");
    expect(redirect.answer.sources[0].href).toBe("/paie");
  });
  it("answers with suggestions when nothing is recognised", async () => {
    expect((await ask(emp, "Raconte-moi une blague")).answer.content).toContain("Essayez");
  });
  it("rejects empty and oversized questions", async () => {
    await expect(ask(emp, "  ")).rejects.toThrow("Posez une question");
    await expect(ask(emp, "x".repeat(501))).rejects.toThrow("trop longue");
  });
  it("is closed to freelances", async () => {
    await expect(ask(frl, "mes tâches")).rejects.toThrow("pas accessible");
  });
});

describe("history, feedback, usage journal and audit", () => {
  it("keeps one history per user and lets the user clear it", async () => {
    const mine = await history(coA);
    expect(mine.every((m) => m.content !== "")).toBe(true);
    expect(mine.some((m) => m.role === "user" && m.content.includes("besoins"))).toBe(true);
    expect((await history(coB)).length).toBe(0);
    await clearHistory(coB);
    expect((await history(coA)).length).toBe(mine.length);
    await clearHistory(emp);
    expect(await history(emp)).toEqual([]);
    expect((await db.select().from(aiMessage).where(eq(aiMessage.userId, emp.id)))).toEqual([]);
  });
  it("records feedback only for the author of the call", async () => {
    const { answer } = await ask(admin, "mes tâches");
    await expect(giveFeedback(coA, answer.usageId!, "utile")).rejects.toThrow("introuvable");
    await expect(giveFeedback(admin, answer.usageId!, "génial")).rejects.toThrow("inconnu");
    await giveFeedback(admin, answer.usageId!, "pas_utile");
    expect((await history(admin)).find((m) => m.usageId === answer.usageId)?.feedback).toBe("pas_utile");
    const report = await usageReport();
    expect(report.totals.notUseful).toBe(1);
    expect(report.totals.refused).toBeGreaterThan(0);
  });
  it("audits every call without the content of the exchange", async () => {
    const rows = (await db.select().from(auditLog)).filter((a) => a.action === "ai");
    expect(rows.length).toBeGreaterThan(5);
    expect(JSON.stringify(rows)).not.toContain("Java Alice");
    expect(JSON.stringify(rows)).not.toContain("arrêt");
  });
});

describe("targeted functions produce drafts and apply nothing", () => {
  it("summarises a need inside the user's scope only", async () => {
    const draft = await runTask(coA, { task: "summarize_need", needId: needA });
    expect(draft.text).toContain("Java Alice");
    expect(draft.sources[0].href).toBe(`/besoins/${needA}`);
    await expect(runTask(coB, { task: "summarize_need", needId: needA })).rejects.toThrow("périmètre");
    await expect(runTask(emp, { task: "summarize_need", needId: needA })).rejects.toThrow("pas accessible");
  });
  it("summarises and answers a thread for its participants only", async () => {
    const summary = await runTask(adv, { task: "summarize_thread", threadId });
    expect(summary.text).toContain("Staffing Java");
    expect(summary.text).toContain("Question en attente");
    expect((await runTask(adv, { task: "suggest_reply", threadId })).text).toContain("Bonjour Alice");
    await expect(runTask(admin, { task: "summarize_thread", threadId })).rejects.toThrow("Fil introuvable");
    await expect(runTask(coB, { task: "suggest_reply", threadId })).rejects.toThrow("Fil introuvable");
  });
  it("refuses a thread that carries health data", async () => {
    const t = await createThread(coA, { subject: "Absence", recipientIds: [adv.id], body: "Il est en arrêt maladie depuis lundi." });
    await expect(runTask(adv, { task: "summarize_thread", threadId: t.id })).rejects.toThrow("santé");
  });
  it("drafts a reminder with the level reached, for billing only", async () => {
    const draft = await runTask(adv, { task: "dunning_draft", invoiceId });
    expect(draft.text).toContain("F-AI-1");
    expect(draft.text).toContain("Dernière relance avant mise en demeure");
    expect(draft.text).toContain("Isabelle ADV");
    await expect(runTask(coA, { task: "dunning_draft", invoiceId })).rejects.toThrow("pas accessible");
    await expect(runTask(adv, { task: "dunning_draft", invoiceId: 999 })).rejects.toThrow("introuvable");
  });
  it("extracts tags from a pasted CV without touching any candidate", async () => {
    const who = await createCandidate("u", { firstName: "Cv", lastName: "Colle", title: "Dev", skills: "Go" });
    const before = await db.select().from(candidateSkill);
    const draft = await runTask(coA, { task: "extract_tags", text: "5 ans de Java, Docker" });
    expect(draft.tags).toBe("Java:confirme, Docker:intermediaire");
    expect(await db.select().from(candidateSkill)).toEqual(before);
    expect(who.skills).toEqual(["Go"]);
    await expect(runTask(coA, { task: "extract_tags", text: "  " })).rejects.toThrow("Collez");
    await expect(runTask(coA, { task: "extract_tags", text: "Handicap reconnu, Java" })).rejects.toThrow("santé");
    await expect(runTask(emp, { task: "extract_tags", text: "Java" })).rejects.toThrow("pas accessible");
  });
});

describe("administrable switch and daily limit", () => {
  it("counts only processed calls against the daily limit, per user", async () => {
    await setSetting(admin.id, "ai.daily_limit", 2);
    const who = person("ai-lim", "Limite LIMITE", ["SAL"]);
    await db.insert(user).values({ ...who, email: "lim@celaneo.test" });
    await ask(who, "mes tâches");
    await ask(who, "salaire de Paul");
    await ask(who, "mes congés");
    expect(await assistantState(who)).toMatchObject({ limit: 2, used: 2, remaining: 0 });
    await expect(ask(who, "mes tâches")).rejects.toThrow("Limite quotidienne");
    await expect(runTask(who, { task: "extract_tags", text: "Java" })).rejects.toThrow("Limite quotidienne");
    expect((await assistantState(coB)).remaining).toBe(2);
    await resetSetting(admin.id, "ai.daily_limit");
  });
  it("stops everything when the administrator switches the assistant off", async () => {
    await setSetting(admin.id, "ai.enabled", 0);
    expect((await assistantState(coA)).enabled).toBe(false);
    await expect(ask(coA, "mes tâches")).rejects.toThrow("désactivé");
    await expect(runTask(coA, { task: "summarize_need", needId: needA })).rejects.toThrow("désactivé");
    await resetSetting(admin.id, "ai.enabled");
    await expect(ask(coA, "mes tâches")).resolves.toBeTruthy();
    expect((await db.select().from(aiUsage)).every((u) => u.provider === "simulation")).toBe(true);
  });
  it("is protected by the session and the assistant right on the HTTP API", async () => {
    expect((await app.request("/api/assistant/state")).status).toBe(401);
  });
});
