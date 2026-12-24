/**
 * Accès Pennylane derrière un port unique : le domaine n'appelle que `emitInvoice` et ne connaît pas
 * le mode. Sans `PENNYLANE_API_KEY`, l'émission est simulée (`PENNYLANE_DOWN=1` simule une panne) ;
 * avec la clé, elle passe par l'API réelle (`emitViaApi`, à compléter). Passer en réel = renseigner la clé.
 */
export type PennylaneInvoice = { number: string; issuedOn: string; dueOn: string };
type EmitInput = { milestoneId: number; dealCode: string; on: string; paymentDays: number };

const addDays = (day: string, days: number) => new Date(new Date(`${day}T00:00:00Z`).getTime() + days * 86_400_000).toISOString().slice(0, 10);

/** Pas de clé API = mode simulation. */
export const pennylaneIsSimulated = () => !process.env.PENNYLANE_API_KEY;

/** Émet la facture client du jalon dans Pennylane et renvoie son numéro et ses dates. */
export async function emitInvoice(input: EmitInput): Promise<PennylaneInvoice> {
  return pennylaneIsSimulated() ? emitSimulated(input) : emitViaApi(input);
}

function emitSimulated(input: EmitInput): PennylaneInvoice {
  if (process.env.PENNYLANE_DOWN === "1") throw new Error("Pennylane indisponible");
  return {
    number: `PL-${input.on.slice(0, 4)}-${String(input.milestoneId).padStart(5, "0")}`,
    issuedOn: input.on,
    dueOn: addDays(input.on, input.paymentDays),
  };
}

/**
 * Intégration Pennylane réelle — à compléter. POST une facture client sur `PENNYLANE_BASE_URL` avec
 * `Authorization: Bearer ${PENNYLANE_API_KEY}`, en rappelant le code affaire, puis mapper la réponse
 * vers `PennylaneInvoice`. Tant que ce n'est pas branché, on échoue clairement.
 */
async function emitViaApi(input: EmitInput): Promise<PennylaneInvoice> {
  throw new Error(`Intégration Pennylane à compléter (emitViaApi) : facture ${input.dealCode} non émise. Retirez PENNYLANE_API_KEY pour la démonstration.`);
}
