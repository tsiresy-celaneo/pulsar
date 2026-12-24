/**
 * Implémentations `live` : clients HTTP réels (fetch), une fonction par opération. Jamais appelées par les tests (fetch simulé seulement).
 * La clé est lue dans l'environnement au moment de l'appel ; absente, l'erreur est explicite (aucun repli sur le simulateur).
 * Les chemins et formats suivent la documentation publique de chaque éditeur : à recouper avec le compte réel à la remise des clés.
 * URL de base surchargeable par `<SERVICE>_API_URL` (sandbox, proxy).
 */
import { apiKeyOf, IntegrationConfigError, IntegrationHttpError, type ServiceName } from "./core";
import { liveRequest, type HttpOptions, type LiveRequest } from "./http";
import type { Aircall, AircallCall, Gmail, Insee, Lemlist, MailThread, MeetingReport, Payfit, Pennylane, ReadAi, Resend, SignatureStatus, ZohoSign } from "./types";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- réponses de tiers, validées champ par champ

const bearer = (service: ServiceName) => ({ authorization: `Bearer ${apiKeyOf(service)}` });
const basic = (user: string, password: string) => ({ authorization: `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}` });
const need = (name: string, hint: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new IntegrationConfigError(`${name} est absente (${hint}).`);
  return value;
};

/** Surcharge pour les tests : fetch simulé et attentes nulles. */
export const liveOptions: HttpOptions = {};
const send = <T = Json>(service: ServiceName, base: string, headers: Record<string, string>, req: LiveRequest) =>
  liveRequest<T>(service, base, { ...req, headers: { ...headers, ...req.headers } }, liveOptions);

// ---- PayFit ----
const PAYFIT = "https://partners-api.payfit.com";
const payfitCompany = () => `/companies/${encodeURIComponent(need("PAYFIT_COMPANY_ID", "identifiant de la société dans PayFit"))}`;

export const livePayfit: Payfit = {
  ping: async () => { await send("payfit", PAYFIT, bearer("payfit"), { path: payfitCompany() }); return { ok: true }; },
  absences: async (email, month) => {
    const res = await send<Json>("payfit", PAYFIT, bearer("payfit"), { path: `${payfitCompany()}/absences`, query: { email, from: `${month}-01`, to: `${month}-31` } });
    const out: Record<string, number> = {};
    for (const a of res.absences ?? []) out[String(a.date)] = a.halfDay ? 0.5 : 1;
    return out;
  },
  monthlyEmployerCost: async (email) => {
    const res = await send<Json>("payfit", PAYFIT, bearer("payfit"), { path: `${payfitCompany()}/employer-costs`, query: { email } });
    return Number(res.monthlyCost);
  },
  exportVariables: async ({ month, lines, idempotencyKey }) => {
    const res = await send<Json>("payfit", PAYFIT, bearer("payfit"), { method: "POST", path: `${payfitCompany()}/variable-elements`, idempotencyKey, body: { month, lines } });
    return { reference: String(res.reference ?? res.id), accepted: Number(res.accepted ?? lines.length) };
  },
};

// ---- Pennylane ----
const PENNYLANE = "https://app.pennylane.com/api/external/v2";
export const livePennylane: Pennylane = {
  ping: async () => { await send("pennylane", PENNYLANE, bearer("pennylane"), { path: "/me" }); return { ok: true }; },
  emitInvoice: async ({ milestoneId, dealCode, on, paymentDays }) => {
    const res = await send<Json>("pennylane", PENNYLANE, bearer("pennylane"), {
      method: "POST", path: "/customer_invoices", idempotencyKey: `milestone-${milestoneId}`,
      body: { external_reference: `${dealCode}-${milestoneId}`, date: on, deadline: addDays(on, paymentDays) },
    });
    return { number: String(res.invoice_number), issuedOn: String(res.date ?? on), dueOn: String(res.deadline ?? addDays(on, paymentDays)) };
  },
  registerPayment: async ({ number, paidOn, amountCents, idempotencyKey }) => {
    const res = await send<Json>("pennylane", PENNYLANE, bearer("pennylane"), {
      method: "POST", path: `/customer_invoices/${encodeURIComponent(number)}/payments`, idempotencyKey,
      body: { date: paidOn, amount: (amountCents / 100).toFixed(2) },
    });
    return { reconciled: !!(res.reconciled ?? res.matched) };
  },
  invoiceStatus: async ({ number }) => {
    try {
      const res = await send<Json>("pennylane", PENNYLANE, bearer("pennylane"), { path: `/customer_invoices/${encodeURIComponent(number)}` });
      return res.paid ? { status: "reglee", paidOn: res.paid_on ? String(res.paid_on) : undefined } : { status: "emise" };
    } catch (error) {
      if (error instanceof IntegrationHttpError && error.status === 404) return { status: "inconnue" };
      throw error;
    }
  },
};
const addDays = (day: string, days: number) => new Date(new Date(`${day}T00:00:00Z`).getTime() + days * 86_400_000).toISOString().slice(0, 10);

