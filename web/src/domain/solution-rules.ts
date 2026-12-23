/** Jalons de facturation Solution. Module pur (montants en euros HT). */
export const MILESTONE_STATUS = {
  prevu: { label: "Prévu", tone: "slate" },
  atteint: { label: "Atteint, à facturer", tone: "amber" },
  facture: { label: "Facturé", tone: "sky" },
  regle: { label: "Réglé", tone: "green" },
} as const;
export type MilestoneStatus = keyof typeof MILESTONE_STATUS;

/** TVA à 20 % (comme les factures ESN). */
export const ttc = (amountHt: number) => Math.round(amountHt * 1.2);

/** Reste à planifier sur le montant net de l'affaire. */
export const remainingToPlan = (net: number, milestones: { amount: number }[]) => net - milestones.reduce((s, m) => s + m.amount, 0);

type Row = { amount: number; dueOn: string; status: string };

export function billingSummary(net: number, milestones: Row[]) {
  const sum = (status: MilestoneStatus[]) => milestones.filter((m) => status.includes(m.status as MilestoneStatus)).reduce((s, m) => s + m.amount, 0);
  const invoiced = sum(["facture", "regle"]);
  const paid = sum(["regle"]);
  return { net, planned: net - remainingToPlan(net, milestones), invoiced, paid, toCollect: invoiced - paid, toInvoice: sum(["atteint"]) };
}

/** Facturation prévisionnelle HT par année civile (D375). */
export function forecastByYear(milestones: Row[]) {
  const years = new Map<string, number>();
  for (const m of milestones) years.set(m.dueOn.slice(0, 4), (years.get(m.dueOn.slice(0, 4)) ?? 0) + m.amount);
  return [...years].sort(([a], [b]) => a.localeCompare(b)).map(([year, amount]) => ({ year, amount }));
}

/** D72 : à la clôture, tout jalon non réglé est signalé. */
export const unsettled = (milestones: { status: string }[]) => milestones.filter((m) => m.status !== "regle");
