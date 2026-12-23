/** Référentiels administrables. Module pur : les valeurs par défaut sont les listes qui étaient codées en dur. */
import { LEAVE_TYPES } from "./leave-types";

export type ListDef = { key: string; label: string; defaults: [code: string, label: string][] };

const same = (labels: string[]): [string, string][] => labels.map((l) => [l, l]);

export const LISTS: ListDef[] = [
  { key: "leave_type", label: "Types d’absence", defaults: Object.entries(LEAVE_TYPES) },
  { key: "deadline_type", label: "Types d’échéances RH", defaults: [["essai", "Fin de période d’essai"], ["annuel", "Entretien annuel"], ["professionnel", "Entretien professionnel"], ["medical", "Visite médicale"]] },
  { key: "need_channel", label: "Canaux de réception d’un besoin", defaults: same(["Appel SDR", "Référencement client", "Salon", "Réseautage", "Développement d’un client existant", "Autre"]) },
  { key: "lead_source", label: "Sources des leads", defaults: same(["Site internet", "Contact direct", "Salon", "Soirée networking", "Groupe Humind Digital"]) },
];
export const LIST_BY_KEY = new Map(LISTS.map((l) => [l.key, l]));
