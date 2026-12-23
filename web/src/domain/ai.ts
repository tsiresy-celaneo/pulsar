/**
 * Assistant IA : conversation et fonctions ciblées. Tout passe par ici : activation et plafond quotidien (paramètres),
 * garde-fous (santé, rémunérations), droits et périmètre de l'utilisateur, journal d'usage et audit (sans contenu).
 * Un résultat est toujours un brouillon : rien n'est appliqué à une fiche.
 */
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { aiMessage, aiUsage, candidateSkill, needSkill, positioning, thread, threadMessage, user } from "@/db/schema";
import { now } from "@/lib/clock";
import { formatCents, formatDate } from "@/lib/format";
import { can, type Feature } from "@/lib/permissions";
import { aiProviderName, complete, type AiOutput } from "@/sim/ai";
import { audit } from "./audit";
import { BUILTIN_TAGS, detectTools, HEALTH_REFUSAL, MAX_CV_TEXT, MAX_QUESTION, mentionsHealth, mentionsSalary, SALARY_REDIRECT, SALARY_REFUSAL } from "./ai-rules";
import { TOOLS, type Source } from "./ai-tools";
import { today } from "./contracts";
import { levelAt } from "./dunning-rules";
import { DomainError } from "./errors";
import { assertParticipant } from "./messages";
import { listNeeds } from "./need-list";
import { needRef } from "./needs";
import { STAGES } from "./pipeline";
import { listInvoices } from "./receivables";
import { assertNeed, type Viewer } from "./scope";
import { dunningLevels, getSettings } from "./settings";
import { needRequirements } from "./skills";

export const FEEDBACK = ["utile", "pas_utile"] as const;
export const TASK_LABELS: Record<string, string> = {
  answer: "Question", summarize_need: "Résumé d’un besoin", summarize_thread: "Résumé d’un fil", dunning_draft: "Brouillon de relance",
  extract_tags: "Extraction de tags", suggest_reply: "Suggestion de réponse",
};

export type Draft = { usageId: number; text: string; tags?: string; sources: Source[] };

const OFF = "L’assistant IA est désactivé par l’administrateur.";

/** Activation, plafond et consommation du jour pour un utilisateur. */
export async function assistantState(viewer: Viewer) {
  const settings = await getSettings();
  const limit = settings["ai.daily_limit"];
  const [row] = await db.select({ n: sql<number>`count(*)`.mapWith(Number) }).from(aiUsage)
    .where(and(eq(aiUsage.userId, viewer.id), eq(aiUsage.day, today()), eq(aiUsage.status, "ok")));
  return { allowed: can(viewer, "assistant"), enabled: settings["ai.enabled"] === 1, limit, used: row.n, remaining: Math.max(0, limit - row.n) };
}

async function assertAvailable(viewer: Viewer) {
  if (!can(viewer, "assistant")) throw new DomainError("L’assistant n’est pas accessible avec votre profil.");
  const state = await assistantState(viewer);
  if (!state.enabled) throw new DomainError(OFF);
  if (state.remaining <= 0) throw new DomainError(`Limite quotidienne atteinte (${state.limit} appels par jour). Elle se renouvelle demain.`);
}

async function record(viewer: Viewer, task: string, status: "ok" | "refuse", input: string, output = "") {
  const [row] = await db.insert(aiUsage).values({ userId: viewer.id, day: today(), at: now(), task, status, provider: aiProviderName(), inputChars: input.length, outputChars: output.length }).returning();
  await audit(viewer.id, "ai", `assistant:${task}`, { usageId: row.id, status });
  return row.id;
}

/** Refus tracé (garde-fou ou droits) : ne consomme pas le plafond. */
async function refuse(viewer: Viewer, task: string, input: string, message: string): Promise<never> {
  await record(viewer, task, "refuse", input);
  throw new DomainError(message);
}

const remember = (userId: string, role: "user" | "assistant", content: string, extra: { sources?: Source[]; usageId?: number } = {}) =>
  db.insert(aiMessage).values({ userId, role, content, sources: extra.sources ?? [], usageId: extra.usageId ?? null, createdAt: now() }).returning().then((r) => r[0]);

