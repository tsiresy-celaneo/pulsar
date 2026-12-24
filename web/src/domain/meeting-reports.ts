/** Comptes rendus de réunion (Read AI) rattachés à une société et, si connu, à un besoin ; mails liés (Gmail) d'une société. */
import { and, asc, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { company, contact, meetingReport, need } from "@/db/schema";
import { IntegrationError } from "@/integrations/core";
import { connector } from "@/integrations/runner";
import type { MailThread } from "@/integrations/types";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { assertNeed, type Viewer } from "./scope";

export async function depositMeetingReport(viewer: Viewer, input: { companyId?: number; needId?: number; meetingRef: string }) {
  const meetingRef = input.meetingRef.trim();
  if (!meetingRef) throw new DomainError("La référence de la réunion Read AI est obligatoire.");
  if (meetingRef.length > 100) throw new DomainError("Référence trop longue.");
  let companyId = input.companyId;
  if (input.needId) {
    await assertNeed(viewer, input.needId);
    const [n] = await db.select().from(need).where(eq(need.id, input.needId));
    companyId = n.companyId;
  }
  if (!companyId) throw new DomainError("Rattachez le compte rendu à une société ou à un besoin.");
  const [c] = await db.select().from(company).where(eq(company.id, companyId));
  if (!c) throw new DomainError("Société introuvable.");
  let report;
  try {
    report = await connector("readai", `company:${companyId}`).fetchReport({ meetingRef });
  } catch (error) {
    throw error instanceof IntegrationError ? new DomainError(`Read AI : ${error.message}`) : error;
  }
  const [created] = await db.insert(meetingReport).values({
    companyId, needId: input.needId ?? null, meetingRef, title: report.title, heldAt: report.startedAt, summary: report.summary, actionItems: report.actionItems, createdBy: viewer.id,
  }).onConflictDoNothing().returning();
  if (!created) throw new DomainError("Ce compte rendu est déjà déposé pour cette société.");
  await audit(viewer.id, "create", `meeting_report:${created.id}`, { companyId, needId: input.needId ?? null });
  return created;
}

export const reportsOf = (where: { companyId?: number; needId?: number }) =>
  db.select().from(meetingReport).where(where.needId ? eq(meetingReport.needId, where.needId) : eq(meetingReport.companyId, where.companyId!)).orderBy(desc(meetingReport.id));

/** Mails échangés avec les contacts d'une société. Une panne de Gmail ne casse pas la fiche : le motif est renvoyé. */
export async function linkedMails(companyId: number): Promise<{ threads: (MailThread & { contact: string })[]; error: string }> {
  const people = await db.select().from(contact).where(and(eq(contact.companyId, companyId), isNotNull(contact.email))).orderBy(asc(contact.id)).limit(5);
  const threads: (MailThread & { contact: string })[] = [];
  try {
    for (const p of people) for (const t of await connector("gmail", `company:${companyId}`).listThreads({ contactEmail: p.email!, limit: 3 })) threads.push({ ...t, contact: `${p.firstName} ${p.lastName}` });
  } catch (error) {
    return { threads: [], error: error instanceof IntegrationError ? error.message : "Gmail est indisponible." };
  }
  return { threads: threads.sort((a, b) => b.at.localeCompare(a.at)), error: "" };
}
