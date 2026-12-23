/**
 * Assistant IA simulé : aucun appel réseau, aucune clé. Réponses déterministes (règles et gabarits) à partir de données
 * déjà filtrées par les droits et le périmètre de l'utilisateur : ce module ne lit jamais la base.
 *
 * Fournisseur réel : `AI_PROVIDER` (défaut `simulation`). Sans `AI_API_KEY`, le simulateur répond toujours. Avec une clé et un
 * autre fournisseur, `complete` échoue tant qu'aucun fournisseur n'est branché ici (mieux vaut échouer que laisser croire à une IA réelle).
 * Le contrat est unique : `complete(task, input)` rend `{ text, tags? }` ; l'appelant marque tout résultat comme brouillon.
 */
import { formatSkills, parseSkills } from "@/domain/skill-rules";

export type AnswerSection = { title: string; lines: string[] };

export type AiInputs = {
  answer: { question: string; sections: AnswerSection[]; refusals: string[] };
  summarize_need: { ref: string; title: string; company: string; stage: string; received: string; months: number; positions: number; description: string | null; required: string[]; positioned: number; delayHours: number | null; late: boolean };
  summarize_thread: { subject: string; messages: { author: string; body: string }[] };
  dunning_draft: { company: string; number: string; totalTtc: string; dueOn: string; lateDays: number; level: string | null; sender: string };
  extract_tags: { text: string; vocabulary: string[] };
  suggest_reply: { subject: string; me: string; last: { author: string; body: string } };
};
export type AiTaskName = keyof AiInputs;
export type AiOutput = { text: string; tags?: string };

/** Nom du fournisseur effectivement utilisé (journal d'usage). */
export const aiProviderName = () => (process.env.AI_PROVIDER && process.env.AI_API_KEY ? process.env.AI_PROVIDER : "simulation");

const cut = (s: string, n = 160) => {
  const flat = s.replace(/\s+/g, " ").trim();
  return flat.length > n ? `${flat.slice(0, n - 1).trimEnd()}…` : flat;
};
const firstName = (full: string) => full.trim().split(/\s+/)[0] ?? full;

const SUGGESTIONS = "Essayez : « Quelles sont mes tâches ? », « Quels besoins sont ouverts ? », « Quelles factures sont en retard ? », « Mes congés », « Ai-je des messages non lus ? ».";

const answer = ({ sections, refusals }: AiInputs["answer"]): AiOutput => {
  if (sections.length === 0 && refusals.length === 0) return { text: `Je ne sais répondre qu’aux questions sur vos données Pulsar. ${SUGGESTIONS}` };
  const parts = sections.map((s) => `${s.title}\n${s.lines.length ? s.lines.map((l) => `- ${l}`).join("\n") : "- Rien à signaler."}`);
  return { text: [...parts, ...refusals].join("\n\n") };
};

const summarizeNeed = (n: AiInputs["summarize_need"]): AiOutput => {
  const lines = [
    `${n.ref} « ${n.title} » chez ${n.company}, étape ${n.stage}.`,
    `Reçu le ${n.received} pour ${n.positions} poste(s) sur ${n.months} mois.`,
    n.required.length ? `Tags exigés : ${n.required.join(", ")}.` : "Aucun tag exigé : le matching n’est pas possible.",
    n.positioned ? `${n.positioned} candidat(s) positionné(s).` : "Aucun candidat positionné.",
  ];
  if (n.late) lines.push(`Point d’attention : aucun CV présenté depuis ${n.delayHours} h ouvrées (seuil de 48 h).`);
  if (n.description) lines.push(`Description : ${cut(n.description, 200)}`);
  return { text: lines.join("\n") };
};

const summarizeThread = ({ subject, messages }: AiInputs["summarize_thread"]): AiOutput => {
  const people = [...new Set(messages.map((m) => m.author))];
  const last = messages.at(-1);
  const lines = [`Fil « ${subject} » : ${messages.length} message(s), ${people.join(", ")}.`];
  if (messages[0]) lines.push(`Départ (${messages[0].author}) : ${cut(messages[0].body)}`);
  if (last && messages.length > 1) lines.push(`Dernier message (${last.author}) : ${cut(last.body)}`);
  const question = last?.body.split(/(?<=[?])/).map((s) => s.trim()).filter((s) => s.endsWith("?")).at(-1);
  if (question) lines.push(`Question en attente : ${cut(question)}`);
  return { text: lines.join("\n") };
};

const TONE: Record<string, { object: string; body: string }> = {
  rappel: { object: "Rappel d’échéance", body: "Nous vous rappelons que la facture ci-dessous arrive à échéance." },
  niveau_1: { object: "Facture échue", body: "Sauf erreur de notre part, la facture ci-dessous n’a pas encore été réglée." },
  niveau_2: { object: "Deuxième relance", body: "Malgré notre précédent message, la facture ci-dessous reste impayée." },
  niveau_3: { object: "Dernière relance avant mise en demeure", body: "Cette facture reste impayée malgré nos relances. Nous vous demandons de la régler sans délai." },
  mise_en_demeure: { object: "Mise en demeure de payer", body: "Faute de règlement, nous vous mettons en demeure de payer la facture ci-dessous sous 8 jours, à défaut de quoi nous engagerons le recouvrement." },
};

