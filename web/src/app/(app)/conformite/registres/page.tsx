import { Download } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { ComplianceTabs } from "@/components/compliance-tabs";
import { Block, DataTable } from "@/components/data-table";
import { Field, SelectField } from "@/components/field";
import { FormDrawer } from "@/components/form-drawer";
import { PageHeader, Pill } from "@/components/page-header";
import { today } from "@/domain/contracts";
import { NOTICE_LABEL } from "@/domain/register-rules";
import { isRegisterKey, listNotices, REGISTERS, registerTable, type RegisterKey } from "@/domain/registers";
import { options } from "@/domain/referentials";
import { staffCandidates } from "@/domain/staff";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

const NOTICE_TONE = { ouverte: "sky", bientot: "amber", en_retard: "coral", repondue: "green" } as const;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const textarea = "rounded-lg border border-input bg-card p-2.5 text-sm";

export default async function RegistersPage({ searchParams }: { searchParams: Promise<{ registre?: string }> }) {
  await requireAccess("conformite");
  const { registre } = await searchParams;
  const key: RegisterKey = registre && isRegisterKey(registre) ? registre : "personnel";
  const [table, people, authorities, notices] = await Promise.all([registerTable(key), staffCandidates(), options("notice_authority"), listNotices()]);
  return (
    <>
      <PageHeader title="Registres" sub="Tenus à partir des fiches de personnel, des élections et des saisies de la RH. On ajoute, on ne supprime pas ; export CSV de chaque registre.">
        {key === "accidents" && (
          <FormDrawer trigger="Déclarer un accident" title="Déclarer un accident du travail">
            <ActionForm action="registres/accident" submit="Inscrire l’accident">
              <SelectField label="Salarié" name="userId" options={people.map((p) => [p.id, p.name])} />
              <Field label="Date de l’accident" name="occurredOn" type="date" required />
              <Field label="Lieu" name="place" required maxLength={150} />
              <Field label="Jours d’arrêt (0 = bénin)" name="daysOff" type="number" min={0} max={365} defaultValue={0} required />
              <Field label="Déclaré à la CPAM le" name="declaredOn" type="date" />
              <div className="grid content-start gap-1.5 md:col-span-2"><label htmlFor="description" className="text-sm font-medium">Circonstances *</label><textarea id="description" name="description" required rows={3} maxLength={2000} className={textarea} /></div>
            </ActionForm>
          </FormDrawer>
        )}
      </PageHeader>
      <ComplianceTabs current="registres" />
      <nav aria-label="Registres" className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(REGISTERS) as RegisterKey[]).map((k) => (
          <Link key={k} href={`/conformite/registres?registre=${k}`} aria-current={k === key ? "page" : undefined}
            className={`rounded-full px-3 py-1 text-sm font-bold ${k === key ? "bg-mint-2 text-green-ink" : "bg-slate text-slate-ink hover:underline"}`}>{REGISTERS[k]}</Link>
        ))}
      </nav>
      <div className="grid gap-4">
        <Block title={REGISTERS[key]}>
          <p className="mb-3"><a className="inline-flex items-center gap-1 text-green-ink underline" href={`/api/conformite/registres/${key}`}><Download className="size-4" aria-hidden />Exporter en CSV</a></p>
          <DataTable head={table.head} empty="Aucune ligne dans ce registre." rows={table.rows.map((cells, i) => ({ key: i, cells: cells.map((c) => (ISO.test(c) ? formatDate(c) : c)) }))} />
        </Block>
        {key === "mises-en-demeure" && (
          <>
            <Block title="Enregistrer une mise en demeure reçue">
              <ActionForm action="registres/notice" submit="Inscrire la mise en demeure">
                <SelectField label="Autorité" name="authority" options={authorities} />
                <Field label="Reçue le" name="receivedOn" type="date" required />
                <Field label="Objet" name="subject" required maxLength={300} />
                <Field label="Réponse avant le" name="deadlineOn" type="date" required />
              </ActionForm>
            </Block>
            {notices.some((n) => n.status !== "repondue") && (
              <Block title="Répondre à une mise en demeure">
                {notices.filter((n) => n.status !== "repondue").map((n) => (
                  <ActionForm key={n.id} action="registres/answer" submit="Clôturer avec la réponse" variant="outline" size="sm" className="mb-4 grid gap-2">
                    <input type="hidden" name="id" value={n.id} />
                    <p className="flex flex-wrap items-center gap-2"><b>{n.subject}</b> <Pill tone={NOTICE_TONE[n.status]}>{NOTICE_LABEL[n.status]}</Pill> avant le {formatDate(n.deadlineOn)}</p>
                    <Field id={`responded-${n.id}`} label={`Date de la réponse (${n.subject})`} name="respondedOn" type="date" defaultValue={today()} required />
                    <div className="grid gap-1.5"><label htmlFor={`response-${n.id}`} className="text-sm font-medium">Réponse apportée ({n.subject}) *</label><textarea id={`response-${n.id}`} name="response" required rows={2} maxLength={2000} className={textarea} /></div>
                  </ActionForm>
                ))}
              </Block>
            )}
          </>
        )}
      </div>
    </>
  );
}