/** Question libre : les outils dont l'utilisateur a le droit répondent, les autres sont refusés explicitement. */
export async function ask(viewer: Viewer, rawQuestion: string) {
  const question = rawQuestion.trim();
  if (!question) throw new DomainError("Posez une question.");
  if (question.length > MAX_QUESTION) throw new DomainError(`Question trop longue (${MAX_QUESTION} caractères maximum).`);
  await assertAvailable(viewer);
  const asked = await remember(viewer.id, "user", question);

  // Garde-fous : jamais d'outil ni d'IA pour la santé ; la paie seulement vers son écran, avec le droit.
  const guard = mentionsHealth(question) ? { text: HEALTH_REFUSAL, sources: [] as Source[] }
    : mentionsSalary(question) ? (can(viewer, "paie") ? { text: SALARY_REDIRECT, sources: [{ label: "Éléments de paie", href: "/paie" }] } : { text: SALARY_REFUSAL, sources: [] as Source[] })
    : null;
  if (guard) {
    const usageId = await record(viewer, "answer", "refuse", question, guard.text);
    return { question: asked, answer: await remember(viewer.id, "assistant", guard.text, { sources: guard.sources, usageId }), refused: true };
  }

  const sections = [];
  const refusals: string[] = [];
  const sources: Source[] = [];
  for (const key of detectTools(question)) {
    const tool = TOOLS[key];
    if (tool.feature && !can(viewer, tool.feature)) { refusals.push(`Je ne peux pas répondre sur ${tool.topic} : cet écran n’est pas accessible avec vos droits.`); continue; }
    const result = await tool.run(viewer);
    sections.push({ title: result.title, lines: result.lines });
    sources.push(result.source);
  }
  const out = await complete("answer", { question, sections, refusals });
  const refused = sections.length === 0 && refusals.length > 0;
  const usageId = await record(viewer, "answer", refused ? "refuse" : "ok", question, out.text);
  return { question: asked, answer: await remember(viewer.id, "assistant", out.text, { sources, usageId }), refused };
}

export type TaskRequest =
  | { task: "summarize_need"; needId: number }
  | { task: "summarize_thread"; threadId: number }
  | { task: "suggest_reply"; threadId: number }
  | { task: "dunning_draft"; invoiceId: number }
  | { task: "extract_tags"; text: string };

const requireFeature = async (viewer: Viewer, task: string, feature: Feature) => {
  if (!can(viewer, feature)) await refuse(viewer, task, "", "Cette fonction n’est pas accessible avec vos droits.");
};

async function knownTags() {
  const rows = await Promise.all([db.selectDistinct({ tag: candidateSkill.tag }).from(candidateSkill), db.selectDistinct({ tag: needSkill.tag }).from(needSkill)]);
  const seen = new Map<string, string>();
  for (const tag of [...BUILTIN_TAGS, ...rows.flat().map((r) => r.tag)]) if (!seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag);
  return [...seen.values()];
}

async function threadMessages(viewerId: string, threadId: number) {
  await assertParticipant(viewerId, threadId);
  const [t] = await db.select().from(thread).where(eq(thread.id, threadId));
  const rows = await db.select({ body: threadMessage.body, author: user.name }).from(threadMessage).leftJoin(user, eq(user.id, threadMessage.authorId)).where(eq(threadMessage.threadId, threadId)).orderBy(asc(threadMessage.id));
  return { subject: t.subject, messages: rows.map((r) => ({ author: r.author ?? "Compte supprimé", body: r.body })) };
}

