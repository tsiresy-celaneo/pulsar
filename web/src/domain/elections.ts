import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { election, electionCandidate, electionStep, staffRecord, user } from "@/db/schema";
import { storeFile } from "@/lib/storage";
import { audit } from "./audit";
import { today } from "./contracts";
import { DomainError } from "./errors";
import { eligibilityError, electionStatus, mandateEnd, mandateState, MANDATE_YEARS, protectedUntil, schedule, stepState, type Seat } from "./election-rules";
import { getSettings } from "./settings";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

async function findElection(id: number) {
  const [row] = await db.select().from(election).where(eq(election.id, id));
  if (!row) throw new DomainError("Élection introuvable.");
  return row;
}

export async function createElection(actorId: string, input: { label: string; firstRoundOn: string; secondRoundOn: string | null; mandateYears: number }) {
  const label = input.label.trim();
  if (!label || label.length > 120) throw new DomainError("L’intitulé est obligatoire (120 caractères au plus).");
  if (!DATE.test(input.firstRoundOn)) throw new DomainError("La date du premier tour est obligatoire.");
  if (input.secondRoundOn && (!DATE.test(input.secondRoundOn) || input.secondRoundOn <= input.firstRoundOn)) throw new DomainError("Le second tour doit suivre le premier.");
  if (!Number.isInteger(input.mandateYears) || input.mandateYears < MANDATE_YEARS.min || input.mandateYears > MANDATE_YEARS.max) throw new DomainError(`Le mandat dure de ${MANDATE_YEARS.min} à ${MANDATE_YEARS.max} ans.`);
  const created = await db.transaction(async (tx) => {
    const [e] = await tx.insert(election).values({ label, firstRoundOn: input.firstRoundOn, secondRoundOn: input.secondRoundOn || null, mandateYears: input.mandateYears, createdBy: actorId }).returning();
    await tx.insert(electionStep).values(schedule(e.firstRoundOn, e.secondRoundOn).map((s) => ({ ...s, electionId: e.id })));
    return e;
  });
  await audit(actorId, "create", `election:${created.id}`, { firstRoundOn: created.firstRoundOn });
  return created;
}

/** Planifie le second tour (carence au premier) ; le PV est reporté en conséquence. */
export async function setSecondRound(actorId: string, electionId: number, secondRoundOn: string) {
  const e = await findElection(electionId);
  if (e.proclaimedOn) throw new DomainError("Les résultats sont proclamés : l’élection est terminée.");
  if (e.secondRoundOn) throw new DomainError("Un second tour est déjà planifié.");
  if (!DATE.test(secondRoundOn) || secondRoundOn <= e.firstRoundOn) throw new DomainError("Le second tour doit suivre le premier.");
  const steps = schedule(e.firstRoundOn, secondRoundOn);
  await db.transaction(async (tx) => {
    await tx.update(election).set({ secondRoundOn }).where(eq(election.id, electionId));
    await tx.insert(electionStep).values(steps.filter((s) => s.kind === "tour_2").map((s) => ({ ...s, electionId })));
    await tx.update(electionStep).set({ dueOn: steps.find((s) => s.kind === "pv")!.dueOn }).where(and(eq(electionStep.electionId, electionId), eq(electionStep.kind, "pv")));
  });
  await audit(actorId, "second_round", `election:${electionId}`, { secondRoundOn });
}

/** Clôture une étape. Un scrutin ne se clôt pas avant sa date ; le PV exige un fichier, des élus et une date de proclamation. */
export async function completeStep(actorId: string, stepId: number, input: { file?: { name: string; bytes: Uint8Array }; proclaimedOn?: string } = {}) {
  const [step] = await db.select().from(electionStep).where(eq(electionStep.id, stepId));
  if (!step) throw new DomainError("Étape introuvable.");
  if (step.doneOn) throw new DomainError("Cette étape est déjà clôturée.");
  const e = await findElection(step.electionId);
  const on = today();
  const steps = await db.select().from(electionStep).where(eq(electionStep.electionId, e.id));
  if ((step.kind === "tour_1" || step.kind === "tour_2") && step.dueOn > on) throw new DomainError("Ce scrutin n’a pas encore eu lieu.");
  const file = input.file?.bytes.length ? { fileName: input.file.name.slice(0, 200), storedName: await storeFile(input.file.bytes) } : {};
  if (step.kind === "pv") {
    const rounds = steps.filter((s) => s.kind === "tour_1" || s.kind === "tour_2");
    if (rounds.some((s) => !s.doneOn)) throw new DomainError("Clôturez d’abord les scrutins.");
    if (!("storedName" in file)) throw new DomainError("Déposez le procès-verbal (PDF, PNG ou JPG).");
    const proclaimedOn = input.proclaimedOn ?? "";
    const lastRound = e.secondRoundOn ?? e.firstRoundOn;
    if (!DATE.test(proclaimedOn) || proclaimedOn < lastRound || proclaimedOn > on) throw new DomainError("La proclamation se situe entre le dernier tour et aujourd’hui.");
    const seats = await db.select().from(electionCandidate).where(eq(electionCandidate.electionId, e.id));
    if (!seats.some((c) => c.outcome === "titulaire")) throw new DomainError("Saisissez les résultats : au moins un titulaire élu.");
    await db.update(election).set({ proclaimedOn }).where(eq(election.id, e.id));
  }
  await db.update(electionStep).set({ doneOn: on, doneBy: actorId, ...file }).where(eq(electionStep.id, stepId));
  await audit(actorId, "complete_step", `election_step:${stepId}`, { kind: step.kind });
}

