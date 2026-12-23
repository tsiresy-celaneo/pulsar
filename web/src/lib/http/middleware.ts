import type { MiddlewareHandler } from "hono";
import { auth } from "@/lib/auth";
import { can, type Feature } from "@/lib/permissions";
import type { AppEnv } from "./context";

/** Session valide, compte actif et double authentification en place (RG-SEC-01). */
export const session = (): MiddlewareHandler<AppEnv> => async (c, next) => {
  const s = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!s || s.user.active === false || !s.user.twoFactorEnabled) return c.json({ error: "non authentifié" }, 401);
  c.set("user", { id: s.user.id, name: s.user.name, email: s.user.email, roles: s.user.roles ?? [] });
  return next();
};

/** Protection CSRF : toute écriture doit venir de notre propre origine. */
export const sameOrigin = (): MiddlewareHandler => async (c, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(c.req.method)) return next();
  if (c.req.header("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin) return c.json({ error: "origine refusée" }, 403);
  return next();
};

/** Droits par fonctionnalité, comme `requireAccess` côté pages. Un refus répond 404 pour ne rien révéler. */
export const access = (feature: Feature, level: "read" | "write" = "read"): MiddlewareHandler<AppEnv> => async (c, next) => {
  if (!can(c.get("user"), feature, level)) return c.json({ error: "introuvable" }, 404);
  return next();
};
