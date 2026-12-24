import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { aircallCall, company, contact, contract as contractTable, integrationOutbox, lemlistPush, meetingReport, need, signatureRequest, user } from "@/db/schema";
import { callJournal, importAircallCalls, lemlistPushes, pushListToSequence } from "@/domain/call-journal";
import { createCompany, createContact } from "@/domain/companies";
import { activateContract, createAmendment, updateDraft } from "@/domain/contracts";
import { advanceDeal, createDeal } from "@/domain/deals";
import { depositMeetingReport, linkedMails, reportsOf } from "@/domain/meeting-reports";
import { addExpense } from "@/domain/expenses";
import { markEntered } from "@/domain/payroll";
import { importList } from "@/domain/prospecting";
import { refreshSignature, resendSignature, sendForSignature, signaturesOf } from "@/domain/signatures";
import { addMilestone, issueInvoice, payInvoice, reachMilestone, dealFile } from "@/domain/solution-billing";
import { expectedDays } from "@/domain/timesheet-rules";
import { saveTimesheet } from "@/domain/timesheets";
import { decideExpense } from "@/domain/expenses";
import { SERVICES } from "@/integrations/core";
import { circuit } from "@/integrations/runner";
import { app } from "@/lib/http/app";
import { sign } from "@/integrations/signature";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const adv = { id: "adv", roles: ["ADV"] };
const admin = { id: "adm", roles: ["AD"] };
let contractId: number;
let contractNumber: string;
let companyId: number;
let needId: number;

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  const mission = await signedMission("Integ");
  contractId = mission.id;
  contractNumber = mission.number;
  companyId = mission.companyId;
  needId = (await db.select().from(need))[0].id;
  await createContact("u", { companyId, firstName: "Paul", lastName: "Durand", email: "paul.durand@arcadia.test" });
});
beforeEach(() => { circuit.reset(); });
afterEach(() => { for (const s of SERVICES) delete process.env[`${s.toUpperCase()}_DOWN`]; });

