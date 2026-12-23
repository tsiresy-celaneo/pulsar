import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contract, expense, user } from "@/db/schema";
import { can } from "@/lib/permissions";
import { storeFile } from "@/lib/storage";
import { audit } from "./audit";
import { today } from "./contracts";
import { DomainError } from "./errors";
import { assertOpen } from "./period-lock";
import { AUTO_APPROVED, CATEGORIES, mileage } from "./expense-rules";
import { getSettings, kmRates } from "./settings";
import { supervises, type Viewer } from "./scope";

export type ExpenseInput = { spentOn: string; category: string; ttcCents: number; vatCents: number; km?: number; power?: number; proof?: Uint8Array };

export async function addExpense(author: Viewer, input: ExpenseInput) {
  if (!(input.category in CATEGORIES)) throw new DomainError("Catégorie inconnue.");
  if (!input.spentOn || input.spentOn > today()) throw new DomainError("La date de la dépense ne peut pas être dans le futur.");
  await assertOpen(input.spentOn);
  let { ttcCents, vatCents } = input;
  const mileageLine = input.category === "km";
  if (mileageLine) {
    // RG-NDF-03 : le montant est calculé, jamais saisi.
    if (!input.km || input.km <= 0 || !input.power) throw new DomainError("Kilomètres et puissance fiscale obligatoires.");
    ttcCents = mileage(input.km, input.power, kmRates(await getSettings()));
    vatCents = 0;
  } else if (!input.proof?.length) {
    throw new DomainError("Le justificatif est obligatoire.");
  }
  if (!Number.isInteger(ttcCents) || ttcCents <= 0) throw new DomainError("Le montant TTC doit être positif.");
  if (!Number.isInteger(vatCents) || vatCents < 0 || vatCents >= ttcCents) throw new DomainError("La TVA doit être inférieure au montant TTC.");

  const [mission] = await db.select().from(contract).where(and(eq(contract.consultantId, author.id), eq(contract.status, "actif")));
  const auto = author.roles.some((r) => AUTO_APPROVED.includes(r));
  const [created] = await db.insert(expense).values({
    userId: author.id,
    contractId: mission?.id ?? null,
    spentOn: input.spentOn,
    category: input.category,
    ttcCents,
    vatCents,
    km: mileageLine ? input.km! : null,
    storedName: input.proof?.length ? await storeFile(input.proof) : null,
    billable: mission?.expensesBillable ?? false, // RG-NDF-02
    status: auto ? "validee" : "soumise",
    decidedBy: auto ? "automatique" : null,
  }).returning();
  await audit(author.id, "create", `expense:${created.id}`, { auto });
  return created;
}

export const canDecideExpense = async (viewer: Viewer, ownerId: string) =>
  can(viewer, "frais", "write") && supervises(viewer, ownerId);

/** RG-NDF-04 : une seule validation, jamais par l'auteur. */
export async function decideExpense(viewer: Viewer, id: number, accept: boolean, reason = "") {
  const [row] = await db.select().from(expense).where(eq(expense.id, id));
  if (!row || row.status !== "soumise") throw new DomainError("Cette dépense n’est plus à décider.");
  await assertOpen(row.spentOn);
  if (!(await canDecideExpense(viewer, row.userId))) throw new DomainError("Vous ne pouvez pas décider de cette dépense.");
  if (!accept && !reason.trim()) throw new DomainError("Le motif du refus est obligatoire.");
  await db.update(expense).set({ status: accept ? "validee" : "refusee", refusalReason: accept ? null : reason.trim(), decidedBy: viewer.id }).where(eq(expense.id, id));
  await audit(viewer.id, accept ? "validate" : "refuse", `expense:${id}`);
}

export const myExpenses = (userId: string) => db.select().from(expense).where(eq(expense.userId, userId)).orderBy(desc(expense.spentOn), desc(expense.id));

export async function expensesToReview(viewer: Viewer) {
  const rows = await db.select({ expense, name: user.name }).from(expense).innerJoin(user, eq(expense.userId, user.id)).orderBy(desc(expense.spentOn));
  const visible = [];
  for (const row of rows) if (await canDecideExpense(viewer, row.expense.userId)) visible.push({ ...row.expense, name: row.name });
  return visible;
}
