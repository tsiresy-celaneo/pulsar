/** Simulateur Pennylane : émission d'une facture client. `PENNYLANE_DOWN=1` simule une panne. */
export type PennylaneInvoice = { number: string; issuedOn: string; dueOn: string };

const addDays = (day: string, days: number) => new Date(new Date(`${day}T00:00:00Z`).getTime() + days * 86_400_000).toISOString().slice(0, 10);

export async function emitInvoice(input: { milestoneId: number; dealCode: string; on: string; paymentDays: number }): Promise<PennylaneInvoice> {
  if (process.env.PENNYLANE_DOWN === "1") throw new Error("Pennylane indisponible");
  return {
    number: `PL-${input.on.slice(0, 4)}-${String(input.milestoneId).padStart(5, "0")}`,
    issuedOn: input.on,
    dueOn: addDays(input.on, input.paymentDays),
  };
}
