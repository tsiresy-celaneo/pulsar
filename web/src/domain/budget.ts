/** Compte de résultat prévisionnel mensuel et budget annuel (F-107). Les calculs purs sont dans budget-rules. */
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { budgetLine, expense, fixedCharge, milestone, solutionInvoice, supplierContract } from "@/db/schema";
import { monthlyEmployerCost } from "@/integrations/payfit";
import { audit } from "./audit";
import { type Amounts, closedMonths, compare, emptyAmounts, fixedChargesFor, isMonth, isPost, missionDays, monthsOf, parseEuros, POSTS, type PostKey, statement } from "./budget-rules";
import { listContracts } from "./contract-list";
import { today } from "./contracts";
import { listEmployees } from "./employees";
import { DomainError } from "./errors";
import { netCents } from "./expense-rules";
import { allMargins } from "./margins";
import { getSettings } from "./settings";

export const YEARS = { min: 2020, max: 2100 };
const validYear = (year: number) => Number.isInteger(year) && year >= YEARS.min && year <= YEARS.max;

/** Budget d'une année : douze montants (janvier à décembre) par poste. */
export async function getBudget(year: number) {
  const out = Object.fromEntries(POSTS.map((p) => [p.key, Array<number>(12).fill(0)])) as Record<PostKey, number[]>;
  const rows = await db.select().from(budgetLine).where(eq(budgetLine.year, year));
  for (const r of rows) if (isPost(r.post)) out[r.post][r.month - 1] = r.amountCents;
  return { amounts: out, entered: rows.length > 0 };
}

/** Saisie en euros par poste et par mois ; tout est validé avant la moindre écriture. */
export async function saveBudget(actorId: string, year: number, cells: { post: string; month: number; raw: string }[]) {
  if (!validYear(year)) throw new DomainError("Année invalide.");
  const parsed = cells.map((c) => {
    const post = POSTS.find((p) => p.key === c.post);
    if (!post || !Number.isInteger(c.month) || c.month < 1 || c.month > 12) throw new DomainError("Poste ou mois inconnu.");
    const amountCents = parseEuros(c.raw);
    if (amountCents === null || amountCents > 100_000_000_00) throw new DomainError(`${post.label}, mois ${c.month} : un montant positif en euros est attendu.`);
    return { post: post.key, month: c.month, amountCents };
  });
  const before = await getBudget(year);
  const changed = parsed.filter((c) => before.amounts[c.post][c.month - 1] !== c.amountCents);
  if (!changed.length) return;
  await db.transaction(async (tx) => {
    for (const c of changed) {
      await tx.insert(budgetLine).values({ year, ...c, updatedBy: actorId })
        .onConflictDoUpdate({ target: [budgetLine.year, budgetLine.post, budgetLine.month], set: { amountCents: c.amountCents, updatedBy: actorId } });
    }
  });
  await audit(actorId, "update", `budget:${year}`, { cells: changed.length });
}

export const listFixedCharges = () => db.select().from(fixedCharge).orderBy(fixedCharge.fromMonth, fixedCharge.id);

export async function addFixedCharge(actorId: string, input: { label: string; amount: string; fromMonth: string; toMonth: string }) {
  const label = input.label.trim();
  const amountCents = parseEuros(input.amount);
  if (!label) throw new DomainError("L’intitulé de la charge est obligatoire.");
  if (!amountCents) throw new DomainError("Le montant mensuel doit être un montant positif en euros.");
  if (!isMonth(input.fromMonth)) throw new DomainError("Le premier mois est obligatoire.");
  if (input.toMonth && (!isMonth(input.toMonth) || input.toMonth < input.fromMonth)) throw new DomainError("Le dernier mois ne peut pas précéder le premier.");
  const [row] = await db.insert(fixedCharge).values({ label, amountCents, fromMonth: input.fromMonth, toMonth: input.toMonth || null, createdBy: actorId }).returning();
  await audit(actorId, "create", `fixed_charge:${row.id}`, { amountCents });
}

export async function removeFixedCharge(actorId: string, id: number) {
  const [row] = await db.delete(fixedCharge).where(eq(fixedCharge.id, id)).returning();
  if (!row) throw new DomainError("Charge fixe introuvable.");
  await audit(actorId, "delete", `fixed_charge:${id}`);
}

