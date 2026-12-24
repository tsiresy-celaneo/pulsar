import { IntegrationHttpError, urlVar, type ServiceName } from "./core";

export type LiveRequest = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Chemin relatif à l'URL de base du service. */
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  /** Rejoué à l'identique à chaque tentative : le tiers dédoublonne les envois. */
  idempotencyKey?: string;
};

export type HttpOptions = { timeoutMs?: number; retries?: number; retryDelayMs?: number; fetchImpl?: typeof fetch };

const num = (value: string | undefined, fallback: number) => (value !== undefined && value !== "" && Number.isFinite(Number(value)) ? Number(value) : fallback);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Nouvelle tentative : panne réseau, délai dépassé, 429 et 5xx. Les autres 4xx sont définitifs. */
const retryable = (status: number) => status === 0 || status === 408 || status === 429 || status >= 500;

/**
 * Appel HTTP réel (fetch) : délai maximal, nouvelles tentatives bornées avec attente exponentielle, clé d'idempotence stable.
 * Réglages : INTEGRATION_TIMEOUT_MS (8000), INTEGRATION_RETRIES (2), INTEGRATION_RETRY_DELAY_MS (250).
 * L'erreur ne reprend jamais le corps de la réponse (il peut contenir des données personnelles).
 */
export async function liveRequest<T = unknown>(service: ServiceName, baseUrl: string, req: LiveRequest, options: HttpOptions = {}): Promise<T> {
  const timeoutMs = options.timeoutMs ?? num(process.env.INTEGRATION_TIMEOUT_MS, 8000);
  const retries = Math.max(0, Math.min(options.retries ?? num(process.env.INTEGRATION_RETRIES, 2), 5));
  const delay = options.retryDelayMs ?? num(process.env.INTEGRATION_RETRY_DELAY_MS, 250);
  const doFetch = options.fetchImpl ?? fetch;
  const base = (process.env[urlVar(service)]?.trim() || baseUrl).replace(/\/+$/, "");
  const url = new URL(`${base}${req.path.startsWith("/") ? "" : "/"}${req.path}`);
  for (const [k, v] of Object.entries(req.query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));
  const headers: Record<string, string> = { accept: "application/json", ...req.headers };
  if (req.body !== undefined) headers["content-type"] = "application/json";
  if (req.idempotencyKey) headers["idempotency-key"] = req.idempotencyKey;
  // Un échec sur une écriture sans clé d'idempotence n'est pas rejoué : le tiers pourrait l'avoir
  // traitée malgré le délai dépassé, et un renvoi la doublerait. GET/HEAD et écritures clés sont sûrs.
  const safeToRetry = (req.method ?? "GET") === "GET" || req.idempotencyKey !== undefined;

  let last: IntegrationHttpError | undefined;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const res = await doFetch(url, { method: req.method ?? "GET", headers, body: req.body === undefined ? undefined : JSON.stringify(req.body), signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) {
        if (res.status === 204) return undefined as T;
        const raw = await res.text();
        return (raw ? JSON.parse(raw) : undefined) as T;
      }
      last = new IntegrationHttpError(`HTTP ${res.status}`, res.status, attempt);
    } catch (error) {
      const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
      last = new IntegrationHttpError(timedOut ? `délai de ${timeoutMs} ms dépassé` : "réseau indisponible", timedOut ? 408 : 0, attempt);
    }
    if (!retryable(last.status) || attempt > retries || !safeToRetry) break;
    await wait(delay * 2 ** (attempt - 1));
  }
  throw last!;
}
