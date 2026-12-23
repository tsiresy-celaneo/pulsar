/** Statistiques (écran /statistiques) : périodes, indicateurs et évolutions. Module pur, dates "AAAA-MM-JJ", mois "AAAA-MM". */
import { monthLabel, shiftMonth } from "@/lib/timesheet-status";
import { isBusinessDay } from "@/lib/calendar";
import { daysBetween } from "./dunning-rules";
import { monthsFrom } from "./planning-rules";

export const GRANULARITIES = { mois: "Mois", trimestre: "Trimestre", annee: "Année" } as const;
export type Granularity = keyof typeof GRANULARITIES;
const STEP: Record<Granularity, number> = { mois: 1, trimestre: 3, annee: 12 };

export type Range = { kind: Granularity; from: string; to: string; months: string[]; label: string; key: string };

const lastDay = (month: string) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).toISOString().slice(0, 10);

/** La période de la granularité demandée qui contient le mois `month`. */
export function rangeOf(kind: Granularity, month: string): Range {
  const year = month.slice(0, 4);
  const first = kind === "mois" ? month : kind === "annee" ? `${year}-01` : `${year}-${String(Math.floor((Number(month.slice(5, 7)) - 1) / 3) * 3 + 1).padStart(2, "0")}`;
  const months = monthsFrom(first, STEP[kind]);
  const label = kind === "mois" ? monthLabel(first) : kind === "annee" ? year : `T${(Number(first.slice(5, 7)) - 1) / 3 + 1} ${year}`;
  return { kind, from: `${first}-01`, to: lastDay(months.at(-1)!), months, label, key: first };
}

export const shiftRange = (r: Range, delta: number) => rangeOf(r.kind, shiftMonth(r.key, delta * STEP[r.kind]));

/** Les `count` dernières périodes, la période choisie en dernier. */
export const lastRanges = (r: Range, count = 6) => Array.from({ length: count }, (_, i) => shiftRange(r, i - (count - 1)));

export const inRange = (day: string, r: Range) => day >= r.from && day <= r.to;

const isMonth = (s: unknown): s is string => typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

/** Paramètres d'URL : toute valeur invalide retombe sur le mois courant ; on ne regarde pas l'avenir. */
export function parsePeriod(params: { periode?: string; ref?: string }, current: string): Range {
  const kind = (params.periode ?? "") in GRANULARITIES ? (params.periode as Granularity) : "mois";
  const ref = isMonth(params.ref) && params.ref <= current ? params.ref : current;
  return rangeOf(kind, ref);
}

export type Format = "cents" | "percent" | "days" | "count";
export type Delta = { kind: "pct" | "pt"; value: number } | null;

/** Évolution vs période précédente : en points pour un taux, en % sinon ; null sans base de comparaison. */
export function delta(format: Format, current: number | null, previous: number | null): Delta {
  if (current === null || previous === null) return null;
  if (format === "percent") return { kind: "pt", value: Math.round((current - previous) * 10) / 10 };
  if (previous === 0) return current === 0 ? { kind: "pct", value: 0 } : null;
  return { kind: "pct", value: Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10 };
}

export const tone = (d: Delta, goodWhen: "up" | "down") => (!d || d.value === 0 ? "neutral" : (d.value > 0) === (goodWhen === "up") ? "good" : "bad");

