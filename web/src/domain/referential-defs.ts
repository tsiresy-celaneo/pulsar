/** Référentiels administrables. Module pur : les valeurs par défaut sont les listes qui étaient codées en dur. */
import { LEAVE_TYPES } from "./leave-types";

export type ListDef = { key: string; label: string; defaults: [code: string, label: string][] };

const same = (labels: string[]): [string, string][] => labels.map((l) => [l, l]);

export const LISTS: ListDef[] = [
  { key: "leave_type", label: "Types d’absence", defaults: Object.entries(LEAVE_TYPES) },
  { key: "deadline_type", label: "Types d’échéances RH", defaults: [["essai", "Fin de période d’essai"], ["annuel", "Entretien annuel"], ["professionnel", "Entretien professionnel"], ["medical", "Visite médicale"]] },
  { key: "company_doc_type", label: "Types de documents réglementaires de la société", defaults: [["kbis", "Kbis"], ["statuts", "Statuts"], ["urssaf", "Attestation de vigilance URSSAF"], ["fiscale", "Attestation de régularité fiscale"], ["rc_pro", "Assurance RC Pro"], ["assurance", "Autre assurance"], ["reglement_interieur", "Règlement intérieur"]] },
  { key: "staff_contract_type", label: "Types de contrat de travail", defaults: [["cdi", "CDI"], ["cdd", "CDD"], ["cdd_remplacement", "CDD de remplacement"], ["apprentissage", "Apprentissage"], ["professionnalisation", "Contrat de professionnalisation"], ["stage", "Stage"]] },
  { key: "notice_authority", label: "Autorités à l’origine d’une mise en demeure", defaults: [["inspection", "Inspection du travail"], ["urssaf", "URSSAF"], ["cpam", "CPAM"], ["dreets", "DREETS"], ["fisc", "Administration fiscale"], ["autre", "Autre"]] },
  { key: "das2_nature", label: "Natures de versements déclarables au DAS2", defaults: [["honoraires", "Honoraires"], ["commission", "Commission d’apport"], ["courtage", "Courtage"], ["autre", "Autre rémunération"]] },
  { key: "need_channel", label: "Canaux de réception d’un besoin", defaults: same(["Appel SDR", "Référencement client", "Salon", "Réseautage", "Développement d’un client existant", "Autre"]) },
  { key: "lead_source", label: "Sources des leads", defaults: same(["Site internet", "Contact direct", "Salon", "Soirée networking", "Groupe Humind Digital"]) },
];
export const LIST_BY_KEY = new Map(LISTS.map((l) => [l.key, l]));
