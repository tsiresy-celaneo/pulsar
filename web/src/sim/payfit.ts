/** Simulateur PayFit : absences fictives (1 = journée, 0.5 = demi-journée) et fraîcheur de synchronisation. */
const ABSENCES: Record<string, Record<string, number>> = {
  "lea.moreau@celaneo.test": { "2026-10-14": 1, "2026-10-23": 0.5, "2026-11-20": 1 },
};

export async function absences(email: string, month: string): Promise<Record<string, number>> {
  return Object.fromEntries(Object.entries(ABSENCES[email] ?? {}).filter(([day]) => day.startsWith(month)));
}

/** RG-SEC-08 : au-delà de 24 h sans synchronisation, le contrôle automatique est suspendu. */
export const payfitIsStale = () => process.env.PAYFIT_STALE === "1";

/** Coût employeur mensuel simulé, en euros (RG-COUT-01). Valeurs fictives. */
const MONTHLY_COST: Record<string, number> = { "lea.moreau@celaneo.test": 6_200 };
export const monthlyEmployerCost = async (email: string) => MONTHLY_COST[email] ?? 6_000;
