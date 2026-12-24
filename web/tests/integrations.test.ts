import { afterEach, describe, expect, it, vi } from "vitest";
import { Circuit } from "@/integrations/circuit";
import { apiKeyOf, hasKey, IntegrationCircuitOpenError, IntegrationConfigError, IntegrationHttpError, providerOf, SERVICES } from "@/integrations/core";
import { liveRequest } from "@/integrations/http";
import { liveAircall, liveGmail, liveInsee, liveLemlist, liveOptions, livePayfit, livePennylane, liveReadAi, liveResend, liveZohoSign } from "@/integrations/live";
import { implementationOf } from "@/integrations/registry";
import { sign, verifySignature } from "@/integrations/signature";
import { simAircall, simGmail, simInsee, simLemlist, simPayfit, simReadAi, simZohoSign } from "@/integrations/sim";

const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const fast = { retryDelayMs: 0, timeoutMs: 500 };

afterEach(() => {
  for (const s of SERVICES) for (const suffix of ["PROVIDER", "API_KEY", "DOWN", "API_URL"]) delete process.env[`${s.toUpperCase()}_${suffix}`];
  delete process.env.PAYFIT_COMPANY_ID;
  delete process.env.RESEND_FROM;
  for (const k of Object.keys(liveOptions)) delete liveOptions[k as keyof typeof liveOptions];
  vi.restoreAllMocks();
});

describe("sélection du fournisseur", () => {
  it("is simulated by default, for every service", () => {
    for (const s of SERVICES) expect(providerOf(s, {})).toBe("sim");
  });
  it("switches to live with <SERVICE>_PROVIDER=live and rejects any other value", () => {
    expect(providerOf("payfit", { PAYFIT_PROVIDER: "live" })).toBe("live");
    expect(providerOf("zohosign", { ZOHOSIGN_PROVIDER: "SIM" })).toBe("sim");
    expect(() => providerOf("lemlist", { LEMLIST_PROVIDER: "prod" })).toThrow(IntegrationConfigError);
  });
  it("fails explicitly when live has no key, never falling back to the simulator", () => {
    process.env.PENNYLANE_PROVIDER = "live";
    expect(() => implementationOf("pennylane")).toThrow(/PENNYLANE_API_KEY est absente/);
    expect(() => apiKeyOf("pennylane", { PENNYLANE_API_KEY: "  " })).toThrow(IntegrationConfigError);
    process.env.PENNYLANE_API_KEY = "secret-key-123";
    expect(implementationOf("pennylane")).toBe(livePennylane);
    expect(hasKey("pennylane")).toBe(true);
  });
  it("returns the simulator by default and keeps the existing simulators intact", async () => {
    expect(await implementationOf("insee").searchSiren("helios")).toEqual([{ siren: "380129866", name: "Groupe Hélios", city: "Lyon" }]);
    expect(await simPayfit.absences("lea.moreau@celaneo.test", "2026-10")).toEqual({ "2026-10-14": 1, "2026-10-23": 0.5 });
    expect(await simPayfit.monthlyEmployerCost("lea.moreau@celaneo.test")).toBe(6200);
  });
  it("simulates an outage on demand with <SERVICE>_DOWN=1", async () => {
    process.env.INSEE_DOWN = "1";
    await expect(implementationOf("insee").ping()).rejects.toThrow(/indisponible/);
    delete process.env.INSEE_DOWN;
    await expect(implementationOf("insee").ping()).resolves.toEqual({ ok: true });
  });
});