const rate = (part: number, total: number) => (total ? Math.round((part / total) * 1000) / 10 : null);
const mean = (xs: number[]) => (xs.length ? Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10 : null);
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("fr-FR")} ${n > 1 ? many : one}`;
const pct = (n: number | null) => (n === null ? "—" : `${n.toLocaleString("fr-FR")} %`);

/** Étapes du pipeline besoins (rang 0 à 5) et Solution (rang 0 à 6) : un dossier perdu n'a franchi que la première. */
export const NEED_FUNNEL = ["Besoin reçu", "Besoin qualifié", "Candidat présenté", "Entretien client", "Retenu", "Contrat signé"] as const;
export const DEAL_FUNNEL = ["RDV obtenu", "Découverte", "Atelier / cadrage", "Proposition", "Négociation", "Accord verbal", "Signé"] as const;

/** Entonnoir : pour chaque étape, dossiers arrivés au moins jusque-là, conversion depuis l'étape précédente et depuis le début. */
export function funnel(ranks: number[], labels: readonly string[]) {
  return labels.map((label, i) => {
    const reached = ranks.filter((r) => r >= i).length;
    const before = i ? ranks.filter((r) => r >= i - 1).length : reached;
    return { label, reached, fromPrevious: i ? rate(reached, before) : null, fromStart: rate(reached, ranks.length) };
  });
}

/** Jours ouvrés d'une absence compris dans la période. */
export function businessDaysIn(start: string, end: string, r: Range) {
  let n = 0;
  for (let day = start < r.from ? r.from : start; day <= end && day <= r.to; day = new Date(new Date(`${day}T00:00:00Z`).getTime() + 86_400_000).toISOString().slice(0, 10)) {
    if (isBusinessDay(day)) n++;
  }
  return n;
}

/** Données déjà filtrées par droits et périmètre ; une rubrique absente n'est pas visible par la personne. */
export type StatsData = {
  margins?: { month: string; revenueCents: number; costCents: number }[];
  /** Un mois-personne de salarié, en mission ou non. */
  occupancy?: { month: string; onMission: boolean }[];
  /** `rank` : index de l'étape la plus avancée de NEED_FUNNEL. */
  needs?: { receivedOn: string; rank: number }[];
  /** `rank` : index de l'étape la plus avancée de DEAL_FUNNEL ; montant net en centimes. */
  deals?: { createdOn: string; rank: number; signedOn: string | null; netCents: number }[];
  payments?: { paidOn: string; dueOn: string; amountCents: number }[];
  /** Absences validées hors congés payés, RTT et repos compensateur. */
  absences?: { start: string; end: string }[];
  headcount?: number;
  calls?: { on: string; outcome: string }[];
  leads?: { receivedOn: string; converted: boolean }[];
};

/** Issues d'un appel qui comptent comme un contact réel (D165). */
export const REACHED = ["interesse", "pas_maintenant", "rdv"];

export type Metric = { value: number | null; detail: string };

export type MetricKey = "ca" | "marge" | "occupation" | "besoins" | "solution" | "encaissements" | "retard" | "absenteisme" | "appels" | "leads";

/** Valeur de chaque indicateur sur une période ; une clé absente = indicateur non visible. */
export function metricsFor(d: StatsData, r: Range): Partial<Record<MetricKey, Metric>> {
  const out: Partial<Record<MetricKey, Metric>> = {};
  if (d.margins) {
    const rows = d.margins.filter((m) => r.months.includes(m.month));
    const revenue = rows.reduce((s, m) => s + m.revenueCents, 0);
    const margin = revenue - rows.reduce((s, m) => s + m.costCents, 0);
    out.ca = { value: rows.length ? revenue : null, detail: plural(rows.length, "facture") + " HT" };
    out.marge = { value: rows.length ? margin : null, detail: `Taux de marge ${pct(rate(margin, revenue))}` };
  }
  if (d.occupancy) {
    const rows = d.occupancy.filter((o) => r.months.includes(o.month));
    const on = rows.filter((o) => o.onMission).length;
    out.occupation = { value: rate(on, rows.length), detail: `Intercontrat ${pct(rows.length ? rate(rows.length - on, rows.length) : null)}` };
  }
  if (d.needs) {
    const ranks = d.needs.filter((n) => inRange(n.receivedOn, r)).map((n) => n.rank);
    const signed = ranks.filter((x) => x >= NEED_FUNNEL.length - 1).length;
    out.besoins = { value: rate(signed, ranks.length), detail: `${plural(ranks.length, "besoin reçu")} · ${plural(signed, "signé")}` };
  }
  if (d.deals) {
    const created = d.deals.filter((x) => inRange(x.createdOn, r));
    const won = d.deals.filter((x) => x.signedOn && inRange(x.signedOn, r));
    const signedOfCreated = created.filter((x) => x.rank >= DEAL_FUNNEL.length - 1).length;
    out.solution = { value: won.reduce((s, x) => s + x.netCents, 0), detail: `${plural(won.length, "affaire signée")} · ${plural(created.length, "créée")} (${pct(rate(signedOfCreated, created.length))} signées)` };
  }
  if (d.payments) {
    const rows = d.payments.filter((p) => inRange(p.paidOn, r));
    out.encaissements = { value: rows.length ? rows.reduce((s, p) => s + p.amountCents, 0) : null, detail: `${plural(rows.length, "encaissement")} TTC` };
    out.retard = { value: mean(rows.map((p) => Math.max(0, daysBetween(p.dueOn, p.paidOn)))), detail: `${plural(rows.length, "encaissement")}, retard mesuré à l’échéance` };
  }
  if (d.absences) {
    const open = d.absences.reduce((s, a) => s + businessDaysIn(a.start, a.end, r), 0);
    const headcount = d.headcount ?? 0;
    const capacity = headcount * r.months.reduce((s, m) => s + monthBusinessDays(m), 0);
    out.absenteisme = { value: rate(open, capacity), detail: `${plural(open, "jour")} d’absence · ${plural(headcount, "salarié")}` };
  }
  if (d.calls) {
    const rows = d.calls.filter((c) => inRange(c.on, r));
    const reached = rows.filter((c) => REACHED.includes(c.outcome)).length;
    out.appels = { value: rows.length, detail: `${pct(rate(reached, rows.length))} joints · ${plural(rows.filter((c) => c.outcome === "rdv").length, "RDV", "RDV")}` };
  }
  if (d.leads) {
    const rows = d.leads.filter((l) => inRange(l.receivedOn, r));
    const converted = rows.filter((l) => l.converted).length;
    out.leads = { value: converted, detail: `${plural(rows.length, "lead reçu")} · ${pct(rate(converted, rows.length))} convertis` };
  }
  return out;
}

const monthBusinessDays = (month: string) => {
  const last = Number(lastDay(month).slice(8));
  return Array.from({ length: last }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`).filter(isBusinessDay).length;
};

