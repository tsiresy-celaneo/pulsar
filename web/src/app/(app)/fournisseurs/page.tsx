import { asc, eq } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { ConfirmButton } from "@/components/confirm-button";
import { db } from "@/db";
import { contract, supplier, user as users } from "@/db/schema";
import { listPurchaseOrders, vigilanceIssues } from "@/domain/suppliers";
import { formatCents } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";

export default async function SuppliersPage() {
  const me = await requireAccess("fournisseurs");
  const suppliers = await db.select().from(supplier).orderBy(asc(supplier.name));
  const withIssues = await Promise.all(suppliers.map(async (s) => ({ s, issues: await vigilanceIssues(s.id) })));
  const orders = await listPurchaseOrders();
  const free = (await db.select().from(users)).filter((u) => u.roles.includes("FRL") && !suppliers.some((s) => s.userId === u.id));
  const drafts = await db.select().from(contract).where(eq(contract.status, "brouillon"));
  const admin = me.roles.some((r) => r === "AD" || r === "SA");
  return (
    <>
      <PageHeader title="Fournisseurs" sub="Une vigilance expirée ne bloque que le virement.">
        {admin && orders.some((o) => o.payable) && (
          // Formulaire natif : la réponse est le fichier à télécharger.
          <form method="post" action="/api/sepa"><ConfirmButton type="submit" message="Générer le fichier et marquer les factures payables comme payées ?">Générer les virements SEPA</ConfirmButton></form>
        )}
        {suppliers.length > 0 && (
          <FormDrawer trigger="Enregistrer une attestation" title="Attestation de vigilance" variant="outline">
            <ActionForm action="fournisseurs/addAttestation" submit="Enregistrer l’attestation">
              <SelectField label="Fournisseur" name="supplierId" options={suppliers.map((s) => [s.id, s.name])} />
              <SelectField label="Pièce" name="type" options={[["urssaf", "Attestation URSSAF"], ["kbis", "Kbis"]]} />
              <Field label="Émise le" name="issuedOn" type="date" required />
              <Field label="Code de sécurité URSSAF vérifié" name="code" />
            </ActionForm>
          </FormDrawer>
        )}
        {suppliers.length > 0 && drafts.length > 0 && (
          <FormDrawer trigger="Rattacher un contrat" title="Contrat fournisseur d’une mission" variant="outline">
            <ActionForm action="fournisseurs/linkContract" submit="Rattacher">
              <SelectField label="Contrat de mission" name="contractId" options={drafts.map((c) => [c.id, c.number])} />
              <SelectField label="Fournisseur" name="supplierId" options={suppliers.map((s) => [s.id, s.name])} />
              <Field label="Tarif d’achat (€ HT / jour)" name="buyRate" type="number" min={1} required />
              <label className="flex items-center gap-2"><input type="checkbox" name="payWhenPaid" className="size-4 accent-primary" />Payé quand payé</label>
            </ActionForm>
          </FormDrawer>
        )}
        {free.length > 0 && (
          <FormDrawer trigger="Nouveau fournisseur" title="Nouveau fournisseur">
            <ActionForm action="fournisseurs/addSupplier" submit="Créer le fournisseur">
              <Field label="Raison sociale" name="name" required />
              <SelectField label="Compte freelance" name="userId" options={free.map((u) => [u.id, u.name])} />
              <Field label="SIRET" name="siret" required />
              <Field label="IBAN" name="iban" required />
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block title="Factures à payer">
          <DataTable
            head={["Fournisseur", "Mois", "Bon à facturer HT", "Facture", "État"]}
            empty="Aucun bon à facturer."
            rows={orders.map((o) => ({
              key: o.id,
              cells: [
                <b key="s">{o.supplier}</b>,
                monthLabel(o.month),
                formatCents(o.amountCents),
                o.invoiceNumber ? `${o.invoiceNumber} · ${formatCents(o.invoiceCents!)}` : "—",
                o.paidOn ? <Pill key="p" tone="green">Payée</Pill> : o.payable ? <Pill key="p" tone="sky">Payable</Pill> : <span key="p" className="whitespace-normal text-coral-ink">{o.blockers.join(" · ")}</span>,
              ],
            }))}
          />
        </Block>
        <Block title="Sociétés fournisseurs">
          <DataTable
            head={["Raison sociale", "SIRET", "Vigilance"]}
            empty="Aucun fournisseur."
            rows={withIssues.map(({ s, issues }) => ({
              key: s.id,
              cells: [<b key="n">{s.name}</b>, <span key="s" className="font-mono">{s.siret}</span>, <Pill key="v" tone={issues.length ? "coral" : "green"}>{issues.join(", ") || "À jour"}</Pill>],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
