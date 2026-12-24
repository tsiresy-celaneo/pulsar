import { asc } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { Tabs } from "@/components/ui/tabs";
import { Field, SelectField } from "@/components/field";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { user as users } from "@/db/schema";
import { listContracts } from "@/domain/contract-list";
import { scopeOf, seesContract } from "@/domain/scope";
import { amendmentNumber } from "@/domain/contract-terms";
import { activationBlockers } from "@/domain/contracts";
import { SIGNATURE_LABELS, signaturesOf } from "@/domain/signatures";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("contrats");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [c] = await listContracts(id);
  if (!c || !seesContract(await scopeOf(user), c)) notFound();

  const write = can(user, "contrats", "write");
  const draft = c.status === "brouillon";
  const money = seesAmounts(user);
  const signatures = write ? await signaturesOf(id) : [];
  const blockers = draft ? await activationBlockers(id) : [];
  const employees = write && draft
    ? (await db.select().from(users).orderBy(asc(users.name))).filter((u) => u.active && u.roles.some((r) => r === "SAL" || r === "CSE" || r === "FRL"))
    : [];

  return (
    <>
      <PageHeader eyebrow={`Contrat de mission · ${c.number}`} title={`${c.person} · ${c.company}`} sub={`${formatDate(c.startDate)} → ${formatDate(c.current.endDate)}`}>
        <Pill tone={draft ? "slate" : "green"}>{draft ? "Brouillon" : "Actif"}</Pill>
      </PageHeader>
      <Tabs
        tabs={[
          { key: "conditions", label: "Conditions", content: (
            <>
        <Block title="Conditions à date">
          <dl className="grid grid-cols-[10rem_1fr] gap-y-2">
            {money && <><dt className="text-muted-foreground">TJM</dt><dd>{formatEuros(c.current.rate)} HT</dd></>}
            <dt className="text-muted-foreground">Plafond de jours</dt><dd>{c.current.capDays ?? "Aucun"}</dd>
            <dt className="text-muted-foreground">Signé le</dt><dd>{c.signedOn ? formatDate(c.signedOn) : "—"}</dd>
          </dl>
        </Block>

            </>
          ) },
          draft
            ? { key: "activation", label: "Activation", count: blockers.length, content: (
            <>
        {draft && (
          <Block title="Activation">
            {blockers.length > 0 && (
              <ul aria-label="Conditions non remplies" className="mb-3 list-disc rounded-lg bg-amber py-2 pr-3 pl-8 text-amber-ink">
                {blockers.map((b) => <li key={b}>{b}</li>)}
              </ul>
            )}
            {write && (
              <div className="grid gap-4">
                <ActionForm action="contrats/saveDraft" submit="Enregistrer">
                  <input type="hidden" name="contractId" value={c.id} />
                  <SelectField label="Ressource (salarié ou freelance)" name="consultantId" empty="Choisir…" defaultValue={c.consultantId ?? ""} options={employees.map((u) => [u.id, u.name])} />
                  <Field label="TJM (€ HT)" name="rate" type="number" min={1} defaultValue={c.rate} required />
                  <Field label="Début" name="startDate" type="date" defaultValue={c.startDate} required />
                  <Field label="Fin" name="endDate" type="date" defaultValue={c.endDate} required />
                  <Field label="Plafond de jours" name="capDays" type="number" min={1} defaultValue={c.capDays ?? ""} />
                  <Field label="Signé le" name="signedOn" type="date" defaultValue={c.signedOn ?? ""} />
                  <label className="col-span-full flex items-center gap-2">
                    <input type="checkbox" name="questionnaireOk" defaultChecked={c.questionnaireOk} className="size-4 accent-primary" />
                    Questionnaire de mission complété, sans risque
                  </label>
                  <label className="col-span-full flex items-center gap-2">
                    <input type="checkbox" name="expensesBillable" defaultChecked={c.expensesBillable} className="size-4 accent-primary" />
                    Frais refacturés au client
                  </label>
                </ActionForm>
                <ActionForm action="contrats/activate" submit="Activer le contrat" className="flex flex-col gap-2">
                  <input type="hidden" name="contractId" value={c.id} />
                </ActionForm>
              </div>
            )}
          </Block>
        )}

            </>
          ) }
            : { key: "avenants", label: "Avenants", count: c.amendments.length, content: (
            <>
        {!draft && (
          <Block title="Avenants">
            <DataTable
              head={["Avenant", "Effet", "Changements", "État", ...(write ? ["Signature"] : [])]}
              empty="Aucun avenant."
              rows={c.amendments.map((a) => ({
                key: a.id,
                cells: [
                  <span key="n" className="font-mono">{amendmentNumber(c.number, a.rank)}</span>,
                  formatDate(a.effectiveDate),
                  [a.rate && money ? `TJM ${formatEuros(a.rate)}` : null, a.endDate ? `Fin ${formatDate(a.endDate)}` : null, a.capDays ? `Plafond ${a.capDays} j` : null].filter(Boolean).join(" · "),
                  <Pill key="s" tone={a.status === "signe" ? "green" : "slate"}>{a.status === "signe" ? "Signé" : "Prévu"}</Pill>,
                  ...(write ? [a.status === "prevu" ? (
                    <ActionForm key="f" action="contrats/sign" submit="Marquer signé" className="flex flex-col gap-1">
                      <input type="hidden" name="contractId" value={c.id} />
                      <input type="hidden" name="id" value={a.id} />
                    </ActionForm>
                  ) : "—"] : []),
                ],
              }))}
            />
            {can(user, "avenants", "write") && (
              <ActionForm action="contrats/addAmendment" submit="Créer l’avenant" className="mt-4 grid gap-3 md:grid-cols-4">
                <input type="hidden" name="contractId" value={c.id} />
                <Field label="Date d’effet" name="effectiveDate" type="date" required />
                <Field label="Nouveau TJM (€ HT)" name="rate" type="number" min={1} />
                {write && <Field label="Nouvelle fin" name="endDate" type="date" />}
                {write && <Field label="Nouveau plafond (jours)" name="capDays" type="number" min={1} />}
              </ActionForm>
            )}
          </Block>
        )}
            </>
          ) },
          ...(write ? [{ key: "signature", label: "Signature électronique", count: signatures.length, content: (
            <Block title="Signature électronique (Zoho Sign)">
              <ActionForm action="contrats/sendSignature" submit="Envoyer en signature" className="mb-4 grid gap-3 md:grid-cols-4">
                <input type="hidden" name="contractId" value={c.id} />
                <SelectField label="Document" name="amendmentId" options={[["", `Contrat ${c.number}`], ...c.amendments.filter((a) => a.status === "prevu").map((a): [number, string] => [a.id, `Avenant ${amendmentNumber(c.number, a.rank)}`])]} />
                <Field label="Nom du signataire" name="signerName" required />
                <Field label="Email du signataire" name="signerEmail" type="email" required />
              </ActionForm>
              <DataTable
                head={["Document", "Signataire", "État", "Référence Zoho Sign", "Actions"]}
                empty="Aucune demande de signature."
                rows={signatures.map((s) => ({
                  key: s.id,
                  cells: [
                    s.documentName, `${s.signerName} · ${s.signerEmail}`,
                    <Pill key="s" tone={s.status === "signe" ? "green" : s.status === "a_envoyer" ? "amber" : s.status === "envoye" ? "sky" : "coral"}>{SIGNATURE_LABELS[s.status] ?? s.status}</Pill>,
                    s.requestId ?? "—",
                    s.status === "envoye" ? (
                      <ActionForm key="r" action="contrats/refreshSignature" submit="Actualiser le statut" variant="outline" size="sm" className="flex flex-col gap-1">
                        <input type="hidden" name="id" value={s.id} />
                      </ActionForm>
                    ) : s.status === "a_envoyer" ? (
                      <ActionForm key="r" action="contrats/resendSignature" submit="Renvoyer" variant="outline" size="sm" className="flex flex-col gap-1">
                        <input type="hidden" name="id" value={s.id} />
                      </ActionForm>
                    ) : "—",
                  ],
                }))}
              />
            </Block>
          ) }] : []),
        ]}
      />
    </>
  );
}
