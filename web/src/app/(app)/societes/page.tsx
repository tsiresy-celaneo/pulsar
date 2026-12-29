import { asc, count, eq } from "drizzle-orm";
import Link from "next/link";
import { Block, DataTable } from "@/components/data-table";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { company, contact } from "@/db/schema";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { NewCompany } from "./new-company";

export default async function CompaniesPage() {
  const user = await requireAccess("societes");
  const rows = await db
    .select({ id: company.id, name: company.name, siren: company.siren, country: company.country, city: company.city, contacts: count(contact.id) })
    .from(company)
    .leftJoin(contact, eq(contact.companyId, company.id))
    .groupBy(company.id)
    .orderBy(asc(company.name));
  return (
    <>
      <PageHeader title="Sociétés" sub={`${rows.length} société(s)`}>
        {can(user, "societes", "write") && <FormDrawer trigger="Nouvelle société" description="Recherche INSEE ou saisie d’une société étrangère."><NewCompany /></FormDrawer>}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Société", "SIREN", "Pays", "Ville", "Contacts"]}
            empty="Aucune société pour le moment."
            rows={rows.map((r) => ({
              key: r.id,
              cells: [<Link key="l" className="font-bold text-green-ink hover:underline" href={`/societes/${r.id}`}>{r.name}</Link>, r.siren ?? "—", r.country, r.city ?? "—", r.contacts],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
