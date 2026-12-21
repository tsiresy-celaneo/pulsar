import { CommissionTable } from "@/components/commission-table";
import { Block } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { commissions } from "@/domain/commissions";
import { formatCents } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function MyCommissions() {
  const user = await requireAccess("ma-variable");
  const lines = await commissions(user.id);
  const sum = (statuses: string[]) => lines.filter((l) => statuses.includes(l.status)).reduce((s, l) => s + l.cents, 0);
  return (
    <>
      <PageHeader eyebrow="Mon espace" title="Ma variable" sub={`Acquis ${formatCents(sum(["acquise", "validee"]))} · à venir ${formatCents(sum(["potentielle", "theorique"]))}`} />
      <Block><CommissionTable lines={lines} /></Block>
    </>
  );
}
