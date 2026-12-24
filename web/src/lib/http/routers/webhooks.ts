import { Hono } from "hono";
import { isService, secretVar } from "@/integrations/core";
import { verifySignature } from "@/integrations/signature";
import { parseEvent, receiveWebhook } from "@/integrations/webhooks";

/**
 * Webhooks entrants : ni session ni contrôle d'origine (appelés par un tiers), mais signature HMAC-SHA256 obligatoire du corps brut
 * (en-tête `X-Signature`, secret `<SERVICE>_WEBHOOK_SECRET`). Sans secret configuré, tout est refusé. Rejeu idempotent par identifiant d'événement.
 */
export const webhooksRouter = new Hono().post("/:service", async (c) => {
  const service = c.req.param("service");
  if (!isService(service)) return c.json({ error: "introuvable" }, 404);
  const secret = process.env[secretVar(service)]?.trim();
  if (!secret) return c.json({ error: "webhook non configuré" }, 503);
  // Avant de lire le corps : un appelant non authentifié ne peut pas forcer un corps énorme en mémoire.
  if (Number(c.req.header("content-length") ?? 0) > 1_048_576) return c.json({ error: "corps trop volumineux" }, 413);
  const body = await c.req.text();
  if (!verifySignature(secret, body, c.req.header("x-signature"))) return c.json({ error: "signature invalide" }, 401);
  const event = parseEvent(body);
  if (!event) return c.json({ error: "événement invalide" }, 400);
  return c.json({ ok: true, ...(await receiveWebhook(service, event)) });
});
