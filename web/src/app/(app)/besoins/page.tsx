import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Pipeline } from "./pipeline";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { company, contact } from "@/db/schema";
import { listNeeds } from "@/domain/need-list";
import { needRef } from "@/domain/needs";
import { options } from "@/domain/referentials";
import { scopeOf, seesNeed } from "@/domain/scope";
import { now } from "@/lib/clock";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { Delay, StagePill } from "./need-badges";

/** Valeur d'un champ datetime-local, en heure de Paris. */
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

export default async function NeedsPage({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  const user = await requireAccess("besoins");
  const board = (await searchParams).vue === "pipeline";
  const scope = await scopeOf(user);
  const needs = (await listNeeds()).filter((n) => seesNeed(scope, n));
  const money = seesAmounts(user);
  const open = needs.filter((n) => n.stage !== "perdu" && n.stage !== "signe");
  const contacts = await db
    .select({ id: contact.id, companyId: company.id, first: contact.firstName, last: contact.lastName, company: company.name })
    .from(contact)
    .innerJoin(company, eq(contact.companyId, company.id))
    .orderBy(asc(company.name), asc(contact.lastName));

  return (
    <>
      <PageHeader
        title="Besoins ESN"
        sub={money ? `Pipeline ouvert : ${formatEuros(open.reduce((s, n) => s + n.amount, 0))} · pondéré ${formatEuros(open.reduce((s, n) => s + n.weighted, 0))} HT` : `${open.length} besoin(s) ouvert(s)`}
      >
        <Button asChild variant="outline" size="sm"><Link href={board ? "/besoins" : "/besoins?vue=pipeline"}>{board ? "Vue liste" : "Vue pipeline"}</Link></Button>
        {can(user, "besoins", "write") && (
          <FormDrawer trigger="Nouveau besoin" title="Nouveau besoin">
            {contacts.length === 0 ? (
              <p>Créez d’abord une <Link className="underline" href="/societes">société et son contact</Link>.</p>
            ) : (
              <ActionForm action="besoins/add" submit="Créer le besoin">
                <Field label="Intitulé" name="title" required />
                <SelectField label="Société et contact" name="contact" required empty="Choisir…" options={contacts.map((c) => [`${c.companyId}:${c.id}`, `${c.company} · ${c.first} ${c.last}`])} />
                <Field label="Reçu le" name="receivedAt" type="datetime-local" defaultValue={localInput(now())} required />
                <SelectField label="Canal" name="channel" options={await options("need_channel")} />
                <Field label="TJM visé (€ HT)" name="targetRate" type="number" min={1} required />
                <Field label="Durée (mois)" name="months" type="number" min={1} defaultValue={6} required />
                <Field label="Nombre de postes" name="positions" type="number" min={1} defaultValue={1} required />
                <Field label="Description" name="description" />
                <label className="flex items-center gap-2"><input type="checkbox" name="exclusive" className="size-4 accent-primary" />Exclusivité</label>
              </ActionForm>
            )}
          </FormDrawer>
        )}
      </PageHeader>
      <div className="grid gap-4">
        {board ? <Pipeline needs={needs} money={money} /> : <Block>
          <DataTable
            head={["Besoin", "Client", "Reçu le", "Étape", "1er CV", ...(money ? ["TJM HT", "Montant HT", "Pondéré HT"] : [])]}
            empty="Aucun besoin pour le moment."
            rows={needs.map((n) => ({
              key: n.id,
              cells: [
                <div key="t"><Link className="font-bold text-green-ink hover:underline" href={`/besoins/${n.id}`}>{n.title}</Link><p className="font-mono text-xs text-muted-foreground">{needRef(n.id)}</p></div>,
                n.company,
                formatDate(n.receivedAt),
                <StagePill key="s" stage={n.stage} />,
                <Delay key="d" hours={n.delayHours} late={n.late} />,
                ...(money ? [formatEuros(n.targetRate), formatEuros(n.amount), formatEuros(n.weighted)] : []),
              ],
            }))}
          />
        </Block>}
      </div>
    </>
  );
}
