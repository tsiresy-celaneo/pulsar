/** Pipeline ESN, décision D280 (CDC §6.2). Module pur, utilisable côté client. */
export const STAGES = {
  recu: { label: "Besoin reçu", probability: 5, tone: "slate" },
  qualifie: { label: "Besoin qualifié", probability: 15, tone: "sky" },
  presente: { label: "Candidat présenté", probability: 30, tone: "violet" },
  entretien: { label: "Entretien client", probability: 50, tone: "amber" },
  retenu: { label: "Retenu", probability: 80, tone: "teal" },
  signe: { label: "Contrat signé", probability: 100, tone: "green" },
  perdu: { label: "Perdu", probability: 0, tone: "coral" },
} as const;
export type Stage = keyof typeof STAGES;

export const LOSS_REASONS = ["Prix", "Profil", "Délai", "Besoin annulé", "Concurrent"] as const;

export const CHANNELS = ["Appel SDR", "Référencement client", "Salon", "Réseautage", "Développement d’un client existant", "Autre"] as const;

export const POSITIONING_STATUS = {
  propose: { label: "Proposé", tone: "slate" },
  presente: { label: "Candidat présenté", tone: "violet" },
  entretien: { label: "Entretien client", tone: "amber" },
  retenu: { label: "Retenu", tone: "teal" },
  signe: { label: "Contrat signé", tone: "green" },
  perdu: { label: "Non retenu", tone: "coral" },
} as const;
export type PositioningStatus = keyof typeof POSITIONING_STATUS;

const RANK: Stage[] = ["recu", "qualifie", "presente", "entretien", "retenu", "signe"];

/** RG-CRM-06 : l'étape d'une affaire régie se déduit de son meilleur positionnement. */
export function stageFromPositionings(manual: Stage, statuses: PositioningStatus[]): Stage {
  if (manual === "perdu") return "perdu";
  let best = manual === "recu" ? 0 : 1;
  for (const status of statuses) {
    const rank = RANK.indexOf(status as Stage);
    if (rank > best) best = rank;
  }
  return RANK[best];
}

/** D300 / D322 : TJM visé × durée en mois × 20 jours ouvrés × nombre de postes. */
export const needAmount = (targetRate: number, months: number, positions: number) => targetRate * months * 20 * positions;
export const weightedAmount = (amount: number, stage: Stage) => Math.round((amount * STAGES[stage].probability) / 100);
