import { beforeAll, describe, expect, it } from "vitest";
import { createCompany, createContact } from "@/domain/companies";
import { advanceDeal, createDeal } from "@/domain/deals";
import { addMilestone, dealFile, issueInvoice, openSolutionIncident, payInvoice, reachMilestone, removeMilestone, saveContractSheet, updateSolutionIncident } from "@/domain/solution-billing";
import { billingSummary, forecastByYear, remainingToPlan, ttc } from "@/domain/solution-rules";
import { can } from "@/lib/permissions";
import { resetBusinessTables } from "./helpers";

const cos = { id: "cos", roles: ["COS"] };
const adv = { id: "adv", roles: ["ADV"] };
let signedId: number;
let openId: number;

beforeAll(async () => {
  await resetBusinessTables();
  const companyId = (await createCompany("cos", { foreign: false, siren: "380129866" })).id;
  const contactId = (await createContact("cos", { companyId, firstName: "Marc", lastName: "Laurent" })).id;
  const input = { title: "Hub IA", companyId, contactId, offerId: null, amount: 50_000, discount: 0, pain: "Délais" };
  openId = (await createDeal(cos.id, input)).id;
  signedId = (await createDeal(cos.id, input)).id;
  for (let i = 0; i < 6; i++) await advanceDeal(cos, signedId);
});

describe("jalons de facturation : règles pures", () => {
  const rows = [
    { amount: 20_000, dueOn: "2026-12-01", status: "regle" },
    { amount: 10_000, dueOn: "2027-03-01", status: "facture" },
    { amount: 5_000, dueOn: "2027-06-01", status: "atteint" },
    { amount: 5_000, dueOn: "2027-09-01", status: "prevu" },
  ];
  it("summarises planned, invoiced, paid and to collect", () => {
    expect(billingSummary(50_000, rows)).toEqual({ net: 50_000, planned: 40_000, invoiced: 30_000, paid: 20_000, toCollect: 10_000, toInvoice: 5_000 });
    expect(remainingToPlan(50_000, rows)).toBe(10_000);
  });
  it("groups the forecast by calendar year and adds 20 % VAT", () => {
    expect(forecastByYear(rows)).toEqual([{ year: "2026", amount: 20_000 }, { year: "2027", amount: 20_000 }]);
    expect(ttc(1_000)).toBe(1_200);
  });
});

