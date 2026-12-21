import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { scopeOf, seesNeed } from "@/domain/scope";
import { candidate, positioning } from "@/db/schema";
import { listNeeds } from "@/domain/need-list";
import { needRef } from "@/domain/needs";
import { LOSS_REASONS, POSITIONING_STATUS, type PositioningStatus } from "@/domain/pipeline";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { changeStatus, lose, position, qualify } from "../actions";
import { Delay, StagePill } from "../need-badges";

export default async function NeedPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("besoins");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [need] = await listNeeds(id);
  if (!need || !seesNeed(await scopeOf(user), need)) notFound();
  const write = can(user, "besoins", "write");
  const closed = need.stage === "perdu" || need.stage === "signe";
  const writePositioning = can(user, "candidats", "write");
  const positioned = await db
    .select({ id: positioning.id, status: positioning.status, first: candidate.firstName, last: candidate.lastName, title: candidate.title, candidateId: candidate.id })
    .from(positioning)
    .innerJoin(candidate, eq(positioning.candidateId, candidate.id))
    .where(eq(positioning.needId, id))
    .orderBy(asc(positioning.createdAt));
  const taken = new Set(positioned.map((p) => p.candidateId));
  const available = writePositioning
    ? (await db.select().from(candidate).orderBy(asc(candidate.lastName))).filter((c) => !taken.has(c.id))
    : [];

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
        <Block title="Candidats positionnés">
          <DataTable
            head={["Candidat", "Titre", "Statut", ...(writePositioning ? ["Faire avancer"] : [])]}
            empty="Aucun candidat positionné."
            rows={positioned.map((p) => ({
              key: p.id,
              cells: [
                <b key="n">{p.first} {p.last}</b>,
                p.title,
                <Pill key="s" tone={POSITIONING_STATUS[p.status as PositioningStatus].tone}>{POSITIONING_STATUS[p.status as PositioningStatus].label}</Pill>,
                ...(writePositioning ? [p.status === "signe" ? "—" : (
                  <ActionForm key="f" action={changeStatus} submit="Valider" className="flex items-end gap-2">
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="needId" value={need.id} />
                    <select name="status" aria-label={`Statut de ${p.first} ${p.last}`} defaultValue={p.status} className="h-8 rounded-lg border border-input bg-card px-2 text-sm">
                      {Object.entries(POSITIONING_STATUS).map(([value, s]) => <option key={value} value={value}>{s.label}</option>)}
                    </select>
                  </ActionForm>
                )] : []),
              ],
            }))}
          />
          {writePositioning && !closed && (
            available.length === 0 ? (
              <p className="mt-3 text-muted-foreground">Aucun autre candidat dans la <Link className="underline" href="/candidats">CVthèque</Link>.</p>
            ) : (
              <ActionForm action={position} submit="Positionner" className="mt-4 grid gap-3 md:max-w-sm">
                <input type="hidden" name="needId" value={need.id} />
                <SelectField label="Candidat" name="candidateId" required empty="Choisir…" options={available.map((c) => [c.id, `${c.firstName} ${c.lastName} · ${c.title}`])} />
              </ActionForm>
            )
          )}
        </Block>
        {write && !closed && (
          <Block title="Marquer perdu">
            <ActionForm action={lose} submit="Marquer perdu" confirm="Marquer ce besoin comme perdu ? Cette action clôt le besoin." className="grid gap-3 md:max-w-sm">
              <input type="hidden" name="id" value={need.id} />
              <SelectField label="Motif" name="reason" required empty="Choisir…" options={LOSS_REASONS.map((r) => [r, r])} />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
