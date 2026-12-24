import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { Tabs } from "@/components/ui/tabs";
import { MeetingReports } from "@/components/meeting-reports";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { company, contact } from "@/db/schema";
import { linkedMails, reportsOf } from "@/domain/meeting-reports";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("societes");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [c] = await db.select().from(company).where(eq(company.id, id));
  if (!c) notFound();
  const contacts = await db.select().from(contact).where(eq(contact.companyId, id)).orderBy(asc(contact.lastName));
  const reports = await reportsOf({ companyId: id });
  const mails = await linkedMails(id);
  return (
    <>
      <PageHeader eyebrow="Fiche société" title={c.name} sub={c.siren ? `SIREN ${c.siren} · ${c.city}` : `${c.country} · ${c.foreignId}`} />
      <Tabs
        tabs={[
          { key: "contacts", label: "Contacts", count: contacts.length, content: (
            <Block title="Contacts">
              {can(user, "societes", "write") && (
                <div className="mb-4">
                  <FormDrawer trigger="Nouveau contact" title="Nouveau contact" description={`Ajouter un contact chez ${c.name}.`}>
                    <ActionForm action="societes/addContact" submit="Ajouter le contact" className="grid gap-3">
                      <input type="hidden" name="companyId" value={c.id} />
                      <Field label="Prénom" name="firstName" required />
                      <Field label="Nom" name="lastName" required />
                      <Field label="Fonction" name="jobTitle" />
                      <Field label="Email" name="email" type="email" />
                      <Field label="Téléphone" name="phone" type="tel" />
                    </ActionForm>
                  </FormDrawer>
                </div>
              )}
              <DataTable
                head={["Contact", "Fonction", "Email", "Téléphone"]}
                empty="Aucun contact."
                rows={contacts.map((p) => ({ key: p.id, cells: [<b key="n">{p.firstName} {p.lastName}</b>, p.jobTitle ?? "—", p.email ?? "—", p.phone ?? "—"] }))}
              />
            </Block>
          ) },
          { key: "mails", label: "Mails liés", count: mails.threads.length, content: (
            <Block title="Mails liés (Gmail)">
              {mails.error && <p role="alert" className="mb-3 rounded-lg bg-amber px-3 py-2 text-amber-ink">Gmail : {mails.error}</p>}
              <DataTable
                head={["Date", "Contact", "Sens", "Objet", "Extrait"]}
                empty={mails.error ? "" : "Aucun mail avec les contacts de cette société."}
                rows={mails.threads.map((t) => ({ key: t.id, cells: [formatDate(t.at), t.contact, t.direction === "recu" ? "Reçu" : "Envoyé", t.subject, t.snippet] }))}
              />
            </Block>
          ) },
          { key: "comptes-rendus", label: "Comptes rendus", count: reports.length, content: <MeetingReports reports={reports} action="societes/depositReport" owner={{ name: "companyId", value: c.id }} write={can(user, "societes", "write")} /> },
          { key: "fiche", label: "Identité", content: (
            <Block title="Identité">
              <dl className="grid grid-cols-[10rem_1fr] gap-y-2">
                <dt className="text-muted-foreground">Raison sociale</dt><dd>{c.name}</dd>
                {c.siren ? <><dt className="text-muted-foreground">SIREN</dt><dd className="font-mono">{c.siren}</dd></> : <><dt className="text-muted-foreground">Identifiant étranger</dt><dd>{c.foreignId ?? "—"}</dd></>}
                <dt className="text-muted-foreground">Ville</dt><dd>{c.city ?? "—"}</dd>
                <dt className="text-muted-foreground">Pays</dt><dd>{c.country}</dd>
              </dl>
            </Block>
          ) },
        ]}
      />
    </>
  );
}
