/** DAS2 : cumul TTC par bénéficiaire non salarié et par année civile ; au-delà du seuil, inclusion dans l'état (RG-CONF-11). Module pur. */
export type Payment = { beneficiary: string; siret: string | null; amountCents: number; source: "freelance" | "manuel"; nature: string };

const normalize = (name: string) => name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
export const digits = (s: string) => s.replace(/\s/g, "");

/** Un même SIRET est un même bénéficiaire, qu'il vienne d'un règlement freelance ou d'une saisie ; sans SIRET, le nom normalisé. */
export const beneficiaryKey = (p: { beneficiary: string; siret: string | null }) => (p.siret ? `siret:${digits(p.siret)}` : `nom:${normalize(p.beneficiary)}`);

export const ttcOf = (htCents: number, vatPercent: number) => Math.round(htCents * (1 + vatPercent / 100));

export type Das2Line = { key: string; beneficiary: string; siret: string | null; freelanceCents: number; otherCents: number; totalCents: number; declarable: boolean; natures: string[] };

/** « Au-delà » du seuil : strictement supérieur. Les bénéficiaires sont classés par total décroissant. */
export function aggregate(payments: Payment[], thresholdCents: number): Das2Line[] {
  const lines = new Map<string, Das2Line>();
  for (const p of payments) {
    const key = beneficiaryKey(p);
    const line = lines.get(key) ?? { key, beneficiary: p.beneficiary, siret: p.siret ? digits(p.siret) : null, freelanceCents: 0, otherCents: 0, totalCents: 0, declarable: false, natures: [] };
    if (p.source === "freelance") line.freelanceCents += p.amountCents;
    else line.otherCents += p.amountCents;
    line.totalCents += p.amountCents;
    if (!line.natures.includes(p.nature)) line.natures.push(p.nature);
    if (!line.siret && p.siret) line.siret = digits(p.siret);
    lines.set(key, line);
  }
  return [...lines.values()].map((l) => ({ ...l, declarable: l.totalCents > thresholdCents })).sort((a, b) => b.totalCents - a.totalCents || a.beneficiary.localeCompare(b.beneficiary));
}

/** L'état de l'année N se génère le 15 janvier N+1. */
export const das2Date = (year: number) => `${year + 1}-01-15`;

/** Année à surveiller : l'année en cours en décembre, l'année précédente jusqu'au 15 janvier ; sinon aucune. */
export function das2Year(today: string): number | null {
  const [y, m, d] = today.split("-").map(Number);
  if (m === 12) return y;
  if (m === 1 && d <= 15) return y - 1;
  return null;
}
