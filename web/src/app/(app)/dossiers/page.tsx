import Link from "next/link";
import { Block, DataTable } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { dossierOf } from "@/domain/dossiers";
import { listEmployees } from "@/domain/employees";
import { requireAccess } from "@/lib/session";

export default async function DossiersPage() {
  await requireAccess("dossiers");
  const rows = await Promise.all((await listEmployees()).map(async (u) => ({ u, d: await dossierOf(u.id) })));
  return (
    <>
      <PageHeader eyebrow="RH" title="Dossiers salariés" />
      <Block>
        <DataTable
          head={["Salarié", "État", "À valider", "Manquant"]}
          empty="Aucun salarié."
          rows={rows.map(({ u, d }) => ({
            key: u.id,
            cells: [
              <Link key="n" className="font-bold text-green-ink hover:underline" href={`/dossiers/${u.id}`}>{u.name}</Link>,
              <Pill key="s" tone={d.missing.length === 0 ? "green" : d.waiverUntil ? "amber" : "coral"}>{d.missing.length === 0 ? "Complet" : d.waiverUntil ? "Dérogation" : "Incomplet"}</Pill>,
              d.versions.filter((v) => v.status === "recue").length,
              d.missing.length,
            ],
          }))}
        />
      </Block>
    </>
  );
}