const dunningDraft = (d: AiInputs["dunning_draft"]): AiOutput => {
  const tone = TONE[d.level ?? ""] ?? TONE.niveau_1;
  const late = d.lateDays > 0 ? ` (${d.lateDays} jour(s) de retard)` : "";
  return { text: `Objet : ${tone.object} — facture ${d.number}\n\nBonjour,\n\n${tone.body}\n\nFacture ${d.number} · ${d.totalTtc} TTC · échéance le ${d.dueOn}${late}.\n\nSi le règlement a été effectué entre-temps, merci de ne pas tenir compte de ce message.\n\nCordialement,\n${d.sender}` };
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Niveau déduit des années d'expérience ou des mots voisins ; sans indice, le niveau par défaut s'applique. */
function levelAround(text: string, at: number, length: number) {
  // La proposition (jusqu'à la virgule, au point-virgule ou au retour à la ligne) qui contient le terme.
  const start = Math.max(text.lastIndexOf(",", at), text.lastIndexOf(";", at), text.lastIndexOf("\n", at), at - 80) + 1;
  const ends = [",", ";", "\n"].map((c) => text.indexOf(c, at + length)).filter((i) => i >= 0);
  const near = text.slice(start, Math.min(at + length + 80, ...ends)).toLowerCase();
  if (/\b(notions?|initiation|débutant|debutant)\b/.test(near)) return "debutant";
  if (/\b(expert|expertise)\b/.test(near)) return "expert";
  const years = [...near.matchAll(/(\d{1,2})\s*(?:ans?|années?)/g)].map((m) => Number(m[1]));
  if (!years.length) return "";
  const y = Math.max(...years);
  return y >= 8 ? "expert" : y >= 5 ? "confirme" : y >= 2 ? "intermediaire" : "debutant";
}

const extractTags = ({ text, vocabulary }: AiInputs["extract_tags"]): AiOutput => {
  const found: { tag: string; at: number; level: string }[] = [];
  for (const term of [...new Set(vocabulary)]) {
    const hit = new RegExp(`(?<![\\w+#.])${escape(term)}(?![\\w+#])`, "i").exec(text);
    if (hit) found.push({ tag: term, at: hit.index, level: levelAround(text, hit.index, term.length) });
  }
  // « Spring » dans « Spring Boot » n'est pas un tag de plus.
  const alone = found.filter((f) => !found.some((g) => g.tag.length > f.tag.length && g.at <= f.at && g.at + g.tag.length >= f.at + f.tag.length));
  const raw = alone.sort((a, b) => a.at - b.at).map((f) => `${f.tag}${f.level ? `:${f.level}` : ""}`).join(", ");
  const skills = parseSkills(raw);
  if (!skills.length) return { text: "Aucun tag reconnu dans ce texte.", tags: "" };
  const tags = formatSkills(skills);
  return { text: `${skills.length} tag(s) repéré(s) dans le CV : ${tags}.\nNiveaux estimés d’après les années d’expérience citées ; à corriger avant d’enregistrer.`, tags };
};

const suggestReply = ({ subject, me, last }: AiInputs["suggest_reply"]): AiOutput => {
  const body = /\?/.test(last.body)
    ? "Je prends bien note de votre question et je reviens vers vous d’ici demain avec une réponse précise."
    : /\b(rdv|réunion|point|dispo|disponib)/i.test(last.body)
      ? "Je suis disponible : pouvez-vous me proposer deux créneaux ?"
      : "C’est bien noté, merci pour l’information.";
  return { text: `Bonjour ${firstName(last.author)},\n\nMerci pour votre message au sujet de « ${cut(subject, 80)} ». ${body}\n\nCordialement,\n${me}` };
};

/** Point d'entrée unique de l'IA. */
export async function complete<T extends AiTaskName>(task: T, input: AiInputs[T]): Promise<AiOutput> {
  if (process.env.AI_PROVIDER && process.env.AI_PROVIDER !== "simulation" && process.env.AI_API_KEY) {
    throw new Error(`Fournisseur d’IA « ${process.env.AI_PROVIDER} » non branché : voir src/sim/ai.ts (AI_PROVIDER=simulation pour la démonstration).`);
  }
  const i = input as never;
  switch (task) {
    case "answer": return answer(i);
    case "summarize_need": return summarizeNeed(i);
    case "summarize_thread": return summarizeThread(i);
    case "dunning_draft": return dunningDraft(i);
    case "extract_tags": return extractTags(i);
    case "suggest_reply": return suggestReply(i);
    default: throw new Error("Tâche d’IA inconnue.");
  }
}
