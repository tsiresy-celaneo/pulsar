import { IntegrationCircuitOpenError, type ServiceName } from "./core";

type State = { failures: number; openedAt: number | null };

/**
 * Circuit simple par service : après `threshold` échecs consécutifs, les appels sont refusés pendant `cooldownMs`,
 * puis un seul appel d'essai passe ; son résultat referme ou rouvre le circuit. État en mémoire (par processus).
 */
export class Circuit {
  private states = new Map<ServiceName, State>();
  constructor(private threshold = 5, private cooldownMs = 30_000, private now: () => number = Date.now) {}

  private state(service: ServiceName) {
    let s = this.states.get(service);
    if (!s) this.states.set(service, (s = { failures: 0, openedAt: null }));
    return s;
  }

  /** Lève si le circuit est ouvert ; au bout du délai, laisse passer un essai et referme la porte derrière lui. */
  before(service: ServiceName) {
    const s = this.state(service);
    if (s.openedAt === null) return;
    if (this.now() - s.openedAt < this.cooldownMs) throw new IntegrationCircuitOpenError("Trop d’échecs récents : appels suspendus quelques secondes.");
    s.openedAt = this.now();
  }

  success(service: ServiceName) {
    const s = this.state(service);
    s.failures = 0;
    s.openedAt = null;
  }

  failure(service: ServiceName) {
    const s = this.state(service);
    s.failures += 1;
    if (s.failures >= this.threshold) s.openedAt = this.now();
  }

  isOpen(service: ServiceName) {
    const s = this.state(service);
    return s.openedAt !== null && this.now() - s.openedAt < this.cooldownMs;
  }

  reset() { this.states.clear(); }
}
