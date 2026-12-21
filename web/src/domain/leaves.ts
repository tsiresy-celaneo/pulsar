import { and, asc, desc, eq, gte, lte, ne } from "drizzle-orm";
import { db } from "@/db";
import { contract, leave, need, positioning, user } from "@/db/schema";
import { now } from "@/lib/clock";
import { businessDays } from "@/lib/calendar";
import { can } from "@/lib/permissions";
import { storeFile } from "@/lib/storage";
import { absences as payrollAbsences } from "@/sim/payfit";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { LEAVE_TYPES, type LeaveType } from "./leave-types";
import { scopeOf, type Viewer } from "./scope";

export type LeaveInput = { type: string; startDate: string; endDate: string; proof?: Uint8Array };

export async function requestLeave(userId: string, input: LeaveInput) {
  if (!(input.type in LEAVE_TYPES)) throw new DomainError("Type d’absence inconnu.");
  if (!input.startDate || !input.endDate || input.endDate < input.startDate) throw new DomainError("La fin doit suivre le début.");
  const [overlap] = await db.select().from(leave).where(and(
    eq(leave.userId, userId), ne(leave.status, "refusee"),
    lte(leave.startDate, input.endDate), gte(leave.endDate, input.startDate),
  ));
  if (overlap) throw new DomainError("Une absence existe déjà sur cette période.");
  // D66 : maladie avec arrêt obligatoire, sans validation.
  const sick = input.type === "maladie";
  if (sick && !input.proof?.length) throw new DomainError("L’arrêt de travail est obligatoire.");
  const [created] = await db.insert(leave).values({
    userId, type: input.type as LeaveType, startDate: input.startDate, endDate: input.endDate,
    status: sick ? "validee" : "demande",
    storedName: sick ? await storeFile(input.proof!) : null,
  }).returning();
  await audit(userId, "request", `leave:${created.id}`);
  return created;
}

/** D56 : ADV et direction pour tous ; manager et BU pour leur équipe ; commercial pour ses consultants. */
async function canDecideFor(viewer: Viewer, userId: string) {
  if (viewer.id === userId || !can(viewer, "conges", "write")) return false;
  if (viewer.roles.some((r) => ["SA", "AD", "ADV"].includes(r))) return true;
  const scope = await scopeOf(viewer);
  if (scope.all || scope.ids.has(userId)) return true;
  const missions = await db.select({ ownerId: need.ownerId }).from(contract)
    .innerJoin(positioning, eq(contract.positioningId, positioning.id))
    .innerJoin(need, eq(positioning.needId, need.id))
    .where(eq(contract.consultantId, userId));
  return missions.some((m) => m.ownerId === viewer.id);
}

export async function decideLeave(viewer: Viewer, id: number, accept: boolean, reason = "") {
  const [row] = await db.select().from(leave).where(eq(leave.id, id));
  if (!row || row.status !== "demande") throw new DomainError("Cette demande n’est plus à décider.");
  if (!(await canDecideFor(viewer, row.userId))) throw new DomainError("Vous ne pouvez pas décider de cette demande.");
  if (!accept && !reason.trim()) throw new DomainError("Le motif du refus est obligatoire.");
  await db.update(leave).set({ status: accept ? "validee" : "refusee", refusalReason: accept ? null : reason.trim(), decidedBy: viewer.id, decidedAt: now() }).where(eq(leave.id, id));
  await audit(viewer.id, accept ? "validate" : "refuse", `leave:${id}`);
}

export async function markReported(viewer: Viewer, id: number) {
  if (!viewer.roles.some((r) => ["SA", "AD", "ADV"].includes(r))) throw new DomainError("Le report PayFit est fait par l’ADV.");
  const [row] = await db.update(leave).set({ reportedAt: now() }).where(and(eq(leave.id, id), eq(leave.status, "validee"))).returning();
  if (!row) throw new DomainError("Seule une absence validée se reporte.");
  await audit(viewer.id, "report", `leave:${id}`);
}

export const myLeaves = (userId: string) => db.select().from(leave).where(eq(leave.userId, userId)).orderBy(desc(leave.startDate));

/** Demandes visibles par le valideur ; le motif maladie n'est montré qu'à l'ADV et à la direction (D60). */
export async function teamLeaves(viewer: Viewer) {
  const rows = await db.select({ leave, name: user.name }).from(leave).innerJoin(user, eq(leave.userId, user.id)).orderBy(asc(leave.startDate));
  const seesSickness = viewer.roles.some((r) => ["SA", "AD", "ADV", "DD"].includes(r));
  const visible = [];
  for (const row of rows) {
    if (!(await canDecideFor(viewer, row.leave.userId))) continue;
    const typeLabel = row.leave.type === "maladie" && !seesSickness ? "Absent" : LEAVE_TYPES[row.leave.type as LeaveType];
    visible.push({ ...row.leave, name: row.name, typeLabel });
  }
  return visible;
}

/** Absences du mois : PayFit (simulé) et demandes validées dans Pulsar. */
export async function absencesOf(userId: string, email: string, month: string) {
  const result = await payrollAbsences(email, month);
  const rows = await db.select().from(leave).where(and(eq(leave.userId, userId), eq(leave.status, "validee")));
  for (const day of businessDays(month)) {
    if (rows.some((l) => l.startDate <= day && day <= l.endDate)) result[day] = 1;
  }
  return result;
}
