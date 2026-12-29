import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { STANDING_LABEL } from "@/domain/company-document-rules";
import { companyDocuments } from "@/domain/company-documents";
import { options } from "@/domain/referentials";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

const TONE = { valide: "green", bientot: "amber", perime: "coral" } as const;

export default async function CompanyDocumentsPage() {
  const user = await requireAccess("documents-societe");
  const types = await companyDocuments();
  const write = can(user, "documents-societe", "write");
  const link = (id: number, name: string) => <a className="text-green-ink underline" href={`/api/documents-societe/${id}`}>{name}</a>;
  return (
    <>
      <PageHeader title="Documents de la société" sub="Kbis, attestations, assurances, statuts. Chaque dépôt crée une nouvelle version ; la dernière est en vigueur.">
        {write && (
          <FormDrawer trigger="Déposer une version" title="Déposer une version">
            <ActionForm action="documents-societe/deposit" submit="Déposer le document">
              <SelectField label="Type de document" name="type" options={await options("company_doc_type")} />
              <Field label="Fichier (PDF, PNG, JPG · 15 Mo)" name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" required />
              <Field label="Émis le" name="issuedOn" type="date" required />
              <Field label="Échéance (sinon calculée : Kbis et URSSAF 3 mois, attestation fiscale 12 mois)" name="expiresOn" type="date" />
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block title="Version en vigueur">
          <DataTable
            head={["Document", "Fichier", "Émis le", "Échéance", "État", "Versions"]}
            empty="Aucun type de document."
            rows={types.map((t) => ({
              key: t.code,
              cells: t.current
                ? [<b key="t">{t.label}</b>, link(t.current.id, t.current.fileName), formatDate(t.current.issuedOn), t.current.expiresOn ? formatDate(t.current.expiresOn) : "Sans échéance",
                  <Pill key="s" tone={TONE[t.current.standing]}>{STANDING_LABEL[t.current.standing]}</Pill>, t.history.length + 1]
                : [<b key="t">{t.label}</b>, "—", "—", "—", <Pill key="s" tone="slate">Non déposé</Pill>, 0],
            }))}
          />
        </Block>
        <Block title="Historique des versions">
          <DataTable
            head={["Document", "Fichier", "Émis le", "Échéance", "Déposé le"]}
            empty="Aucune version remplacée."
            rows={types.flatMap((t) => t.history.map((h) => ({
              key: h.id,
              cells: [t.label, link(h.id, h.fileName), formatDate(h.issuedOn), h.expiresOn ? formatDate(h.expiresOn) : "Sans échéance", formatDate(h.uploadedAt)],
            })))}
          />
        </Block>
      </div>
    </>
  );
}