/** Fonctions ciblées : rendent un brouillon à relire, jamais une modification. */
export async function runTask(viewer: Viewer & { name: string }, req: TaskRequest): Promise<Draft> {
  await assertAvailable(viewer);
  let out: AiOutput;
  let sources: Source[] = [];
  let input = "";
  switch (req.task) {
    case "summarize_need": {
      await requireFeature(viewer, req.task, "besoins");
      await assertNeed(viewer, req.needId).catch((e: Error) => refuse(viewer, req.task, "", e.message));
      const [n] = await listNeeds(req.needId);
      if (mentionsHealth(`${n.title} ${n.description ?? ""}`)) return refuse(viewer, req.task, "", HEALTH_REFUSAL);
      const required = await needRequirements(n.id);
      const placed = await db.select({ id: positioning.id }).from(positioning).where(eq(positioning.needId, n.id));
      out = await complete("summarize_need", { ref: needRef(n.id), title: n.title, company: n.company, stage: STAGES[n.stage].label.toLowerCase(), received: formatDate(n.receivedAt), months: n.months, positions: n.positions, description: n.description, required: required.map((r) => r.tag), positioned: placed.length, delayHours: n.delayHours, late: n.late });
      sources = [{ label: `Besoin ${needRef(n.id)}`, href: `/besoins/${n.id}` }];
      input = `${n.title} ${n.description ?? ""}`;
      break;
    }
    case "summarize_thread":
    case "suggest_reply": {
      await requireFeature(viewer, req.task, "messagerie");
      const t = await threadMessages(viewer.id, req.threadId).catch((e: Error) => refuse(viewer, req.task, "", e.message));
      const text = t.messages.map((m) => m.body).join("\n");
      if (mentionsHealth(`${t.subject} ${text}`)) return refuse(viewer, req.task, text, HEALTH_REFUSAL);
      input = text;
      out = req.task === "summarize_thread"
        ? await complete("summarize_thread", t)
        : await complete("suggest_reply", { subject: t.subject, me: viewer.name, last: [...t.messages].reverse().find((m) => m.author !== viewer.name) ?? t.messages.at(-1)! });
      sources = [{ label: `Fil « ${t.subject} »`, href: `/messages/${req.threadId}` }];
      break;
    }
    case "dunning_draft": {
      await requireFeature(viewer, req.task, "facturation");
      const invoice = (await listInvoices()).find((i) => i.id === req.invoiceId);
      if (!invoice) return refuse(viewer, req.task, "", "Facture introuvable.");
      if (invoice.status === "soldee") return refuse(viewer, req.task, "", "Cette facture est soldée : rien à relancer.");
      const level = levelAt(invoice.dueOn, today(), dunningLevels(await getSettings()));
      out = await complete("dunning_draft", { company: invoice.company, number: invoice.number, totalTtc: formatCents(invoice.totalCents - invoice.paidCents), dueOn: formatDate(invoice.dueOn), lateDays: invoice.lateDays, level: level?.key ?? null, sender: viewer.name });
      sources = [{ label: `Facture ${invoice.number}`, href: "/factures" }];
      break;
    }
    case "extract_tags": {
      await requireFeature(viewer, req.task, "candidats");
      const text = req.text.trim();
      if (!text) throw new DomainError("Collez le texte du CV.");
      if (text.length > MAX_CV_TEXT) throw new DomainError(`Texte trop long (${MAX_CV_TEXT} caractères maximum).`);
      if (mentionsHealth(text)) return refuse(viewer, req.task, text, HEALTH_REFUSAL);
      out = await complete("extract_tags", { text, vocabulary: await knownTags() });
      input = text;
      break;
    }
  }
  const usageId = await record(viewer, req.task, "ok", input, out.text);
  return { usageId, text: out.text, tags: out.tags, sources };
}

/** Retour d'information sur une réponse ou un brouillon : seul l'auteur de l'appel peut le donner. */
export async function giveFeedback(viewer: Viewer, usageId: number, value: string) {
  if (!(FEEDBACK as readonly string[]).includes(value)) throw new DomainError("Retour inconnu.");
  const [row] = await db.update(aiUsage).set({ feedback: value }).where(and(eq(aiUsage.id, usageId), eq(aiUsage.userId, viewer.id))).returning();
  if (!row) throw new DomainError("Appel introuvable.");
  await audit(viewer.id, "ai_feedback", `assistant:${row.task}`, { usageId, value });
}

export async function history(viewer: Viewer, limit = 50) {
  const rows = await db.select().from(aiMessage).where(eq(aiMessage.userId, viewer.id)).orderBy(desc(aiMessage.id)).limit(limit);
  const feedbacks = new Map((await db.select({ id: aiUsage.id, feedback: aiUsage.feedback }).from(aiUsage).where(eq(aiUsage.userId, viewer.id))).map((u) => [u.id, u.feedback]));
  return rows.reverse().map((m) => ({ id: m.id, role: m.role as "user" | "assistant", content: m.content, sources: m.sources, usageId: m.usageId, feedback: m.usageId ? (feedbacks.get(m.usageId) ?? null) : null }));
}

export async function clearHistory(viewer: Viewer) {
  await db.delete(aiMessage).where(eq(aiMessage.userId, viewer.id));
  await audit(viewer.id, "ai_clear", "assistant:history");
}

/** Journal d'usage pour l'administrateur : appels récents et bilan des retours. */
export async function usageReport(limit = 50) {
  const rows = await db.select({ id: aiUsage.id, day: aiUsage.day, task: aiUsage.task, status: aiUsage.status, provider: aiUsage.provider, feedback: aiUsage.feedback, who: user.name })
    .from(aiUsage).leftJoin(user, eq(user.id, aiUsage.userId)).orderBy(desc(aiUsage.id)).limit(limit);
  const [totals] = await db.select({
    calls: sql<number>`count(*) filter (where ${aiUsage.status} = 'ok')`.mapWith(Number),
    refused: sql<number>`count(*) filter (where ${aiUsage.status} = 'refuse')`.mapWith(Number),
    useful: sql<number>`count(*) filter (where ${aiUsage.feedback} = 'utile')`.mapWith(Number),
    notUseful: sql<number>`count(*) filter (where ${aiUsage.feedback} = 'pas_utile')`.mapWith(Number),
  }).from(aiUsage);
  return { rows, totals };
}
