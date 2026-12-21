import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { SelectField } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { listNeeds } from "@/domain/need-list";
import { needRef } from "@/domain/needs";
import { LOSS_REASONS } from "@/domain/pipeline";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { lose, qualify } from "../actions";
import { Delay, StagePill } from "../need-badges";

export default async function NeedPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("besoins");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [need] = await listNeeds([], id);
  if (!need) notFound();
  const write = can(user, "besoins", "write");
  const closed = need.stage === "perdu" || need.stage === "signe";

  const facts: [string, React.ReactNode][] = [
    ["Étape", <StagePill key="s" stage={need.stage} />],
    ["Client", `${need.company} · ${need.contact}`],
    ["Reçu le", formatDate(need.receivedAt)],
    ["Canal", need.channel],
    ["Délai 1er CV", <Delay key="d" hours={need.delayHours} late={need.late} />],
    ["Durée", `${need.months} mois · ${need.positions} poste(s)`],
    ...(seesAmounts(user) ? [["TJM visé", `${formatEuros(need.targetRate)} HT`], ["Montant", `${formatEuros(need.amount)} HT`]] as [string, React.ReactNode][] : []),
    ...(need.lossReason ? [["Motif de perte", need.lossReason]] as [string, React.ReactNode][] : []),
  ];

  return (
    <>
      <PageHeader eyebrow={`Besoin ESN · ${needRef(need.id)}`} title={need.title} sub={need.exclusive ? "Exclusivité" : undefined}>
        {write && need.stage === "recu" && (
          <ActionForm action={qualify} submit="Qualifier le besoin" className="flex">
            <input type="hidden" name="id" value={need.id} />
          </ActionForm>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block title="Besoin">
          <dl className="grid grid-cols-[10rem_1fr] gap-y-2">
            {facts.map(([label, value]) => (
              <div key={label} className="contents"><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {need.description && <p className="mt-3">{need.description}</p>}
        </Block>
        {write && !closed && (
          <Block title="Marquer perdu">
            <ActionForm action={lose} submit="Marquer perdu" className="grid gap-3 md:max-w-sm">
              <input type="hidden" name="id" value={need.id} />
              <SelectField label="Motif" name="reason" required empty="Choisir…" options={LOSS_REASONS.map((r) => [r, r])} />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
