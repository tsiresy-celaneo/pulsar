const day = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** "2026-11-10" or Date -> "10 nov. 2026" */
export const formatDate = (value: string | Date) => day.format(new Date(value));
export const formatEuros = (value: number) => money.format(value);

const cents = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
export const formatCents = (value: number) => cents.format(value / 100);
