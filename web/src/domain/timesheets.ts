import { and, desc, eq, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { rectification, timesheet, user } from "@/db/schema";
import { payfitIsStale } from "@/integrations/payfit";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { billableLines, createPreInvoice, recordAdjustment } from "./billing";
import { listContracts } from "./contract-list";
import { today } from "./contracts";
import { mealDays, vouchers } from "./payroll";
import { dossierOf } from "./dossiers";
import { isFreelance } from "./employees";
import { correctPurchaseOrder, issuePurchaseOrder } from "./suppliers";
import { absencesOf } from "./leaves";
import { DomainError } from "./errors";
import { assertOpen } from "./period-lock";
import { daysError, expectedDays, splitAtCap, totalDays, type Days } from "./timesheet-rules";

export const latestSheet = async (contractId: number, month: string) =>
  (await db.select().from(timesheet).where(and(eq(timesheet.contractId, contractId), eq(timesheet.month, month))).orderBy(desc(timesheet.version)).limit(1))[0];

/** Jours déjà consommés avant ce mois (dernière version de chaque CRA). */
export async function consumedBefore(contractId: number, month: string) {
  const rows = await db.select().from(timesheet).where(and(eq(timesheet.contractId, contractId), lt(timesheet.month, month), ne(timesheet.status, "brouillon"))).orderBy(timesheet.version);
  const latest = new Map(rows.map((r) => [r.month, r.days]));
  return [...latest.values()].reduce((sum, days) => sum + totalDays(days), 0);
}

/** Contexte de saisie d'un contrat actif pour un mois. */
export async function sheetContext(contractId: number, month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new DomainError("Mois invalide.");
  if (month > today().slice(0, 7)) throw new DomainError("Ce mois n’est pas encore commencé.");
  const [c] = await listContracts(contractId);
  if (!c || c.status !== "actif" || !c.consultantId) throw new DomainError("Aucune mission active.");
  const [person] = await db.select().from(user).where(eq(user.id, c.consultantId));
  const expected = expectedDays(month, c.startDate, c.current.endDate);
  if (expected.length === 0) throw new DomainError("La mission ne couvre pas ce mois.");
  return { contract: c, person, expected, freelance: isFreelance(person),
    absences: isFreelance(person) ? {} : await absencesOf(person.id, person.email, month), sheet: await latestSheet(contractId, month) };
}

async function ownContext(userId: string, contractId: number, month: string) {
  const context = await sheetContext(contractId, month);
  if (context.contract.consultantId !== userId) throw new DomainError("Ce CRA n’est pas le vôtre.");
  return context;
}

async function capAnomalies(contractId: number, month: string, days: Days, capDays: number | null) {
  const { excess } = splitAtCap(days, capDays, await consumedBefore(contractId, month));
  return excess > 0 ? [`Plafond dépassé de ${excess} j`] : [];
}

export async function saveTimesheet(userId: string, contractId: number, month: string, days: Days, { submit = false, attested = false } = {}) {
  await assertOpen(month);
  const { contract: c, expected, absences: off, sheet, freelance } = await ownContext(userId, contractId, month);
  // RG-CRA-02 : seul un brouillon est modifiable par le salarié.
  if (sheet && sheet.status !== "brouillon") throw new DomainError("Ce CRA est soumis : il n’est plus modifiable.");
  const error = daysError(days, expected, off);
  if (error) throw new DomainError(error);

  let status = "brouillon";
  let anomalies: string[] = [];
  if (submit) {
    // Un freelance déclare un relevé de prestation : ni dossier salarié, ni attestation (RG-REL-01).
    if (!freelance) {
      // RG-CRA-01 : dossier complet ou dérogation en cours.
      const dossier = await dossierOf(userId);
      if (dossier.missing.length && !dossier.waiverUntil) throw new DomainError(`Soumission bloquée : ${dossier.missing.join(" ")}`);
      if (!attested) throw new DomainError("Cochez l’attestation avant de soumettre.");
    }
    const missing = expected.filter((d) => (off[d] ?? 0) < 1 && !(d in days));
    if (missing.length) throw new DomainError(`${missing.length} jour(s) non renseigné(s).`);
    anomalies = await capAnomalies(contractId, month, days, c.current.capDays);
    // RG-CRA-07 : sans anomalie et avec une paie à jour, contrôle automatique.
    status = !freelance && anomalies.length === 0 && !payfitIsStale() ? "controle" : "soumis";
  }
  const values = { days, status, anomalies, submittedAt: submit ? now() : null };
  if (sheet) await db.update(timesheet).set({ ...values, note: submit ? null : sheet.note }).where(eq(timesheet.id, sheet.id));
  else await db.insert(timesheet).values({ contractId, month, ...values });
  if (submit) await audit(userId, "submit", `timesheet:${contractId}:${month}`, { status });
  return status;
}

async function findSheet(id: number) {
  const [row] = await db.select().from(timesheet).where(eq(timesheet.id, id));
  if (!row) throw new DomainError("CRA introuvable.");
  return row;
}

export async function refuseTimesheet(actorId: string, id: number, note: string) {
  const row = await findSheet(id);
  await assertOpen(row.month);
  if (!["soumis", "controle"].includes(row.status)) throw new DomainError("Ce CRA ne peut pas être refusé.");
  if (!note.trim()) throw new DomainError("Le motif est obligatoire.");
  await db.update(timesheet).set({ status: "brouillon", note: note.trim() }).where(eq(timesheet.id, id));
  await audit(actorId, "refuse", `timesheet:${id}`, { note });
}

export async function controlTimesheet(actorId: string, id: number) {
  const row = await findSheet(id);
  await assertOpen(row.month);
  if (row.status !== "soumis") throw new DomainError("Seul un CRA soumis se contrôle.");
  await db.update(timesheet).set({ status: "controle" }).where(eq(timesheet.id, id));
  await audit(actorId, "control", `timesheet:${id}`);
}

export async function lockTimesheet(actorId: string, id: number) {
  const row = await findSheet(id);
  await assertOpen(row.month);
  if (row.status !== "controle") throw new DomainError("Seul un CRA contrôlé se verrouille.");
  const { lines, excess } = await billableLines(row.contractId, row.days, await consumedBefore(row.contractId, row.month));
  await db.transaction(async (tx) => {
    await tx.update(timesheet).set({ status: "verrouille" }).where(eq(timesheet.id, id));
    await createPreInvoice(tx, row.contractId, row.month, lines, excess);
  });
  await issuePurchaseOrder(row.contractId, row.month, totalDays(row.days));
  await audit(actorId, "lock", `timesheet:${id}`);
}

/** RG-CRA-08 : un CRA verrouillé se corrige par une nouvelle version, l'ancienne reste consultable. */
export async function correctTimesheet(actorId: string, id: number, days: Days, note: string) {
  const row = await findSheet(id);
  await assertOpen(row.month);
  if (row.status !== "verrouille") throw new DomainError("Seul un CRA verrouillé se corrige.");
  if (!note.trim()) throw new DomainError("Le motif est obligatoire.");
  const { contract: c, expected, absences: off, sheet } = await sheetContext(row.contractId, row.month);
  if (sheet.id !== id) throw new DomainError("Une version plus récente existe.");
  const error = daysError(days, expected, off);
  if (error) throw new DomainError(error);
  const anomalies = await capAnomalies(row.contractId, row.month, days, c.current.capDays);
  const { lines } = await billableLines(row.contractId, days, await consumedBefore(row.contractId, row.month));
  // RG-RECT-01 : écart de paie et de titres-restaurant à régulariser à la main.
  const consultant = c.consultantId!;
  const { freelance } = await sheetContext(row.contractId, row.month);
  const meals = await mealDays(consultant);
  const deltas = [
    { kind: "paie", delta: totalDays(days) - totalDays(row.days) },
    { kind: "titres", delta: vouchers(days, meals) - vouchers(row.days, meals) },
  ].filter((d) => !freelance && d.delta !== 0);
  const created = await db.transaction(async (tx) => {
    for (const d of deltas) await tx.insert(rectification).values({ userId: consultant, month: row.month, ...d });
    const [version] = await tx.insert(timesheet).values({
      contractId: row.contractId, month: row.month, version: row.version + 1, status: "verrouille",
      days, note: note.trim(), submittedAt: now(), anomalies,
    }).returning();
    await recordAdjustment(tx, row.contractId, row.month, lines);
    return version;
  });
  if (freelance) await correctPurchaseOrder(row.contractId, row.month, totalDays(row.days), totalDays(days));
  await audit(actorId, "correct", `timesheet:${created.id}`, { previous: id, note });
  return created;
}
