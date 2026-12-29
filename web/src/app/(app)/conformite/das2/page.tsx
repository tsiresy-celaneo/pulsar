import { Download } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { ComplianceTabs } from "@/components/compliance-tabs";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { today } from "@/domain/contracts";
import { das2Report, manualPayments } from "@/domain/das2";
import { options } from "@/domain/referentials";
import { formatCents, formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function Das2Page({ searchParams }: { searchParams: Promise<{ annee?: string }> }) {
  await requireAccess("conformite");
  const current = Number(today().slice(0, 4));
  const asked = Number((await searchParams).annee);
  const year = Number.isInteger(asked) && asked >= 2000 && asked <= current ? asked : current;
  const [r, manual, natures] = await Promise.all([das2Report(year), manualPayments(year), options("das2_nature")]);
  return (
    <>
      <PageHeader title="DAS2" sub="Honoraires et commissions versés à des tiers non salariés : cumul TTC par bénéficiaire et par année civile.">
        <FormDrawer trigger="Saisir un versement" title="Saisir un versement à un tiers">
          <ActionForm action="das2/payment" submit="Enregistrer le versement">
            <Field label="Bénéficiaire" name="beneficiary" required maxLength={120} />
            <Field label="SIRET (facultatif)" name="siret" inputMode="numeric" />
            <SelectField label="Nature" name="nature" options={natures} />
            <Field label="Date du versement" name="paidOn" type="date" required />
            <Field label="Montant TTC (€)" name="amount" inputMode="decimal" required />
            <Field label="Référence" name="reference" maxLength={120} />
          </ActionForm>
          <p className="mt-2 text-xs text-muted-foreground">Les règlements de freelances (bons payés dans Fournisseurs) sont repris automatiquement ; ne les saisissez pas ici.</p>
        </FormDrawer>
      </PageHeader>
      <ComplianceTabs current="das2" />
      <nav aria-label="Année" className="mb-4 flex flex-wrap gap-2">
        {[current, current - 1, current - 2].map((y) => (
          <Link key={y} href={`/conformite/das2?annee=${y}`} aria-current={y === year ? "page" : undefined}
            className={`rounded-full px-3 py-1 text-sm font-bold ${y === year ? "bg-mint-2 text-green-ink" : "bg-slate text-slate-ink hover:underline"}`}>{y}</Link>
        ))}
      </nav>
      <div className="grid gap-4">
        <p role="status" className="rounded-lg bg-slate px-3 py-2 text-slate-ink">
          Seuil : {formatCents(r.thresholdCents)} TTC par bénéficiaire (paramètre modifiable). {r.declarable.length} bénéficiaire(s) à déclarer sur {r.lines.length}. État de {year} à générer le {formatDate(r.generatedOn)}. Règlements freelances convertis en TTC à {r.vatPercent} %.
        </p>
        <Block title={`Bénéficiaires ${year}`}>
          <p className="mb-3"><a className="inline-flex items-center gap-1 text-green-ink underline" href={`/api/conformite/das2?annee=${year}`}><Download className="size-4" aria-hidden />Exporter l’état en CSV</a></p>
          <DataTable head={["Bénéficiaire", "SIRET", "Règlements freelances", "Autres versements", "Total TTC", "À déclarer"]} empty="Aucun versement cette année."
            rows={r.lines.map((l) => ({ key: l.key, cells: [<b key="b">{l.beneficiary}</b>, l.siret ?? "—", formatCents(l.freelanceCents), formatCents(l.otherCents), formatCents(l.totalCents), <Pill key="d" tone={l.declarable ? "coral" : "slate"}>{l.declarable ? "À déclarer" : "Sous le seuil"}</Pill>] }))} />
        </Block>
        <Block title={`Versements saisis ${year}`}>
          <DataTable head={["Date", "Bénéficiaire", "Nature", "Montant TTC", "Référence"]} empty="Aucun versement saisi."
            rows={manual.map((m) => ({ key: m.id, cells: [formatDate(m.paidOn), m.beneficiary, r.natureLabel(m.nature), formatCents(m.amountCents), m.reference ?? "—"] }))} />
        </Block>
      </div>
    </>
  );
}
