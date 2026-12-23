import { and, asc, eq, isNull, or, gt, lte } from "drizzle-orm";
import { db } from "@/db";
import { onboarding, onboardingStep, onboardingTemplateStep, reporting, user } from "@/db/schema";
import { can } from "@/lib/permissions";
import { audit } from "./audit";
import { today } from "./contracts";
import { dossierOf } from "./dossiers";
import { isEmployee } from "./employees";
import { DomainError } from "./errors";
import { addDays, DEFAULT_STEPS, isLate, linkError, onboardingStatus, progress, resolved, templateError, type Link, type Owner, type StepDef } from "./onboarding-rules";

type Viewer = { id: string; roles: readonly string[] };

/** La checklist en vigueur : lignes modifiées en base, repli sur le défaut du code pour les autres. */
export async function templateSteps(): Promise<StepDef[]> {
  const rows = await db.select().from(onboardingTemplateStep);
  return DEFAULT_STEPS.map((d, i) => {
    const r = rows.find((x) => x.position === i + 1);
    return r ? { label: r.label, owner: r.owner as Owner, offset: r.dueOffsetDays, blocking: r.blocking, link: r.link as Link | null } : d;
  });
}

/** Les onboardings en cours gardent leur copie : seul le prochain en bénéficie. */
export async function saveTemplate(actorId: string, rows: StepDef[]) {
  const clean = rows.map((r) => ({ ...r, label: r.label.trim() }));
  const error = templateError(clean);
  if (error) throw new DomainError(error);
  await db.transaction(async (tx) => {
    for (const [i, r] of clean.entries()) {
      const values = { label: r.label, owner: r.owner, dueOffsetDays: r.offset, blocking: r.blocking, link: r.link };
      await tx.insert(onboardingTemplateStep).values({ position: i + 1, ...values }).onConflictDoUpdate({ target: onboardingTemplateStep.position, set: values });
    }
  });
  await audit(actorId, "update", "onboarding:template");
}

async function currentManager(userId: string, on: string) {
  const [link] = await db.select().from(reporting).where(and(eq(reporting.userId, userId), lte(reporting.startDate, on), or(isNull(reporting.endDate), gt(reporting.endDate, on))));
  return link?.managerId ?? null;
}

export async function startOnboarding(actorId: string, input: { userId: string; arrivalOn: string; managerId: string | null }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.arrivalOn) || Number.isNaN(Date.parse(input.arrivalOn))) throw new DomainError("La date d’arrivée est obligatoire.");
  const [person] = await db.select().from(user).where(eq(user.id, input.userId));
  if (!person || !isEmployee(person)) throw new DomainError("Choisissez un salarié actif.");
  if ((await db.select({ id: onboarding.id }).from(onboarding).where(eq(onboarding.userId, input.userId))).length) throw new DomainError("Un onboarding existe déjà pour ce salarié.");
  let managerId: string | null = input.managerId || (await currentManager(input.userId, today()));
  if (managerId) {
    const [manager] = await db.select().from(user).where(eq(user.id, managerId));
    if (!manager?.active || manager.roles.includes("FRL") || manager.id === input.userId) throw new DomainError("Responsable hiérarchique invalide.");
  } else managerId = null;
  const template = await templateSteps();
  const created = await db.transaction(async (tx) => {
    const [row] = await tx.insert(onboarding).values({ userId: input.userId, arrivalOn: input.arrivalOn, managerId, createdBy: actorId }).returning();
    await tx.insert(onboardingStep).values(template.map((s, i) => ({
      onboardingId: row.id, position: i + 1, label: s.label, owner: s.owner, dueOn: addDays(input.arrivalOn, s.offset), blocking: s.blocking, link: s.link,
    })));
    return row;
  });
  await audit(actorId, "create", `onboarding:${created.id}`, { userId: input.userId, arrivalOn: input.arrivalOn });
  return created;
}

type Ob = typeof onboarding.$inferSelect;
type Step = typeof onboardingStep.$inferSelect;

/** Responsable de l'étape : RH et IT = équipe d'administration (pas de rôle IT dans Pulsar), manager = le responsable désigné, salarié = lui-même. */
export function isOwner(viewer: Viewer, ob: Ob, step: Pick<Step, "owner">) {
  if (step.owner === "manager") return viewer.id === ob.managerId;
  if (step.owner === "salarie") return viewer.id === ob.userId;
  return can(viewer, "onboarding", "write");
}
/** L'équipe RH peut clôturer n'importe quelle étape pour débloquer un dossier. */
export const canAct = (viewer: Viewer, ob: Ob, step: Pick<Step, "owner">) => isOwner(viewer, ob, step) || can(viewer, "onboarding", "write");

