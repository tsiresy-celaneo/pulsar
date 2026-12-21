import { and, eq, max, like, sql } from "drizzle-orm";
import { db } from "@/db";
import { amendment, contract, need, positioning, supplier, supplierContract, user } from "@/db/schema";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { dossierOf, permitError } from "./dossiers";
import { amendmentNumber } from "./contract-terms";
import { DomainError } from "./errors";
import { isFreelance } from "./employees";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export const today = () => now().toISOString().slice(0, 10);

const addMonths = (day: string, months: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

/** RG-CTR-07 : CM-AAAA-NNNN, séquence par année de création, jamais réutilisée. */
async function nextNumber(tx: Tx) {
  const prefix = `CM-${today().slice(0, 4)}-`;
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${prefix}))`);
  const [{ last }] = await tx.select({ last: max(contract.number) }).from(contract).where(like(contract.number, `${prefix}%`));
  return `${prefix}${String((last ? Number(last.slice(prefix.length)) : 0) + 1).padStart(4, "0")}`;
}

/** UC-09 : un candidat « Contrat signé » ouvre un contrat de mission en brouillon. */
export async function createDraftContract(actorId: string, positioningId: number) {
  return db.transaction(async (tx) => {
    const [row] = await tx.select({ need }).from(positioning).innerJoin(need, eq(positioning.needId, need.id)).where(eq(positioning.id, positioningId));
    if (!row) throw new DomainError("Positionnement introuvable.");
    const [existing] = await tx.select().from(contract).where(eq(contract.positioningId, positioningId));
    if (existing) return existing;
    const startDate = today();
    const [created] = await tx.insert(contract).values({
      number: await nextNumber(tx),
      positioningId,
      companyId: row.need.companyId,
      startDate,
      endDate: addMonths(startDate, row.need.months),
      rate: row.need.targetRate,
    }).returning();
    await audit(actorId, "create", `contract:${created.id}`, { number: created.number });
    return created;
  });
}

async function findContract(id: number) {
  const [row] = await db.select().from(contract).where(eq(contract.id, id));
  if (!row) throw new DomainError("Contrat introuvable.");
  return row;
}

export type DraftInput = { consultantId: string; startDate: string; endDate: string; rate: number; capDays: number | null; signedOn: string; questionnaireOk: boolean; expensesBillable?: boolean };

export async function updateDraft(actorId: string, id: number, input: DraftInput) {
  const row = await findContract(id);
  if (row.status !== "brouillon") throw new DomainError("Un contrat actif se modifie par avenant.");
  if (!input.startDate || !input.endDate || input.endDate < input.startDate) throw new DomainError("La fin doit suivre le début.");
  if (!Number.isInteger(input.rate) || input.rate <= 0) throw new DomainError("Le TJM est obligatoire.");
  await db.update(contract).set({ ...input, consultantId: input.consultantId || null, signedOn: input.signedOn || null }).where(eq(contract.id, id));
  await audit(actorId, "update", `contract:${id}`);
}

/** RG-CTR-03 : conditions d'activation. Toutes les conditions non remplies sont listées. */
export async function activationBlockers(id: number): Promise<string[]> {
  const row = await findContract(id);
  const blockers: string[] = [];
  if (!row.signedOn) blockers.push("Contrat signé non enregistré.");
  if (!row.consultantId) blockers.push("Aucune ressource affectée.");
  else {
    const [person] = await db.select().from(user).where(eq(user.id, row.consultantId));
    if (person && isFreelance(person)) {
      const [terms] = await db.select({ userId: supplier.userId }).from(supplierContract)
        .innerJoin(supplier, eq(supplierContract.supplierId, supplier.id)).where(eq(supplierContract.contractId, id));
      if (terms?.userId !== person.id) blockers.push("Contrat fournisseur manquant pour ce freelance.");
      if (!row.questionnaireOk) blockers.push("Questionnaire de mission non complété (RG-CONF-17).");
      return blockers;
    }
    if (!person?.active || !person.roles.some((r) => r === "SAL" || r === "CSE")) blockers.push("La ressource doit être un salarié actif.");
    // RG-CTR-03 : autorisation de travail à la date de début et dossier complet.
    const permit = await permitError(row.consultantId, row.startDate);
    if (permit) blockers.push(permit);
    const { missing } = await dossierOf(row.consultantId);
    if (missing.length) blockers.push(`Dossier salarié incomplet : ${missing.join(" ")}`);
  }
  if (!row.questionnaireOk) blockers.push("Questionnaire de mission non complété (RG-CONF-17).");
  return blockers;
}

export async function activateContract(actorId: string, id: number) {
  const row = await findContract(id);
  if (row.status !== "brouillon") throw new DomainError("Ce contrat est déjà actif.");
  const blockers = await activationBlockers(id);
  if (blockers.length) throw new DomainError(`Activation refusée. ${blockers.join(" ")}`);
  await db.update(contract).set({ status: "actif" }).where(eq(contract.id, id));
  await audit(actorId, "activate", `contract:${id}`);
}

export type AmendmentInput = { effectiveDate: string; rate: number | null; endDate: string | null; capDays: number | null };

/** D378 : changements cumulables (TJM, prolongation, plafond), créés au statut Prévu. */
export async function createAmendment(actorId: string, contractId: number, input: AmendmentInput, { rateOnly = false } = {}) {
  const row = await findContract(contractId);
  if (row.status !== "actif") throw new DomainError("Un avenant porte sur un contrat actif.");
  if (!input.effectiveDate || input.effectiveDate < row.startDate) throw new DomainError("La date d’effet doit suivre le début du contrat.");
  // RG-CTR-12 : le commercial et le BU ne font que des avenants de TJM.
  if (rateOnly && (!input.rate || input.endDate || input.capDays)) throw new DomainError("Vous ne pouvez créer qu’un avenant de TJM.");
  if (!input.rate && !input.endDate && !input.capDays) throw new DomainError("Indiquez au moins un changement.");
  if ((input.rate ?? 1) <= 0 || (input.capDays ?? 1) <= 0) throw new DomainError("Les montants doivent être positifs.");
  // RG-ETR-03 : pas de prolongation sans titre de séjour valide.
  if (input.endDate && row.consultantId && (await permitError(row.consultantId, today()))) {
    throw new DomainError("Prolongation refusée : titre de séjour non valide.");
  }
  const [{ last }] = await db.select({ last: max(amendment.rank) }).from(amendment).where(eq(amendment.contractId, contractId));
  const rank = (last ?? 0) + 1;
  const [created] = await db.insert(amendment).values({ ...input, contractId, rank, createdBy: actorId }).returning();
  await audit(actorId, "create", `amendment:${created.id}`, { number: amendmentNumber(row.number, rank) });
  return created;
}

export async function signAmendment(actorId: string, id: number) {
  const [row] = await db.update(amendment).set({ status: "signe" }).where(and(eq(amendment.id, id), eq(amendment.status, "prevu"))).returning();
  if (!row) throw new DomainError("Avenant introuvable ou déjà signé.");
  await audit(actorId, "sign", `amendment:${id}`);
}
