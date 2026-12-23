import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { document, formalNotice, user, workAccident } from "@/db/schema";
import { audit } from "./audit";
import { today } from "./contracts";
import { inForce, needsPermit } from "./dossier-rules";
import { DomainError } from "./errors";
import { listElections } from "./elections";
import { SEATS } from "./election-rules";
import { ACCIDENT_LABEL, accidentStatus, NOTICE_LABEL, noticeStatus } from "./register-rules";
import { assertActive, labelsOf } from "./referentials";
import { staffLines } from "./staff";
import { COLLEGES } from "./staff-rules";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function recordAccident(actorId: string, input: { userId: string; occurredOn: string; place: string; description: string; daysOff: number; declaredOn: string | null }) {
  const [person] = await db.select().from(user).where(eq(user.id, input.userId));
  if (!person) throw new DomainError("Personne introuvable.");
  if (!DATE.test(input.occurredOn) || input.occurredOn > today()) throw new DomainError("La date de l’accident ne peut pas être dans le futur.");
  if (!input.place.trim() || input.place.length > 150) throw new DomainError("Le lieu est obligatoire (150 caractères au plus).");
  if (!input.description.trim() || input.description.length > 2000) throw new DomainError("Les circonstances sont obligatoires (2 000 caractères au plus).");
  if (!Number.isInteger(input.daysOff) || input.daysOff < 0 || input.daysOff > 365) throw new DomainError("Les jours d’arrêt sont un entier de 0 à 365.");
  if (input.declaredOn && (!DATE.test(input.declaredOn) || input.declaredOn < input.occurredOn || input.declaredOn > today())) throw new DomainError("La déclaration se situe entre l’accident et aujourd’hui.");
  const [created] = await db.insert(workAccident).values({ ...input, place: input.place.trim(), description: input.description.trim(), declaredOn: input.declaredOn || null, createdBy: actorId }).returning();
  await audit(actorId, "create", `work_accident:${created.id}`, { daysOff: input.daysOff });
  return created;
}

export async function recordNotice(actorId: string, input: { authority: string; receivedOn: string; subject: string; deadlineOn: string }) {
  await assertActive("notice_authority", input.authority, "Autorité inconnue.");
  if (!DATE.test(input.receivedOn) || input.receivedOn > today()) throw new DomainError("La date de réception ne peut pas être dans le futur.");
  if (!input.subject.trim() || input.subject.length > 300) throw new DomainError("L’objet est obligatoire (300 caractères au plus).");
  if (!DATE.test(input.deadlineOn) || input.deadlineOn < input.receivedOn) throw new DomainError("Le délai de réponse ne peut pas précéder la réception.");
  const [created] = await db.insert(formalNotice).values({ ...input, subject: input.subject.trim(), createdBy: actorId }).returning();
  await audit(actorId, "create", `formal_notice:${created.id}`, { authority: input.authority });
  return created;
}

export async function answerNotice(actorId: string, id: number, input: { respondedOn: string; response: string }) {
  const [n] = await db.select().from(formalNotice).where(eq(formalNotice.id, id));
  if (!n) throw new DomainError("Mise en demeure introuvable.");
  if (n.respondedOn) throw new DomainError("Cette mise en demeure a déjà reçu une réponse.");
  if (!DATE.test(input.respondedOn) || input.respondedOn < n.receivedOn || input.respondedOn > today()) throw new DomainError("La réponse se situe entre la réception et aujourd’hui.");
  if (!input.response.trim() || input.response.length > 2000) throw new DomainError("La réponse apportée est obligatoire (2 000 caractères au plus).");
  await db.update(formalNotice).set({ respondedOn: input.respondedOn, response: input.response.trim() }).where(eq(formalNotice.id, id));
  await audit(actorId, "answer", `formal_notice:${id}`);
}

export const listAccidents = (on = today()) =>
  db.select({ a: workAccident, name: user.name }).from(workAccident).innerJoin(user, eq(user.id, workAccident.userId)).orderBy(desc(workAccident.occurredOn), desc(workAccident.id))
    .then((rows) => rows.map((r) => ({ ...r.a, name: r.name, status: accidentStatus(r.a, on) })));

