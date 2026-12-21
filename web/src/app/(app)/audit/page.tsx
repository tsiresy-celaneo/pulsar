import { Block, DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Search } from "@/components/search";
import { auditEntries } from "@/domain/journals";
import { requireAccess } from "@/lib/session";

const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium" });

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAccess("journaux");
  const q = ((await searchParams).q ?? "").trim();
  const rows = await auditEntries(q);
  return (
    <>
      <PageHeader eyebrow="Administration" title="Journal d’audit" sub="Les 100 dernières actions. Aucune ligne n’est modifiable." />
      <Block>
        <Search q={q} />
        <DataTable
          head={["Date", "Auteur", "Action", "Objet", "Détail"]}
          empty="Aucune action."
          rows={rows.map((r) => ({
            key: r.id,
            cells: [when.format(r.at), r.actor ?? "Système", r.action, <span key="o" className="font-mono text-xs break-all">{r.object}</span>, <span key="d" className="font-mono text-xs break-all whitespace-normal">{r.detail ? JSON.stringify(r.detail) : "—"}</span>],
          }))}
        />
      </Block>
    </>
  );
}
