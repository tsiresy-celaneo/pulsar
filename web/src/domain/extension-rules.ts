/** Règles pures de l'extension Chrome : jeton, URL de profil, origines autorisées, limite de débit. */
import { createHash, randomBytes } from "node:crypto";

export const TOKEN_PREFIX = "pxt_";
/** Durées proposées (jours) ; la plus longue est aussi le maximum. */
export const TOKEN_DAYS = [7, 30, 90] as const;
export const DEFAULT_TOKEN_DAYS = 30;
export const SOURCE_EXTENSION = "extension";

export const newToken = () => `${TOKEN_PREFIX}${randomBytes(32).toString("base64url")}`;
/** Le jeton est aléatoire sur 256 bits : un SHA-256 suffit, inutile de le saler. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const looksLikeToken = (value: string) => /^pxt_[A-Za-z0-9_-]{43}$/.test(value);

export const tokenDaysOf = (days: number) => ((TOKEN_DAYS as readonly number[]).includes(days) ? days : DEFAULT_TOKEN_DAYS);

export type TokenState = "actif" | "revoque" | "expire";
export function tokenState(t: { revokedAt: Date | null; expiresAt: Date }, at: Date): TokenState {
  if (t.revokedAt) return "revoque";
  return t.expiresAt.getTime() <= at.getTime() ? "expire" : "actif";
}

/** Origines `chrome-extension://<id>` autorisées (variable EXTENSION_ORIGINS, séparées par des virgules). Rien d'autre n'est accepté. */
export function allowedOrigins(raw = process.env.EXTENSION_ORIGINS ?? ""): string[] {
  return raw.split(",").map((o) => o.trim()).filter((o) => /^chrome-extension:\/\/[a-p]{32}$/.test(o));
}

/** Forme canonique d'une URL de profil : sans protocole, `www.`, paramètres, ancre ni barre finale ; "" si ce n'est pas une URL web. */
export function normalizeProfileUrl(raw: string | undefined | null): string {
  let url: URL;
  try { url = new URL(String(raw ?? "").trim()); } catch { return ""; }
  if (!/^https?:$/.test(url.protocol)) return "";
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  return `${host}${url.pathname.replace(/\/+$/, "")}`.toLowerCase();
}

/** Fenêtre glissante en mémoire, par clé. Vaut pour un seul processus : suffisant pour freiner un abus, pas pour un quota contractuel. */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max: number, windowMs = 60_000, at = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => at - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return true; }
  recent.push(at);
  hits.set(key, recent);
  return false;
}
export const resetRateLimits = () => hits.clear();
export const rateLimitOf = () => Number(process.env.EXTENSION_RATE_LIMIT) || 60;
