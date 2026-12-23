/** Échéances et relances (RG-FAC-02 à 05). Module pur, dates "AAAA-MM-JJ". */
export const TERMS = {
  jours: "N jours",
  fin_de_mois_a: "N jours, puis fin de mois",
  fin_de_mois_b: "Fin de mois, puis N jours",
} as const;
export type Terms = keyof typeof TERMS;

const day = (d: string) => new Date(`${d}T00:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => iso(new Date(day(d).getTime() + n * 86_400_000));
const endOfMonth = (d: string) => iso(new Date(Date.UTC(day(d).getUTCFullYear(), day(d).getUTCMonth() + 1, 0)));
export const daysBetween = (from: string, to: string) => Math.round((day(to).getTime() - day(from).getTime()) / 86_400_000);

export function dueDate(issuedOn: string, days: number, terms: Terms) {
  if (terms === "fin_de_mois_a") return endOfMonth(addDays(issuedOn, days));
  if (terms === "fin_de_mois_b") return addDays(endOfMonth(issuedOn), days);
  return addDays(issuedOn, days);
}

/** RG-FAC-03, du plus récent au plus ancien palier. */
export const LEVELS = [
  { key: "mise_en_demeure", after: 45, label: "Mise en demeure" },
  { key: "niveau_3", after: 30, label: "Relance niveau 3" },
  { key: "niveau_2", after: 15, label: "Relance niveau 2" },
  { key: "niveau_1", after: 7, label: "Relance niveau 1" },
  { key: "rappel", after: -3, label: "Rappel avant échéance" },
] as const;

export const levelAt = (dueOn: string, on: string, levels: readonly { key: string; after: number; label: string }[] = LEVELS) =>
  [...levels].sort((a, b) => b.after - a.after).find((l) => daysBetween(dueOn, on) >= l.after);

export function paymentStatus(totalCents: number, paidCents: number): "soldee" | "partielle" | "non_payee" {
  if (paidCents >= totalCents) return "soldee";
  return paidCents > 0 ? "partielle" : "non_payee";
}

/** RG-FAC-05 : délai moyen d'encaissement pondéré par le montant. */
export function dso(payments: { issuedOn: string; paidOn: string; amountCents: number }[]) {
  const total = payments.reduce((s, p) => s + p.amountCents, 0);
  return total ? Math.round(payments.reduce((s, p) => s + daysBetween(p.issuedOn, p.paidOn) * p.amountCents, 0) / total) : null;
}
