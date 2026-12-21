import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { DossierState, PieceTable } from "@/components/piece-table";
import { requiredPieces, PIECES } from "@/domain/dossier-rules";
import { dossierOf } from "@/domain/dossiers";
import { requireAccess } from "@/lib/session";
import { deposit } from "./actions";

export default async function MyDossier() {
  const user = await requireAccess("mon-cra");
  const dossier = await dossierOf(user.id);
  return (
    <>
      <PageHeader eyebrow="Mon espace" title="Mon dossier" sub="Chaque dépôt crée une nouvelle version, l’historique est conservé." />
      <div className="grid gap-4">
        <DossierState missing={dossier.missing} waiverUntil={dossier.waiverUntil} />
        <Block title="Mes pièces"><PieceTable rows={dossier.versions} /></Block>
        <Block title="Déposer une pièce">
          <ActionForm action={deposit} submit="Déposer">
            <SelectField label="Type de pièce" name="type" options={requiredPieces(dossier.nationality).map((p) => [p, PIECES[p]])} />
            <Field label="Fichier (PDF, PNG, JPG · 15 Mo)" name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" required />
            <Field label="Établie le" name="issuedOn" type="date" required />
            <Field label="Expire le" name="expiresOn" type="date" />
          </ActionForm>
        </Block>
      </div>
    </>
  );
}
