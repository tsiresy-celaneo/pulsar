/** Pipeline Solution (D11). Module pur. */
export const DEAL_STAGES = {
  rdv: { label: "RDV obtenu", probability: 5, tone: "slate" },
  decouverte: { label: "Découverte", probability: 10, tone: "sky" },
  cadrage: { label: "Atelier / cadrage", probability: 25, tone: "teal" },
  proposition: { label: "Proposition", probability: 40, tone: "violet" },
  negociation: { label: "Négociation", probability: 60, tone: "amber" },
  accord: { label: "Accord verbal", probability: 80, tone: "amber" },
  signe: { label: "Signé", probability: 100, tone: "green" },
  perdu: { label: "Perdu", probability: 0, tone: "coral" },
} as const;
export type DealStage = keyof typeof DEAL_STAGES;

export const ORDER = Object.keys(DEAL_STAGES).filter((s) => s !== "perdu") as DealStage[];
export const nextStage = (stage: DealStage): DealStage | null => (stage === "perdu" || stage === "signe" ? null : ORDER[ORDER.indexOf(stage) + 1]);

/** D45 : au-delà de ce pourcentage, la remise est validée par le Directeur du développement. */
export const DISCOUNT_LIMIT = 10;

export const netAmount = (amount: number, discount: number) => Math.round(amount * (1 - discount / 100));
