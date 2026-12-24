import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { integrationCall, integrationOutbox, webhookEvent } from "@/db/schema";
import { audit } from "@/domain/audit";
import { DomainError } from "@/domain/errors";
import { setSetting } from "@/domain/settings";
import { hasKey, hasWebhookSecret, IntegrationConfigError, isService, providerOf, SERVICES, SERVICE_INFO, type ServiceName } from "./core";
import "./handlers";
import { resendOutbox } from "./outbox";
import { circuit, connector, enabledKey, isEnabled, scrub } from "./runner";

export type ConnectorStatus = {
  service: ServiceName; label: string; purpose: string;
  /** sim, live, ou le texte de l'erreur de configuration. */
  provider: "sim" | "live" | "invalide"; keyPresent: boolean; enabled: boolean; circuitOpen: boolean; webhookSecret: boolean;
  last: { at: Date; operation: string; status: string } | null; recentErrors: number; lastError: string | null;
};

/** État de chaque connecteur pour l'écran d'administration : jamais la clé, seulement sa présence. */
export async function connectorStatuses(): Promise<ConnectorStatus[]> {
  return Promise.all(SERVICES.map(async (service) => {
    let provider: ConnectorStatus["provider"];
    try { provider = providerOf(service); } catch { provider = "invalide"; }
    const calls = await db.select().from(integrationCall).where(eq(integrationCall.service, service)).orderBy(desc(integrationCall.id)).limit(20);
    const errors = calls.filter((c) => c.status !== "ok");
    return {
      service, label: SERVICE_INFO[service].label, purpose: SERVICE_INFO[service].purpose, provider,
      keyPresent: hasKey(service), enabled: await isEnabled(service), circuitOpen: circuit.isOpen(service), webhookSecret: hasWebhookSecret(service),
      last: calls[0] ? { at: calls[0].at, operation: calls[0].operation, status: calls[0].status } : null,
      recentErrors: errors.length, lastError: errors[0]?.error ?? null,
    };
  }));
}

export const recentCalls = (limit = 50) => db.select().from(integrationCall).orderBy(desc(integrationCall.id)).limit(limit);
export const outboxEntries = (limit = 50) => db.select({
  id: integrationOutbox.id, service: integrationOutbox.service, operation: integrationOutbox.operation, status: integrationOutbox.status,
  attempts: integrationOutbox.attempts, lastError: integrationOutbox.lastError, ref: integrationOutbox.ref, updatedAt: integrationOutbox.updatedAt,
}).from(integrationOutbox).orderBy(desc(integrationOutbox.id)).limit(limit);
export const recentWebhooks = (limit = 20) => db.select().from(webhookEvent).orderBy(desc(webhookEvent.id)).limit(limit);

const serviceOf = (raw: string): ServiceName => {
  if (!isService(raw)) throw new DomainError("Connecteur inconnu.");
  return raw;
};

/** « Tester la connexion » : simulé = toujours bon (sauf panne simulée) ; réel = un appel de sonde chez le tiers. */
export async function testConnection(actorId: string, raw: string) {
  const service = serviceOf(raw);
  try {
    await connector(service).ping();
  } catch (error) {
    await audit(actorId, "integration_test", `integration:${service}`, { ok: false });
    throw new DomainError(`${SERVICE_INFO[service].label} : ${error instanceof IntegrationConfigError ? "" : "échec de la connexion — "}${scrub(error)}`);
  }
  await audit(actorId, "integration_test", `integration:${service}`, { ok: true });
}

export async function setConnectorEnabled(actorId: string, raw: string, on: boolean) {
  const service = serviceOf(raw);
  await setSetting(actorId, enabledKey(service), on ? 1 : 0);
}

export { resendOutbox };
