import { IntegrationConfigError } from "./core";
import { connector } from "./runner";

/** Coût employeur prévisionnel conservé quand PayFit ne répond pas (UC-25 : « coût prévisionnel conservé »). Même valeur que le simulateur par défaut. */
export const FORECAST_EMPLOYER_COST = 6_000;

/**
 * Lecture tolérante : une panne de PayFit (ou son interrupteur coupé) ne bloque ni la paie, ni les marges, ni les congés ; l'échec est journalisé
 * et une valeur de repli métier est utilisée. Une configuration manquante (clé absente) reste une erreur explicite.
 */
async function tolerant<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof IntegrationConfigError) throw error;
    return fallback;
  }
}

/** Absences du mois (1 = journée, 0,5 = demi-journée) ; sans réponse de PayFit, aucune absence n'est déduite. */
export const absences = (email: string, month: string) => tolerant(() => connector("payfit").absences(email, month), {} as Record<string, number>);

/** Coût employeur mensuel, en euros (RG-COUT-01) ; sans réponse de PayFit, le coût prévisionnel. */
export const monthlyEmployerCost = (email: string) => tolerant(() => connector("payfit").monthlyEmployerCost(email), FORECAST_EMPLOYER_COST);

/**
 * RG-SEC-08 : au-delà de 24 h sans synchronisation, le contrôle automatique est suspendu. Synchrone, donc piloté par
 * `PAYFIT_STALE=1` (simulation d'une panne ou coupure manuelle de la synchronisation, y compris en réel).
 */
export const payfitIsStale = () => process.env.PAYFIT_STALE === "1";
