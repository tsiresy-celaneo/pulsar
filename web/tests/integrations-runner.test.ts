import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, email, integrationCall, integrationOutbox, user } from "@/db/schema";
import { DomainError } from "@/domain/errors";
import { connectorStatuses, recentCalls, setConnectorEnabled, testConnection } from "@/integrations/admin";
import { IntegrationConfigError, IntegrationDisabledError, SERVICES } from "@/integrations/core";
import { emailIsSimulated, sendMail } from "@/integrations/email";
import { searchCompanies } from "@/integrations/insee";
import { absences, FORECAST_EMPLOYER_COST, monthlyEmployerCost } from "@/integrations/payfit";
import { deferred, onOutbox, resendOutbox } from "@/integrations/outbox";
import "@/integrations/handlers";
import { callConnector, circuit, connector } from "@/integrations/runner";
import { receiveWebhook } from "@/integrations/webhooks";
import { resetBusinessTables } from "./helpers";

let adminId: string;
const calls = (service: string) => db.select().from(integrationCall).where(eq(integrationCall.service, service)).orderBy(integrationCall.id);

beforeAll(async () => {
  await resetBusinessTables();
  const [row] = await db.insert(user).values({ id: "admin-int", name: "Admin TEST", email: "admin.int@celaneo.test", roles: ["AD"] }).onConflictDoNothing().returning();
  adminId = row?.id ?? "admin-int";
});
beforeEach(() => { circuit.reset(); });
afterEach(() => {
  for (const s of SERVICES) for (const suffix of ["PROVIDER", "API_KEY", "DOWN"]) delete process.env[`${s.toUpperCase()}_${suffix}`];
  process.env.EMAIL_MODE = "simulation";
});

describe("journal des appels", () => {
  it("records service, operation, duration and status of a successful call, without payload", async () => {
    expect(await searchCompanies("helios")).toHaveLength(1);
    const [row] = await calls("insee");
    expect(row).toMatchObject({ service: "insee", operation: "searchSiren", provider: "sim", status: "ok", error: null });
    expect(row.durationMs).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(row)).not.toContain("helios");
  });
  it("records a failure with a scrubbed message and rethrows it", async () => {
    process.env.PAYFIT_API_KEY = "k-super-secret";
    await expect(callConnector("payfit", "ping", async () => { throw new Error("401 pour jean.dupont@celaneo.test avec k-super-secret"); })).rejects.toThrow("401");
    const [row] = await calls("payfit");
    expect(row.status).toBe("erreur");
    expect(row.error).toBe("401 pour *** avec ***");
  });
  it("does not journal the frequent PayFit reads on success but journals their failures", async () => {
    await db.delete(integrationCall).where(eq(integrationCall.service, "payfit"));
    await connector("payfit").monthlyEmployerCost("lea.moreau@celaneo.test");
    expect(await calls("payfit")).toHaveLength(0);
    process.env.PAYFIT_DOWN = "1";
    await expect(connector("payfit").absences("lea.moreau@celaneo.test", "2026-10")).rejects.toThrow("indisponible");
    expect((await calls("payfit")).map((c) => [c.operation, c.status])).toEqual([["absences", "erreur"]]);
  });
});

describe("lectures PayFit tolérantes", () => {
  it("falls back to no absence and the forecast cost when PayFit is down, and journals the failure", async () => {
    process.env.PAYFIT_DOWN = "1";
    expect(await absences("lea.moreau@celaneo.test", "2026-10")).toEqual({});
    expect(await monthlyEmployerCost("lea.moreau@celaneo.test")).toBe(FORECAST_EMPLOYER_COST);
    expect((await calls("payfit")).filter((c) => c.status === "erreur").length).toBeGreaterThanOrEqual(2);
  });
  it("keeps a missing key explicit instead of hiding it behind the fallback", async () => {
    process.env.PAYFIT_PROVIDER = "live";
    await expect(monthlyEmployerCost("lea.moreau@celaneo.test")).rejects.toThrow(/PAYFIT_API_KEY est absente/);
  });
});

describe("interrupteur administrable, circuit et configuration", () => {
  it("refuses calls while an administrator has switched the connector off, and says so", async () => {
    await setConnectorEnabled(adminId, "lemlist", false);
    await expect(connector("lemlist").listSequences()).rejects.toThrow(IntegrationDisabledError);
    expect((await calls("lemlist")).at(-1)).toMatchObject({ status: "refuse" });
    expect((await connectorStatuses()).find((s) => s.service === "lemlist")?.enabled).toBe(false);
    await setConnectorEnabled(adminId, "lemlist", true);
    expect(await connector("lemlist").listSequences()).toHaveLength(3);
    expect((await db.select().from(auditLog)).some((a) => a.object === "setting:integration.lemlist.enabled")).toBe(true);
  });
  it("rejects an unknown connector in the switch and in the test", async () => {
    await expect(setConnectorEnabled(adminId, "slack", true)).rejects.toThrow(DomainError);
    await expect(testConnection(adminId, "slack")).rejects.toThrow("inconnu");
  });
  it("opens the circuit after repeated outages and then stops calling the third party", async () => {
    process.env.GMAIL_DOWN = "1";
    for (let i = 0; i < 5; i++) await expect(connector("gmail").listThreads({ contactEmail: "a@b.test" })).rejects.toThrow("indisponible");
    delete process.env.GMAIL_DOWN;
    await expect(connector("gmail").listThreads({ contactEmail: "a@b.test" })).rejects.toThrow("suspendus");
    expect((await calls("gmail")).at(-1)?.status).toBe("refuse");
    expect((await connectorStatuses()).find((s) => s.service === "gmail")?.circuitOpen).toBe(true);
    circuit.reset();
    expect(await connector("gmail").listThreads({ contactEmail: "a@b.test" })).not.toHaveLength(0);
  });
  it("shows live without key as an explicit configuration error, never silently simulated", async () => {
    process.env.ZOHOSIGN_PROVIDER = "live";
    await expect(connector("zohosign").status({ requestId: "x" })).rejects.toThrow(IntegrationConfigError);
    await expect(testConnection(adminId, "zohosign")).rejects.toThrow(/ZOHOSIGN_API_KEY est absente/);
    const status = (await connectorStatuses()).find((s) => s.service === "zohosign")!;
    expect(status).toMatchObject({ provider: "live", keyPresent: false });
    expect(status.lastError).toContain("ZOHOSIGN_API_KEY");
  });
  it("reports key presence without exposing the key", async () => {
    process.env.RESEND_API_KEY = "re_do_not_show";
    const statuses = await connectorStatuses();
    expect(statuses.find((s) => s.service === "resend")?.keyPresent).toBe(true);
    expect(JSON.stringify(statuses)).not.toContain("re_do_not_show");
    expect(JSON.stringify(await recentCalls())).not.toContain("re_do_not_show");
  });
  it("tests a simulated connection OK and an outage as a refusal", async () => {
    await testConnection(adminId, "insee");
    process.env.INSEE_DOWN = "1";
    await expect(testConnection(adminId, "insee")).rejects.toThrow(/échec de la connexion/);
  });
});

