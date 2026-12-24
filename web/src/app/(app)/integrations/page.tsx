import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { connectorStatuses, outboxEntries, recentCalls, recentWebhooks } from "@/integrations/admin";
import { SERVICE_INFO, type ServiceName } from "@/integrations/core";
import { requireAccess } from "@/lib/session";

const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium" });
const STATUS = { ok: ["green", "OK"], erreur: ["coral", "Erreur"], refuse: ["amber", "Refusé"] } as const;
const label = (service: string) => SERVICE_INFO[service as ServiceName]?.label ?? service;

export default async function IntegrationsPage() {
  await requireAccess("integrations");
  const [statuses, calls, outbox, webhooks] = await Promise.all([connectorStatuses(), recentCalls(), outboxEntries(), recentWebhooks()]);
  const pending = outbox.filter((o) => o.status === "a_renvoyer");
  return (
    <>
      <PageHeader eyebrow="Administration" title="Intégrations" sub="Connecteurs vers les outils externes. Par défaut tout est simulé ; un connecteur réel se branche par variables d’environnement, sans toucher au métier. Les clés ne sont jamais affichées." />
      <div className="grid gap-4">
        <Block title="Connecteurs">
          <DataTable
            plain
            head={["Connecteur", "Mode", "Clé d’API", "Activé", "Dernier appel", "Erreurs récentes", "Actions"]}
            empty=""
            rows={statuses.map((s) => ({
              key: s.service,
              cells: [
                <span key="n"><b>{s.label}</b><span className="block text-xs text-muted-foreground">{s.purpose}</span></span>,
                s.provider === "live" ? <Pill key="m" tone="sky">Réel</Pill> : s.provider === "sim" ? <Pill key="m" tone="slate">Simulé</Pill> : <Pill key="m" tone="coral">Configuration invalide</Pill>,
                s.provider === "sim" ? "Sans objet" : s.keyPresent ? "Clé présente" : <Pill key="k" tone="coral">Clé absente</Pill>,
                s.enabled ? <Pill key="e" tone="green">Actif</Pill> : <Pill key="e" tone="amber">Désactivé</Pill>,
                s.last ? <span key="l">{when.format(s.last.at)} · {s.last.operation} · {STATUS[s.last.status as keyof typeof STATUS]?.[1] ?? s.last.status}</span> : "Aucun appel",
                s.recentErrors ? <span key="r" title={s.lastError ?? undefined}>{s.recentErrors}{s.lastError ? ` · ${s.lastError}` : ""}{s.circuitOpen ? " · circuit ouvert" : ""}</span> : "Aucune",
                <div key="a" className="flex flex-col gap-1">
                  <ActionForm action="integrations/test" submit="Tester la connexion" variant="outline" size="sm" className="flex flex-col gap-1">
                    <input type="hidden" name="service" value={s.service} />
                  </ActionForm>
                  <ActionForm action="integrations/toggle" submit={s.enabled ? "Désactiver" : "Activer"} variant="outline" size="sm" className="flex flex-col gap-1">
                    <input type="hidden" name="service" value={s.service} />
                    <input type="hidden" name="enabled" value={String(!s.enabled)} />
                  </ActionForm>
                </div>,
              ],
            }))}
          />
        </Block>

        <Block title={`Envois à renvoyer (${pending.length})`}>
          <DataTable
            head={["Date", "Connecteur", "Opération", "Essais", "Dernière erreur", ""]}
            empty="Aucun envoi en attente."
            rows={outbox.map((o) => ({
              key: o.id,
              cells: [
                when.format(o.updatedAt), label(o.service), o.operation, o.attempts, o.status === "envoye" ? "Envoyé" : o.lastError ?? "—",
                o.status === "a_renvoyer" ? (
                  <ActionForm key="f" action="integrations/resend" submit="Renvoyer" variant="outline" size="sm" className="flex flex-col gap-1">
                    <input type="hidden" name="id" value={o.id} />
                  </ActionForm>
                ) : <Pill key="s" tone="green">Envoyé</Pill>,
              ],
            }))}
          />
        </Block>

        <Block title="Journal des appels">
          <DataTable
            head={["Date", "Connecteur", "Opération", "Mode", "Durée", "Statut", "Erreur"]}
            empty="Aucun appel."
            rows={calls.map((c) => ({
              key: c.id,
              cells: [when.format(c.at), label(c.service), c.operation, c.provider === "live" ? "Réel" : "Simulé", `${c.durationMs} ms`, <Pill key="s" tone={STATUS[c.status as keyof typeof STATUS]?.[0] ?? "slate"}>{STATUS[c.status as keyof typeof STATUS]?.[1] ?? c.status}</Pill>, c.error ?? "—"],
            }))}
          />
        </Block>

        <Block title="Webhooks reçus">
          <p className="mb-3 text-muted-foreground">Entrée : POST /api/webhooks/&lt;connecteur&gt;, corps JSON {"{ id, type, data }"}, en-tête X-Signature (HMAC-SHA256 hexadécimal du corps, secret &lt;CONNECTEUR&gt;_WEBHOOK_SECRET). Un événement rejoué est ignoré.</p>
          <DataTable head={["Date", "Connecteur", "Type", "Événement"]} empty="Aucun webhook reçu." rows={webhooks.map((w) => ({ key: w.id, cells: [when.format(w.receivedAt), label(w.service), w.type, <span key="e" className="font-mono text-xs">{w.eventId}</span>] }))} />
        </Block>
      </div>
    </>
  );
}
