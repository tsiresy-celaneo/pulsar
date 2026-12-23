import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contact, need } from "@/db/schema";
import { now } from "@/lib/clock";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { LOSS_REASONS } from "./pipeline";
import { assertActive } from "./referentials";

export type NeedInput = {
  title: string; companyId: number; contactId: number; receivedAt: Date; channel: string;
  description?: string; targetRate: number; months: number; positions: number; exclusive?: boolean;
};

const positive = (n: number) => Number.isInteger(n) && n > 0;

export async function createNeed(actorId: string, input: NeedInput) {
  const title = input.title.trim();
  if (!title) throw new DomainError("L’intitulé est obligatoire.");
  if (!positive(input.targetRate)) throw new DomainError("Le TJM visé est obligatoire.");
  if (!positive(input.months) || !positive(input.positions)) throw new DomainError("Durée et nombre de postes doivent être positifs.");
  await assertActive("need_channel", input.channel, "Canal inconnu.");
  if (Number.isNaN(input.receivedAt.getTime()) || input.receivedAt > now()) throw new DomainError("La date de réception ne peut pas être dans le futur.");
  // D287 : société et contact viennent du CRM, le contact appartient à la société.
  const [person] = await db.select().from(contact).where(eq(contact.id, input.contactId));
  if (!person || person.companyId !== input.companyId) throw new DomainError("Choisissez un contact de cette société.");
  const [created] = await db.insert(need).values({ ...input, title, ownerId: actorId }).returning();
  await audit(actorId, "create", `need:${created.id}`, { title });
  return created;
}

async function openNeed(id: number) {
  const [row] = await db.select().from(need).where(eq(need.id, id));
  if (!row) throw new DomainError("Besoin introuvable.");
  return row;
}

export async function qualifyNeed(actorId: string, id: number) {
  const row = await openNeed(id);
  if (row.manualStage !== "recu") throw new DomainError("Ce besoin n’est plus à qualifier.");
  await db.update(need).set({ manualStage: "qualifie" }).where(eq(need.id, id));
  await audit(actorId, "qualify", `need:${id}`);
}

/** D280 : motif obligatoire pour un besoin perdu. */
export async function loseNeed(actorId: string, id: number, reason: string) {
  if (!(LOSS_REASONS as readonly string[]).includes(reason)) throw new DomainError("Le motif de perte est obligatoire.");
  await openNeed(id);
  await db.update(need).set({ manualStage: "perdu", lossReason: reason }).where(eq(need.id, id));
  await audit(actorId, "lose", `need:${id}`, { reason });
}

export const needRef = (id: number) => `BES-${String(id).padStart(4, "0")}`;
