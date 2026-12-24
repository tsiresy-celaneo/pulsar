/** Paramètres chiffrés administrables. Module pur : la valeur par défaut est la constante qui était codée en dur. */
import { LEVELS } from "./dunning-rules";
import { SERVICES, SERVICE_INFO } from "@/integrations/core";
import { HOTEL_CAP_CENTS, KM_RATE_CENTS } from "./expense-rules";

export type SettingDef = { key: string; group: string; label: string; unit: string; default: number; min: number; max: number; integer: boolean };

const after = (key: (typeof LEVELS)[number]["key"]) => LEVELS.find((l) => l.key === key)!.after;

const km = (power: number): SettingDef => ({ key: `expense.km_rate_${power}`, group: "Notes de frais", label: `Barème kilométrique, ${power} CV${power === 3 ? " et moins" : power === 7 ? " et plus" : ""}`, unit: "c€/km", default: KM_RATE_CENTS[power], min: 10, max: 150, integer: false });

export const SETTINGS: SettingDef[] = [
  { key: "expense.hotel_cap", group: "Notes de frais", label: "Plafond hôtel par nuit", unit: "€ TTC", default: HOTEL_CAP_CENTS / 100, min: 1, max: 1000, integer: false },
  ...[3, 4, 5, 6, 7].map(km),
  { key: "dunning.rappel", group: "Relances de factures", label: "Rappel avant l’échéance", unit: "jours avant", default: -after("rappel"), min: 0, max: 15, integer: true },
  { key: "dunning.niveau_1", group: "Relances de factures", label: "Relance niveau 1", unit: "jours après", default: after("niveau_1"), min: 1, max: 60, integer: true },
  { key: "dunning.niveau_2", group: "Relances de factures", label: "Relance niveau 2", unit: "jours après", default: after("niveau_2"), min: 1, max: 90, integer: true },
  { key: "dunning.niveau_3", group: "Relances de factures", label: "Relance niveau 3", unit: "jours après", default: after("niveau_3"), min: 1, max: 120, integer: true },
  { key: "dunning.mise_en_demeure", group: "Relances de factures", label: "Mise en demeure", unit: "jours après", default: after("mise_en_demeure"), min: 1, max: 180, integer: true },
  { key: "documents.alert_days", group: "Documents de la société", label: "Pré-alerte avant péremption d’un document", unit: "jours avant", default: 15, min: 0, max: 90, integer: true },
  { key: "documents.fiscal_months", group: "Documents de la société", label: "Validité de l’attestation fiscale", unit: "mois", default: 12, min: 1, max: 36, integer: true },
  { key: "budget.alert_threshold", group: "Budget", label: "Seuil d’alerte d’écart budget", unit: "% d’écart", default: 10, min: 0, max: 100, integer: false },
  { key: "conformite.projection_months", group: "Conformité sociale", label: "Horizon de projection des seuils d’effectif", unit: "mois", default: 6, min: 1, max: 24, integer: true },
  { key: "conformite.mandate_alert_days", group: "Conformité sociale", label: "Alerte avant la fin d’un mandat CSE", unit: "jours avant", default: 180, min: 0, max: 730, integer: true },
  { key: "conformite.das2_threshold", group: "Conformité sociale", label: "Seuil de déclaration DAS2 par bénéficiaire et par an", unit: "€ TTC", default: 1200, min: 0, max: 100000, integer: false },
  { key: "conformite.freelance_vat", group: "Conformité sociale", label: "TVA appliquée aux factures freelances (DAS2)", unit: "%", default: 20, min: 0, max: 30, integer: false },
  { key: "ai.enabled", group: "Assistant IA", label: "Assistant IA activé (1 = oui, 0 = non)", unit: "0 ou 1", default: 1, min: 0, max: 1, integer: true },
  { key: "ai.daily_limit", group: "Assistant IA", label: "Limite quotidienne d’appels à l’IA par utilisateur", unit: "appels par jour", default: 30, min: 1, max: 500, integer: true },
  ...SERVICES.map((service): SettingDef => ({ key: `integration.${service}.enabled`, group: "Intégrations", label: `Connecteur ${SERVICE_INFO[service].label} activé (1 = oui, 0 = non)`, unit: "0 ou 1", default: 1, min: 0, max: 1, integer: true })),
];

export const SETTING_BY_KEY = new Map(SETTINGS.map((d) => [d.key, d]));
export const defaults = () => Object.fromEntries(SETTINGS.map((d) => [d.key, d.default]));