describe("implémentations sim déterministes", () => {
  it("gives the same answer twice", async () => {
    const a = await simAircall.listCalls({ phones: ["+33612345678"] });
    expect(a.length).toBeGreaterThan(0);
    expect(await simAircall.listCalls({ phones: ["+33612345678"] })).toEqual(a);
    expect(await simGmail.listThreads({ contactEmail: "a@b.test" })).toEqual(await simGmail.listThreads({ contactEmail: "a@b.test" }));
    expect(await simReadAi.fetchReport({ meetingRef: "R-1" })).toEqual(await simReadAi.fetchReport({ meetingRef: "R-1" }));
    expect((await simZohoSign.sendForSignature({ documentName: "d", signerName: "n", signerEmail: "e@e.test", reference: "CM-1", idempotencyKey: "k" })).requestId)
      .toBe((await simZohoSign.sendForSignature({ documentName: "d", signerName: "n", signerEmail: "e@e.test", reference: "CM-1", idempotencyKey: "other" })).requestId);
    expect(await simZohoSign.status({ requestId: "ZS-1" })).toEqual({ status: "signe" });
  });
  it("skips Lemlist leads without email and refuses an unknown sequence", async () => {
    const lead = (email: string) => ({ email, firstName: "A", lastName: "B", companyName: "C" });
    expect(await simLemlist.addLeads({ sequenceId: "seq-dsi", leads: [lead("a@b.test"), lead("")] })).toEqual({ added: 1, skipped: 1 });
    await expect(simLemlist.addLeads({ sequenceId: "nope", leads: [] })).rejects.toThrow("inconnue");
    expect(await simInsee.searchSiren("ab")).toEqual([]);
  });
});

describe("signature HMAC", () => {
  const body = JSON.stringify({ id: "evt-1", type: "request.completed" });
  it("accepts the right signature, with or without the sha256= prefix", () => {
    const sig = sign("topsecret", body);
    expect(verifySignature("topsecret", body, sig)).toBe(true);
    expect(verifySignature("topsecret", body, `sha256=${sig.toUpperCase()}`)).toBe(true);
  });
  it("refuses a wrong secret, a tampered body, a missing header and an empty secret", () => {
    const sig = sign("topsecret", body);
    expect(verifySignature("autre", body, sig)).toBe(false);
    expect(verifySignature("topsecret", `${body} `, sig)).toBe(false);
    expect(verifySignature("topsecret", body, undefined)).toBe(false);
    expect(verifySignature("topsecret", body, "abc")).toBe(false);
    expect(verifySignature("", body, sig)).toBe(false);
  });
});

describe("circuit simple", () => {
  it("opens after the threshold, lets one trial through after the cooldown, then closes on success", () => {
    let now = 0;
    const c = new Circuit(3, 1000, () => now);
    for (let i = 0; i < 2; i++) { c.before("insee"); c.failure("insee"); }
    c.before("insee");
    c.failure("insee");
    expect(c.isOpen("insee")).toBe(true);
    expect(() => c.before("insee")).toThrow(IntegrationCircuitOpenError);
    expect(() => c.before("payfit")).not.toThrow();
    now = 1500;
    c.before("insee"); // essai
    expect(() => c.before("insee")).toThrow(IntegrationCircuitOpenError); // un seul essai à la fois
    c.success("insee");
    expect(c.isOpen("insee")).toBe(false);
    expect(() => c.before("insee")).not.toThrow();
  });
});