describe("Zoho Sign : contrat et avenant en signature", () => {
  const signer = { signerName: "Claire Morvan", signerEmail: "claire.morvan@arcadia.test" };
  it("validates the signer before anything leaves", async () => {
    await expect(sendForSignature(adv, { contractId, signerName: " ", signerEmail: signer.signerEmail })).rejects.toThrow("nom du signataire");
    await expect(sendForSignature(adv, { contractId, signerName: "A", signerEmail: "pas-un-email" })).rejects.toThrow("Email");
    expect(await signaturesOf(contractId)).toHaveLength(0);
  });
  it("sends, refuses a second open request, then deposits the signed state", async () => {
    const sent = await sendForSignature(adv, { contractId, ...signer });
    expect(sent.sent).toBe(true);
    const [row] = await signaturesOf(contractId);
    expect(row).toMatchObject({ status: "envoye", documentName: `Contrat de mission ${contractNumber}` });
    expect(row.requestId).toMatch(/^ZS-/);
    await expect(sendForSignature(adv, { contractId, ...signer })).rejects.toThrow("déjà en cours");
    await refreshSignature(adv, row.id);
    expect((await signaturesOf(contractId))[0].status).toBe("signe");
  });
  it("sends an amendment, and refuses an amendment of another contract", async () => {
    await updateDraft("adv", contractId, { consultantId: "", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
    await db.update(contractTable).set({ status: "actif" }).where(eq(contractTable.id, contractId));
    const a = await createAmendment(adv.id, contractId, { effectiveDate: "2026-12-01", rate: 650, endDate: null, capDays: null });
    await sendForSignature(adv, { contractId, amendmentId: a.id, ...signer });
    expect((await signaturesOf(contractId)).at(-1)?.documentName).toBe(`Avenant ${contractNumber}-AV01`);
    await expect(sendForSignature(adv, { contractId, amendmentId: 99_999, ...signer })).rejects.toThrow("introuvable");
  });
  it("keeps the business flow when Zoho Sign is down: request waiting, then resent without duplicate", async () => {
    process.env.ZOHOSIGN_DOWN = "1";
    const a = await createAmendment(adv.id, contractId, { effectiveDate: "2027-01-01", rate: 660, endDate: null, capDays: null });
    const out = await sendForSignature(adv, { contractId, amendmentId: a.id, ...signer });
    expect(out.sent).toBe(false);
    const row = (await signaturesOf(contractId)).at(-1)!;
    expect(row).toMatchObject({ status: "a_envoyer", requestId: null });
    await expect(refreshSignature(adv, row.id)).rejects.toThrow("en attente");
    await expect(resendSignature(adv, row.id)).rejects.toThrow("Le renvoi a échoué");
    delete process.env.ZOHOSIGN_DOWN;
    await resendSignature(adv, row.id);
    expect((await signaturesOf(contractId)).at(-1)).toMatchObject({ status: "envoye" });
    expect((await signaturesOf(contractId)).at(-1)?.requestId).toMatch(/^ZS-/);
    await expect(resendSignature(adv, row.id)).rejects.toThrow("pas en attente");
  });
  it("refuses a contract outside the viewer's perimeter", async () => {
    await expect(sendForSignature({ id: "stranger", roles: ["CO"] }, { contractId, ...signer })).rejects.toThrow("périmètre");
  });
});

describe("Aircall et Lemlist sur une liste de prospection", () => {
  let listId: number;
  const csv = "first_name;last_name;job_title;company;siret;phone;email\nNadia;Khelif;DSI;Pharmavie;;0611223344;nadia@pharmavie.test\nBruno;Tessier;DAF;Pharmavie;;0655667788;\n";
  beforeAll(async () => { listId = (await importList(admin, { name: "DSI pharma", assigneeId: admin.id, csv })).list.id; });

  it("imports the Aircall calls of the list once, without duplicates", async () => {
    const first = await importAircallCalls(admin, listId);
    expect(first.imported).toBeGreaterThan(0);
    const journal = await callJournal(admin, listId);
    expect(journal).toHaveLength(first.imported);
    expect(journal.every((j) => ["Nadia KHELIF", "Bruno TESSIER"].includes(j.prospect))).toBe(true);
    const again = await importAircallCalls(admin, listId);
    expect(again).toEqual({ imported: 0, known: first.imported });
    expect(await db.select().from(aircallCall)).toHaveLength(first.imported);
  });
  it("explains an Aircall failure and refuses a list outside the perimeter", async () => {
    process.env.AIRCALL_DOWN = "1";
    await expect(importAircallCalls(admin, listId)).rejects.toThrow(/Aircall : .*indisponible/);
    delete process.env.AIRCALL_DOWN;
    await expect(importAircallCalls({ id: "other", roles: ["SDR"] }, listId)).rejects.toThrow("Liste introuvable");
  });
  it("adds the prospects with an email to a Lemlist sequence and journals it", async () => {
    await expect(pushListToSequence(admin, listId, "inconnue")).rejects.toThrow("séquence");
    expect(await pushListToSequence(admin, listId, "seq-dsi")).toEqual({ added: 1, sequence: "Prospection DSI" });
    expect(await lemlistPushes(listId)).toMatchObject([{ sequenceName: "Prospection DSI", added: 1, skipped: 1 }]);
    expect(await db.select().from(lemlistPush)).toHaveLength(1);
  });
  it("refuses a list without any email and reports a Lemlist outage", async () => {
    const bare = (await importList(admin, { name: "Sans email", assigneeId: admin.id, csv: "first_name;last_name;job_title;company;siret;phone;email\nA;B;C;D;;0699887766;\n" })).list.id;
    await expect(pushListToSequence(admin, bare, "seq-dsi")).rejects.toThrow("d’email");
    process.env.LEMLIST_DOWN = "1";
    await expect(pushListToSequence(admin, listId, "seq-dsi")).rejects.toThrow(/Lemlist : .*indisponible/);
  });
});

describe("Read AI : compte rendu rattaché", () => {
  it("attaches a report to a need (and its company), once", async () => {
    const created = await depositMeetingReport(admin, { needId, meetingRef: "RAI-2026-11-02" });
    expect(created).toMatchObject({ needId, companyId, title: "Réunion RAI-2026-11-02" });
    expect(created.actionItems.length).toBeGreaterThan(0);
    await expect(depositMeetingReport(admin, { needId, meetingRef: "RAI-2026-11-02" })).rejects.toThrow("déjà déposé");
    expect(await reportsOf({ needId })).toHaveLength(1);
    expect(await reportsOf({ companyId })).toHaveLength(1);
  });
  it("attaches a report to a company, and refuses missing or unknown targets", async () => {
    await depositMeetingReport(admin, { companyId, meetingRef: "RAI-2" });
    await expect(depositMeetingReport(admin, { meetingRef: "RAI-3" })).rejects.toThrow("Rattachez");
    await expect(depositMeetingReport(admin, { companyId: 99_999, meetingRef: "RAI-3" })).rejects.toThrow("introuvable");
    await expect(depositMeetingReport(admin, { companyId, meetingRef: "  " })).rejects.toThrow("obligatoire");
    await expect(depositMeetingReport({ id: "x", roles: ["CO"] }, { needId, meetingRef: "RAI-9" })).rejects.toThrow("périmètre");
    process.env.READAI_DOWN = "1";
    await expect(depositMeetingReport(admin, { companyId, meetingRef: "RAI-4" })).rejects.toThrow(/Read AI : .*indisponible/);
    expect(await db.select().from(meetingReport)).toHaveLength(2);
  });
});

describe("Gmail : mails liés d'une société", () => {
  it("lists the threads of the contacts with an email, newest first", async () => {
    const { threads, error } = await linkedMails(companyId);
    expect(error).toBe("");
    expect(threads.length).toBeGreaterThan(0);
    expect(threads.every((t) => t.contact === "Paul DURAND")).toBe(true);
    expect([...threads].sort((a, b) => b.at.localeCompare(a.at))).toEqual(threads);
  });
  it("answers with the reason, not an exception, when Gmail is down or the company has no email", async () => {
    process.env.GMAIL_DOWN = "1";
    expect((await linkedMails(companyId)).error).toMatch(/indisponible/);
    delete process.env.GMAIL_DOWN;
    const bare = await createCompany("u", { foreign: true, name: "Sans mail SA", country: "Belgique", foreignId: "BE0123" });
    expect(await linkedMails(bare.id)).toEqual({ threads: [], error: "" });
    expect((await db.select().from(contact)).length).toBeGreaterThan(0);
    expect((await db.select().from(company)).length).toBeGreaterThan(1);
  });
});

describe("pannes d'un tiers dans les flux existants", () => {
  it("records a Pennylane payment even when Pennylane is down, and parks the sync to resend", async () => {
    const cos = { id: "cos", roles: ["COS"] };
    const deal = await createDeal(cos.id, { title: "Hub", companyId, contactId: (await db.select().from(contact))[0].id, offerId: null, amount: 10_000, discount: 0, pain: "p" });
    for (let i = 0; i < 6; i++) await advanceDeal(cos, deal.id);
    const m = await addMilestone(cos, deal.id, { label: "Recette", amount: 10_000, dueOn: "2026-11-30" });
    await reachMilestone(cos, m.id);
    await issueInvoice({ id: "adv", roles: ["ADV"] }, m.id);
    const issuedOn = (await dealFile(adv, deal.id)).milestones[0].invoice!.issuedOn;
    process.env.PENNYLANE_DOWN = "1";
    await payInvoice(adv, m.id, issuedOn);
    expect((await dealFile(adv, deal.id)).milestones[0].status).toBe("regle");
    const parked = (await db.select().from(integrationOutbox).where(eq(integrationOutbox.service, "pennylane"))).at(-1)!;
    expect(parked).toMatchObject({ operation: "registerPayment", status: "a_renvoyer", ref: `milestone:${m.id}` });
    expect(parked.payload).toMatchObject({ amountCents: 1_200_000, paidOn: issuedOn });
  });
  it("marks a payroll line entered even when PayFit is down, and parks the export", async () => {
    await db.insert(user).values({ id: "emp-i", name: "Eva PAIE", email: "eva.paie@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
    await completeDossier("emp-i");
    const mission = await signedMission("Paie2");
    await updateDraft("adv", mission.id, { consultantId: "emp-i", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
    await activateContract("adv", mission.id);
    const meal = await addExpense({ id: "emp-i", roles: ["SAL"] }, { spentOn: "2026-10-01", category: "repas", ttcCents: 1500, vatCents: 100, proof: new TextEncoder().encode("%PDF-1.4") });
    await decideExpense(adv, meal.id, true);
    await saveTimesheet("emp-i", mission.id, "2026-10", Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d) => [d, 1])), { submit: true, attested: true });
    process.env.PAYFIT_DOWN = "1";
    await markEntered("adv", "emp-i", "2026-10");
    const parked = (await db.select().from(integrationOutbox).where(eq(integrationOutbox.service, "payfit"))).at(-1)!;
    expect(parked).toMatchObject({ operation: "exportVariables", status: "a_renvoyer" });
    expect(parked.payload).toMatchObject({ month: "2026-10", lines: [{ email: "eva.paie@celaneo.test", expensesCents: 1500 }] });
  });
});

describe("webhooks : /api/webhooks/<service>", () => {
  const SECRET = "whsec-test";
  const call = (service: string, body: string, signature?: string) =>
    app.request(`/api/webhooks/${service}`, { method: "POST", headers: { "content-type": "application/json", ...(signature ? { "x-signature": signature } : {}) }, body });
  const event = (id: string, type = "request.completed", data: object = {}) => JSON.stringify({ id, type, data });

  afterEach(() => { delete process.env.ZOHOSIGN_WEBHOOK_SECRET; });

  it("refuses everything while no secret is configured", async () => {
    const body = event("e-0");
    expect((await call("zohosign", body, sign(SECRET, body))).status).toBe(503);
  });
  it("answers 404 for an unknown service", async () => {
    expect((await call("slack", event("e-0"))).status).toBe(404);
  });
  it("checks the HMAC signature on the raw body", async () => {
    process.env.ZOHOSIGN_WEBHOOK_SECRET = SECRET;
    const body = event("e-1");
    expect((await call("zohosign", body)).status).toBe(401);
    expect((await call("zohosign", body, sign("autre-secret", body))).status).toBe(401);
    expect((await call("zohosign", `${body} `, sign(SECRET, body))).status).toBe(401);
    expect((await call("zohosign", "pas du json", sign(SECRET, "pas du json"))).status).toBe(400);
    expect((await call("zohosign", JSON.stringify({ id: "", type: "x" }), sign(SECRET, JSON.stringify({ id: "", type: "x" })))).status).toBe(400);
    expect(await (await call("zohosign", body, sign(SECRET, body))).json()).toEqual({ ok: true, duplicate: false });
  });
  it("replays idempotently and applies a Zoho Sign completion only once", async () => {
    process.env.ZOHOSIGN_WEBHOOK_SECRET = SECRET;
    const [pending] = await db.select().from(signatureRequest).where(eq(signatureRequest.status, "envoye"));
    expect(pending).toBeDefined();
    const body = event("e-2", "request.declined", { requestId: pending.requestId });
    expect(await (await call("zohosign", body, sign(SECRET, body))).json()).toEqual({ ok: true, duplicate: false });
    expect((await db.select().from(signatureRequest).where(eq(signatureRequest.id, pending.id)))[0].status).toBe("refuse");
    await db.update(signatureRequest).set({ status: "envoye" }).where(eq(signatureRequest.id, pending.id));
    expect(await (await call("zohosign", body, sign(SECRET, body))).json()).toEqual({ ok: true, duplicate: true });
    expect((await db.select().from(signatureRequest).where(eq(signatureRequest.id, pending.id)))[0].status).toBe("envoye");
  });
  it("needs no session nor origin header", async () => {
    process.env.ZOHOSIGN_WEBHOOK_SECRET = SECRET;
    const body = event("e-3", "ping");
    const res = await app.request("/api/webhooks/zohosign", { method: "POST", headers: { "x-signature": `sha256=${sign(SECRET, body)}` }, body });
    expect(res.status).toBe(200);
  });
});
