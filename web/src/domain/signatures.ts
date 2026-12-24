/** Envoi d'un contrat ou d'un avenant en signature électronique (Zoho Sign) et suivi de son état. */
import { randomUUID } from "node:crypto";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { amendment, contract, integrationOutbox, signatureRequest } from "@/db/schema";
import { IntegrationError } from "@/integrations/core";
import { deferred, resendOutbox } from "@/integrations/outbox";
import "@/integrations/handlers";
import { connector } from "@/integrations/runner";
import { audit } from "./audit";
import { amendmentNumber } from "./contract-terms";
import { DomainError } from "./errors";
import { assertContract, type Viewer } from "./scope";

export const SIGNATURE_LABELS: Record<string, string> = { a_envoyer: "Envoi en attente", envoye: "Envoyé", signe: "Signé", refuse: "Refusé", expire: "Expiré" };
const OPEN = ["a_envoyer", "envoye"];

const lisible = (error: unknown) => {
  if (error instanceof IntegrationError) return new DomainError(`Zoho Sign : ${error.message}`);
  return error;
};

export async function sendForSignature(viewer: Viewer, input: { contractId: number; amendmentId?: number | null; signerName: string; signerEmail: string }) {
  await assertContract(viewer, input.contractId);
  const signerName = input.signerName.trim();
  const signerEmail = input.signerEmail.trim().toLowerCase();
  if (!signerName) throw new DomainError("Le nom du signataire est obligatoire.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signerEmail)) throw new DomainError("Email du signataire invalide.");
  const [c] = await db.select().from(contract).where(eq(contract.id, input.contractId));
  let documentName = `Contrat de mission ${c.number}`;
  if (input.amendmentId) {
    const [a] = await db.select().from(amendment).where(and(eq(amendment.id, input.amendmentId), eq(amendment.contractId, c.id)));
    if (!a) throw new DomainError("Avenant introuvable.");
    if (a.status === "signe") throw new DomainError("Cet avenant est déjà signé.");
    documentName = `Avenant ${amendmentNumber(c.number, a.rank)}`;
  } else if (c.status === "brouillon" && c.signedOn) {
    throw new DomainError("Ce contrat est déjà signé.");
  }
  const target = input.amendmentId ? eq(signatureRequest.amendmentId, input.amendmentId) : and(eq(signatureRequest.contractId, c.id), eq(signatureRequest.documentName, documentName));
  const [pending] = await db.select().from(signatureRequest).where(and(target, inArray(signatureRequest.status, OPEN)));
  if (pending) throw new DomainError("Une demande de signature est déjà en cours pour ce document.");

  const idempotencyKey = randomUUID();
  const [row] = await db.insert(signatureRequest).values({
    contractId: c.id, amendmentId: input.amendmentId ?? null, documentName, signerName, signerEmail, idempotencyKey, createdBy: viewer.id,
  }).returning();
  const payload = { signatureId: row.id, documentName, signerName, signerEmail, reference: c.number };
  try {
    const out = await deferred("zohosign", "sendForSignature", { payload, key: idempotencyKey, ref: `contract:${c.id}`, actorId: viewer.id }, async (key) => {
      const { requestId } = await connector("zohosign", `contract:${c.id}`).sendForSignature({ documentName, signerName, signerEmail, reference: c.number, idempotencyKey: key });
      await db.update(signatureRequest).set({ requestId, status: "envoye", updatedAt: new Date() }).where(eq(signatureRequest.id, row.id));
    });
    await audit(viewer.id, "signature_request", `signature:${row.id}`, { document: documentName, sent: out.sent });
    return { id: row.id, sent: out.sent };
  } catch (error) {
    // Clé absente : rien n'est parti, la demande ne doit pas rester en attente.
    await db.delete(signatureRequest).where(eq(signatureRequest.id, row.id));
    throw lisible(error);
  }
}

/** Relève l'état chez Zoho Sign et le dépose dans Pulsar. */
export async function refreshSignature(viewer: Viewer, id: number) {
  const [row] = await db.select().from(signatureRequest).where(eq(signatureRequest.id, id));
  if (!row) throw new DomainError("Demande de signature introuvable.");
  await assertContract(viewer, row.contractId);
  if (!row.requestId) throw new DomainError("L’envoi est en attente : renvoyez-le d’abord.");
  if (row.status !== "envoye") return;
  try {
    const { status } = await connector("zohosign", `contract:${row.contractId}`).status({ requestId: row.requestId });
    if (status !== row.status) {
      await db.update(signatureRequest).set({ status, updatedAt: new Date() }).where(eq(signatureRequest.id, id));
      await audit(viewer.id, "signature_status", `signature:${id}`, { status });
    }
  } catch (error) {
    throw lisible(error);
  }
}

/** Renvoie un envoi resté en attente (Zoho Sign indisponible au moment de la demande). */
export async function resendSignature(viewer: Viewer, id: number) {
  const [row] = await db.select().from(signatureRequest).where(eq(signatureRequest.id, id));
  if (!row) throw new DomainError("Demande de signature introuvable.");
  await assertContract(viewer, row.contractId);
  if (row.status !== "a_envoyer") throw new DomainError("Cette demande n’est pas en attente d’envoi.");
  const [parked] = await db.select().from(integrationOutbox).where(eq(integrationOutbox.idempotencyKey, row.idempotencyKey));
  if (!parked) throw new DomainError("Aucun envoi en attente pour cette demande.");
  await resendOutbox(viewer.id, parked.id);
}

export const signaturesOf = (contractId: number) =>
  db.select().from(signatureRequest).where(eq(signatureRequest.contractId, contractId)).orderBy(asc(signatureRequest.id));
