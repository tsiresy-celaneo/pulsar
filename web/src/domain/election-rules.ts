/** Élections du CSE : rétroplanning, éligibilité, mandats et protection. Module pur ; délais indicatifs, à valider par un juriste. */
import { addMonths } from "./company-document-rules";
import { addDays, daysBetween } from "./dunning-rules";

export type StepKind = "information" | "invitation" | "protocole" | "listes" | "candidatures" | "tour_1" | "tour_2" | "pv";

/** Décalage en jours par rapport au premier tour (négatif = avant). Le PV suit le dernier tour. */
export const STEPS: { kind: StepKind; label: string; offset: number }[] = [
  { kind: "information", label: "Information des salariés", offset: -45 },
  { kind: "invitation", label: "Invitation des organisations syndicales", offset: -45 },
  { kind: "protocole", label: "Protocole d’accord préélectoral", offset: -20 },
  { kind: "listes", label: "Listes électorales", offset: -15 },
  { kind: "candidatures", label: "Dépôt des candidatures", offset: -8 },
  { kind: "tour_1", label: "Premier tour", offset: 0 },
  { kind: "tour_2", label: "Second tour", offset: 0 },
  { kind: "pv", label: "Procès-verbaux et proclamation des résultats", offset: 0 },
];
export const MANDATE_YEARS = { min: 2, max: 4 };
/** Salariés protégés : 6 mois après la fin du mandat (élus) ou après le premier tour (candidats non élus). */
export const PROTECTION_MONTHS = 6;
export const SEATS = { titulaire: "Titulaire", suppleant: "Suppléant", non_elu: "Non élu" } as const;
export type Seat = keyof typeof SEATS;

/** Étapes datées d'une élection. Le second tour n'existe que s'il est planifié ; le PV suit le dernier tour de 2 jours. */
export function schedule(firstRoundOn: string, secondRoundOn: string | null) {
  const lastRound = secondRoundOn ?? firstRoundOn;
  return STEPS.filter((s) => s.kind !== "tour_2" || secondRoundOn).map((s) => ({
    kind: s.kind, label: s.label,
    dueOn: s.kind === "tour_2" ? secondRoundOn! : s.kind === "pv" ? addDays(lastRound, 2) : addDays(firstRoundOn, s.offset),
  }));
}

export type StepState = "fait" | "en_retard" | "a_venir";
export const stepState = (step: { dueOn: string; doneOn: string | null }, today: string): StepState => (step.doneOn ? "fait" : step.dueOn < today ? "en_retard" : "a_venir");

export type ElectionStatus = "preparation" | "en_cours" | "termine";
export const STATUS_LABEL: Record<ElectionStatus, string> = { preparation: "En préparation", en_cours: "Scrutin en cours", termine: "Terminée" };
/** Terminée à la proclamation ; en cours dès le premier tour ; sinon en préparation. */
export const electionStatus = (e: { firstRoundOn: string; proclaimedOn: string | null }, today: string): ElectionStatus =>
  e.proclaimedOn ? "termine" : today >= e.firstRoundOn ? "en_cours" : "preparation";

/** Éligible : 12 mois d'ancienneté au premier tour, présent ce jour-là. */
export function eligibilityError(entryOn: string, exitOn: string | null, firstRoundOn: string): string | null {
  if (exitOn && exitOn < firstRoundOn) return "Cette personne aura quitté l’entreprise avant le premier tour.";
  if (addMonths(entryOn, 12) > firstRoundOn) return "Ancienneté insuffisante : 12 mois requis au premier tour.";
  return null;
}

export const mandateEnd = (proclaimedOn: string, years: number) => addMonths(proclaimedOn, years * 12);

export type MandateState = "en_cours" | "bientot" | "echu";
export const MANDATE_LABEL: Record<MandateState, string> = { en_cours: "En cours", bientot: "Fin proche", echu: "Échu" };
export function mandateState(endOn: string, today: string, alertDays: number): MandateState {
  if (today >= endOn) return "echu";
  return daysBetween(today, endOn) <= alertDays ? "bientot" : "en_cours";
}

export const protectedUntil = (seat: Seat, firstRoundOn: string, endOn: string) => addMonths(seat === "non_elu" ? firstRoundOn : endOn, PROTECTION_MONTHS);
