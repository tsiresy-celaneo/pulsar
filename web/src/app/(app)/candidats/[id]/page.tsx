import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AiAction } from "@/components/ai-action";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { Tabs } from "@/components/ui/tabs";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { candidate } from "@/db/schema";
import { candidateLinkUrl } from "@/domain/candidate-links";
import { formatSkills, levelLabel, LEVELS } from "@/domain/skill-rules";
import { skillsByCandidate } from "@/domain/skills";
import { formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function CandidatePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lien?: string }> }) {
  const user = await requireAccess("candidats");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [person] = await db.select().from(candidate).where(eq(candidate.id, id));
  if (!person) notFound();
  const skills = (await skillsByCandidate([id])).get(id) ?? [];
  const write = can(user, "candidats", "write");
  const { lien } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Sourcing" title={`${person.firstName} ${person.lastName}`} sub={[person.title, person.city].filter(Boolean).join(" · ")}>
        <Link className="rounded-lg border border-input px-3 py-1.5 font-bold" href={`/cv/${id}`} target="_blank">Dossier de compétences CELANEO</Link>
      </PageHeader>
      <Tabs
        tabs={[
          { key: "competences", label: "Compétences", count: skills.length, content: (
            <>
        <Block title="Compétences">
          <p className="mb-3 flex flex-wrap gap-1">
            {skills.length === 0 ? "Aucune compétence." : skills.map((s) => <Pill key={s.tag} tone="sky">{s.tag} · {levelLabel(s.level)}</Pill>)}
          </p>
          {person.summary && <p className="mb-3 whitespace-pre-line">{person.summary}</p>}
          {write && (
            <ActionForm action="candidats/skills" submit="Enregistrer les compétences" className="grid gap-3 md:max-w-xl">
              <input type="hidden" name="id" value={id} />
              <Field label="Compétences et niveaux" name="skills" defaultValue={formatSkills(skills)} />
              <p className="text-xs text-muted-foreground">Format : tag:niveau, séparés par des virgules. Niveaux : {LEVELS.map((l) => l.key).join(", ")}.</p>
            </ActionForm>
          )}
        </Block>
        {write && can(user, "assistant") && (
          <Block title="Extraire des tags d’un CV">
            <AiAction request={{ task: "extract_tags" }} label="Proposer des tags" textLabel="Texte du CV collé" />
            <p className="mt-2 text-xs text-muted-foreground">Les tags proposés se recopient à la main dans « Compétences et niveaux » ci-dessus.</p>
          </Block>
        )}
            </>
          ) },
          { key: "profil", label: "Profil", content: (
            <Block title="Profil">
              <dl className="grid grid-cols-[10rem_1fr] gap-y-2">
                <dt className="text-muted-foreground">Titre</dt><dd>{person.title}</dd>
                <dt className="text-muted-foreground">Ville</dt><dd>{person.city ?? "—"}</dd>
                <dt className="text-muted-foreground">Email</dt><dd>{person.email ?? "—"}</dd>
                <dt className="text-muted-foreground">Téléphone</dt><dd>{person.phone ?? "—"}</dd>
                {seesAmounts(user) && <><dt className="text-muted-foreground">TJM visé</dt><dd>{person.targetRate ? `${formatEuros(person.targetRate)} HT` : "—"}</dd></>}
              </dl>
            </Block>
          ) },
          ...(write ? [{ key: "lien", label: "Lien candidat", content: (
            <>
        {write && (
          <Block title="Lien candidat">
            <p className="mb-3 text-muted-foreground">Lien à usage unique, valable 7 jours, pour que le candidat complète lui-même son profil.</p>
            {lien && (
              <p className="mb-3 rounded-lg bg-mint-2 px-3 py-2 text-green-ink">
                Lien généré (affiché une seule fois) : <a className="font-bold underline" data-testid="candidate-link" href={candidateLinkUrl(lien)}>{candidateLinkUrl(lien)}</a>
              </p>
            )}
            <ActionForm action="candidats/link" submit="Générer un lien candidat" className="flex">
              <input type="hidden" name="id" value={id} />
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
