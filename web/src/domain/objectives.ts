/** Objectifs annuels par indicateur et attinte « réalisé vs objectif » (F-106, CA-235). */
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { objective } from "@/db/schema";
import { audit } from "./audit";
import { today } from "./contracts";
import { daysBetween } from "./dunning-rules";
import { DomainError } from "./errors";
import type { Viewer } from "./scope";
import { statsData } from "./stats";
import { INDICATORS, metricsFor, rangeOf, type Format, type MetricKey, type Range } from "./stats-rules";

const WRITE_ROLES = ["SA", "AD", "DD"];
/** Indicateurs cumulables sur l'année : un reste à faire et un rythme hebdomadaire ont un sens. */
const CUMULATIVE: MetricKey[] = ["ca", "marge", "solution", "encaissements", "appels", "leads"];
export const canSetObjectives = (viewer: Viewer) => viewer.roles.some((r) => WRITE_ROLES.includes(r));

export const getObjectives = (year: number) => db.select().from(objective).where(eq(objective.year, year));

export async function setObjective(actor: Viewer, metric: string, year: number, target: number) {
  if (!canSetObjectives(actor)) throw new DomainError("Les objectifs sont fixés par la direction.");
  if (!INDICATORS.some((i) => i.key === metric)) throw new DomainError("Indicateur inconnu.");
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new DomainError("Année invalide.");
  if (!(target >= 0) || !Number.isFinite(target)) throw new DomainError("Objectif invalide.");
  await db.insert(objective).values({ metric, year, target, updatedBy: actor.id })
    .onConflictDoUpdate({ target: [objective.metric, objective.year], set: { target, updatedBy: actor.id, updatedAt: new Date() } });
  await audit(actor.id, "objective", `objective:${metric}:${year}`, { target });
}

/** Semaines restantes dans l'année (0 pour une année passée) : base du rythme hebdomadaire nécessaire. */
function weeksRemaining(year: number) {
  const now = today();
  const currentYear = Number(now.slice(0, 4));
  if (year < currentYear) return 0;
  if (year > currentYear) return 52;
  return Math.max(0, Math.ceil(daysBetween(now, `${year}-12-31`) / 7));
}

export type Attainment = { key: MetricKey; label: string; format: Format; target: number; realise: number; pct: number | null; remaining: number | null; weeklyRate: number | null; tone: "good" | "bad" | "neutral" };

/** Pour l'année de `range` : réalisé à date par indicateur objectivé, écart et rythme restant. */
export async function attainment(viewer: Viewer, range: Range): Promise<Attainment[]> {
  const year = Number(range.key.slice(0, 4));
  const annual = rangeOf("annee", `${year}-01`);
  const metrics = metricsFor(await statsData(viewer, annual), annual);
  const targets = new Map((await getObjectives(year)).map((o) => [o.metric, o.target]));
  const weeksLeft = weeksRemaining(year);
  return INDICATORS.filter((def) => targets.has(def.key) && metrics[def.key]).map((def) => {
    const target = targets.get(def.key)!;
    const realise = metrics[def.key]!.value ?? 0;
    const cumulative = CUMULATIVE.includes(def.key);
    const remaining = cumulative ? Math.max(0, target - realise) : null;
    const reached = def.goodWhen === "up" ? realise >= target : realise <= target;
    const pct = target ? Math.round((realise / target) * 100) : null;
    const tone: Attainment["tone"] = reached ? "good" : pct !== null && pct >= 80 ? "neutral" : "bad";
    return { key: def.key, label: def.label, format: def.format, target, realise, pct, remaining, weeklyRate: remaining && weeksLeft ? Math.round(remaining / weeksLeft) : null, tone };
  });
}
