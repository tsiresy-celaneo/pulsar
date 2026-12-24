import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { signatureRequest, webhookEvent } from "@/db/schema";
import type { ServiceName } from "./core";

export type WebhookEvent = { id: string; type: string; data: Record<string, unknown> };

const SIGNATURE_STATES: Record<string, string> = { "request.completed": "signe", "request.signed": "signe", "request.declined": "refuse", "request.expired": "expire" };

/** Valide la forme d'un événement entrant ; rien d'autre n'est lu du corps. */
export function parseEvent(raw: string): WebhookEvent | null {
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body.id !== "string" || !body.id || typeof body.type !== "string" || !body.type) return null;
    return { id: body.id.slice(0, 100), type: body.type.slice(0, 60), data: body.data && typeof body.data === "object" ? body.data : {} };
  } catch {
    return null;
  }
}

/**
 * Enregistre l'événement une seule fois (service, id) et applique son effet dans la même transaction : un rejeu renvoie `duplicate`
 * sans rien refaire, un échec de traitement n'enregistre rien (le tiers rejouera).
 */
export async function receiveWebhook(service: ServiceName, event: WebhookEvent): Promise<{ duplicate: boolean }> {
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(webhookEvent).values({ service, eventId: event.id, type: event.type }).onConflictDoNothing().returning({ id: webhookEvent.id });
    if (!row) return { duplicate: true };
    const status = SIGNATURE_STATES[event.type];
    if (service === "zohosign" && status && typeof event.data.requestId === "string") {
      await tx.update(signatureRequest).set({ status, updatedAt: new Date() }).where(and(eq(signatureRequest.requestId, event.data.requestId)));
    }
    return { duplicate: false };
  });
}
