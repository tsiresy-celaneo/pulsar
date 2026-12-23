/** Registres obligatoires : statut d'une déclaration d'accident et d'une mise en demeure. Module pur. */
import { addDays, daysBetween } from "./dunning-rules";

/** L'employeur déclare un accident avec arrêt ou soins dans les 48 h (repère indicatif : 2 jours calendaires). */
export const DECLARATION_DAYS = 2;

export type AccidentStatus = "benin" | "declare" | "declare_hors_delai" | "a_declarer" | "hors_delai";
export const ACCIDENT_LABEL: Record<AccidentStatus, string> = {
  benin: "Bénin (sans arrêt)", declare: "Déclaré", declare_hors_delai: "Déclaré hors délai", a_declarer: "À déclarer", hors_delai: "Non déclaré, délai dépassé",
};

export function accidentStatus(a: { occurredOn: string; daysOff: number; declaredOn: string | null }, today: string): AccidentStatus {
  const limit = addDays(a.occurredOn, DECLARATION_DAYS);
  if (a.declaredOn) return a.declaredOn > limit ? "declare_hors_delai" : "declare";
  if (a.daysOff === 0) return "benin";
  return today > limit ? "hors_delai" : "a_declarer";
}

export type NoticeStatus = "ouverte" | "bientot" | "en_retard" | "repondue";
export const NOTICE_LABEL: Record<NoticeStatus, string> = { ouverte: "Ouverte", bientot: "Échéance proche", en_retard: "En retard", repondue: "Répondue" };
export const NOTICE_SOON_DAYS = 7;

export function noticeStatus(n: { deadlineOn: string; respondedOn: string | null }, today: string): NoticeStatus {
  if (n.respondedOn) return "repondue";
  if (today > n.deadlineOn) return "en_retard";
  return daysBetween(today, n.deadlineOn) <= NOTICE_SOON_DAYS ? "bientot" : "ouverte";
}
