import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ENTITY_TYPES, listThreads, MAX_BODY, MAX_SUBJECT, recipients } from "@/domain/messages";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function MessagesPage() {
  const user = await requireAccess("messagerie");
  const threads = await listThreads(user);
  return (
    <>
      <PageHeader title="Messagerie" sub="Vos fils de discussion. Un fil n’est visible que de ses participants.">
        <FormDrawer trigger="Nouveau fil" title="Nouveau fil">
          <ActionForm action="messages/create" submit="Envoyer">
            <Field label="Sujet" name="subject" maxLength={MAX_SUBJECT} required />
            <div className="grid content-start gap-1.5">
              <Label htmlFor="recipients">Destinataires (Ctrl ou Cmd pour en choisir plusieurs) *</Label>
              <select id="recipients" name="recipients" multiple required size={6} className="rounded-lg border border-input bg-card px-2.5 py-1 text-sm">
                {(await recipients(user.id)).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <SelectField label="Lier à (facultatif)" name="entityType" empty="Aucun lien" options={Object.entries(ENTITY_TYPES)} />
            <Field label="Numéro de l’élément lié (identifiant de la fiche)" name="entityId" type="number" min={1} />
            <div className="col-span-full grid gap-1.5">
              <Label htmlFor="body">Message *</Label>
              <Textarea id="body" name="body" rows={4} maxLength={MAX_BODY} required />
            </div>
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Sujet", "Messages", "Dernier message", "Non lus"]}
            empty="Aucun fil de discussion."
            rows={threads.map((t) => ({
              key: t.id,
              cells: [
                <Link key="s" className="font-bold text-green-ink hover:underline" href={`/messages/${t.id}`}>{t.subject}</Link>,
                t.count, formatDate(t.lastAt),
                t.unread ? <Pill key="u" tone="sky">{t.unread} non lu(s)</Pill> : "—",
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
