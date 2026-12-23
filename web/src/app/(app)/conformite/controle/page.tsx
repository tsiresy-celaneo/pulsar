import { ActionForm } from "@/components/action-form";
import { ComplianceTabs } from "@/components/compliance-tabs";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { today } from "@/domain/contracts";
import { CONTROL_ITEMS, listControlExports } from "@/domain/control-export";
import { labelsOf, options } from "@/domain/referentials";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function ControlPage() {
  await requireAccess("conformite");
  const year = Number(today().slice(0, 4));
  const [exports, authorities, authority] = await Promise.all([listControlExports(), options("notice_authority"), labelsOf("notice_authority")]);
  return (
    <>
      <PageHeader eyebrow="Conformité" title="Export contrôle" sub="Archive des registres, états et pièces demandés par un contrôle (URSSAF, inspection du travail). Chaque export et chaque téléchargement sont journalisés." />
      <ComplianceTabs current="controle" />
      <div className="grid gap-4">
        <Block title="Préparer un export">
          <ActionForm action="controle/export" submit="Générer l’archive">
            <SelectField label="Autorité" name="authority" options={authorities} />
            <Field label="Référence du courrier de contrôle" name="reference" required maxLength={120} />
            <Field label="Exercice" name="year" type="number" min={2000} max={year} defaultValue={year} required />
            <fieldset className="grid gap-2 md:col-span-2">
              <legend className="mb-1 text-sm font-medium">Éléments à inclure</legend>
              {Object.entries(CONTROL_ITEMS).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm"><input type="checkbox" name="items" value={key} defaultChecked />{label}</label>
              ))}
              <p className="text-xs text-muted-foreground">Le manifeste (empreintes SHA-256) et le dictionnaire des champs sont toujours inclus.</p>
            </fieldset>
          </ActionForm>
        </Block>
        <Block title="Journal des exports">
          <DataTable head={["Date", "Demandé par", "Autorité", "Référence", "Exercice", "Fichiers", "Archive"]} empty="Aucun export de contrôle."
            rows={exports.map((e) => ({
              key: e.id,
              cells: [formatDate(e.createdAt), e.by, authority(e.authority), e.reference, e.year, e.fileCount,
                <a key="a" className="text-green-ink underline" href={`/api/conformite/controle/${e.id}`} aria-label={`Télécharger l’export ${e.id}`}>Télécharger ({Math.max(1, Math.round(e.sizeBytes / 1024))} Ko)</a>],
            }))} />
        </Block>
      </div>
    </>
  );
}
