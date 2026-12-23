import { eq } from "drizzle-orm";
import { db } from "@/db";
import { employee, staffRecord, user } from "@/db/schema";
import { shiftMonth } from "@/lib/timesheet-status";
import { audit } from "./audit";
import { today } from "./contracts";
import { isEmployee, isFreelance } from "./employees";
import { DomainError } from "./errors";
import { assertActive } from "./referentials";
import { getSettings } from "./settings";
import { annualHeadcount, COLLEGES, headcountOn, monthlyHeadcount, monthRange, THRESHOLDS, thresholdStatus, type StaffRow, type ThresholdStatus } from "./staff-rules";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export type StaffInput = { userId: string; jobTitle: string; contractType: string; fte: number; college: string; entryOn: string; exitOn: string | null };

/** Fiche de personnel : création ou mise à jour (une par personne). Les freelances n'ont pas de fiche. */
export async function saveStaffRecord(actorId: string, input: StaffInput) {
  const [person] = await db.select().from(user).where(eq(user.id, input.userId));
  if (!person) throw new DomainError("Personne introuvable.");
  if (isFreelance(person)) throw new DomainError("Un freelance n’est pas un salarié : pas de fiche de personnel.");
  const jobTitle = input.jobTitle.trim();
  if (!jobTitle || jobTitle.length > 100) throw new DomainError("L’emploi est obligatoire (100 caractères au plus).");
  await assertActive("staff_contract_type", input.contractType, "Type de contrat inconnu.");
  if (!(input.college in COLLEGES)) throw new DomainError("Collège inconnu.");
  if (!Number.isInteger(input.fte) || input.fte < 10 || input.fte > 100) throw new DomainError("La quotité est un pourcentage entier entre 10 et 100.");
  if (!DATE.test(input.entryOn)) throw new DomainError("La date d’entrée est obligatoire.");
  if (input.exitOn && (!DATE.test(input.exitOn) || input.exitOn < input.entryOn)) throw new DomainError("La sortie ne peut pas précéder l’entrée.");
  const values = { jobTitle, contractType: input.contractType, fte: input.fte, college: input.college, entryOn: input.entryOn, exitOn: input.exitOn || null, updatedBy: actorId, updatedAt: new Date() };
  await db.insert(staffRecord).values({ userId: input.userId, ...values }).onConflictDoUpdate({ target: staffRecord.userId, set: values });
  await audit(actorId, "save", `staff_record:${input.userId}`, { contractType: input.contractType, fte: input.fte });
}

export type StaffLine = typeof staffRecord.$inferSelect & { name: string; email: string; nationality: string; active: boolean };

/** Toutes les fiches (présents et partis), avec l'identité et la nationalité. */
export async function staffLines(): Promise<StaffLine[]> {
  const rows = await db.select({ r: staffRecord, name: user.name, email: user.email, active: user.active, nationality: employee.nationality })
    .from(staffRecord).innerJoin(user, eq(user.id, staffRecord.userId)).leftJoin(employee, eq(employee.userId, staffRecord.userId));
  return rows.map((x) => ({ ...x.r, name: x.name, email: x.email, active: x.active, nationality: x.nationality ?? "France" })).sort((a, b) => a.entryOn.localeCompare(b.entryOn) || a.name.localeCompare(b.name));
}

/** Salariés actifs sans fiche : ils ne sont pas comptés, l'écran les signale. */
export async function staffWithoutRecord() {
  const known = new Set((await db.select({ id: staffRecord.userId }).from(staffRecord)).map((r) => r.id));
  return (await db.select().from(user)).filter((u) => isEmployee(u) && !known.has(u.id)).map((u) => ({ id: u.id, name: u.name })).sort((a, b) => a.name.localeCompare(b.name));
}

const asRows = (lines: StaffLine[]): StaffRow[] => lines;

export type HeadcountReport = Awaited<ReturnType<typeof headcountReport>>;

/** Effectif à date, séries mensuelles (réel puis prévu), effectif annuel et état de chaque seuil. */
export async function headcountReport(on = today()) {
  const [lines, settings, missing] = await Promise.all([staffLines(), getSettings(), staffWithoutRecord()]);
  const rows = asRows(lines);
  const month = on.slice(0, 7);
  const year = Number(on.slice(0, 4));
  const horizon = settings["conformite.projection_months"];
  const first = rows.reduce((m, r) => (r.entryOn.slice(0, 7) < m ? r.entryOn.slice(0, 7) : m), month);
  const past = monthRange(first, shiftMonth(month, -1)).map((m) => ({ month: m, value: monthlyHeadcount(rows, m) }));
  const future = monthRange(month, shiftMonth(month, horizon)).map((m) => ({ month: m, value: monthlyHeadcount(rows, m) }));
  const firstYear = Number(first.slice(0, 4));
  const years = Array.from({ length: Math.max(0, year - firstYear) }, (_, i) => firstYear + i).map((y) => ({ year: y, value: annualHeadcount(rows, y) }));
  const thresholds: ThresholdStatus[] = THRESHOLDS.map((t) => thresholdStatus(t, past, years, future));
  return { on, month, current: headcountOn(rows, on), monthToDate: monthlyHeadcount(rows, month), previousYear: years.find((y) => y.year === year - 1)?.value ?? null, past, future, years, thresholds, missing, lines };
}

/** Alertes de franchissement et d'anticipation (RG-EFF-02, RG-EFF-03). */
export function headcountAlerts(report: HeadcountReport) {
  return report.thresholds.flatMap((t) => {
    if (t.state === "en_cours") return [{ key: `seuil-${t.size}`, title: `Seuil de ${t.size} salariés franchi`, detail: `${t.streak} ${t.mode === "mois" ? "mois" : "année(s)"} consécutif(s) : obligations dans ${t.remaining} ${t.mode === "mois" ? "mois" : "an(s)"}. ${t.obligations.join(", ")}.` }];
    if (t.state === "projetee") return [{ key: `seuil-${t.size}`, title: `Seuil de ${t.size} salariés atteint en ${t.projectedMonth} selon les entrées prévues`, detail: `Préparez : ${t.obligations.join(", ")}.` }];
    return [];
  });
}

/** Comptes actifs, hors freelances : ceux pour qui on peut saisir une fiche. */
export async function staffCandidates() {
  return (await db.select().from(user)).filter((u) => u.active && !isFreelance(u)).map((u) => ({ id: u.id, name: u.name })).sort((a, b) => a.name.localeCompare(b.name));
}
