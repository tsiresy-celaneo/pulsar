import { desc, eq, isNull } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { adjustment, company, contract, preInvoice } from "@/db/schema";
import { expectedCents } from "@/domain/billing";
import { formatCents, formatEuros } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";
import { readPennylane } from "./actions";

const STATUS = {
  prete: { label: "Prête", tone: "sky" },
  facturee: { label: "Facture créée dans Pennylane", tone: "green" },
  ecart: { label: "Écart", tone: "amber" },
} as const;

export default async function BillingPage() {
  await requireAccess("facturation");
  const rows = await db
    .select({ invoice: preInvoice, number: contract.number, company: company.name })
    .from(preInvoice)
    .innerJoin(contract, eq(preInvoice.contractId, contract.id))
    .innerJoin(company, eq(contract.companyId, company.id))
    .orderBy(desc(preInvoice.month), contract.number);
  // Sans pré-facture suivante (fin de mission), l'ADV doit les facturer à la main.
  const pending = await db.select({ a: adjustment, number: contract.number }).from(adjustment)
    .innerJoin(contract, eq(adjustment.contractId, contract.id)).where(isNull(adjustment.appliedTo));
  return (
    <>
      <PageHeader eyebrow="Finance" title="Facturation" sub="Pré-factures issues des CRA verrouillés. La facture est créée dans Pennylane, Pulsar n’en émet aucune." />
      <div className="grid gap-4">
        {pending.length > 0 && (
          <Block title="Rattrapages en attente de la prochaine pré-facture">
            <ul>{pending.map(({ a, number }) => <li key={a.id}>{number} · {monthLabel(a.sourceMonth)} : {a.days > 0 ? "+" : ""}{a.days.toLocaleString("fr-FR")} j · {formatEuros(a.amount)} HT</li>)}</ul>
          </Block>
        )}
        {rows.length === 0 && <Block><p className="py-4 text-center text-muted-foreground">Aucune pré-facture : verrouillez un CRA.</p></Block>}
        {rows.map(({ invoice: p, number, company }) => (
          <section key={p.id} aria-label={`${company} ${monthLabel(p.month)}`}>
            <Block title={`${company} · ${monthLabel(p.month)}`}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs">{number}</span>
                <Pill tone={STATUS[p.status as keyof typeof STATUS].tone}>{STATUS[p.status as keyof typeof STATUS].label}</Pill>
                {p.lostDays > 0 && <Pill tone="coral">{p.lostDays.toLocaleString("fr-FR")} j non facturables (plafond)</Pill>}
                {p.pennylaneNumber && <span className="text-muted-foreground">{p.pennylaneNumber} · {formatCents(Math.round(p.pennylaneAmount! * 100))} HT</span>}
              </div>
              <ul className="divide-y">
                {p.lines.map((line, i) => (
                  <li key={i} className="flex justify-between gap-3 py-1.5">
                    <span>{line.label} × {formatEuros(line.rate)}</span>
                    <b>{formatEuros(line.amount)}</b>
                  </li>
                ))}
              </ul>
              <p className="border-t pt-2 text-right text-base font-extrabold">Total {formatEuros(p.total)} HT</p>
              {p.expensesCents > 0 && <p className="text-right">Frais refacturés (hors chiffre d’affaires) : <b>{formatCents(p.expensesCents)}</b></p>}
              {p.status !== "facturee" && (
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold text-green-ink">Simuler la lecture de la facture Pennylane</summary>
                  <ActionForm action={readPennylane} submit="Rapprocher" className="mt-3 grid gap-3 md:max-w-md md:grid-cols-2">
                    <input type="hidden" name="id" value={p.id} />
                    <Field label="Numéro Pennylane" name="number" required />
                    <Field label="Montant HT (€)" name="amount" type="number" step="0.01" defaultValue={expectedCents(p) / 100} required />
                  </ActionForm>
                </details>
              )}
            </Block>
          </section>
        ))}
      </div>
    </>
  );
}
