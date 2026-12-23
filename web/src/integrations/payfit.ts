import { connector } from "./runner";

/** Absences du mois (1 = journée, 0,5 = demi-journée) : lecture via le connecteur PayFit. */
export const absences = (email: string, month: string) => connector("payfit").absences(email, month);

/** Coût employeur mensuel, en euros (RG-COUT-01). */
export const monthlyEmployerCost = (email: string) => connector("payfit").monthlyEmployerCost(email);

/**
 * RG-SEC-08 : au-delà de 24 h sans synchronisation, le contrôle automatique est suspendu. Synchrone, donc piloté par
 * `PAYFIT_STALE=1` (simulation d'une panne ou coupure manuelle de la synchronisation, y compris en réel).
 */
export const payfitIsStale = () => process.env.PAYFIT_STALE === "1";
