/** Implémentations `sim` : déterministes, sans réseau. Elles reprennent les simulateurs de src/sim sans les modifier. */
import { db } from "@/db";
import { email } from "@/db/schema";
import { absences, monthlyEmployerCost } from "@/sim/payfit";
import { emitInvoice } from "@/sim/pennylane";
import { searchSirene } from "@/sim/sirene";
import { IntegrationConfigError } from "./core";
import type { Aircall, Gmail, Insee, Lemlist, Payfit, Pennylane, ReadAi, Resend, ZohoSign } from "./types";

const ok = async () => ({ ok: true as const });
/** Petit hachage stable pour fabriquer des données fictives reproductibles. */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const digits = (s: string) => s.replace(/\D/g, "");

export const simPayfit: Payfit = {
  ping: ok,
  absences,
  monthlyEmployerCost,
  exportVariables: async ({ month, lines }) => ({ reference: `PF-${month}-${String(lines.length).padStart(3, "0")}`, accepted: lines.length }),
};

export const simPennylane: Pennylane = {
  ping: ok,
  emitInvoice,
  registerPayment: async () => ({ reconciled: true }),
  invoiceStatus: async () => ({ status: "emise" }),
};

export const simGmail: Gmail = {
  ping: ok,
  listThreads: async ({ contactEmail, limit = 5 }) => {
    const seed = hash(contactEmail.toLowerCase());
    const subjects = ["Suite à notre échange", "Besoin de renfort Java", "Proposition de rendez-vous", "Re : disponibilités du consultant"];
    return Array.from({ length: Math.min(limit, 2 + (seed % 2)) }, (_, i) => ({
      id: `sim-${seed.toString(16)}-${i}`,
      subject: subjects[(seed + i) % subjects.length],
      at: `2026-11-0${(i % 7) + 1}T09:${String(10 + i * 7).padStart(2, "0")}:00`,
      direction: i % 2 === 0 ? ("recu" as const) : ("envoye" as const),
      snippet: "Message simulé, aucun contenu réel.",
    }));
  },
  send: async ({ idempotencyKey }) => ({ id: `sim-sent-${hash(idempotencyKey).toString(16)}` }),
};

export const simAircall: Aircall = {
  ping: ok,
  listCalls: async ({ phones }) => phones.flatMap((phone) => {
    const seed = hash(digits(phone));
    return Array.from({ length: 1 + (seed % 2) }, (_, i) => ({
      externalId: `AC-${digits(phone)}-${i + 1}`,
      phone,
      startedAt: `2026-11-0${(i % 7) + 2}T1${i}:${String(seed % 50 + 10)}:00`,
      durationSec: 30 + ((seed >> i) % 400),
      direction: "sortant" as const,
      answered: (seed + i) % 3 !== 0,
    }));
  }),
};

export const simReadAi: ReadAi = {
  ping: ok,
  fetchReport: async ({ meetingRef }) => {
    const seed = hash(meetingRef);
    return {
      meetingRef,
      title: `Réunion ${meetingRef}`,
      startedAt: `2026-11-0${(seed % 8) + 1}T14:00:00`,
      summary: "Cadrage du besoin : stack, séniorité attendue, démarrage souhaité et budget discutés avec le client.",
      actionItems: ["Envoyer deux profils sous 48 h", "Confirmer le TJM cible", `Planifier un point de suivi (${seed % 5 + 2} jours)`],
    };
  },
};

const SEQUENCES = [{ id: "seq-dsi", name: "Prospection DSI" }, { id: "seq-achats", name: "Relance achats" }, { id: "seq-reveil", name: "Réveil des anciens clients" }];
export const simLemlist: Lemlist = {
  ping: ok,
  listSequences: async () => SEQUENCES,
  addLeads: async ({ sequenceId, leads }) => {
    if (!SEQUENCES.some((s) => s.id === sequenceId)) throw new IntegrationConfigError("Séquence Lemlist inconnue.");
    const withEmail = leads.filter((l) => l.email);
    return { added: withEmail.length, skipped: leads.length - withEmail.length };
  },
};

export const simZohoSign: ZohoSign = {
  ping: ok,
  sendForSignature: async ({ reference }) => ({ requestId: `ZS-${hash(reference).toString(16).toUpperCase()}` }),
  // Le simulateur « signe » dès la première relève du statut.
  status: async () => ({ status: "signe" }),
};

export const simInsee: Insee = { ping: ok, searchSiren: searchSirene };

export const simResend: Resend = {
  ping: ok,
  send: async ({ recipient, subject, body, link }) => {
    // Sans fournisseur, mieux vaut échouer que laisser croire à un envoi (la boîte simulée est publique : opt-in explicite).
    if (process.env.EMAIL_MODE !== "simulation") throw new IntegrationConfigError("Aucun fournisseur d’email configuré : RESEND_PROVIDER=live avec RESEND_API_KEY, ou EMAIL_MODE=simulation pour la démonstration.");
    const [row] = await db.insert(email).values({ recipient, subject, body, link }).returning({ id: email.id });
    return { id: `sim-${row.id}` };
  },
};
