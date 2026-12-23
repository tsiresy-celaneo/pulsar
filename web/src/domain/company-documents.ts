import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { companyDocument } from "@/db/schema";
import { storeFile } from "@/lib/storage";
import { audit } from "./audit";
import { depositError, expiryOf, standing, type Standing } from "./company-document-rules";
import { today } from "./contracts";
import { DomainError } from "./errors";
import { assertActive, listItems } from "./referentials";
import { getSettings } from "./settings";

export async function depositCompanyDocument(actorId: string, input: { type: string; issuedOn: string; expiresOn: string | null; fileName: string; bytes: Uint8Array }) {
  await assertActive("company_doc_type", input.type, "Type de document inconnu.");
  const settings = await getSettings();
  const expiresOn = expiryOf(input.type, input.issuedOn, input.expiresOn, settings["documents.fiscal_months"]);
  const error = depositError(input.issuedOn, expiresOn, today());
  if (error) throw new DomainError(error);
  const storedName = await storeFile(input.bytes);
  const [created] = await db.insert(companyDocument).values({
    type: input.type, issuedOn: input.issuedOn, expiresOn, fileName: input.fileName.slice(0, 200), storedName, uploadedBy: actorId,
  }).returning();
  await audit(actorId, "deposit", `company_document:${created.id}`, { type: input.type });
  return created;
}

export type CompanyDocumentRow = typeof companyDocument.$inferSelect;
export type CompanyDocumentType = { code: string; label: string; current: (CompanyDocumentRow & { standing: Standing }) | null; history: CompanyDocumentRow[] };

/** Par type : version en vigueur (la dernière déposée), état, et historique des versions précédentes. */
export async function companyDocuments(on = today()): Promise<CompanyDocumentType[]> {
  const [settings, types, rows] = await Promise.all([getSettings(), listItems("company_doc_type"), db.select().from(companyDocument).orderBy(desc(companyDocument.id))]);
  const alertDays = settings["documents.alert_days"];
  // Un type désactivé reste visible tant qu'il a des versions.
  const known = types.filter((t) => t.active || rows.some((r) => r.type === t.code));
  const unknown = [...new Set(rows.map((r) => r.type))].filter((c) => !types.some((t) => t.code === c)).map((code) => ({ code, label: code }));
  return [...known, ...unknown].map((t) => {
    const versions = rows.filter((r) => r.type === t.code);
    const [current, ...history] = versions;
    return { code: t.code, label: t.label, current: current ? { ...current, standing: standing(current.expiresOn, on, alertDays) } : null, history };
  });
}

/** Versions en vigueur périmées ou bientôt périmées (JOB-23, Ma journée). */
export async function companyDocumentAlerts(on = today()) {
  return (await companyDocuments(on)).flatMap((t) => (t.current && t.current.standing !== "valide" ? [{ ...t.current, label: t.label }] : []));
}

export async function companyDocumentFile(id: number) {
  const [row] = await db.select().from(companyDocument).where(eq(companyDocument.id, id));
  return row ?? null;
}