describe("jalons, factures Pennylane simulées et règlements", () => {
  it("refuses milestones on a deal that is not signed", async () => {
    await expect(addMilestone(cos, openId, { label: "Cadrage", amount: 1_000, dueOn: "2027-01-10" })).rejects.toThrow("signée");
  });
  it("keeps the total of milestones within the net amount", async () => {
    await expect(addMilestone(cos, signedId, { label: "", amount: 1_000, dueOn: "2027-01-10" })).rejects.toThrow("intitulé");
    await addMilestone(cos, signedId, { label: "Cadrage", amount: 20_000, dueOn: "2026-12-01" });
    await expect(addMilestone(cos, signedId, { label: "Trop", amount: 30_001, dueOn: "2027-01-10" })).rejects.toThrow("dépasse");
    await addMilestone(cos, signedId, { label: "Recette", amount: 30_000, dueOn: "2027-03-01" });
    expect((await dealFile(cos, signedId)).summary.planned).toBe(50_000);
  });
  it("invoices only a reached milestone, once, then records the payment", async () => {
    const [first] = (await dealFile(cos, signedId)).milestones;
    await expect(issueInvoice(adv, first.id)).rejects.toThrow("atteint");
    await reachMilestone(cos, first.id);
    await expect(reachMilestone(cos, first.id)).rejects.toThrow("déjà");
    await expect(removeMilestone(cos, first.id)).rejects.toThrow("prévu");
    await issueInvoice(adv, first.id);
    await expect(issueInvoice(adv, first.id)).rejects.toThrow("atteint");
    const issued = (await dealFile(adv, signedId)).milestones[0];
    expect(issued).toMatchObject({ status: "facture", invoice: { number: expect.stringMatching(/^PL-2026-/), amount: 20_000 } });
    await expect(payInvoice(adv, first.id, "2999-01-01")).rejects.toThrow("règlement");
    await expect(payInvoice(adv, first.id, "2000-01-01")).rejects.toThrow("règlement");
    await payInvoice(adv, first.id, issued.invoice!.issuedOn);
    await expect(payInvoice(adv, first.id, issued.invoice!.issuedOn)).rejects.toThrow("facture à régler");
    expect((await dealFile(adv, signedId)).summary).toMatchObject({ invoiced: 20_000, paid: 20_000, toCollect: 0 });
  });
  it("reports a Pennylane outage without invoicing", async () => {
    const [, second] = (await dealFile(cos, signedId)).milestones;
    await reachMilestone(cos, second.id);
    process.env.PENNYLANE_DOWN = "1";
    try {
      await expect(issueInvoice(adv, second.id)).rejects.toThrow("Pennylane");
    } finally {
      delete process.env.PENNYLANE_DOWN;
    }
    expect((await dealFile(cos, signedId)).milestones[1].status).toBe("atteint");
  });
  it("deletes a planned milestone, freeing its amount", async () => {
    const [, second] = (await dealFile(cos, signedId)).milestones;
    await expect(removeMilestone(cos, second.id)).rejects.toThrow("prévu"); // déjà atteint
    const extra = await createDeal(cos.id, { title: "x", companyId: (await dealFile(cos, signedId)).deal.companyId, contactId: (await dealFile(cos, signedId)).deal.contactId, offerId: null, amount: 1_000, discount: 0, pain: "p" });
    for (let i = 0; i < 6; i++) await advanceDeal(cos, extra.id);
    const m = await addMilestone(cos, extra.id, { label: "Provisoire", amount: 1_000, dueOn: "2027-05-01" });
    await removeMilestone(cos, m.id);
    expect((await dealFile(cos, extra.id)).milestones).toEqual([]);
  });
  it("hides the deal from another sales person", async () => {
    await expect(dealFile({ id: "other", roles: ["COS"] }, signedId)).rejects.toThrow("périmètre");
  });
});

describe("incidents et fiche contrat Solution", () => {
  it("follows an incident without going back, and requires a plan to close", async () => {
    await expect(openSolutionIncident(cos, signedId, " ")).rejects.toThrow("Décrivez");
    const i = await openSolutionIncident(cos, signedId, "Retard de livraison");
    await updateSolutionIncident(cos, i.id, "analyse", "");
    await expect(updateSolutionIncident(cos, i.id, "clos", "")).rejects.toThrow("plan");
    await updateSolutionIncident(cos, i.id, "clos", "Renfort équipe");
    await expect(updateSolutionIncident(cos, i.id, "ouvert", "")).rejects.toThrow("arrière");
    expect((await dealFile(cos, signedId)).incidents[0]).toMatchObject({ status: "clos", plan: "Renfort équipe" });
  });
  it("validates and stores the contract sheet", async () => {
    await expect(saveContractSheet(cos, signedId, { startOn: "2027-02-01", endOn: "2027-01-01", paymentDays: 30, scopeNote: "" })).rejects.toThrow("fin");
    await expect(saveContractSheet(cos, signedId, { startOn: "", endOn: "", paymentDays: 400, scopeNote: "" })).rejects.toThrow("Délai");
    await saveContractSheet(cos, signedId, { startOn: "2026-12-01", endOn: "2027-06-30", paymentDays: 45, scopeNote: " Lot data " });
    expect((await dealFile(cos, signedId)).deal).toMatchObject({ paymentDays: 45, scopeNote: "Lot data" });
  });
});

describe("droits Solution par rôle", () => {
  it("lets the back office invoice but not plan, and delivery follow but not invoice", () => {
    expect(can({ roles: ["ADV"] }, "solution-facturation", "write")).toBe(true);
    expect(can({ roles: ["ADV"] }, "solution", "write")).toBe(false);
    expect(can({ roles: ["DLS"] }, "solution-suivi", "write")).toBe(true);
    expect(can({ roles: ["DLS"] }, "solution-facturation", "write")).toBe(false);
    expect(can({ roles: ["COS"] }, "solution-facturation", "write")).toBe(false);
    expect(can({ roles: ["SAL"] }, "solution-suivi", "read")).toBe(false);
  });
});