describe("client HTTP réel (fetch simulé)", () => {
  it("retries a 503 with the same idempotency key, then succeeds", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({}, 503)).mockResolvedValueOnce(jsonResponse({}, 502)).mockResolvedValueOnce(jsonResponse({ ok: 1 }));
    const out = await liveRequest("resend", "https://api.test", { method: "POST", path: "/emails", body: { a: 1 }, idempotencyKey: "key-1" }, { ...fast, retries: 2, fetchImpl });
    expect(out).toEqual({ ok: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    const keys = fetchImpl.mock.calls.map(([, init]) => (init!.headers as Record<string, string>)["idempotency-key"]);
    expect(keys).toEqual(["key-1", "key-1", "key-1"]);
  });
  it("bounds the retries and reports the attempts without leaking the response body", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(async () => new Response("secret-body jean@dupont.fr", { status: 500 }));
    const error = (await liveRequest("gmail", "https://api.test", { path: "/x" }, { ...fast, retries: 2, fetchImpl }).catch((e) => e)) as IntegrationHttpError;
    expect(error).toBeInstanceOf(IntegrationHttpError);
    expect(error.attempts).toBe(3);
    expect(error.message).toBe("HTTP 500");
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
  it("does not retry a definitive 4xx", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({}, 422));
    await expect(liveRequest("gmail", "https://api.test", { path: "/x" }, { ...fast, fetchImpl })).rejects.toMatchObject({ status: 422, attempts: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("maps a timeout to a 408 and retries it", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockRejectedValue(Object.assign(new Error("aborted"), { name: "TimeoutError" }));
    await expect(liveRequest("aircall", "https://api.test", { path: "/x" }, { ...fast, retries: 1, fetchImpl })).rejects.toMatchObject({ status: 408, attempts: 2 });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
  it("does not retry a write with no idempotency key (a timeout may have been processed)", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({}, 503));
    await expect(liveRequest("lemlist", "https://api.test", { method: "POST", path: "/x", body: { a: 1 } }, { ...fast, retries: 2, fetchImpl })).rejects.toMatchObject({ status: 503, attempts: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("still retries a write that carries an idempotency key", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({}, 503)).mockResolvedValueOnce(jsonResponse({ ok: 1 }));
    await liveRequest("resend", "https://api.test", { method: "POST", path: "/x", body: { a: 1 }, idempotencyKey: "k" }, { ...fast, retries: 2, fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
  it("passes an AbortSignal so a hanging call is cut at the timeout", async () => {
    const fetchImpl = vi.fn<typeof fetch>((_url, init) => new Promise((_, reject) => init!.signal!.addEventListener("abort", () => reject(Object.assign(new Error("t"), { name: "TimeoutError" })))));
    await expect(liveRequest("aircall", "https://api.test", { path: "/x" }, { timeoutMs: 20, retries: 0, retryDelayMs: 0, fetchImpl })).rejects.toMatchObject({ status: 408 });
  });
  it("honours <SERVICE>_API_URL and builds the query string", async () => {
    process.env.LEMLIST_API_URL = "https://sandbox.test/api/";
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));
    await liveRequest("lemlist", "https://prod.test", { path: "/campaigns", query: { a: 1, b: undefined } }, { ...fast, fetchImpl });
    expect(String(fetchImpl.mock.calls[0][0])).toBe("https://sandbox.test/api/campaigns?a=1");
  });
});

describe("clients live : une opération, une requête", () => {
  const mock = (...responses: Response[]) => {
    const fetchImpl = vi.fn<typeof fetch>();
    for (const r of responses) fetchImpl.mockResolvedValueOnce(r);
    liveOptions.fetchImpl = fetchImpl;
    liveOptions.retries = 0;
    liveOptions.retryDelayMs = 0;
    return fetchImpl;
  };
  const request = (f: ReturnType<typeof mock>, i = 0) => ({ url: String(f.mock.calls[i][0]), init: f.mock.calls[i][1] as RequestInit & { headers: Record<string, string> } });

  it("Resend sends the email with a bearer key, the sender and the idempotency key", async () => {
    process.env.RESEND_API_KEY = "re_key"; process.env.RESEND_FROM = "Pulsar <noreply@celaneo.test>";
    const f = mock(jsonResponse({ id: "em_1" }));
    expect(await liveResend.send({ recipient: "a@b.test", subject: "Sujet", body: "Texte", link: "https://x.test/l", idempotencyKey: "k1" })).toEqual({ id: "em_1" });
    const { url, init } = request(f);
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.authorization).toBe("Bearer re_key");
    expect(init.headers["idempotency-key"]).toBe("k1");
    expect(JSON.parse(init.body as string)).toMatchObject({ from: "Pulsar <noreply@celaneo.test>", to: ["a@b.test"], subject: "Sujet", text: "Texte\n\nhttps://x.test/l" });
  });
  it("Resend explains a missing sender address", async () => {
    process.env.RESEND_API_KEY = "re_key";
    mock();
    await expect(liveResend.send({ recipient: "a@b.test", subject: "s", body: "b", link: "", idempotencyKey: "k" })).rejects.toThrow(/RESEND_FROM est absente/);
  });
  it("every live client refuses to run without its key, naming the variable and not leaking anything", async () => {
    const f = mock();
    const attempts: [string, () => Promise<unknown>][] = [
      ["PAYFIT_API_KEY", () => livePayfit.ping()], ["PENNYLANE_API_KEY", () => livePennylane.ping()], ["GMAIL_API_KEY", () => liveGmail.ping()],
      ["AIRCALL_API_KEY", () => liveAircall.ping()], ["READAI_API_KEY", () => liveReadAi.ping()], ["LEMLIST_API_KEY", () => liveLemlist.ping()],
      ["ZOHOSIGN_API_KEY", () => liveZohoSign.ping()], ["INSEE_API_KEY", () => liveInsee.ping()], ["RESEND_API_KEY", () => liveResend.ping()],
    ];
    for (const [variable, run] of attempts) await expect(run()).rejects.toThrow(variable);
    expect(f).not.toHaveBeenCalled();
  });
  it("INSEE searches by SIREN or name with the integration key header", async () => {
    process.env.INSEE_API_KEY = "insee-key";
    const f = mock(jsonResponse({ unitesLegales: [{ siren: "552100554", periodesUniteLegale: [{ denominationUniteLegale: "BANQUE ARCADIA" }] }] }));
    expect(await liveInsee.searchSiren("552 100 554")).toEqual([{ siren: "552100554", name: "BANQUE ARCADIA", city: "" }]);
    expect(request(f).init.headers["x-insee-api-key-integration"]).toBe("insee-key");
    expect(decodeURIComponent(request(f).url)).toContain("q=siren:552100554");
    expect(await liveInsee.searchSiren("ab")).toEqual([]);
  });
  it("Pennylane emits an invoice with a per-milestone idempotency key and maps the answer", async () => {
    process.env.PENNYLANE_API_KEY = "pl";
    const f = mock(jsonResponse({ invoice_number: "F-2026-001", date: "2026-11-10", deadline: "2026-12-25" }));
    expect(await livePennylane.emitInvoice({ milestoneId: 7, dealCode: "AFF-1", on: "2026-11-10", paymentDays: 45 })).toEqual({ number: "F-2026-001", issuedOn: "2026-11-10", dueOn: "2026-12-25" });
    expect(request(f).init.headers["idempotency-key"]).toBe("milestone-7");
  });
  it("Pennylane registers a payment, and reports an unknown invoice as inconnue", async () => {
    process.env.PENNYLANE_API_KEY = "pl";
    const f = mock(jsonResponse({ reconciled: true }), jsonResponse({}, 404));
    expect(await livePennylane.registerPayment({ number: "F-1", paidOn: "2026-11-12", amountCents: 12_000, idempotencyKey: "k" })).toEqual({ reconciled: true });
    expect(JSON.parse(request(f).init.body as string)).toEqual({ date: "2026-11-12", amount: "120.00" });
    expect(await livePennylane.invoiceStatus({ number: "F-9" })).toEqual({ status: "inconnue" });
  });
  it("PayFit needs its company id and exports the variable elements", async () => {
    process.env.PAYFIT_API_KEY = "pf";
    mock();
    await expect(livePayfit.exportVariables({ month: "2026-10", lines: [], idempotencyKey: "k" })).rejects.toThrow("PAYFIT_COMPANY_ID");
    process.env.PAYFIT_COMPANY_ID = "co_1";
    const f = mock(jsonResponse({ reference: "PF-9", accepted: 1 }));
    expect(await livePayfit.exportVariables({ month: "2026-10", lines: [{ email: "a@b.test", name: "A", vouchers: 1, expensesCents: 0, commissionCents: 0 }], idempotencyKey: "k" })).toEqual({ reference: "PF-9", accepted: 1 });
    expect(request(f).url).toBe("https://partners-api.payfit.com/companies/co_1/variable-elements");
  });
  it("Aircall keeps only the calls of the wanted numbers", async () => {
    process.env.AIRCALL_API_KEY = "id:token";
    const f = mock(jsonResponse({ calls: [
      { id: 1, raw_digits: "+33 6 12 34 56 78", started_at: 1_762_000_000, duration: 61, direction: "outbound", answered_at: 1 },
      { id: 2, raw_digits: "+33 6 99 99 99 99", started_at: 1_762_000_100, duration: 5, direction: "inbound" },
    ] }));
    const calls = await liveAircall.listCalls({ phones: ["+33612345678"] });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ externalId: "1", direction: "sortant", answered: true, durationSec: 61 });
    expect(request(f).init.headers.authorization).toBe(`Basic ${Buffer.from("id:token").toString("base64")}`);
  });
  it("Aircall refuses a key that is not id:token", async () => {
    process.env.AIRCALL_API_KEY = "seulement-un-jeton";
    mock();
    await expect(liveAircall.ping()).rejects.toThrow("api_id:api_token");
  });
  it("Lemlist adds each lead with an email to the campaign", async () => {
    process.env.LEMLIST_API_KEY = "lm";
    const f = mock(jsonResponse({}), jsonResponse({}));
    expect(await liveLemlist.addLeads({ sequenceId: "cam_1", leads: [{ email: "a@b.test", firstName: "A", lastName: "B", companyName: "C" }, { email: "", firstName: "X", lastName: "Y", companyName: "Z" }, { email: "c@d.test", firstName: "C", lastName: "D", companyName: "E" }] })).toEqual({ added: 2, skipped: 1 });
    expect(request(f, 1).url).toBe("https://api.lemlist.com/api/campaigns/cam_1/leads/c%40d.test");
  });
  it("Zoho Sign sends for signature then maps the provider status", async () => {
    process.env.ZOHOSIGN_API_KEY = "zs";
    const f = mock(jsonResponse({ requests: { request_id: "9001" } }), jsonResponse({ requests: { request_status: "completed" } }));
    expect(await liveZohoSign.sendForSignature({ documentName: "Contrat", signerName: "A B", signerEmail: "a@b.test", reference: "CM-1", idempotencyKey: "k" })).toEqual({ requestId: "9001" });
    expect(request(f).init.headers.authorization).toBe("Zoho-oauthtoken zs");
    expect(await liveZohoSign.status({ requestId: "9001" })).toEqual({ status: "signe" });
  });
  it("Gmail lists the messages of a contact and Read AI maps a meeting", async () => {
    process.env.GMAIL_API_KEY = "g"; process.env.READAI_API_KEY = "r";
    mock(jsonResponse({ messages: [{ id: "m1" }] }), jsonResponse({ id: "m1", internalDate: "1762000000000", snippet: "Bonjour", payload: { headers: [{ name: "Subject", value: "Sujet" }, { name: "From", value: "Marc <marc@helios.test>" }] } }));
    expect(await liveGmail.listThreads({ contactEmail: "marc@helios.test" })).toEqual([{ id: "m1", subject: "Sujet", at: new Date(1_762_000_000_000).toISOString(), direction: "recu", snippet: "Bonjour" }]);
    mock(jsonResponse({ title: "Cadrage", start_time: "2026-11-02T10:00:00Z", summary: "Résumé", action_items: [{ text: "Envoyer 2 profils" }, "Relancer"] }));
    expect(await liveReadAi.fetchReport({ meetingRef: "r-1" })).toEqual({ meetingRef: "r-1", title: "Cadrage", startedAt: "2026-11-02T10:00:00Z", summary: "Résumé", actionItems: ["Envoyer 2 profils", "Relancer"] });
  });
});
