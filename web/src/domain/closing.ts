import { and, between, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { closeCheck, expense, leave, periodClose, timesheet } from "@/db/schema";
import { monthDays } from "@/lib/calendar";
import { audit } from "./audit";
import { CHECKS, ended, months, periodLabel, validPeriod, type CloseKind } from "./close-rules";
import { today } from "./contracts";
import { DomainError } from "./errors";

function check(kind: string, period: string): asserts kind is CloseKind {
  if ((kind !== "month" && kind !== "year") || !validPeriod(kind, period)) throw new DomainError("Période inconnue.");
}

const rangeOf = (month: string) => { const d = monthDays(month); return [d[0], d.at(-1)!] as const; };

/** Résultat d'un point automatique : nombre d'éléments en attente. */
async function pending(key: string, period: string): Promise<number> {
  const [from, to] = key === "mois" ? [] : rangeOf(period);
  if (key === "cra") return (await db.select({ n: count() }).from(timesheet).where(and(eq(timesheet.month, period), inArray(timesheet.status, ["soumis", "controle"]))))[0].n;
  if (key === "frais") return (await db.select({ n: count() }).from(expense).where(and(eq(expense.status, "soumise"), between(expense.spentOn, from!, to!))))[0].n;
  if (key === "conges") return (await db.select({ n: count() }).from(leave).where(and(eq(leave.status, "demande"), between(leave.startDate, from!, to!))))[0].n;
  // « mois » : mois de l'exercice pas encore clos.
  const closed = await db.select().from(periodClose).where(and(eq(periodClose.kind, "month"), eq(periodClose.closed, true)));
  return months(Number(period)).filter((m) => !closed.some((c) => c.period === m)).length;
}

export async function closeState(kind: CloseKind, period: string) {
  const [row] = await db.select().from(periodClose).where(and(eq(periodClose.kind, kind), eq(periodClose.period, period)));
  return row ?? null;
}

export const isClosed = async (kind: CloseKind, period: string) => !!(await closeState(kind, period))?.closed;

/** Checklist d'une période : points automatiques (calculés maintenant) et manuels (confirmés), avec l'état de la clôture. */
export async function closeReport(kind: string, period: string, on = today()) {
  check(kind, period);
  const [state, confirmed] = await Promise.all([closeState(kind, period), db.select().from(closeCheck).where(and(eq(closeCheck.kind, kind), eq(closeCheck.period, period)))]);
  const items = await Promise.all(CHECKS[kind].map(async (c) => {
    if (c.mode === "auto") { const n = await pending(c.key, period); return { ...c, ok: n === 0, pending: n, doneAt: null as Date | null }; }
    const done = confirmed.find((x) => x.key === c.key);
    return { ...c, ok: !!done, pending: 0, doneAt: done?.doneAt ?? null };
  }));
  const isEnded = ended(kind, period, on);
  return { kind, period, label: periodLabel(kind, period), state, closed: !!state?.closed, ended: isEnded, items, ready: isEnded && items.every((i) => i.ok) };
}

export async function confirmCheck(actorId: string, kind: string, period: string, key: string, done: boolean) {
  check(kind, period);
  const def = CHECKS[kind].find((c) => c.key === key);
  if (!def || def.mode !== "manual") throw new DomainError("Ce point se calcule, il ne se confirme pas.");
  if (await isClosed(kind, period)) throw new DomainError("Période clôturée : rouvrez-la pour modifier la checklist.");
  if (done) await db.insert(closeCheck).values({ kind, period, key, doneBy: actorId }).onConflictDoNothing();
  else await db.delete(closeCheck).where(and(eq(closeCheck.kind, kind), eq(closeCheck.period, period), eq(closeCheck.key, key)));
  await audit(actorId, done ? "confirm" : "unconfirm", `close:${kind}:${period}`, { key });
}

export async function closePeriod(actorId: string, kind: string, period: string, on = today()) {
  const report = await closeReport(kind, period, on);
  if (report.closed) throw new DomainError("Cette période est déjà clôturée.");
  if (!report.ended) throw new DomainError(`La période ${report.label} n’est pas terminée.`);
  const open = report.items.filter((i) => !i.ok);
  if (open.length) throw new DomainError(`Clôture impossible : ${open.map((i) => i.label).join(" ; ")}.`);
  await db.insert(periodClose).values({ kind: kind as CloseKind, period, closedBy: actorId }).onConflictDoUpdate({ target: [periodClose.kind, periodClose.period], set: { closed: true, closedBy: actorId, closedAt: new Date() } });
  await audit(actorId, "close", `close:${kind}:${period}`);
}

/** Réouverture : motif obligatoire, tracé. Un mois d'un exercice clos se rouvre après l'exercice. */
export async function reopenPeriod(actorId: string, kind: string, period: string, reason: string) {
  check(kind, period);
  const state = await closeState(kind, period);
  if (!state?.closed) throw new DomainError("Cette période n’est pas clôturée.");
  if (!reason.trim()) throw new DomainError("Le motif de réouverture est obligatoire.");
  if (kind === "month" && (await isClosed("year", period.slice(0, 4)))) throw new DomainError(`Rouvrez d’abord l’exercice ${period.slice(0, 4)}.`);
  await db.update(periodClose).set({ closed: false, reopenedBy: actorId, reopenedAt: new Date(), reopenReason: reason.trim().slice(0, 500) }).where(eq(periodClose.id, state.id));
  await audit(actorId, "reopen", `close:${kind}:${period}`, { reason: reason.trim() });
}

/** Les 12 mois d'un exercice et l'exercice lui-même, avec leur état. */
export async function closeOverview(year: number, on = today()) {
  const rows = await db.select().from(periodClose);
  const stateOf = (kind: CloseKind, period: string): "close" | "en_cours" | "rouverte" | "a_cloturer" => {
    const r = rows.find((x) => x.kind === kind && x.period === period);
    return r?.closed ? "close" : !ended(kind, period, on) ? "en_cours" : r ? "rouverte" : "a_cloturer";
  };
  return { year: { period: String(year), state: stateOf("year", String(year)) }, months: months(year).map((m) => ({ period: m, state: stateOf("month", m) })) };
}
