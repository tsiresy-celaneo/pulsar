import { Block, DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Search } from "@/components/search";
import { emailEntries } from "@/domain/journals";
import { requireAccess } from "@/lib/session";

const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function EmailsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAccess("journaux");
  const q = ((await searchParams).q ?? "").trim();
  const rows = await emailEntries(q);
  return (
    <>
      <PageHeader eyebrow="Administration" title="Journal des emails" sub="Destinataire et objet seulement : certains emails contiennent un lien d’accès." />
      <Block>
        <Search q={q} />
        <DataTable head={["Date", "Destinataire", "Objet"]} empty="Aucun email." rows={rows.map((r) => ({ key: r.id, cells: [when.format(r.at), r.recipient, r.subject] }))} />
      </Block>
    </>
  );
}
