/** Contrat de chaque connecteur : le métier ne dépend que de ces interfaces, jamais d'un fournisseur. */
import type { ServiceName } from "./core";

type Ping = { ping(): Promise<{ ok: true }> };

export type PayfitLine = { email: string; name: string; vouchers: number; expensesCents: number; commissionCents: number };
export interface Payfit extends Ping {
  /** Absences du mois : 1 = journée, 0,5 = demi-journée, par date. */
  absences(email: string, month: string): Promise<Record<string, number>>;
  /** Coût employeur mensuel, en euros (RG-COUT-01). */
  monthlyEmployerCost(email: string): Promise<number>;
  /** Export des éléments variables de paie d'un mois. */
  exportVariables(input: { month: string; lines: PayfitLine[]; idempotencyKey: string }): Promise<{ reference: string; accepted: number }>;
}

export type PennylaneInvoice = { number: string; issuedOn: string; dueOn: string };
export interface Pennylane extends Ping {
  emitInvoice(input: { milestoneId: number; dealCode: string; on: string; paymentDays: number }): Promise<PennylaneInvoice>;
  /** Encaissement d'une facture : renvoie si le rapprochement bancaire l'a retrouvée. */
  registerPayment(input: { number: string; paidOn: string; amountCents: number; idempotencyKey: string }): Promise<{ reconciled: boolean }>;
  invoiceStatus(input: { number: string }): Promise<{ status: "emise" | "reglee" | "inconnue"; paidOn?: string }>;
}

export type MailThread = { id: string; subject: string; at: string; direction: "recu" | "envoye"; snippet: string };
export interface Gmail extends Ping {
  listThreads(input: { contactEmail: string; limit?: number }): Promise<MailThread[]>;
  send(input: { to: string; subject: string; body: string; idempotencyKey: string }): Promise<{ id: string }>;
}

export type AircallCall = { externalId: string; phone: string; startedAt: string; durationSec: number; direction: "sortant" | "entrant"; answered: boolean };
export interface Aircall extends Ping {
  /** Appels (sortants et entrants) pour des numéros donnés, au format normalisé (chiffres, éventuel +). */
  listCalls(input: { phones: string[]; since?: string }): Promise<AircallCall[]>;
}

export type MeetingReport = { meetingRef: string; title: string; startedAt: string; summary: string; actionItems: string[] };
export interface ReadAi extends Ping {
  fetchReport(input: { meetingRef: string }): Promise<MeetingReport>;
}

export type LemlistSequence = { id: string; name: string };
export type LemlistLead = { email: string; firstName: string; lastName: string; companyName: string };
export interface Lemlist extends Ping {
  listSequences(): Promise<LemlistSequence[]>;
  addLeads(input: { sequenceId: string; leads: LemlistLead[] }): Promise<{ added: number; skipped: number }>;
}

export type SignatureStatus = "envoye" | "signe" | "refuse" | "expire";
export interface ZohoSign extends Ping {
  sendForSignature(input: { documentName: string; signerName: string; signerEmail: string; reference: string; idempotencyKey: string }): Promise<{ requestId: string }>;
  status(input: { requestId: string }): Promise<{ status: SignatureStatus }>;
}

export type SireneCompany = { siren: string; name: string; city: string };
export interface Insee extends Ping {
  searchSiren(query: string): Promise<SireneCompany[]>;
}

export type OutgoingMail = { recipient: string; subject: string; body: string; link: string; idempotencyKey: string };
export interface Resend extends Ping {
  send(mail: OutgoingMail): Promise<{ id: string }>;
}

export type Connectors = { payfit: Payfit; pennylane: Pennylane; gmail: Gmail; aircall: Aircall; readai: ReadAi; lemlist: Lemlist; zohosign: ZohoSign; insee: Insee; resend: Resend };
export type Connector<S extends ServiceName> = Connectors[S];

/** Lectures fréquentes (boucles de calcul) : seules leurs erreurs sont journalisées. */
export const QUIET_OPERATIONS: Partial<Record<ServiceName, string[]>> = { payfit: ["absences", "monthlyEmployerCost"] };
