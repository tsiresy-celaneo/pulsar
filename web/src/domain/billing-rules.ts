/** RG-FAC-01 : jours facturables × TJM consolidé du jour. Module pur. */
import type { InvoiceLine } from "@/db/business-schema";
import type { Days } from "./timesheet-rules";

const frDays = (n: number) => n.toLocaleString("fr-FR");

export function serviceLines(billable: Days, rateOn: (day: string) => number): InvoiceLine[] {
  const byRate = new Map<number, number>();
  for (const [day, value] of Object.entries(billable)) {
    if (value > 0) byRate.set(rateOn(day), (byRate.get(rateOn(day)) ?? 0) + value);
  }
  return [...byRate].map(([rate, days]) => ({ label: `Prestation : ${frDays(days)} j`, days, rate, amount: Math.round(days * rate) }));
}

export const sumLines = (lines: InvoiceLine[]) => ({
  days: lines.reduce((s, l) => s + l.days, 0),
  total: lines.reduce((s, l) => s + l.amount, 0),
});
