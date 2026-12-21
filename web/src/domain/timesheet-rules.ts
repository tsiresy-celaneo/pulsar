/** Règles de saisie du CRA (RG-ACT-01 à 03, RG-ACT-05). Module pur. */
import { businessDays } from "@/lib/calendar";

export type Days = Record<string, number>;

/** Jours à renseigner : jours ouvrés du mois couverts par le contrat. */
export const expectedDays = (month: string, start: string, end: string) =>
  businessDays(month).filter((d) => d >= start && d <= end);

/** Retourne la première erreur de saisie, ou null. */
export function daysError(days: Days, expected: string[], absences: Days): string | null {
  const allowed = new Set(expected);
  for (const [day, value] of Object.entries(days)) {
    if (!allowed.has(day)) return `${day} n’est pas un jour ouvré de la mission.`;
    if (![0, 0.5, 1].includes(value)) return "Un jour vaut 0, 0,5 ou 1.";
    if (value > 1 - (absences[day] ?? 0)) return `${day} : absence enregistrée dans la paie ce jour.`;
  }
  return null;
}

export const totalDays = (days: Days) => Object.values(days).reduce((sum, v) => sum + v, 0);

/** RG-ACT-05 : les jours au-delà du plafond ne sont pas facturables. Répartit dans l'ordre des dates. */
export function splitAtCap(days: Days, capDays: number | null, consumedBefore: number) {
  let left = capDays === null ? Infinity : Math.max(0, capDays - consumedBefore);
  const billable: Days = {};
  let excess = 0;
  for (const day of Object.keys(days).sort()) {
    const kept = Math.min(days[day], left);
    left -= kept;
    excess += days[day] - kept;
    if (kept > 0) billable[day] = kept;
  }
  return { billable, excess };
}
