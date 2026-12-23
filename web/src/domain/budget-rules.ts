/** Compte de résultat prévisionnel et budget (F-107). Module pur : montants en centimes HT, mois "AAAA-MM". */
import { businessDays } from "@/lib/calendar";

export const POSTS = [
  { key: "ca_esn", label: "CA ESN", kind: "produit" },
  { key: "ca_solution", label: "CA Solution", kind: "produit" },
  { key: "masse_salariale", label: "Masse salariale", kind: "charge" },
  { key: "freelances", label: "Freelances", kind: "charge" },
  { key: "frais", label: "Frais", kind: "charge" },
  { key: "charges_fixes", label: "Charges fixes", kind: "charge" },
] as const;

export type PostKey = (typeof POSTS)[number]["key"];
export type Kind = (typeof POSTS)[number]["kind"];
export type Amounts = Record<PostKey, number>;

export const POST_KEYS = POSTS.map((p) => p.key) as PostKey[];
export const isPost = (key: string): key is PostKey => POST_KEYS.includes(key as PostKey);
export const emptyAmounts = (): Amounts => Object.fromEntries(POST_KEYS.map((k) => [k, 0])) as Amounts;

const sumOf = (a: Amounts, kind: Kind) => POSTS.filter((p) => p.kind === kind).reduce((s, p) => s + a[p.key], 0);

/** Résultat = produits − charges ; marge = résultat / produits, arrondie à 0,01 point (null sans produits). */
export function statement(a: Amounts) {
  const revenueCents = sumOf(a, "produit");
  const chargesCents = sumOf(a, "charge");
  const resultCents = revenueCents - chargesCents;
  return { revenueCents, chargesCents, resultCents, marginRate: revenueCents ? Math.round((resultCents / revenueCents) * 10_000) / 100 : null };
}

export type Status = "ok" | "depassement" | "sous_realisation";

/**
 * Écart = réalisé − budget, en € et en % du budget (null si le budget est nul).
 * Une charge au-dessus du budget de plus du seuil est un dépassement ; un produit en dessous, une sous-réalisation.
 */
export function compare(kind: Kind, budgetCents: number, actualCents: number, thresholdPct: number) {
  const varianceCents = actualCents - budgetCents;
  const variancePct = budgetCents ? Math.round((varianceCents / Math.abs(budgetCents)) * 1000) / 10 : null;
  const limit = Math.abs(budgetCents) * (thresholdPct / 100);
  let status: Status = "ok";
  if (kind === "charge" && varianceCents > limit) status = "depassement";
  if (kind === "produit" && -varianceCents > limit) status = "sous_realisation";
  return { budgetCents, actualCents, varianceCents, variancePct, status };
}

export const monthsOf = (year: number) => Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);

/** Mois de l'année qui précèdent `current` : les seuls mois clos, comparables au budget. */
export const closedMonths = (year: number, current: string) => monthsOf(year).filter((m) => m < current);

export type FixedCharge = { label: string; amountCents: number; fromMonth: string; toMonth: string | null };
export const fixedChargesFor = (charges: FixedCharge[], month: string) =>
  charges.filter((c) => c.fromMonth <= month && (!c.toMonth || c.toMonth >= month)).reduce((s, c) => s + c.amountCents, 0);

/** Jours ouvrés d'une mission dans un mois (sans congés) : base de la projection d'un mois non facturé. */
export const missionDays = (m: { startDate: string; endDate: string }, month: string) =>
  businessDays(month).filter((d) => d >= m.startDate && d <= m.endDate).length;

/** Saisie en euros ("1 250,50") vers centimes ; vide = 0. Refuse négatif et non numérique. */
export function parseEuros(raw: string): number | null {
  const clean = raw.trim().replace(/[\s  ]/g, "").replace(",", ".");
  if (!clean) return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

export const isMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
