/** Notes de frais (RG-NDF-01, 03 ; RG-CONF-08). Module pur, montants en centimes. */
export const CATEGORIES = {
  repas: { label: "Repas", vatRecoverable: true },
  hotel: { label: "Hôtel", vatRecoverable: false },
  transport: { label: "Transport de personnes", vatRecoverable: false },
  fournitures: { label: "Fournitures", vatRecoverable: true },
  km: { label: "Indemnités kilométriques", vatRecoverable: false },
  autre: { label: "Autre", vatRecoverable: true },
} as const;
export type Category = keyof typeof CATEGORIES;

/** Barème et plafond d'exemple, à remplacer par les paramètres réels. */
export const KM_RATE_CENTS: Record<number, number> = { 3: 52.9, 4: 60.6, 5: 63.6, 6: 66.5, 7: 69.7 };
export const HOTEL_CAP_CENTS = 15_000;

export const mileage = (km: number, power: number) => Math.round(km * (KM_RATE_CENTS[Math.min(Math.max(power, 3), 7)] ?? 0));

/** RG-NDF-01 : HT = TTC − TVA récupérable. */
export const netCents = (e: { ttcCents: number; vatCents: number; category: string }) =>
  e.ttcCents - (CATEGORIES[e.category as Category]?.vatRecoverable ? e.vatCents : 0);

export const overCap = (e: { ttcCents: number; category: string }) => e.category === "hotel" && e.ttcCents > HOTEL_CAP_CENTS;

/** RG-NDF-04 : validées automatiquement. */
export const AUTO_APPROVED = ["BU", "DD", "AD", "SA"];
