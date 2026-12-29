import Link from "next/link";
import { asc, ilike, or, sql } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { hasSkill, levelLabel, LEVELS } from "@/domain/skill-rules";
import { skillsByCandidate } from "@/domain/skills";
import { Input } from "@/components/ui/input";
import { db } from "@/db";
import { candidate } from "@/db/schema";
import { formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function CandidatesPage({ searchParams }: { searchParams: Promise<{ q?: string; tag?: string; level?: string }> }) {
  const user = await requireAccess("candidats");
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const tag = (params.tag ?? "").trim();
  const minLevel = Math.min(4, Math.max(1, Number(params.level) || 1));
  const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const found = await db
    .select()
    .from(candidate)
    .where(q ? or(ilike(candidate.firstName, like), ilike(candidate.lastName, like), ilike(candidate.title, like), sql`array_to_string(${candidate.skills}, ' ') ilike ${like}`) : undefined)
    .orderBy(asc(candidate.lastName));
  const owned = await skillsByCandidate();
  const rows = found.filter((c) => hasSkill(owned.get(c.id) ?? [], tag, minLevel));
  const money = seesAmounts(user);
  return (
    <>
      <PageHeader title="CVthèque" sub={`${rows.length} candidat(s)`}>
        {can(user, "candidats", "write") && (
          <FormDrawer trigger="Ajouter un candidat" title="Ajouter un candidat">
            <ActionForm action="candidats/add" submit="Ajouter">
              <Field label="Prénom" name="firstName" required />
              <Field label="Nom" name="lastName" required />
              <Field label="Titre" name="title" required />
              <Field label="Compétences (tag:niveau, séparés par des virgules)" name="skills" />
              <Field label="Email" name="email" type="email" />
              <Field label="Téléphone" name="phone" type="tel" />
              <Field label="Ville" name="city" />
              <Field label="TJM souhaité (€ HT)" name="targetRate" type="number" min={1} />
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <form className="mb-3 flex flex-wrap gap-2">
            <Input name="q" defaultValue={q} aria-label="Rechercher" placeholder="Nom, titre ou compétence" className="max-w-xs" />
            <Input name="tag" defaultValue={tag} aria-label="Tag" placeholder="Tag (Java…)" className="max-w-40" />
            <select name="level" defaultValue={String(minLevel)} aria-label="Niveau minimum" className="h-8 rounded-lg border border-input bg-card px-2 text-sm">
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label} minimum</option>)}
            </select>
            <Button variant="outline">Rechercher</Button>
          </form>
          <DataTable
            head={["Candidat", "Titre", "Compétences", "Ville", ...(money ? ["TJM HT"] : [])]}
            empty="Aucun candidat."
            rows={rows.map((c) => ({
              key: c.id,
              cells: [
                <Link key="n" className="font-bold underline" href={`/candidats/${c.id}`}>{c.firstName} {c.lastName}</Link>,
                c.title,
                <span key="s" className="flex flex-wrap gap-1">{(owned.get(c.id) ?? []).map((s) => <Pill key={s.tag} tone="sky">{s.tag} · {levelLabel(s.level)}</Pill>)}</span>,
                c.city ?? "—",
                ...(money ? [c.targetRate ? formatEuros(c.targetRate) : "—"] : []),
              ],
            }))}
          />
        </Block>
      </div>
    </>
  );
}
