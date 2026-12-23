/** Effectif et seuils sociaux (RG-EFF-01 à RG-EFF-03). Module pur : repères indicatifs, à valider par un juriste. */
import { monthDays } from "@/lib/calendar";
import { shiftMonth } from "@/lib/timesheet-status";

export type StaffRow = { userId: string; contractType: string; fte: number; entryOn: string; exitOn: string | null };

/** Contrats hors décompte (art. L1111-3 et suivants) : remplacement, apprentissage, professionnalisation, stage. Le reste compte. */
export const EXCLUDED_CONTRACTS = new Set(["cdd_remplacement", "apprentissage", "professionnalisation", "stage"]);
export const COLLEGES = { cadres: "Cadres", etam: "Employés, techniciens, agents de maîtrise" } as const;

/** `fte` est un pourcentage entier (80 = 80 %). `exitOn` est le dernier jour de présence, inclus. */
const present = (r: StaffRow, day: string) => r.entryOn <= day && (!r.exitOn || day <= r.exitOn);
const counted = (r: StaffRow) => !EXCLUDED_CONTRACTS.has(r.contractType);

/** Effectif à une date : somme des ETP présents ce jour-là, hors exclusions. */
export const headcountOn = (rows: StaffRow[], day: string) =>
  round(rows.filter((r) => counted(r) && present(r, day)).reduce((s, r) => s + r.fte / 100, 0));

/** RG-EFF-01 : effectif d'un mois = ETP × jours de présence / jours du mois, hors exclusions. */
export function monthlyHeadcount(rows: StaffRow[], month: string) {
  const days = monthDays(month);
  const total = rows.filter(counted).reduce((s, r) => s + (r.fte / 100) * days.filter((d) => present(r, d)).length, 0);
  return round(total / days.length);
}

/** RG-EFF-01 : effectif annuel = moyenne des 12 effectifs mensuels de l'année. */
export const annualHeadcount = (rows: StaffRow[], year: number) =>
  round(Array.from({ length: 12 }, (_, i) => monthlyHeadcount(rows, `${year}-${String(i + 1).padStart(2, "0")}`)).reduce((s, v) => s + v, 0) / 12);

const round = (v: number) => Math.round(v * 100) / 100;

export const monthRange = (from: string, to: string) => {
  const out: string[] = [];
  for (let m = from; m <= to; m = shiftMonth(m, 1)) out.push(m);
  return out;
};

export type Threshold = { size: number; mode: "mois" | "annees"; obligations: string[] };
/** « mois » : 12 mois consécutifs ; « annees » : 5 années civiles consécutives (RG-EFF-02). */
export const THRESHOLDS: Threshold[] = [
  { size: 11, mode: "mois", obligations: ["Élection du CSE", "Informations à afficher dès 11 salariés"] },
  { size: 20, mode: "annees", obligations: ["Obligation d’emploi des travailleurs handicapés"] },
  { size: 50, mode: "mois", obligations: ["CSE : attributions étendues et BDESE", "Canal de signalement des lanceurs d’alerte", "Règlement intérieur", "Participation"] },
  { size: 250, mode: "annees", obligations: ["Rapports et obligations complémentaires"] },
];
export const REQUIRED = { mois: 12, annees: 5 } as const;

export type ThresholdState = "active" | "en_cours" | "projetee" | "non_concernee";
export type ThresholdStatus = Threshold & { state: ThresholdState; streak: number; remaining: number; since: string | null; projectedMonth: string | null };

const trailing = (values: number[], size: number) => {
  let n = 0;
  for (let i = values.length - 1; i >= 0 && values[i] >= size; i--) n++;
  return n;
};

/**
 * RG-EFF-02 : le compteur repart à zéro sous le seuil.
 * `months` : effectifs mensuels des mois écoulés ; `years` : effectifs annuels des années civiles écoulées ;
 * `projection` : effectifs prévus des mois à venir (RG-EFF-03).
 */
export function thresholdStatus(t: Threshold, months: { month: string; value: number }[], years: { year: number; value: number }[], projection: { month: string; value: number }[]): ThresholdStatus {
  const need = REQUIRED[t.mode];
  const series = t.mode === "mois" ? months.map((m) => m.value) : years.map((y) => y.value);
  const streak = trailing(series, t.size);
  const base = { ...t, streak, remaining: Math.max(0, need - streak), since: null as string | null, projectedMonth: null as string | null };
  if (streak >= need) {
    const first = series.length - streak + need - 1;
    return { ...base, state: "active", since: t.mode === "mois" ? months[first].month : String(years[first].year) };
  }
  if (streak > 0) return { ...base, state: "en_cours" };
  const reached = projection.find((p) => p.value >= t.size);
  if (reached) return { ...base, state: "projetee", projectedMonth: reached.month };
  return { ...base, state: "non_concernee" };
}

export const STATE_LABEL: Record<ThresholdState, string> = { active: "Active", en_cours: "Seuil franchi, en cours", projetee: "Prévue", non_concernee: "Non concernée" };
