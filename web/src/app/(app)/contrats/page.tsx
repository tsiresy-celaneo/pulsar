import Link from "next/link";
import { Block, DataTable } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { listContracts } from "@/domain/contract-list";
import { scopeOf, seesContract } from "@/domain/scope";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { requireAccess } from "@/lib/session";

export default async function ContractsPage() {
  const user = await requireAccess("contrats");
  const scope = await scopeOf(user);
  const rows = (await listContracts()).filter((c) => seesContract(scope, c));
  const money = seesAmounts(user);
  return (
    <>
      <PageHeader eyebrow="Commercial ESN" title="Contrats" sub="Conditions à date : contrat initial et avenants signés." />
      <Block>
        <DataTable
          head={["Contrat", "Ressource", "Client", "Début", "Fin", "Statut", ...(money ? ["TJM HT"] : [])]}
          empty="Aucun contrat. Un brouillon s’ouvre quand un candidat passe en « Contrat signé »."
          rows={rows.map((c) => ({
            key: c.id,
            cells: [
              <Link key="l" className="font-mono font-bold text-green-ink hover:underline" href={`/contrats/${c.id}`}>{c.number}</Link>,
              c.person, c.company, formatDate(c.startDate), formatDate(c.current.endDate),
              <Pill key="s" tone={c.status === "actif" ? "green" : "slate"}>{c.status === "actif" ? "Actif" : "Brouillon"}</Pill>,
              ...(money ? [formatEuros(c.current.rate)] : []),
            ],
          }))}
        />
      </Block>
    </>
  );
}
