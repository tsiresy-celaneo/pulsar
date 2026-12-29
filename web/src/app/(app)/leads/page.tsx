import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { listStatus } from "@/domain/call-rules";
import { SOURCE_EXTENSION } from "@/domain/extension-rules";
import { listLeads, listsFor } from "@/domain/prospecting";
import { labelsOf, options } from "@/domain/referentials";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { LeadActions } from "./lead-actions";

const STATUS = { a_traiter: ["coral", "À traiter"], traite: ["green", "Traité"], archive: ["slate", "Archivé"] } as const;

export default async function LeadsPage() {
  const user = await requireAccess("prospection");
  const leads = await listLeads();
  const sourceLabel = await labelsOf("lead_source");
  const lists = (await listsFor(user)).filter((l) => listStatus(l.prospects) !== "Terminée").map((l): [number, string] => [l.id, l.name]);
  return (
    <>
      <PageHeader title="Leads entrants" sub="Attribuer un lead l’ajoute en urgent à une liste d’appels.">
        <FormDrawer trigger="Ajouter un lead" title="Ajouter un lead">
          <ActionForm action="prospection/newLead" submit="Ajouter le lead">
            <Field label="Prénom" name="firstName" required />
            <Field label="Nom" name="lastName" required />
            <Field label="Société" name="companyName" required />
            <SelectField label="Source" name="source" options={await options("lead_source")} />
            <Field label="Téléphone" name="phone" type="tel" />
            <Field label="Email" name="email" type="email" />
            <Field label="Message" name="message" />
          </ActionForm>
        </FormDrawer>
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Lead", "Société", "Contact", "Source", "Reçu le", "Statut", "Action"]}
            empty="Aucun lead."
            rows={leads.map((l) => {
              const [tone, label] = STATUS[l.status as keyof typeof STATUS];
              return {
                key: l.id,
                cells: [
                  <b key="n">{l.firstName} {l.lastName}</b>, l.companyName, l.phone ?? l.email ?? l.profileUrl, l.source === SOURCE_EXTENSION ? "Extension Chrome" : sourceLabel(l.source), formatDate(l.receivedAt),
                  <Pill key="s" tone={tone}>{label}</Pill>,
                  l.status === "a_traiter" ? <LeadActions key="a" id={l.id} lists={lists} /> : "—",
                ],
              };
            })}
          />
        </Block>
      </div>
    </>
  );
}
