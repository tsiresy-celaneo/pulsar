/** Journal d'appels de la prospection (Aircall) et ajout d'une liste à une séquence Lemlist. */
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { aircallCall, lemlistPush } from "@/db/schema";
import { IntegrationError } from "@/integrations/core";
import { connector } from "@/integrations/runner";
import { audit } from "./audit";
import { normalizePhone } from "./call-rules";
import { DomainError } from "./errors";
import { listDetail } from "./prospecting";
import type { Viewer } from "./scope";

const readable = (service: string, error: unknown) => (error instanceof IntegrationError ? new DomainError(`${service} : ${error.message}`) : error);
/** Numéro national (0612345678) au format international attendu par les téléphonies. */
const international = (phone: string) => (phone.startsWith("0") ? `+33${phone.slice(1)}` : phone);

/** Importe les appels Aircall des numéros de la liste ; un appel déjà importé (identifiant Aircall) n'est jamais doublé. */
export async function importAircallCalls(viewer: Viewer, listId: number) {
  const list = await listDetail(viewer, listId);
  if (!list) throw new DomainError("Liste introuvable.");
  const byPhone = new Map(list.prospects.map((p) => [normalizePhone(p.phone), p.id]));
  let calls;
  try {
    calls = await connector("aircall", `call_list:${listId}`).listCalls({ phones: [...byPhone.keys()].map(international) });
  } catch (error) {
    throw readable("Aircall", error);
  }
  const rows = calls.flatMap((c) => {
    const prospectId = byPhone.get(normalizePhone(c.phone));
    return prospectId ? [{ prospectId, externalId: c.externalId, startedAt: c.startedAt, durationSec: c.durationSec, direction: c.direction, answered: c.answered }] : [];
  });
  const inserted = rows.length ? await db.insert(aircallCall).values(rows).onConflictDoNothing().returning({ id: aircallCall.id }) : [];
  await audit(viewer.id, "import_calls", `call_list:${listId}`, { imported: inserted.length });
  return { imported: inserted.length, known: rows.length - inserted.length };
}

export async function callJournal(viewer: Viewer, listId: number) {
  const list = await listDetail(viewer, listId);
  if (!list) return [];
  const ids = list.prospects.map((p) => p.id);
  if (!ids.length) return [];
  const names = new Map(list.prospects.map((p) => [p.id, `${p.firstName} ${p.lastName}`]));
  const rows = await db.select().from(aircallCall).where(inArray(aircallCall.prospectId, ids)).orderBy(desc(aircallCall.startedAt), asc(aircallCall.id));
  return rows.map((r) => ({ ...r, prospect: names.get(r.prospectId) ?? "—" }));
}

/** Séquences proposées ; une indisponibilité de Lemlist n'empêche pas d'afficher la liste. */
export async function lemlistSequences() {
  try {
    return { sequences: await connector("lemlist").listSequences(), error: "" };
  } catch (error) {
    return { sequences: [], error: error instanceof IntegrationError ? error.message : "Lemlist est indisponible." };
  }
}

/** Ajoute à une séquence Lemlist les prospects de la liste qui ont un email. */
export async function pushListToSequence(viewer: Viewer, listId: number, sequenceId: string) {
  const list = await listDetail(viewer, listId);
  if (!list) throw new DomainError("Liste introuvable.");
  const leads = list.prospects.filter((p) => p.email).map((p) => ({ email: p.email!, firstName: p.firstName, lastName: p.lastName, companyName: p.companyName }));
  if (!leads.length) throw new DomainError("Aucun prospect de cette liste n’a d’email : Lemlist en a besoin.");
  try {
    const sequence = (await connector("lemlist", `call_list:${listId}`).listSequences()).find((s) => s.id === sequenceId);
    if (!sequence) throw new DomainError("Choisissez une séquence Lemlist.");
    const { added, skipped } = await connector("lemlist", `call_list:${listId}`).addLeads({ sequenceId, leads });
    await db.insert(lemlistPush).values({ listId, sequenceId, sequenceName: sequence.name, added, skipped: skipped + (list.prospects.length - leads.length), createdBy: viewer.id });
    await audit(viewer.id, "lemlist_push", `call_list:${listId}`, { sequence: sequence.name, added });
    return { added, sequence: sequence.name };
  } catch (error) {
    throw readable("Lemlist", error);
  }
}

export const lemlistPushes = (listId: number) => db.select().from(lemlistPush).where(eq(lemlistPush.listId, listId)).orderBy(desc(lemlistPush.id));