// ---- Gmail (jeton OAuth d'accès dans GMAIL_API_KEY) ----
const GMAIL = "https://gmail.googleapis.com/gmail/v1/users/me";
const header = (message: Json, name: string): string => String((message.payload?.headers ?? []).find((h: Json) => String(h.name).toLowerCase() === name)?.value ?? "");
export const liveGmail: Gmail = {
  ping: async () => { await send("gmail", GMAIL, bearer("gmail"), { path: "/profile" }); return { ok: true }; },
  listThreads: async ({ contactEmail, limit = 5 }) => {
    const list = await send<Json>("gmail", GMAIL, bearer("gmail"), { path: "/messages", query: { q: `from:${contactEmail} OR to:${contactEmail}`, maxResults: limit } });
    const threads: MailThread[] = [];
    for (const ref of (list.messages ?? []).slice(0, limit)) {
      const m = await send<Json>("gmail", GMAIL, bearer("gmail"), { path: `/messages/${encodeURIComponent(ref.id)}`, query: { format: "metadata" } });
      threads.push({
        id: String(m.id), subject: header(m, "subject"), at: new Date(Number(m.internalDate)).toISOString(),
        direction: header(m, "from").toLowerCase().includes(contactEmail.toLowerCase()) ? "recu" : "envoye", snippet: String(m.snippet ?? ""),
      });
    }
    return threads;
  },
  send: async ({ to, subject, body, idempotencyKey }) => {
    const mime = [`To: ${to}`, `Subject: =?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`, "Content-Type: text/plain; charset=UTF-8", "", body].join("\r\n");
    const res = await send<Json>("gmail", GMAIL, bearer("gmail"), { method: "POST", path: "/messages/send", idempotencyKey, body: { raw: Buffer.from(mime).toString("base64url") } });
    return { id: String(res.id) };
  },
};

// ---- Aircall (AIRCALL_API_KEY = « api_id:api_token ») ----
const AIRCALL = "https://api.aircall.io/v1";
const aircallAuth = () => {
  const [id, token] = apiKeyOf("aircall").split(":");
  if (!id || !token) throw new IntegrationConfigError("AIRCALL_API_KEY doit avoir la forme « api_id:api_token ».");
  return basic(id, token);
};
export const liveAircall: Aircall = {
  ping: async () => { await send("aircall", AIRCALL, aircallAuth(), { path: "/ping" }); return { ok: true }; },
  listCalls: async ({ phones, since }) => {
    const wanted = new Set(phones.map((p) => p.replace(/[^\d+]/g, "")));
    const res = await send<Json>("aircall", AIRCALL, aircallAuth(), { path: "/calls", query: { per_page: 50, order: "desc", from: since ? Math.floor(new Date(since).getTime() / 1000) : undefined } });
    const calls: AircallCall[] = [];
    for (const c of res.calls ?? []) {
      const phone = String(c.raw_digits ?? "").replace(/[^\d+]/g, "");
      if (wanted.has(phone)) calls.push({ externalId: String(c.id), phone, startedAt: new Date(Number(c.started_at) * 1000).toISOString(), durationSec: Number(c.duration ?? 0), direction: c.direction === "inbound" ? "entrant" : "sortant", answered: !!c.answered_at });
    }
    return calls;
  },
};

// ---- Read AI ----
const READAI = "https://api.read.ai/v1";
export const liveReadAi: ReadAi = {
  ping: async () => { await send("readai", READAI, bearer("readai"), { path: "/meetings", query: { limit: 1 } }); return { ok: true }; },
  fetchReport: async ({ meetingRef }): Promise<MeetingReport> => {
    const m = await send<Json>("readai", READAI, bearer("readai"), { path: `/meetings/${encodeURIComponent(meetingRef)}` });
    return { meetingRef, title: String(m.title ?? meetingRef), startedAt: String(m.start_time ?? ""), summary: String(m.summary ?? ""), actionItems: (m.action_items ?? []).map((a: Json | string) => String(typeof a === "string" ? a : a.text)) };
  },
};

