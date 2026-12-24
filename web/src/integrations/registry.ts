import { apiKeyOf, IntegrationHttpError, providerOf, simulatedOutage, SERVICE_INFO, type ServiceName } from "./core";
import { liveAircall, liveGmail, liveInsee, liveLemlist, livePayfit, livePennylane, liveReadAi, liveResend, liveZohoSign } from "./live";
import { simAircall, simGmail, simInsee, simLemlist, simPayfit, simPennylane, simReadAi, simResend, simZohoSign } from "./sim";
import type { Connector, Connectors } from "./types";

const SIM: Connectors = { payfit: simPayfit, pennylane: simPennylane, gmail: simGmail, aircall: simAircall, readai: simReadAi, lemlist: simLemlist, zohosign: simZohoSign, insee: simInsee, resend: simResend };
const LIVE: Connectors = { payfit: livePayfit, pennylane: livePennylane, gmail: liveGmail, aircall: liveAircall, readai: liveReadAi, lemlist: liveLemlist, zohosign: liveZohoSign, insee: liveInsee, resend: liveResend };

/** Simulateur qui tombe en panne sur demande (`<SERVICE>_DOWN=1`) : permet de tester le chemin d'échec sans tiers. */
function withOutage<T extends object>(service: ServiceName, impl: T): T {
  return new Proxy(impl, {
    get(target, op, receiver) {
      const value = Reflect.get(target, op, receiver);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        if (simulatedOutage(service)) return Promise.reject(new IntegrationHttpError(`${SERVICE_INFO[service].label} indisponible (panne simulée)`, 503));
        return value.apply(target, args);
      };
    },
  });
}

/**
 * Implémentation choisie par `<SERVICE>_PROVIDER` (défaut `sim`). `live` sans clé lève une erreur de configuration explicite,
 * avant tout appel réseau : jamais de repli silencieux sur le simulateur.
 */
export function implementationOf<S extends ServiceName>(service: S, env: Record<string, string | undefined> = process.env): Connector<S> {
  if (providerOf(service, env) === "sim") return withOutage(service, SIM[service]);
  apiKeyOf(service, env);
  return LIVE[service];
}
