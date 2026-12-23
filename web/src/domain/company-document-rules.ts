/** Documents réglementaires de la société (RG-DOC-05, RG-DOC-06, RG-DOC-07). Module pur. */
import { daysBetween } from "./dunning-rules";

/** Validité par défaut, en mois, à partir de la date d'émission : « fiscal » = paramètre. Sans entrée : pas d'échéance (statuts, règlement), ou date saisie (RC Pro, assurances). */
const VALIDITY: Record<string, number | "fiscal"> = { kbis: 3, urssaf: 3, fiscale: "fiscal" };

export function addMonths(date: string, months: number) {
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}

/** Échéance saisie, sinon émission + validité du type, sinon aucune. */
export function expiryOf(type: string, issuedOn: string, entered: string | null, fiscalMonths: number): string | null {
  if (entered) return entered;
  const validity = VALIDITY[type];
  if (validity === undefined) return null;
  return addMonths(issuedOn, validity === "fiscal" ? fiscalMonths : validity);
}

export type Standing = "valide" | "bientot" | "perime";
export const STANDING_LABEL: Record<Standing, string> = { valide: "Valide", bientot: "Bientôt périmé", perime: "Périmé" };

/** Périmé si aujourd'hui dépasse l'échéance ; « bientôt » dans la fenêtre de pré-alerte. */
export function standing(expiresOn: string | null, today: string, alertDays: number): Standing {
  if (!expiresOn) return "valide";
  if (today > expiresOn) return "perime";
  return daysBetween(today, expiresOn) <= alertDays ? "bientot" : "valide";
}

export function depositError(issuedOn: string, expiresOn: string | null, today: string): string | null {
  if (!issuedOn || issuedOn > today) return "La date d’émission ne peut pas être dans le futur.";
  if (expiresOn && expiresOn <= issuedOn) return "L’échéance doit suivre la date d’émission.";
  if (expiresOn && expiresOn < today) return "Ce document est déjà périmé : déposez une version à jour.";
  return null;
}