// ---- Lemlist (authentification Basic : mot de passe = clé) ----
const LEMLIST = "https://api.lemlist.com/api";
const lemlistAuth = () => basic("", apiKeyOf("lemlist"));
export const liveLemlist: Lemlist = {
  ping: async () => { await send("lemlist", LEMLIST, lemlistAuth(), { path: "/team" }); return { ok: true }; },
  listSequences: async () => {
    const res = await send<Json[]>("lemlist", LEMLIST, lemlistAuth(), { path: "/campaigns" });
    return res.map((c) => ({ id: String(c._id), name: String(c.name) }));
  },
  addLeads: async ({ sequenceId, leads }) => {
    let added = 0;
    for (const l of leads.filter((x) => x.email)) {
      await send("lemlist", LEMLIST, lemlistAuth(), { method: "POST", path: `/campaigns/${encodeURIComponent(sequenceId)}/leads/${encodeURIComponent(l.email)}`, body: { firstName: l.firstName, lastName: l.lastName, companyName: l.companyName } });
      added += 1;
    }
    return { added, skipped: leads.length - added };
  },
};

// ---- Zoho Sign (jeton OAuth d'accès dans ZOHOSIGN_API_KEY ; ZOHOSIGN_API_URL pour un autre centre de données) ----
const ZOHO = "https://sign.zoho.eu/api/v1";
const zoho = (): Record<string, string> => ({ authorization: `Zoho-oauthtoken ${apiKeyOf("zohosign")}` });
const ZOHO_STATUS: Record<string, SignatureStatus> = { inprogress: "envoye", completed: "signe", declined: "refuse", expired: "expire", recalled: "refuse" };
export const liveZohoSign: ZohoSign = {
  ping: async () => { await send("zohosign", ZOHO, zoho(), { path: "/requests", query: { data: JSON.stringify({ page_context: { row_count: 1 } }) } }); return { ok: true }; },
  sendForSignature: async ({ documentName, signerName, signerEmail, reference, idempotencyKey }) => {
    const res = await send<Json>("zohosign", ZOHO, zoho(), {
      method: "POST", path: "/requests", idempotencyKey,
      body: { requests: { request_name: documentName, description: reference, actions: [{ action_type: "SIGN", recipient_name: signerName, recipient_email: signerEmail }] } },
    });
    return { requestId: String(res.requests?.request_id ?? res.request_id) };
  },
  status: async ({ requestId }) => {
    const res = await send<Json>("zohosign", ZOHO, zoho(), { path: `/requests/${encodeURIComponent(requestId)}` });
    return { status: ZOHO_STATUS[String(res.requests?.request_status ?? "").toLowerCase()] ?? "envoye" };
  },
};

// ---- INSEE (Sirene, clé d'intégration) ----
const INSEE = "https://api.insee.fr/api-sirene/3.11";
const inseeAuth = () => ({ "x-insee-api-key-integration": apiKeyOf("insee") });
export const liveInsee: Insee = {
  ping: async () => { await send("insee", INSEE, inseeAuth(), { path: "/informations" }); return { ok: true }; },
  searchSiren: async (query) => {
    const q = query.trim();
    if (q.length < 3) return [];
    const siren = q.replace(/\s/g, "");
    const filter = /^\d{9}$/.test(siren) ? `siren:${siren}` : `denominationUniteLegale:"${q.replace(/["\\]/g, "")}"`;
    const res = await send<Json>("insee", INSEE, inseeAuth(), { path: "/siren", query: { q: filter, nombre: 10 } });
    return (res.unitesLegales ?? []).map((u: Json) => {
      const period = (u.periodesUniteLegale ?? [])[0] ?? {};
      return { siren: String(u.siren), name: String(period.denominationUniteLegale ?? period.nomUniteLegale ?? u.siren), city: "" };
    });
  },
};

// ---- Resend ----
const RESEND = "https://api.resend.com";
export const liveResend: Resend = {
  ping: async () => { await send("resend", RESEND, bearer("resend"), { path: "/domains" }); return { ok: true }; },
  send: async ({ recipient, subject, body, link, idempotencyKey }) => {
    const res = await send<Json>("resend", RESEND, bearer("resend"), {
      method: "POST", path: "/emails", idempotencyKey,
      body: { from: need("RESEND_FROM", "adresse d’expédition, ex. « Pulsar <noreply@votre-domaine> »"), to: [recipient], subject, text: link ? `${body}\n\n${link}` : body },
    });
    return { id: String(res.id) };
  },
};
