/** Incidents qualité (RG-QUA-01), matériel (RG-MAT-01), échéances RH (RG-RH-01). */
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { deadline, equipment, incident, user } from "@/db/schema";
import { audit } from "./audit";
import { today } from "./contracts";
import { daysBetween } from "./dunning-rules";
import { DomainError } from "./errors";
import { listContracts } from "./contract-list";
import { assertContract, scopeOf, seesContract, type Viewer } from "./scope";

/** Statuts non régressifs (D362). */
export const INCIDENT_STATUS = { ouvert: "Ouvert", analyse: "En analyse", plan: "Plan d’actions", clos: "Clos" } as const;
type IncidentStatus = keyof typeof INCIDENT_STATUS;
const RANK = Object.keys(INCIDENT_STATUS);

export async function openIncident(viewer: Viewer, contractId: number, title: string) {
  await assertContract(viewer, contractId);
  if (!title.trim()) throw new DomainError("Décrivez l’incident.");
  const [created] = await db.insert(incident).values({ contractId, title: title.trim(), openedOn: today() }).returning();
  await audit(viewer.id, "create", `incident:${created.id}`);
  return created;
}

export async function updateIncident(viewer: Viewer, id: number, status: string, plan: string) {
  const [row] = await db.select().from(incident).where(eq(incident.id, id));
  if (!row) throw new DomainError("Incident introuvable.");
  await assertContract(viewer, row.contractId);
  if (RANK.indexOf(status) < RANK.indexOf(row.status)) throw new DomainError("Un incident ne revient pas en arrière.");
  if (status === "clos" && !(plan.trim() || row.plan)) throw new DomainError("Un plan d’actions est nécessaire avant la clôture.");
  await db.update(incident).set({ status: status as IncidentStatus, plan: plan.trim() || row.plan }).where(eq(incident.id, id));
  await audit(viewer.id, "status", `incident:${id}`, { status });
}

export async function listIncidents(viewer: Viewer) {
  const scope = await scopeOf(viewer);
  const contracts = new Map((await listContracts()).filter((c) => seesContract(scope, c)).map((c) => [c.id, c]));
  return (await db.select().from(incident).orderBy(desc(incident.id)))
    .filter((i) => contracts.has(i.contractId))
    // Ouvert depuis plus de 30 jours : alerte.
    .map((i) => ({ ...i, contract: contracts.get(i.contractId)!, late: i.status !== "clos" && daysBetween(i.openedOn, today()) > 30 }));
}

export async function addEquipment(actorId: string, label: string, serialNumber: string, warrantyUntil: string) {
  if (!label.trim() || !serialNumber.trim()) throw new DomainError("Libellé et numéro de série obligatoires.");
  const [created] = await db.insert(equipment).values({ label: label.trim(), serialNumber: serialNumber.trim(), warrantyUntil: warrantyUntil || null }).onConflictDoNothing().returning();
  if (!created) throw new DomainError("Ce numéro de série existe déjà.");
  await audit(actorId, "create", `equipment:${created.id}`);
}

/** RG-MAT-01 : prêt ou restitution. Aucun don : le statut n'existe pas. */
export async function lendEquipment(actorId: string, id: number, holderId: string | null) {
  const [row] = await db.select().from(equipment).where(eq(equipment.id, id));
  if (!row) throw new DomainError("Matériel introuvable.");
  if (holderId && row.holderId) throw new DomainError("Ce matériel est déjà prêté.");
  if (holderId) {
    const [person] = await db.select().from(user).where(eq(user.id, holderId));
    // RG-CONF-01 : aucun prêt à un freelance.
    if (!person?.active || person.roles.includes("FRL")) throw new DomainError("Action réservée aux salariés.");
  }
  await db.update(equipment).set({ holderId, lentOn: holderId ? today() : null }).where(eq(equipment.id, id));
  await audit(actorId, holderId ? "lend" : "return", `equipment:${id}`, { holderId });
}

export const listEquipment = () =>
  db.select({ item: equipment, holder: user.name, active: user.active }).from(equipment).leftJoin(user, eq(equipment.holderId, user.id)).orderBy(asc(equipment.label));

export const DEADLINES = { essai: "Fin de période d’essai", annuel: "Entretien annuel", professionnel: "Entretien professionnel", medical: "Visite médicale" } as const;

export async function addDeadline(actorId: string, userId: string, type: string, dueOn: string) {
  if (!(type in DEADLINES) || !userId || !dueOn) throw new DomainError("Salarié, type et date obligatoires.");
  await db.insert(deadline).values({ userId, type, dueOn });
  await audit(actorId, "create", `deadline:${userId}`, { type, dueOn });
}

export async function closeDeadline(actorId: string, id: number) {
  const [row] = await db.update(deadline).set({ doneBy: actorId, doneOn: today() }).where(and(eq(deadline.id, id), isNull(deadline.doneOn))).returning();
  if (!row) throw new DomainError("Échéance introuvable ou déjà traitée.");
  await audit(actorId, "done", `deadline:${id}`);
}

/** Le manager voit les échéances de ses consultants, en lecture. */
export async function listDeadlines(viewer: Viewer) {
  const scope = await scopeOf(viewer);
  const rows = await db.select({ d: deadline, name: user.name }).from(deadline).innerJoin(user, eq(deadline.userId, user.id)).orderBy(asc(deadline.dueOn));
  return rows.filter((r) => scope.all || scope.ids.has(r.d.userId)).map(({ d, name }) => ({ ...d, name, overdue: !d.doneOn && d.dueOn < today() }));
}
