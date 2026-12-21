import { asc, ilike, or, sql } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/db";
import { candidate } from "@/db/schema";
import { formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { addCandidate } from "./actions";

export default async function CandidatesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireAccess("candidats");
  const q = ((await searchParams).q ?? "").trim();
  const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const rows = await db
    .select()
    .from(candidate)
    .where(q ? or(ilike(candidate.firstName, like), ilike(candidate.lastName, like), ilike(candidate.title, like), sql`array_to_string(${candidate.skills}, ' ') ilike ${like}`) : undefined)
    .orderBy(asc(candidate.lastName));
  const money = seesAmounts(user);
  return (
    <>
      <PageHeader eyebrow="Sourcing" title="CVthèque" sub={`${rows.length} candidat(s)`} />
      <div className="grid gap-4">
        <Block>
          <form className="mb-3 flex max-w-sm gap-2">
            <Input name="q" defaultValue={q} aria-label="Rechercher" placeholder="Nom, titre ou compétence" />
            <Button variant="outline">Rechercher</Button>
          </form>
          <DataTable
            head={["Candidat", "Titre", "Compétences", "Ville", ...(money ? ["TJM HT"] : [])]}
            empty="Aucun candidat."
            rows={rows.map((c) => ({
              key: c.id,
              cells: [
                <b key="n">{c.firstName} {c.lastName}</b>,
                c.title,
                <span key="s" className="flex flex-wrap gap-1">{c.skills.map((s) => <Pill key={s} tone="sky">{s}</Pill>)}</span>,
                c.city ?? "—",
                ...(money ? [c.targetRate ? formatEuros(c.targetRate) : "—"] : []),
              ],
            }))}
          />
        </Block>
        {can(user, "candidats", "write") && (
          <Block title="Ajouter un candidat">
            <ActionForm action={addCandidate} submit="Ajouter">
              <Field label="Prénom" name="firstName" required />
              <Field label="Nom" name="lastName" required />
              <Field label="Titre" name="title" required />
              <Field label="Compétences (séparées par des virgules)" name="skills" />
              <Field label="Email" name="email" type="email" />
              <Field label="Téléphone" name="phone" type="tel" />
              <Field label="Ville" name="city" />
              <Field label="TJM souhaité (€ HT)" name="targetRate" type="number" min={1} />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
