/** Clôtures mensuelle et annuelle : points de contrôle et échéance. Module pur, dates « AAAA-MM-JJ ». */
import { monthLabel } from "@/lib/timesheet-status";

export type CloseKind = "month" | "year";
/** `auto` : calculé depuis les données ; `manual` : confirmé par la RH. */
export type CheckDef = { key: string; label: string; mode: "auto" | "manual" };

export const CHECKS: Record<CloseKind, CheckDef[]> = {
  month: [
    { key: "cra", label: "Aucun CRA ou relevé en attente de contrôle ou de verrouillage", mode: "auto" },
    { key: "frais", label: "Aucune note de frais à décider sur le mois", mode: "auto" },
    { key: "conges", label: "Aucune demande d’absence à décider sur le mois", mode: "auto" },
    { key: "paie", label: "Éléments variables saisis dans PayFit", mode: "manual" },
    { key: "rapprochement", label: "Encaissements et factures rapprochés dans Pennylane", mode: "manual" },
  ],
  year: [
    { key: "mois", label: "Les 12 mois de l’exercice sont clos", mode: "auto" },
    { key: "das2", label: "État DAS2 vérifié", mode: "manual" },
    { key: "effectif", label: "Effectif annuel et seuils contrôlés", mode: "manual" },
    { key: "registres", label: "Registres obligatoires à jour", mode: "manual" },
  ],
};

export const periodLabel = (kind: CloseKind, period: string) => (kind === "month" ? monthLabel(period) : `exercice ${period}`);
export const validPeriod = (kind: CloseKind, period: string) => (kind === "month" ? /^\d{4}-(0[1-9]|1[0-2])$/ : /^\d{4}$/).test(period);

/** Une période ne se clôt qu'une fois écoulée. */
export function ended(kind: CloseKind, period: string, today: string) {
  if (kind === "year") return today >= `${Number(period) + 1}-01-01`;
  const [y, m] = period.split("-").map(Number);
  return today >= new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
}

export const months = (year: number) => Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
