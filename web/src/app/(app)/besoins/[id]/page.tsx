import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { AiAction } from "@/components/ai-action";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { scopeOf, seesNeed } from "@/domain/scope";
import { candidate, positioning } from "@/db/schema";
import { listNeeds } from "@/domain/need-list";
import { levelLabel, LEVELS } from "@/domain/skill-rules";
import { matchCandidates } from "@/domain/skills";
import { Field } from "@/components/field";
import { MeetingReports } from "@/components/meeting-reports";
import { reportsOf } from "@/domain/meeting-reports";
import { needRef } from "@/domain/needs";
import { labelsOf } from "@/domain/referentials";
import { LOSS_REASONS, POSITIONING_STATUS, type PositioningStatus } from "@/domain/pipeline";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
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
  const reports = await reportsOf({ needId: id });
  const taken = new Set(positioned.map((p) => p.candidateId));
  const available = writePositioning
    ? (await db.select().from(candidate).orderBy(asc(candidate.lastName))).filter((c) => !taken.has(c.id))
    : [];

  const facts: [string, React.ReactNode][] = [
    ["Étape", <StagePill key="s" stage={need.stage} />],
    ["Client", `${need.company} · ${need.contact}`],
    ["Reçu le", formatDate(need.receivedAt)],
    ["Canal", (await labelsOf("need_channel"))(need.channel)],
    ["Délai 1er CV", <Delay key="d" hours={need.delayHours} late={need.late} />],
    ["Durée", `${need.months} mois · ${need.positions} poste(s)`],
    ...(seesAmounts(user) ? [["TJM visé", `${formatEuros(need.targetRate)} HT`], ["Montant", `${formatEuros(need.amount)} HT`]] as [string, React.ReactNode][] : []),
    ...(need.lossReason ? [["Motif de perte", need.lossReason]] as [string, React.ReactNode][] : []),
  ];

  return (
    <>
      <PageHeader eyebrow={`Besoin ESN · ${needRef(need.id)}`} title={need.title} sub={need.exclusive ? "Exclusivité" : undefined}>
        {write && need.stage === "recu" && (
          <ActionForm action="besoins/qualify" submit="Qualifier le besoin" className="flex">
            <input type="hidden" name="id" value={need.id} />
          </ActionForm>
        )}
      </PageHeader>
      <Tabs
        tabs={[
          { key: "besoin", label: "Besoin", content: (
            <>
        <Block title="Besoin">
          <dl className="grid grid-cols-[10rem_1fr] gap-y-2">
            {facts.map(([label, value]) => (
              <div key={label} className="contents"><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {need.description && <p className="mt-3">{need.description}</p>}
        </Block>
        {can(user, "assistant") && <Block title="Assistant IA"><AiAction request={{ task: "summarize_need", needId: need.id }} label="Résumer ce besoin" /></Block>}
            </>
          ) },
          { key: "candidats", label: "Candidats positionnés", count: positioned.length, content: (
            <>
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
                  <ActionForm key="f" action="besoins/changeStatus" submit="Valider" className="flex items-end gap-2">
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
              <ActionForm action="besoins/position" submit="Positionner" className="mt-4 grid gap-3 md:max-w-sm">
                <input type="hidden" name="needId" value={need.id} />
                <SelectField label="Candidat" name="candidateId" required empty="Choisir…" options={available.map((c) => [c.id, `${c.firstName} ${c.lastName} · ${c.title}`])} />
              </ActionForm>
            )
          )}
        </Block>
            </>
          ) },
          { key: "matching", label: "Tags et matching", content: (
            <Suspense fallback={<div role="status" className="grid gap-3"><span className="sr-only">Calcul du matching…</span><Skeleton className="h-24 w-full" /><Skeleton className="h-40 w-full" /></div>}>
              <MatchingTab needId={need.id} write={write} closed={closed} />
            </Suspense>
          ) },
          { key: "comptes-rendus", label: "Comptes rendus", count: reports.length, content: <MeetingReports reports={reports} action="besoins/depositReport" owner={{ name: "needId", value: need.id }} write={write} /> },
          ...(write && !closed ? [{ key: "cloture", label: "Clôture", content: (
            <>
        {write && !closed && (
          <Block title="Marquer perdu">
            <ActionForm action="besoins/lose" submit="Marquer perdu" confirm="Marquer ce besoin comme perdu ? Cette action clôt le besoin." className="grid gap-3 md:max-w-sm">
              <input type="hidden" name="id" value={need.id} />
              <SelectField label="Motif" name="reason" required empty="Choisir…" options={LOSS_REASONS.map((r) => [r, r])} />
            </ActionForm>
          </Block>
        )}
            </>
          ) }] : []),
        ]}
      />
    </>
  );
}

/** Tags requis et candidats correspondants : calculé à part, avec un gabarit de chargement. */
async function MatchingTab({ needId, write, closed }: { needId: number; write: boolean; closed: boolean }) {
  const { required, results } = await matchCandidates(needId);
  const need = { id: needId };
  return (
    <>
        <Block title="Tags requis">
          <ul className="mb-3 flex flex-wrap gap-2">
            {required.length === 0 && <li className="text-muted-foreground">Aucun tag requis : le matching a besoin d’au moins un tag.</li>}
            {required.map((r) => (
              <li key={r.tag} className="flex items-center gap-1">
                <Pill tone="violet">{r.tag} · {levelLabel(r.minLevel)} minimum</Pill>
                {write && !closed && (
                  <ActionForm action="besoins/removeSkill" submit="Retirer" size="sm" variant="outline" className="flex">
                    <input type="hidden" name="needId" value={need.id} />
                    <input type="hidden" name="id" value={r.id} />
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
          {write && !closed && (
            <ActionForm action="besoins/addSkill" submit="Ajouter le tag" className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="needId" value={need.id} />
              <Field label="Tag requis" name="tag" required />
              <SelectField label="Niveau minimum" name="level" defaultValue="3" options={LEVELS.map((l) => [l.key, l.label])} />
            </ActionForm>
          )}
        </Block>
        <Block title="Candidats correspondants">
          {results.length === 0 ? (
            <p className="text-muted-foreground">{required.length === 0 ? "Ajoutez des tags requis pour lancer le matching." : "Aucun candidat de la CVthèque ne porte ces tags."}</p>
          ) : (
            <DataTable
              head={["Candidat", "Score /10", "Détail du score"]}
              empty=""
              rows={results.map((r) => ({
                key: r.candidate.id,
                cells: [
                  <span key="n"><Link className="font-bold underline" href={`/candidats/${r.candidate.id}`}>{r.candidate.firstName} {r.candidate.lastName}</Link>{r.positioned && <> <Pill tone="green">Positionné</Pill></>}</span>,
                  <b key="s">{r.match.score.toFixed(1)}</b>,
                  <ul key="d" className="grid gap-0.5 text-xs">
                    {r.match.lines.map((l) => <li key={l.tag}><Pill tone={l.status === "ok" ? "green" : l.status === "partiel" ? "amber" : "coral"}>{l.text}</Pill></li>)}
                  </ul>,
                ],
              }))}
            />
          )}
        </Block>
    </>
  );
}