describe("envois à renvoyer", () => {
  it("parks an email when Resend is down, without failing the caller, then resends it with the same key", async () => {
    process.env.RESEND_DOWN = "1";
    const result = await sendMail({ recipient: "dest@celaneo.test", subject: "Sujet panne", body: "Corps", link: "https://x.test/l" });
    expect(result.sent).toBe(false);
    expect(await db.select().from(email).where(eq(email.subject, "Sujet panne"))).toHaveLength(0);
    const [parked] = await db.select().from(integrationOutbox).where(eq(integrationOutbox.service, "resend"));
    expect(parked).toMatchObject({ status: "a_renvoyer", operation: "send", attempts: 1 });
    expect(parked.lastError).toContain("indisponible");

    await expect(resendOutbox(adminId, parked.id)).rejects.toThrow("Le renvoi a échoué");
    delete process.env.RESEND_DOWN;
    await resendOutbox(adminId, parked.id);
    expect(await db.select().from(email).where(eq(email.subject, "Sujet panne"))).toHaveLength(1);
    const [done] = await db.select().from(integrationOutbox).where(eq(integrationOutbox.id, parked.id));
    expect(done).toMatchObject({ status: "envoye", payload: {}, lastError: null, idempotencyKey: parked.idempotencyKey });
    expect(done.attempts).toBe(3);
    await expect(resendOutbox(adminId, parked.id)).rejects.toThrow("plus à renvoyer");
  });

  it("réserve la ligne : un renvoi concurrent ne rejoue pas le gestionnaire", async () => {
    let runs = 0;
    let rowId = 0;
    onOutbox("pennylane", "reserveTest", async () => {
      runs++;
      // Pendant le renvoi, la ligne est « en_cours » : un second renvoi ne la retrouve plus.
      const [mid] = await db.select().from(integrationOutbox).where(eq(integrationOutbox.id, rowId));
      expect(mid.status).toBe("en_cours");
      await expect(resendOutbox(adminId, rowId)).rejects.toThrow("plus à renvoyer");
    });
    [{ id: rowId }] = await db.insert(integrationOutbox).values({ service: "pennylane", operation: "reserveTest", payload: {}, idempotencyKey: "reserve-test-key", attempts: 1 }).returning({ id: integrationOutbox.id });
    await resendOutbox(adminId, rowId);
    expect(runs).toBe(1);
    expect((await db.select().from(integrationOutbox).where(eq(integrationOutbox.id, rowId)))[0].status).toBe("envoye");
  });
  it("sends the same idempotency key at every attempt", async () => {
    const keys: string[] = [];
    const attempt = (key: string) => { keys.push(key); return Promise.reject(new Error("coupure")); };
    const options = { payload: { number: "F-1", paidOn: "2026-11-01", amountCents: 100 }, key: "fixed-key-1" };
    await deferred("pennylane", "registerPayment", options, attempt);
    await deferred("pennylane", "registerPayment", options, attempt);
    expect(keys).toEqual(["fixed-key-1", "fixed-key-1"]);
    expect(await db.select().from(integrationOutbox).where(eq(integrationOutbox.idempotencyKey, "fixed-key-1"))).toHaveLength(1);
  });
  it("lets a missing key stay an explicit error instead of parking the email", async () => {
    process.env.RESEND_PROVIDER = "live";
    await expect(sendMail({ recipient: "x@celaneo.test", subject: "Sans clé", body: "b", link: "" })).rejects.toThrow(/RESEND_API_KEY est absente/);
  });
  it("keeps the explicit refusal when no mail provider is configured", async () => {
    process.env.EMAIL_MODE = "";
    expect(emailIsSimulated()).toBe(false);
    await expect(sendMail({ recipient: "x@celaneo.test", subject: "Rien", body: "b", link: "" })).rejects.toThrow(/Aucun fournisseur d’email/);
  });
});

describe("webhooks entrants", () => {
  it("records an event once and ignores its replay", async () => {
    expect(await receiveWebhook("aircall", { id: "evt-1", type: "call.ended", data: {} })).toEqual({ duplicate: false });
    expect(await receiveWebhook("aircall", { id: "evt-1", type: "call.ended", data: {} })).toEqual({ duplicate: true });
    expect(await receiveWebhook("lemlist", { id: "evt-1", type: "x", data: {} })).toEqual({ duplicate: false });
  });
});
