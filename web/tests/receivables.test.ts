import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { email, periodClose, preInvoice, user } from "@/db/schema";
import { reconcile } from "@/domain/billing";
import { activateContract, updateDraft } from "@/domain/contracts";
import { dso, dueDate, levelAt } from "@/domain/dunning-rules";
import { listInvoices, pauseDunning, receivablesSummary, recordPayment, runDunning } from "@/domain/receivables";
import { createContact } from "@/domain/companies";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

let id: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "emp-r", name: "Rob REC", email: "rob.rec@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier("emp-r");
  const c = await signedMission("Rec");
  await createContact("u", { companyId: c.companyId, firstName: "Facture", lastName: "Client", email: "compta@client.test" });
  await updateDraft("adv", c.id, { consultantId: "emp-r", startDate: "2026-09-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-08-20", questionnaireOk: true });
  await activateContract("adv", c.id);
  [{ id }] = await db.insert(preInvoice).values({ contractId: c.id, month: "2026-09", lines: [], total: 10_000 }).returning();
  await reconcile("adv", id, "F-9", 10_000);
});

describe("due dates and levels (RG-FAC-03, 04)", () => {
  it("computes the three methods (CA-110)", () => {
    expect(dueDate("2026-10-15", 45, "fin_de_mois_a")).toBe("2026-11-30");
    expect(dueDate("2026-10-15", 45, "fin_de_mois_b")).toBe("2026-12-15");
    expect(dueDate("2026-10-15", 30, "jours")).toBe("2026-11-14");
  });
  it("picks the level reached (CA-112)", () => {
    expect(levelAt("2026-11-30", "2026-11-26")).toBeUndefined();
    expect(levelAt("2026-11-30", "2026-11-27")!.key).toBe("rappel");
    expect(levelAt("2026-11-30", "2026-12-07")!.key).toBe("niveau_1");
    expect(levelAt("2026-11-30", "2026-12-30")!.key).toBe("niveau_3");
    expect(levelAt("2026-11-30", "2027-01-20")!.key).toBe("mise_en_demeure");
  });
  it("weighs the collection delay by amount (CA-231)", () => {
    const at = (paidOn: string) => ({ issuedOn: "2026-01-01", paidOn, amountCents: 100 });
    expect(dso([at("2026-02-10"), at("2026-03-02")])).toBe(50);
  });
});

describe("collection", () => {
  it("dates the invoice from the client terms", async () => {
    const [invoice] = await listInvoices();
    expect([invoice.issuedOn, invoice.dueOn, invoice.totalCents, invoice.status]).toEqual(["2026-11-10", "2026-12-31", 1_200_000, "non_payee"]);
  });
  it("sends each level once, and nothing while paused", async () => {
    expect(await runDunning()).toBe(0);
    process.env.PULSAR_NOW = "2027-01-08T09:00:00Z";
    const [invoice] = await listInvoices();
    await pauseDunning("adv", invoice.companyId, "2027-01-09", "Promesse de paiement");
    expect(await runDunning()).toBe(0);
    process.env.PULSAR_NOW = "2027-01-11T09:00:00Z";
    expect(await runDunning()).toBe(1);
    expect(await runDunning()).toBe(0);
    expect((await db.select().from(email)).at(-1)!.subject).toBe("Facture F-9 : relance niveau 1");
  });
  it("tracks partial then full payment (CA-111)", async () => {
    await expect(recordPayment("adv", id, "2027-02-01", 1)).rejects.toThrow("futur");
    await recordPayment("adv", id, "2027-01-11", 600_000);
    expect((await listInvoices())[0].status).toBe("partielle");
    await expect(recordPayment("adv", id, "2027-01-11", 600_001)).rejects.toThrow("solde");
    await recordPayment("adv", id, "2027-01-11", 600_000);
    expect((await listInvoices())[0].status).toBe("soldee");
    expect(await receivablesSummary()).toMatchObject({ open: 0, overdue: 0, dso: 62 });
    process.env.PULSAR_NOW = "2026-11-10T09:00:00Z";
  });
});

describe("clôture", () => {
  it("refuse un encaissement daté dans un mois clôturé", async () => {
    await db.insert(periodClose).values({ kind: "month", period: "2026-09", closedBy: "adv" });
    await expect(recordPayment("adv", id, "2026-09-15", 1)).rejects.toThrow("clôturée");
  });
});
