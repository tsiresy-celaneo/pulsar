import { and, eq, inArray, isNull, lte } from "drizzle-orm";
import { db } from "@/db";
import { commission, contract, expense, payrollEntry, rectification, user } from "@/db/schema";
import { monthDays } from "@/lib/calendar";
import { deferred } from "@/integrations/outbox";
import { connector } from "@/integrations/runner";
import { audit } from "./audit";
import { isEmployee } from "./employees";
import { DomainError } from "./errors";
import { assertOpen } from "./period-lock";
import { absencesOf } from "./leaves";
import { totalDays, type Days } from "./timesheet-rules";
import { latestSheet } from "./timesheets";

/** RG-TR-01 : un titre par journée pleine, sauf repas remboursé le même jour (RG-CONF-05). */
export const vouchers = (days: Days, mealDays: Set<string>) =>
  Object.entries(days).filter(([day, value]) => value === 1 && !mealDays.has(day)).length;

export async function mealDays(userId: string) {
  const rows = await db.select().from(expense).where(and(eq(expense.userId, userId), eq(expense.category, "repas"), inArray(expense.status, ["validee", "remboursee"])));
  return new Set(rows.map((e) => e.spentOn));
}

const owedExpenses = (userId: string, month: string) =>
  and(eq(expense.userId, userId), eq(expense.status, "validee"), lte(expense.spentOn, monthDays(month).at(-1)!));

const owedCommissions = (userId: string) => and(eq(commission.userId, userId), isNull(commission.payrollEntryId));

/** RG-PAIE-01 : récapitulatif des éléments variables d'un mois. */
export async function payrollRecap(month: string) {
  const entered = await db.select().from(payrollEntry).where(eq(payrollEntry.month, month));
  const beneficiaries = new Set((await db.select({ id: commission.userId }).from(commission)).map((c) => c.id));
  const people = (await db.select().from(user).orderBy(user.name)).filter((u) => isEmployee(u) || beneficiaries.has(u.id));
  return Promise.all(people.map(async (u) => {
    const [mission] = await db.select().from(contract).where(and(eq(contract.consultantId, u.id), eq(contract.status, "actif")));
    const sheet = mission ? await latestSheet(mission.id, month) : undefined;
    const validated = sheet && ["controle", "verrouille"].includes(sheet.status) ? sheet : undefined;
    const done = entered.find((e) => e.userId === u.id);
    const owed = await db.select().from(expense).where(owedExpenses(u.id, month));
    const bonuses = await db.select().from(commission).where(owedCommissions(u.id));
    return {
      userId: u.id,
      name: u.name,
      needsSheet: !!mission,
      days: validated ? totalDays(validated.days) : null,
      absences: Object.values(await absencesOf(u.id, u.email, month)).reduce((s, v) => s + v, 0),
      vouchers: done?.vouchers ?? (validated ? vouchers(validated.days, await mealDays(u.id)) : 0),
      expensesCents: done?.expensesCents ?? owed.reduce((s, e) => s + e.ttcCents, 0),
      commissionCents: done?.commissionCents ?? bonuses.reduce((s, c) => s + c.amountCents, 0),
      entered: !!done,
    };
  }));
}

/** RG-PAIE-02 : la ligne passe « Saisie PayFit » ; ses frais sont remboursés par la paie. */
export async function markEntered(actorId: string, userId: string, month: string) {
  await assertOpen(month);
  const line = (await payrollRecap(month)).find((l) => l.userId === userId);
  if (!line) throw new DomainError("Salarié introuvable.");
  if (line.entered) throw new DomainError("Déjà saisi dans PayFit.");
  // Les personnes sans mission n'ont pas de CRA : leurs frais et primes se saisissent quand même.
  if (line.days === null && line.needsSheet) throw new DomainError("Le CRA de ce mois n’est pas encore validé.");
  await db.transaction(async (tx) => {
    const [entry] = await tx.insert(payrollEntry).values({ userId, month, vouchers: line.vouchers, expensesCents: line.expensesCents, commissionCents: line.commissionCents }).returning();
    await tx.update(commission).set({ payrollEntryId: entry.id }).where(owedCommissions(userId));
    await tx.update(expense).set({ status: "remboursee" }).where(owedExpenses(userId, month));
  });
  await audit(actorId, "payroll", `user:${userId}`, { month });
  // Export vers PayFit : la ligne est déjà « saisie » côté Pulsar ; une panne passe l'export « à renvoyer ».
  const [person] = await db.select().from(user).where(eq(user.id, userId));
  const payload = { month, lines: [{ email: person.email, name: person.name, vouchers: line.vouchers, expensesCents: line.expensesCents, commissionCents: line.commissionCents }] };
  await deferred("payfit", "exportVariables", { payload, ref: `payroll:${month}`, actorId }, async (key) => {
    await connector("payfit", `payroll:${month}`).exportVariables({ ...payload, idempotencyKey: key });
  });
}

export const pendingRectifications = () =>
  db.select({ r: rectification, name: user.name }).from(rectification).innerJoin(user, eq(rectification.userId, user.id)).where(eq(rectification.status, "a_faire")).orderBy(rectification.id);

export async function closeRectification(actorId: string, id: number) {
  const [row] = await db.update(rectification).set({ status: "fait", doneBy: actorId })
    .where(and(eq(rectification.id, id), eq(rectification.status, "a_faire"))).returning();
  if (!row) throw new DomainError("Rectificatif introuvable ou déjà fait.");
  await audit(actorId, "rectify", `rectification:${id}`);
}
