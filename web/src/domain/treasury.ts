import { isNull } from "drizzle-orm";
import { db } from "@/db";
import { purchaseOrder } from "@/db/schema";
import { listContracts } from "./contract-list";
import { today } from "./contracts";
import { addDays } from "./dunning-rules";
import { monthsFrom } from "./planning-rules";
import { listInvoices, receivablesSummary } from "./receivables";
import { monthlyEmployerCost } from "@/integrations/payfit";

/** Montants en centimes TTC. Trois mois, scénarios central (à l'échéance) et prudent (échéance + délai moyen de retard). */
export async function treasury(opening: number) {
  const months = monthsFrom(today().slice(0, 7), 3);
  const { dso } = await receivablesSummary();
  const slip = Math.max(0, dso ?? 0);
  const lines = months.map((month) => ({ month, inflow: 0, inflowCautious: 0, outflow: 0 }));
  const at = (day: string) => lines.find((l) => l.month === day.slice(0, 7));
  for (const i of await listInvoices()) {
    const open = i.totalCents - i.paidCents;
    if (open <= 0) continue;
    // Une facture déjà échue est attendue ce mois-ci.
    const due = i.dueOn < today() ? today() : i.dueOn;
    const central = at(due);
    if (central) central.inflow += open;
    const cautious = at(addDays(due, slip));
    if (cautious) cautious.inflowCautious += open;
  }
  for (const o of await db.select().from(purchaseOrder).where(isNull(purchaseOrder.paidOn))) {
    const line = at(`${months[0]}-01`);
    if (line) line.outflow += Math.round(o.amountCents * 1.2);
  }
  const employees = (await listContracts()).filter((c) => c.status === "actif" && c.person);
  for (const l of lines) l.outflow += employees.length * (await monthlyEmployerCost("")) * 100;
  let central = opening;
  let cautious = opening;
  return lines.map((l) => {
    central += l.inflow - l.outflow;
    cautious += l.inflowCautious - l.outflow;
    return { ...l, central, cautious };
  });
}