export type IndicatorDef = { key: MetricKey; label: string; format: Format; goodWhen: "up" | "down"; info: string; href: string | null };

/** Règle et source de chaque indicateur (icône i de la maquette). */
export const INDICATORS: IndicatorDef[] = [
  { key: "ca", label: "Chiffre d’affaires facturé", format: "cents", goodWhen: "up", href: "/marges", info: "Somme des lignes propres des préfactures du mois (HT, hors frais refacturés), avec leurs corrections. Source : CRA verrouillés." },
  { key: "marge", label: "Marge brute", format: "cents", goodWhen: "up", href: "/marges", info: "CA moins coût direct (coût employeur PayFit simulé, achat freelance) et frais non refacturés." },
  { key: "occupation", label: "Taux d’occupation", format: "percent", goodWhen: "up", href: "/planning", info: "Mois-personnes de salariés en mission divisés par les mois-personnes de salariés, dans votre périmètre. L’intercontrat est le complément." },
  { key: "besoins", label: "Conversion des besoins", format: "percent", goodWhen: "up", href: "/besoins?vue=pipeline", info: "Besoins reçus pendant la période devenus « Contrat signé ». Les besoins récents n’ont pas encore eu le temps de convertir." },
  { key: "solution", label: "Solution : CA signé", format: "cents", goodWhen: "up", href: "/solution", info: "Montant net de remise des affaires Solution signées pendant la période ; l’entonnoir porte sur les affaires créées pendant la période." },
  { key: "encaissements", label: "Encaissements", format: "cents", goodWhen: "up", href: "/factures", info: "Encaissements Pennylane (simulés) datés de la période, TTC. Factures Solution non comprises." },
  { key: "retard", label: "Retard moyen d’encaissement", format: "days", goodWhen: "down", href: "/factures", info: "Moyenne, par encaissement de la période, des jours écoulés entre l’échéance et l’encaissement (0 si payé à temps)." },
  { key: "absenteisme", label: "Absentéisme", format: "percent", goodWhen: "down", href: "/conges", info: "Jours ouvrés d’absence validée (maladie, sans solde, autre ; congés payés, RTT et repos exclus) divisés par salariés × jours ouvrés." },
  { key: "appels", label: "Appels de prospection", format: "count", goodWhen: "up", href: "/prospection", info: "Appels enregistrés dans les listes d’appels (journal d’audit) par les personnes de votre périmètre. « Joints » : intéressé, pas maintenant ou RDV." },
  { key: "leads", label: "Leads convertis", format: "count", goodWhen: "up", href: "/leads", info: "Leads entrants reçus pendant la période et attribués à une liste d’appels (statut Traité)." },
];

export type Indicator = IndicatorDef & { value: number | null; previous: number | null; delta: Delta; series: (number | null)[]; detail: string };

/** Les indicateurs visibles avec valeur, évolution et courbe sur les 6 dernières périodes. */
export function buildIndicators(d: StatsData, r: Range): Indicator[] {
  const history = lastRanges(r, 6).map((x) => metricsFor(d, x));
  const current = history.at(-1)!;
  return INDICATORS.filter((def) => current[def.key]).map((def) => {
    const series = history.map((m) => m[def.key]?.value ?? null);
    const value = series.at(-1)!;
    const previous = series.at(-2) ?? null;
    return { ...def, value, previous, delta: delta(def.format, value, previous), series, detail: current[def.key]!.detail };
  });
}

/** Valeur lisible d'un indicateur ; `euros` met en forme les centimes. */
export function formatValue(format: Format, value: number | null, euros: (cents: number) => string) {
  if (value === null) return "—";
  if (format === "cents") return euros(value);
  if (format === "percent") return `${value.toLocaleString("fr-FR")} %`;
  if (format === "days") return `${value.toLocaleString("fr-FR")} j`;
  return value.toLocaleString("fr-FR");
}

export const formatDelta = (d: Delta) => (d === null ? "—" : `${d.value > 0 ? "+" : ""}${d.value.toLocaleString("fr-FR")} ${d.kind === "pt" ? "pt" : "%"}`);
