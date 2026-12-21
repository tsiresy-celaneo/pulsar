export const SHEET_STATUS = {
  brouillon: { label: "Brouillon", tone: "slate" },
  soumis: { label: "Soumis", tone: "sky" },
  controle: { label: "Contrôlé ADV", tone: "teal" },
  verrouille: { label: "Verrouillé", tone: "green" },
} as const;
export type SheetStatus = keyof typeof SHEET_STATUS;

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

export const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01`));
