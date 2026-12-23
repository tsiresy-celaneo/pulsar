import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { Context, MiddlewareHandler } from "hono";
import { z } from "zod";
import { authenticateToken, type Ack, captureCandidate, captureContact, captureLead, searchCompanies } from "@/domain/extension";
import { allowedOrigins, rateLimited, rateLimitOf } from "@/domain/extension-rules";
import { can, type Feature } from "@/lib/permissions";
import type { ApiUser } from "../context";

type ExtEnv = { Variables: { user: ApiUser; tokenId: number; expiresAt: Date } };

const short = (max: number) => z.string().trim().max(max);
const optional = (max: number) => short(max).optional();
const person = { firstName: short(80).min(1), lastName: short(80).min(1), email: z.union([z.literal(""), z.string().trim().email().max(200)]).optional(), phone: optional(40), profileUrl: optional(500) };

const lead = z.object({ ...person, companyName: short(160).min(1), jobTitle: optional(160), city: optional(120), note: optional(2000) });
const candidate = z.object({ ...person, title: short(160).min(1), city: optional(120), note: optional(2000) });
const contact = z.object({ ...person, companyId: z.number().int().positive(), jobTitle: optional(160) });
const search = z.object({ q: z.string().trim().max(80) });

/** CORS strict : seules les origines `chrome-extension://<id>` de EXTENSION_ORIGINS passent ; sans origine ou autre origine, 403. */
const cors: MiddlewareHandler<ExtEnv> = async (c, next) => {
  const origin = c.req.header("origin") ?? "";
  if (!allowedOrigins().includes(origin)) return c.json({ error: "origine refusée" }, 403);
  c.header("access-control-allow-origin", origin);
  c.header("vary", "origin");
  if (c.req.method === "OPTIONS") {
    c.header("access-control-allow-methods", "GET, POST, OPTIONS");
    c.header("access-control-allow-headers", "authorization, content-type");
    c.header("access-control-max-age", "600");
    return c.body(null, 204);
  }
  return next();
};

/** Jeton porteur : seul moyen d'entrer ici, et les cookies de session n'ouvrent rien dans cette zone. */
const bearer: MiddlewareHandler<ExtEnv> = async (c, next) => {
  const ip = c.req.header("x-forwarded-for")?.split(",")[0].trim() || "inconnue";
  const raw = /^Bearer (\S+)$/.exec(c.req.header("authorization") ?? "")?.[1] ?? "";
  const auth = await authenticateToken(raw);
  if (!auth.ok) {
    // Les échecs sont limités par adresse : pas de devinette de jeton.
    if (rateLimited(`fail:${ip}`, 20)) return c.json({ error: "trop de requêtes" }, 429);
    return c.json({ error: { invalide: "jeton invalide", revoque: "jeton révoqué", expire: "jeton expiré", compte: "compte inactif" }[auth.reason], code: auth.reason }, 401);
  }
  if (rateLimited(`token:${auth.tokenId}`, rateLimitOf())) return c.json({ error: "trop de requêtes" }, 429);
  c.set("user", auth.user);
  c.set("tokenId", auth.tokenId);
  c.set("expiresAt", auth.expiresAt);
  return next();
};

/** 201 si la fiche est créée, 200 si l'extension a signalé un doublon (rien n'est créé). */
const ack = (c: Context<ExtEnv>, a: Ack) => c.json(a, a.created ? 201 : 200);

/** Mêmes droits que dans l'application ; un refus répond 403 sans détail. */
const needs = (feature: Feature, level: "read" | "write"): MiddlewareHandler<ExtEnv> => async (c, next) =>
  can(c.get("user"), feature, level) ? next() : c.json({ error: "droit insuffisant" }, 403);

/**
 * API de l'extension Chrome (/api/extension/*), montée hors session et hors contrôle d'origine du site :
 * jeton personnel, CORS limité à l'extension, débit limité. Les réponses ne sont que des accusés.
 */
export const extensionRouter = new Hono<ExtEnv>()
  .use("*", cors, bearer)
  .get("/ping", (c) => {
    const user = c.get("user");
    return c.json({
      ok: true, name: user.name, expiresAt: c.get("expiresAt"),
      can: { lead: can(user, "prospection", "write"), candidat: can(user, "candidats", "write"), societe: can(user, "societes", "write") },
    });
  })
  .get("/societes", needs("societes", "read"), zValidator("query", search), async (c) => c.json(await searchCompanies(c.req.valid("query").q)))
  .post("/lead", needs("prospection", "write"), zValidator("json", lead), async (c) => ack(c, await captureLead(c.get("user"), { tokenId: c.get("tokenId") }, c.req.valid("json"))))
  .post("/candidat", needs("candidats", "write"), zValidator("json", candidate), async (c) => ack(c, await captureCandidate(c.get("user"), { tokenId: c.get("tokenId") }, c.req.valid("json"))))
  .post("/contact", needs("societes", "write"), zValidator("json", contact), async (c) => ack(c, await captureContact(c.get("user"), { tokenId: c.get("tokenId") }, c.req.valid("json"))));
