/** Version consolidée d'un contrat (RG-CTR-01). Module pur. */
export type Terms = { rate: number; endDate: string; capDays: number | null };
export type Amendment = { effectiveDate: string; rate: number | null; endDate: string | null; capDays: number | null; status: string; rank: number };

/**
 * Contrat initial + avenants signés dont la date d'effet est atteinte, par date d'effet croissante.
 * Les avenants prévus ne comptent que dans les vues prévisionnelles.
 */
export function consolidated(base: Terms, amendments: Amendment[], on: string, { forecast = false } = {}): Terms {
  return amendments
    .filter((a) => (forecast || a.status === "signe") && a.effectiveDate <= on)
    .sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate) || a.rank - b.rank)
    .reduce<Terms>(
      (terms, a) => ({ rate: a.rate ?? terms.rate, endDate: a.endDate ?? terms.endDate, capDays: a.capDays ?? terms.capDays }),
      { rate: base.rate, endDate: base.endDate, capDays: base.capDays },
    );
}

export const amendmentNumber = (contractNumber: string, rank: number) => `${contractNumber}-AV${String(rank).padStart(2, "0")}`;
