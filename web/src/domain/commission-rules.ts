/** Barème « paliers globaux » (RG-VAR-03, 14). Bornes inférieures incluses. */
export type Tier = { from: number; rate: number };

export function commissionCents(marginCents: number, marginRate: number | null, plan: { minMargin: number; tiers: Tier[] }) {
  if (marginRate === null || marginCents <= 0 || marginRate < plan.minMargin) return { rate: 0, cents: 0 };
  const tier = [...plan.tiers].sort((a, b) => b.from - a.from).find((t) => marginRate >= t.from);
  const rate = tier?.rate ?? 0;
  return { rate, cents: Math.round((marginCents * rate) / 100) };
}

/** « 0:4, 20:8 » → paliers. */
export function parseTiers(input: string): Tier[] | null {
  const tiers = input.split(",").map((part) => {
    const [from, rate] = part.split(":").map((v) => Number(v.trim().replace(",", ".")));
    return { from, rate };
  });
  return tiers.every((t) => Number.isFinite(t.from) && t.rate >= 0 && t.rate <= 100) ? tiers : null;
}
