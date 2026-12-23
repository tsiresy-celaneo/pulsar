import { AiAction } from "@/components/ai-action";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { today } from "@/domain/contracts";
import { LEVELS } from "@/domain/dunning-rules";
import { listInvoices, receivablesSummary } from "@/domain/receivables";
import { formatCents, formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

const STATUS = { non_payee: ["sky", "Non payée"], partielle: ["amber", "Partiellement payée"], soldee: ["green", "Soldée"] } as const;

export default async function ReceivablesPage() {
  const user = await requireAccess("facturation");
  const invoices = await listInvoices();
  const summary = await receivablesSummary();
  return (
    <>
      <PageHeader eyebrow="Finance" title="Encaissements" sub={`Encours ${formatCents(summary.open)} TTC · échu ${formatCents(summary.overdue)} · délai moyen ${summary.dso ?? "—"} j`}>
        <ActionForm action="factures/remind" submit="Envoyer les relances du jour" className="flex flex-col gap-1" />
      </PageHeader>
      <div className="grid gap-4">
        {invoices.length === 0 && <Block><p className="py-4 text-center text-muted-foreground">Aucune facture lue dans Pennylane.</p></Block>}
        {invoices.map((i) => {
          const [tone, label] = STATUS[i.status];
          return (
            <section key={i.id} aria-label={`Facture ${i.number}`}>
              <Block title={`${i.number} · ${i.company}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <Pill tone={tone}>{label}</Pill>
                  <span>{formatCents(i.totalCents)} TTC · encaissé {formatCents(i.paidCents)}</span>
                  <span className="text-muted-foreground">Émise le {formatDate(i.issuedOn)}, échéance le {formatDate(i.dueOn)}</span>
                  {i.lateDays > 0 && <Pill tone="coral">{i.lateDays} j de retard</Pill>}
                  {i.lastReminder && <span>{LEVELS.find((l) => l.key === i.lastReminder!.level)!.label} le {formatDate(i.lastReminder.sentOn)}</span>}
                  {i.pausedUntil && i.pausedUntil >= today() && <Pill tone="amber">Relances suspendues jusqu’au {formatDate(i.pausedUntil)}</Pill>}
                </div>
                {i.status !== "soldee" && can(user, "assistant") && <div className="mt-3"><AiAction request={{ task: "dunning_draft", invoiceId: i.id }} label="Rédiger un brouillon de relance" /></div>}
                {i.status !== "soldee" && (
                  <details className="mt-3">
                    <summary className="cursor-pointer font-bold text-green-ink">Encaisser ou suspendre les relances</summary>
                    <div className="mt-3 grid gap-4 md:grid-cols-2">
                      <ActionForm action="factures/pay" submit="Enregistrer l’encaissement" key={`pay-${i.paidCents}`}>
                        <input type="hidden" name="id" value={i.id} />
                        <Field label="Date" name="paidOn" type="date" defaultValue={today()} required />
                        <Field label="Montant TTC (€)" name="amount" inputMode="decimal" defaultValue={(i.totalCents - i.paidCents) / 100} required />
                      </ActionForm>
                      <ActionForm action="factures/pause" submit="Suspendre">
                        <input type="hidden" name="companyId" value={i.companyId} />
                        <Field label="Jusqu’au" name="until" type="date" required />
                        <Field label="Motif" name="reason" required />
                      </ActionForm>
                    </div>
                  </details>
                )}
              </Block>
            </section>
          );
        })}
      </div>
    </>
  );
}