export async function addCandidate(actorId: string, input: { electionId: number; userId: string; listName: string }) {
  const e = await findElection(input.electionId);
  if (e.proclaimedOn) throw new DomainError("Les résultats sont proclamés : plus de candidature.");
  const [record] = await db.select().from(staffRecord).where(eq(staffRecord.userId, input.userId));
  if (!record) throw new DomainError("Cette personne n’a pas de fiche de personnel (écran Effectif).");
  const error = eligibilityError(record.entryOn, record.exitOn, e.firstRoundOn);
  if (error) throw new DomainError(error);
  const listName = input.listName.trim() || "Liste libre";
  const [created] = await db.insert(electionCandidate).values({ electionId: e.id, userId: input.userId, college: record.college, listName: listName.slice(0, 80), createdBy: actorId }).onConflictDoNothing().returning();
  if (!created) throw new DomainError("Cette personne est déjà candidate.");
  await audit(actorId, "candidate", `election:${e.id}`, { userId: input.userId });
  return created;
}

export async function recordOutcome(actorId: string, candidateId: number, outcome: string) {
  if (!["titulaire", "suppleant", "non_elu"].includes(outcome)) throw new DomainError("Résultat inconnu.");
  const [c] = await db.select().from(electionCandidate).where(eq(electionCandidate.id, candidateId));
  if (!c) throw new DomainError("Candidature introuvable.");
  const e = await findElection(c.electionId);
  if (e.proclaimedOn) throw new DomainError("Les résultats sont proclamés : ils ne se modifient plus.");
  if (e.firstRoundOn > today()) throw new DomainError("Le premier tour n’a pas encore eu lieu.");
  await db.update(electionCandidate).set({ outcome }).where(eq(electionCandidate.id, candidateId));
  await audit(actorId, "outcome", `election_candidate:${candidateId}`, { outcome });
}

export type Mandate = { userId: string; name: string; college: string; seat: Seat; startOn: string; endOn: string; protectedUntil: string; state: ReturnType<typeof mandateState>; electionId: number; electionLabel: string };

/** Élections avec leurs étapes, candidats, état et mandats. */
export async function listElections(on = today()) {
  const [elections, steps, candidates, settings] = await Promise.all([
    db.select().from(election).orderBy(desc(election.firstRoundOn), desc(election.id)),
    db.select().from(electionStep).orderBy(asc(electionStep.dueOn), asc(electionStep.id)),
    db.select({ c: electionCandidate, name: user.name }).from(electionCandidate).innerJoin(user, eq(user.id, electionCandidate.userId)).orderBy(asc(user.name)),
    getSettings(),
  ]);
  const alertDays = settings["conformite.mandate_alert_days"];
  return elections.map((e) => {
    const mine = candidates.filter((x) => x.c.electionId === e.id).map((x) => ({ ...x.c, name: x.name }));
    const endOn = e.proclaimedOn ? mandateEnd(e.proclaimedOn, e.mandateYears) : null;
    const mandates: Mandate[] = endOn ? mine.filter((c) => c.outcome && c.outcome !== "non_elu").map((c) => ({ userId: c.userId, name: c.name, college: c.college, seat: c.outcome as Seat, startOn: e.proclaimedOn!, endOn, protectedUntil: protectedUntil(c.outcome as Seat, e.firstRoundOn, endOn), state: mandateState(endOn, on, alertDays), electionId: e.id, electionLabel: e.label })) : [];
    return {
      ...e, status: electionStatus(e, on), endOn, mandates, candidates: mine,
      steps: steps.filter((s) => s.electionId === e.id).map((s) => ({ ...s, state: stepState(s, on) })),
    };
  });
}

/** Alertes : étapes en retard, et fin de mandat (la dernière élection proclamée, si aucune ne la remplace). */
export async function electionAlerts(on = today()) {
  const elections = await listElections(on);
  const out: { key: string; title: string; detail: string }[] = [];
  for (const e of elections.filter((x) => x.status !== "termine")) {
    const late = e.steps.filter((s) => s.state === "en_retard");
    if (late.length) out.push({ key: `election-${e.id}`, title: `Élection « ${e.label} » : ${late.length} étape(s) en retard`, detail: late.map((s) => s.label).join(", ") });
  }
  const latest = elections.find((e) => e.endOn);
  const successor = latest && elections.some((e) => e.firstRoundOn > latest.firstRoundOn);
  if (latest?.endOn && !successor) {
    const state = mandateState(latest.endOn, on, (await getSettings())["conformite.mandate_alert_days"]);
    if (state !== "en_cours") out.push({ key: `mandat-${latest.id}`, title: state === "echu" ? "Mandat du CSE échu" : "Fin du mandat du CSE proche", detail: `Les mandats issus de « ${latest.label} » prennent fin le ${latest.endOn} : organisez de nouvelles élections.` });
  }
  return out;
}

export async function electionStepFile(id: number) {
  const [row] = await db.select().from(electionStep).where(eq(electionStep.id, id));
  return row?.storedName ? { storedName: row.storedName, fileName: row.fileName ?? "document" } : null;
}