export const listNotices = async (on = today()) =>
  (await db.select().from(formalNotice).orderBy(desc(formalNotice.receivedOn), desc(formalNotice.id))).map((n) => ({ ...n, status: noticeStatus(n, on) }));

export const REGISTERS = {
  personnel: "Registre unique du personnel",
  accidents: "Registre des accidents du travail",
  delegues: "Registre des délégués (élus du CSE)",
  "mises-en-demeure": "Registre des mises en demeure",
} as const;
export type RegisterKey = keyof typeof REGISTERS;
export const isRegisterKey = (key: string): key is RegisterKey => key in REGISTERS;

/** Contenu d'un registre : en-têtes et lignes, dates au format AAAA-MM-JJ. Sert à l'écran, au CSV et à l'archive de contrôle. */
export async function registerTable(key: RegisterKey, on = today()): Promise<{ head: string[]; rows: string[][] }> {
  if (key === "personnel") {
    const [lines, contractLabel, permits] = await Promise.all([staffLines(), labelsOf("staff_contract_type"), db.select().from(document).where(and(eq(document.type, "titre_sejour")))]);
    return {
      head: ["Nom", "Emploi", "Contrat", "Quotité (%)", "Collège", "Entrée", "Sortie", "Nationalité", "Autorisation de travail"],
      rows: lines.map((l) => {
        const permit = needsPermit(l.nationality) ? inForce(permits.filter((p) => p.userId === l.userId), "titre_sejour") : null;
        return [l.name, l.jobTitle, contractLabel(l.contractType), String(l.fte), COLLEGES[l.college as keyof typeof COLLEGES] ?? l.college, l.entryOn, l.exitOn ?? "", l.nationality,
          !needsPermit(l.nationality) ? "Non requise" : permit ? `Titre valide jusqu’au ${permit.expiresOn ?? "sans échéance"}` : "Titre manquant"];
      }),
    };
  }
  if (key === "accidents") {
    return {
      head: ["Date", "Salarié", "Lieu", "Circonstances", "Jours d’arrêt", "Déclaration CPAM", "Statut"],
      rows: (await listAccidents(on)).map((a) => [a.occurredOn, a.name, a.place, a.description, String(a.daysOff), a.declaredOn ?? "", ACCIDENT_LABEL[a.status]]),
    };
  }
  if (key === "delegues") {
    return {
      head: ["Élu", "Collège", "Siège", "Début du mandat", "Fin du mandat", "Protégé jusqu’au", "Élection"],
      rows: (await listElections(on)).flatMap((e) => e.mandates).map((m) => [m.name, COLLEGES[m.college as keyof typeof COLLEGES] ?? m.college, SEATS[m.seat], m.startOn, m.endOn, m.protectedUntil, m.electionLabel]),
    };
  }
  const authority = await labelsOf("notice_authority");
  return {
    head: ["Reçue le", "Autorité", "Objet", "Réponse avant le", "Répondue le", "Réponse apportée", "Statut"],
    rows: (await listNotices(on)).map((n) => [n.receivedOn, authority(n.authority), n.subject, n.deadlineOn, n.respondedOn ?? "", n.response ?? "", NOTICE_LABEL[n.status]]),
  };
}

/** Ma journée : accidents à déclarer ou déclarés hors délai sans déclaration, mises en demeure en retard ou proches. */
export async function registerAlerts(on = today()) {
  const out: { key: string; title: string; detail: string; late: boolean }[] = [];
  for (const a of await listAccidents(on)) {
    if (a.status === "a_declarer" || a.status === "hors_delai") out.push({ key: `accident-${a.id}`, title: a.status === "hors_delai" ? "Accident du travail non déclaré, délai dépassé" : "Accident du travail à déclarer à la CPAM", detail: `${a.name} · ${a.occurredOn} · ${a.place}`, late: a.status === "hors_delai" });
  }
  for (const n of await listNotices(on)) {
    if (n.status === "en_retard" || n.status === "bientot") out.push({ key: `mise-en-demeure-${n.id}`, title: n.status === "en_retard" ? "Mise en demeure sans réponse, délai dépassé" : "Mise en demeure à traiter", detail: `${n.subject} · réponse avant le ${n.deadlineOn}`, late: n.status === "en_retard" });
  }
  return out;
}
