import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { listPurchaseOrders } from "@/domain/suppliers";
import { formatCents, formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";
import { sendInvoice } from "./actions";

export default async function MyPurchaseOrders() {
  const user = await requireAccess("portail");
  const orders = await listPurchaseOrders(user.id);
  return (
    <>
      <PageHeader eyebrow="Portail freelance" title="Mes bons à facturer" sub="Document non fiscal : établissez votre facture à partir de ces montants." />
      <div className="grid gap-4">
        {orders.length === 0 && <Block><p className="py-4 text-center text-muted-foreground">Aucun bon à facturer pour le moment.</p></Block>}
        {orders.map((o) => (
          <section key={o.id} aria-label={`Bon ${monthLabel(o.month)}`}>
            <Block title={`${monthLabel(o.month)} · ${o.client}`}>
              <p>{o.days.toLocaleString("fr-FR")} jour(s) · <b>{formatCents(o.amountCents)} HT</b> · {o.contract}</p>
              <p className="mt-2">
                {o.paidOn ? <Pill tone="green">Payée le {formatDate(o.paidOn)}</Pill> : o.invoiceNumber ? <Pill tone="sky">Facture {o.invoiceNumber} reçue</Pill> : <Pill tone="amber">Facture attendue</Pill>}
              </p>
              {!o.paidOn && (
                <ActionForm action={sendInvoice} submit="Déposer ma facture" className="mt-3 grid gap-3 md:max-w-md md:grid-cols-2">
                  <input type="hidden" name="id" value={o.id} />
                  <Field label="Numéro de facture" name="number" required />
                  <Field label="Montant HT (€)" name="amount" inputMode="decimal" defaultValue={o.amountCents / 100} required />
                </ActionForm>
              )}
            </Block>
          </section>
        ))}
      </div>
    </>
  );
}