export async function completeStep(viewer: Viewer, stepId: number, outcome: "fait" | "ignoree") {
  const [step] = await db.select().from(onboardingStep).where(eq(onboardingStep.id, stepId));
  const [ob] = step ? await db.select().from(onboarding).where(eq(onboarding.id, step.onboardingId)) : [];
  // Étape inconnue ou onboarding qui ne me concerne pas : même réponse.
  if (!step || !ob || !(canAct(viewer, ob, step) || viewer.id === ob.userId || viewer.id === ob.managerId)) throw new DomainError("Étape introuvable.");
  if (!canAct(viewer, ob, step)) throw new DomainError("Cette étape est suivie par une autre personne.");
  if (step.status !== "a_faire") throw new DomainError("Cette étape est déjà traitée.");
  if (outcome === "ignoree") {
    if (!can(viewer, "onboarding", "write")) throw new DomainError("Seule l’équipe RH peut ignorer une étape.");
    if (step.blocking) throw new DomainError("Une étape bloquante ne peut pas être ignorée.");
  } else if (step.link) {
    const dossier = await dossierOf(ob.userId);
    const error = linkError(step.link, dossier.versions, dossier.nationality, today());
    if (error) throw new DomainError(error);
  }
  await db.update(onboardingStep).set({ status: outcome, doneOn: today(), doneBy: viewer.id }).where(eq(onboardingStep.id, stepId));
  await audit(viewer.id, outcome === "fait" ? "done" : "skip", `onboarding_step:${stepId}`, { onboarding: ob.id, position: step.position });
  const all = await db.select().from(onboardingStep).where(eq(onboardingStep.onboardingId, ob.id));
  if (all.every(resolved) && !ob.completedOn) {
    await db.update(onboarding).set({ completedOn: today() }).where(eq(onboarding.id, ob.id));
    await audit(viewer.id, "complete", `onboarding:${ob.id}`);
  }
}

async function withSteps(obs: Ob[], on = today()) {
  const steps = obs.length ? await db.select().from(onboardingStep).orderBy(asc(onboardingStep.position)) : [];
  const people = new Map((await db.select({ id: user.id, name: user.name }).from(user)).map((u) => [u.id, u.name]));
  return obs.map((ob) => {
    const mine = steps.filter((s) => s.onboardingId === ob.id);
    return {
      ...ob, steps: mine, person: people.get(ob.userId) ?? ob.userId, manager: ob.managerId ? people.get(ob.managerId) ?? null : null,
      progress: progress(mine), status: onboardingStatus(mine, on),
      late: mine.filter((s) => isLate(s, on)).length, blocked: mine.filter((s) => s.blocking && isLate(s, on)).length,
    };
  });
}

/** Tableau de suivi : toute l'équipe RH, ou seulement les personnes dont on est le manager désigné. */
export async function onboardingBoard(viewer: Viewer) {
  if (!can(viewer, "onboarding")) return [];
  const all = await db.select().from(onboarding).orderBy(asc(onboarding.arrivalOn));
  const visible = can(viewer, "onboarding", "write") ? all : all.filter((o) => o.managerId === viewer.id);
  return withSteps(visible);
}

/** Détail : RH, manager désigné, ou le salarié lui-même ; sinon rien. */
export async function onboardingDetail(viewer: Viewer, id: number) {
  const [ob] = await db.select().from(onboarding).where(eq(onboarding.id, id));
  if (!ob || !(can(viewer, "onboarding", "write") || ob.managerId === viewer.id || ob.userId === viewer.id)) return null;
  return (await withSteps([ob]))[0];
}

export async function myOnboarding(userId: string) {
  const [ob] = await db.select().from(onboarding).where(eq(onboarding.userId, userId));
  return ob ? (await withSteps([ob]))[0] : null;
}

/** Ma journée : par onboarding en cours, les étapes dont je suis responsable, en retard ou à échéance sous 7 jours. */
export async function onboardingTasks(viewer: Viewer, on = today()) {
  const open = (await db.select().from(onboarding).where(isNull(onboarding.completedOn)));
  const horizon = addDays(on, 7);
  const out: { key: string; title: string; detail: string; href: string; late: boolean }[] = [];
  for (const ob of await withSteps(open, on)) {
    const mine = ob.steps.filter((s) => !resolved(s) && s.dueOn <= horizon && isOwner(viewer, ob, s));
    if (!mine.length) continue;
    const late = mine.some((s) => s.dueOn < on);
    const forMe = viewer.id === ob.userId;
    out.push({
      key: `onboarding-${ob.id}`, late,
      title: forMe ? `${mine.length} étape(s) de votre onboarding à faire` : `${mine.length} étape(s) d’onboarding à traiter${late ? ", dont en retard" : ""}`,
      detail: forMe ? mine.map((s) => s.label).join(", ") : `${ob.person} · arrivée le ${ob.arrivalOn.split("-").reverse().join("/")}`,
      href: forMe ? "/mon-onboarding" : `/onboarding/${ob.id}`,
    });
  }
  return out;
}
