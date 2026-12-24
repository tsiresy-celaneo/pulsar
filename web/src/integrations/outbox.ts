import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { integrationOutbox } from "@/db/schema";
import { audit } from "@/domain/audit";
import { DomainError } from "@/domain/errors";
import { IntegrationConfigError, type ServiceName } from "./core";
import { scrub } from "./runner";

export type Deferred = { sent: true } | { sent: false; outboxId: number };

/**
 * Envoi qui ne bloque jamais le flux métier : si le tiers échoue (panne, délai, circuit ouvert, connecteur coupé), l'envoi est rangé
 * « à renvoyer » avec la même clé d'idempotence, et l'écran Intégrations propose le renvoi. Une erreur de configuration (clé absente) reste explicite : elle remonte.
 */
export async function deferred(
  service: ServiceName, operation: string,
  options: { payload: Record<string, unknown>; ref?: string; actorId?: string; key?: string },
  work: (idempotencyKey: string) => Promise<void>,
): Promise<Deferred> {
  const key = options.key ?? randomUUID();
  try {
    await work(key);
    return { sent: true };
  } catch (error) {
    if (error instanceof IntegrationConfigError) throw error;
    const [row] = await db.insert(integrationOutbox).values({
      service, operation, payload: options.payload, idempotencyKey: key, attempts: 1, lastError: scrub(error), ref: options.ref ?? null, createdBy: options.actorId ?? null,
    }).onConflictDoNothing().returning({ id: integrationOutbox.id });
    return { sent: false, outboxId: row?.id ?? 0 };
  }
}

export type OutboxHandler = (payload: Record<string, unknown>, idempotencyKey: string) => Promise<void>;
const handlers = new Map<string, OutboxHandler>();
/** Associe « service.opération » au code qui rejoue l'envoi (voir handlers.ts). */
export const onOutbox = (service: ServiceName, operation: string, handler: OutboxHandler) => { handlers.set(`${service}.${operation}`, handler); };

/** Renvoi manuel : réserve la ligne (un double clic ne double pas l'envoi), rejoue avec la même clé d'idempotence. */
export async function resendOutbox(actorId: string, id: number) {
  // Réservation atomique : la ligne quitte « a_renvoyer » pour « en_cours » dans l'UPDATE même, donc un
  // second renvoi concurrent ne retrouve plus la ligne et n'appelle pas le gestionnaire une deuxième fois.
  const [row] = await db.update(integrationOutbox).set({ status: "en_cours", attempts: sql`${integrationOutbox.attempts} + 1`, updatedAt: new Date() })
    .where(and(eq(integrationOutbox.id, id), eq(integrationOutbox.status, "a_renvoyer"))).returning();
  if (!row) throw new DomainError("Cet envoi n’est plus à renvoyer.");
  const handler = handlers.get(`${row.service}.${row.operation}`);
  if (!handler) {
    await db.update(integrationOutbox).set({ status: "a_renvoyer", updatedAt: new Date() }).where(eq(integrationOutbox.id, id));
    throw new DomainError("Opération inconnue : renvoi impossible.");
  }
  try {
    await handler(row.payload, row.idempotencyKey);
  } catch (error) {
    // Échec : la ligne redevient « a_renvoyer » pour un nouvel essai.
    await db.update(integrationOutbox).set({ status: "a_renvoyer", lastError: scrub(error), updatedAt: new Date() }).where(eq(integrationOutbox.id, id));
    throw new DomainError(`Le renvoi a échoué : ${scrub(error)}`);
  }
  await db.update(integrationOutbox).set({ status: "envoye", payload: {}, lastError: null, updatedAt: new Date() }).where(eq(integrationOutbox.id, id));
  await audit(actorId, "resend", `integration_outbox:${id}`, { service: row.service, operation: row.operation });
}