/**
 * Montants de chaque mois de l'année. Les mois facturés donnent le réalisé ; à partir du mois en cours,
 * les missions actives sont projetées (jours ouvrés × TJM) et les jalons Solution prévus comptés à leur échéance.
 */
export async function monthlyAmounts(year: number) {
  const current = today().slice(0, 7);
  const months = monthsOf(year);
  const by = new Map<string, Amounts>(months.map((m) => [m, emptyAmounts()]));
  const margins = (await allMargins()).filter((r) => by.has(r.month));
  const billed = new Set(margins.map((r) => `${r.contract}|${r.month}`));
  for (const r of margins) {
    const a = by.get(r.month)!;
    a.ca_esn += r.revenueCents;
    if (r.freelance) a.freelances += r.costCents - r.expenseCents;
  }

  const buyRates = new Map((await db.select().from(supplierContract)).map((s) => [s.contractId, s.buyRate]));
  for (const c of (await listContracts()).filter((x) => x.status === "actif")) {
    for (const month of months.filter((m) => m >= current && !billed.has(`${c.number}|${m}`))) {
      const days = missionDays({ startDate: c.startDate, endDate: c.current.endDate }, month);
      const a = by.get(month)!;
      a.ca_esn += days * c.current.rate * 100;
      const buy = buyRates.get(c.id);
      if (buy !== undefined) a.freelances += days * buy * 100;
    }
  }

  const salary = (await Promise.all((await listEmployees()).map((u) => monthlyEmployerCost(u.email)))).reduce((s, v) => s + Math.round(v * 100), 0);
  const expenses = await db.select().from(expense).where(and(eq(expense.billable, false), inArray(expense.status, ["validee", "remboursee"])));
  const fixed = await listFixedCharges();
  for (const month of months) {
    const a = by.get(month)!;
    a.masse_salariale = salary;
    a.frais = expenses.filter((e) => e.spentOn.startsWith(month)).reduce((s, e) => s + netCents(e), 0);
    a.charges_fixes = fixedChargesFor(fixed, month);
  }

  for (const i of await db.select().from(solutionInvoice)) if (by.has(i.issuedOn.slice(0, 7))) by.get(i.issuedOn.slice(0, 7))!.ca_solution += i.amount * 100;
  for (const m of await db.select().from(milestone).where(inArray(milestone.status, ["prevu", "atteint"]))) {
    // Un jalon en retard est attendu ce mois-ci.
    const month = m.dueOn.slice(0, 7) < current ? current : m.dueOn.slice(0, 7);
    if (by.has(month)) by.get(month)!.ca_solution += m.amount * 100;
  }
  return months.map((month) => ({ month, forecast: month >= current, amounts: by.get(month)!, ...statement(by.get(month)!) }));
}

const sum = (list: Amounts[]) => list.reduce((t, a) => Object.fromEntries(POSTS.map((p) => [p.key, t[p.key] + a[p.key]])) as Amounts, emptyAmounts());

/** Compte de résultat de l'année, budget et comparaison budget / réalisé sur les mois clos. */
export async function budgetReport(year: number) {
  if (!validYear(year)) throw new DomainError("Année invalide.");
  const current = today().slice(0, 7);
  const threshold = (await getSettings())["budget.alert_threshold"];
  const months = await monthlyAmounts(year);
  const { amounts: budget, entered } = await getBudget(year);
  const closed = closedMonths(year, current);
  const upTo = (values: number[]) => values.slice(0, closed.length).reduce((s, v) => s + v, 0);
  const actual = sum(months.filter((m) => closed.includes(m.month)).map((m) => m.amounts));
  const budgetClosed = Object.fromEntries(POSTS.map((p) => [p.key, upTo(budget[p.key])])) as Amounts;
  const rows = [
    ...POSTS.map((p) => ({ key: p.key as string, label: p.label, ...compare(p.kind, budgetClosed[p.key], actual[p.key], threshold) })),
    { key: "resultat", label: "Résultat", ...compare("produit", statement(budgetClosed).resultCents, statement(actual).resultCents, threshold) },
  ];
  return {
    year, current, threshold, months, closed, budget, budgetEntered: entered,
    total: { amounts: sum(months.map((m) => m.amounts)), ...statement(sum(months.map((m) => m.amounts))) },
    comparison: rows,
    alerts: entered ? rows.filter((r) => r.status !== "ok") : [],
  };
}
