/**
 * Socle des connecteurs : noms de services, erreurs, sélection du fournisseur et lecture des clés dans l'environnement.
 * Module pur (aucune base de données) : testable sans I/O.
 */
export const SERVICES = ["payfit", "pennylane", "gmail", "aircall", "readai", "lemlist", "zohosign", "insee", "resend"] as const;
export type ServiceName = (typeof SERVICES)[number];

export const SERVICE_INFO: Record<ServiceName, { label: string; purpose: string }> = {
  payfit: { label: "PayFit", purpose: "Export des éléments variables de paie, absences, coût employeur" },
  pennylane: { label: "Pennylane", purpose: "Facture, encaissement et rapprochement" },
  gmail: { label: "Gmail", purpose: "Lecture et envoi de mails liés à un contact" },
  aircall: { label: "Aircall", purpose: "Journal d’appels de la prospection" },
  readai: { label: "Read AI", purpose: "Comptes rendus de réunion" },
  lemlist: { label: "Lemlist", purpose: "Séquences et campagnes de prospection" },
  zohosign: { label: "Zoho Sign", purpose: "Envoi en signature et statut" },
  insee: { label: "INSEE (Sirene)", purpose: "Recherche de société par SIREN ou raison sociale" },
  resend: { label: "Resend", purpose: "Emails transactionnels" },
};

export const isService = (value: string): value is ServiceName => (SERVICES as readonly string[]).includes(value);

type Env = Record<string, string | undefined>;
const prefix = (service: ServiceName) => service.toUpperCase();
export const providerVar = (service: ServiceName) => `${prefix(service)}_PROVIDER`;
export const keyVar = (service: ServiceName) => `${prefix(service)}_API_KEY`;
export const secretVar = (service: ServiceName) => `${prefix(service)}_WEBHOOK_SECRET`;
export const urlVar = (service: ServiceName) => `${prefix(service)}_API_URL`;

/** Base de toute erreur de connecteur : le message est lisible par un administrateur et ne contient jamais de secret. */
export class IntegrationError extends Error {}
/** Configuration absente ou invalide (clé manquante, fournisseur inconnu). Jamais de repli silencieux sur le simulateur. */
export class IntegrationConfigError extends IntegrationError {}
/** Connecteur coupé par l'interrupteur administrable. */
export class IntegrationDisabledError extends IntegrationError {}
/** Circuit ouvert après des échecs répétés : l'appel n'est même pas tenté. */
export class IntegrationCircuitOpenError extends IntegrationError {}
/** Réponse en erreur du tiers (ou panne réseau : status 0, ou délai dépassé : status 408). */
export class IntegrationHttpError extends IntegrationError {
  constructor(message: string, readonly status: number, readonly attempts = 1) {
    super(message);
  }
}

/** `<SERVICE>_PROVIDER=sim|live`, défaut `sim`. Toute autre valeur est une erreur de configuration. */
export function providerOf(service: ServiceName, env: Env = process.env): "sim" | "live" {
  const raw = env[providerVar(service)]?.trim().toLowerCase();
  if (!raw || raw === "sim") return "sim";
  if (raw === "live") return "live";
  throw new IntegrationConfigError(`${providerVar(service)}=« ${raw} » : valeurs admises « sim » ou « live ».`);
}

/** Présence de la clé, sans jamais la lire à l'extérieur. */
export const hasKey = (service: ServiceName, env: Env = process.env) => !!env[keyVar(service)]?.trim();
export const hasWebhookSecret = (service: ServiceName, env: Env = process.env) => !!env[secretVar(service)]?.trim();

/** Clé du service, ou erreur explicite : `live` sans clé n'est jamais remplacé par le simulateur. */
export function apiKeyOf(service: ServiceName, env: Env = process.env): string {
  const key = env[keyVar(service)]?.trim();
  if (!key) throw new IntegrationConfigError(`${SERVICE_INFO[service].label} : ${providerVar(service)}=live mais ${keyVar(service)} est absente. Renseignez la clé ou repassez en « sim ».`);
  return key;
}

/** Une indisponibilité simulée : `<SERVICE>_DOWN=1` fait échouer le simulateur comme le ferait le tiers. */
export const simulatedOutage = (service: ServiceName, env: Env = process.env) => env[`${prefix(service)}_DOWN`] === "1";
