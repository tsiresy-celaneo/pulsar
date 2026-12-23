import { asc } from "drizzle-orm";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { onboarding, user as users } from "@/db/schema";
import { listEmployees } from "@/domain/employees";
import { onboardingBoard } from "@/domain/onboarding";
import { STATUS_LABEL } from "@/domain/onboarding-rules";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

const TONE = { termine: "green", bloque: "coral", retard: "amber", en_cours: "sky" } as const;

export default async function OnboardingPage() {
  const user = await requireAccess("onboarding");
  const rows = await onboardingBoard(user);
  const write = can(user, "onboarding", "write");
  const started = new Set((await db.select({ id: onboarding.userId }).from(onboarding)).map((o) => o.id));
  const people = write ? await db.select().from(users).orderBy(asc(users.name)) : [];
  return (
    <>
      <PageHeader eyebrow="RH" title="Onboarding" sub="Suivi des nouveaux salariés : 15 étapes, avec responsable, échéance et dossier.">
        {write && <Link className="rounded-lg border border-input px-3 py-1.5 font-bold" href="/onboarding/modele">Configurer la checklist</Link>}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <DataTable
            head={["Salarié", "Arrivée", "Manager", "Progression", "En retard", "Bloquées", "Statut"]}
            empty="Aucun onboarding."
            rows={rows.map((o) => ({
              key: o.id,
              cells: [
                <Link key="n" className="font-bold text-green-ink hover:underline" href={`/onboarding/${o.id}`}>{o.person}</Link>,
                formatDate(o.arrivalOn), o.manager ?? "—", `${o.progress.done}/${o.progress.total} (${o.progress.percent} %)`, o.late, o.blocked,
                <Pill key="s" tone={TONE[o.status]}>{STATUS_LABEL[o.status]}</Pill>,
              ],
            }))}
          />
        </Block>
        {write && (
          <Block title="Démarrer un onboarding">
            <ActionForm action="onboarding/start" submit="Démarrer l’onboarding">
              <SelectField label="Salarié" name="userId" options={(await listEmployees()).filter((e) => !started.has(e.id)).map((e) => [e.id, e.name])} />
              <Field label="Date d’arrivée" name="arrivalOn" type="date" required />
              <SelectField label="Manager (sinon le responsable hiérarchique en vigueur)" name="managerId" empty="Responsable hiérarchique" options={people.filter((p) => p.active && !p.roles.includes("FRL")).map((p) => [p.id, p.name])} />
            </ActionForm>
          </Block>
        )}
      </div>
    </>
  );
}
