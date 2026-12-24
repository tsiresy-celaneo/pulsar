import { eq } from "drizzle-orm";
import { db } from "@/db";
import { integrationCall, setting } from "@/db/schema";
import { Circuit } from "./circuit";
import { IntegrationCircuitOpenError, IntegrationDisabledError, IntegrationHttpError, providerOf, SERVICE_INFO, type ServiceName } from "./core";
import { implementationOf } from "./registry";
import { QUIET_OPERATIONS, type Connector } from "./types";

/** Un circuit par processus. Exporté pour les tests. */
export const circuit = new Circuit();

export const enabledKey = (service: ServiceName) => `integration.${service}.enabled`;

/** Interrupteur administrable (paramètres) : actif par défaut. */
export async function isEnabled(service: ServiceName) {
  const [row] = await db.select().from(setting).where(eq(setting.key, enabledKey(service)));
  return (row?.value ?? 1) === 1;
}

/** Message sans secret ni donnée personnelle : la clé éventuelle est masquée, la longueur bornée. */
export function scrub(error: unknown) {
  let message = error instanceof Error ? error.message : String(error);
  const secrets = Object.entries(process.env).filter(([k, v]) => /_(API_KEY|WEBHOOK_SECRET)$/.test(k) && v && v.length > 3).map(([, v]) => v!);
  for (const secret of secrets) message = message.split(secret).join("***");
  return message.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "***").slice(0, 200);
}

/** Seules les pannes (réseau, délai, 429, 5xx) comptent pour le circuit : une requête refusée (4xx) ou mal configurée n'est pas une panne. */
const isOutage = (error: unknown) => error instanceof IntegrationHttpError && (error.status === 0 || error.status === 408 || error.status === 429 || error.status >= 500);

async function journal(row: typeof integrationCall.$inferInsert) {
  try {
    await db.insert(integrationCall).values(row);
  } catch (error) {
    // Le journal ne doit jamais faire échouer un appel métier.
    console.error("journal des intégrations", error);
  }
}

/** Exécute une opération : interrupteur, circuit, appel, durée et issue journalisées. Rejette l'erreur d'origine. */
export async function callConnector<S extends ServiceName, T>(service: S, operation: string, work: (impl: Connector<S>) => Promise<T>, ref?: string): Promise<T> {
  const started = Date.now();
  let provider: "sim" | "live" = "sim";
  const record = (status: string, error?: unknown) => journal({ service, operation, provider, status, durationMs: Date.now() - started, error: error === undefined ? null : scrub(error), ref: ref ?? null });
  try {
    provider = providerOf(service);
    if (!(await isEnabled(service))) throw new IntegrationDisabledError(`${SERVICE_INFO[service].label} est désactivé par un administrateur.`);
    circuit.before(service);
    const out = await work(implementationOf(service));
    circuit.success(service);
    if (!QUIET_OPERATIONS[service]?.includes(operation)) await record("ok");
    return out;
  } catch (error) {
    const refused = error instanceof IntegrationDisabledError || error instanceof IntegrationCircuitOpenError;
    if (isOutage(error)) circuit.failure(service);
    else if (error instanceof IntegrationHttpError) circuit.success(service);
    await record(refused ? "refuse" : "erreur", error);
    throw error;
  }
}

/** Le connecteur d'un service, tel que le métier le voit : chaque opération passe par `callConnector`. */
export function connector<S extends ServiceName>(service: S, ref?: string): Connector<S> {
  return new Proxy({} as Connector<S>, {
    get: (_, operation: string) => (...args: unknown[]) => callConnector(service, operation, (impl) => (impl as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>)[operation](...args), ref),
  });
}
