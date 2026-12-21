import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { reconcile } from "@/domain/billing";
import { activateContract, updateDraft } from "@/domain/contracts";
import { mileage, netCents, overCap } from "@/domain/expense-rules";
import { addExpense, decideExpense } from "@/domain/expenses";
import { expectedDays } from "@/domain/timesheet-rules";
import { latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const emp = { id: "emp-x", roles: ["SAL"] };
const adv = { id: "adv", roles: ["ADV"] };
const PDF = new TextEncoder().encode("%PDF-1.4");
const meal = { spentOn: "2026-10-05", category: "repas", ttcCents: 2200, vatCents: 200, proof: PDF };

let contractId: number;

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values({ id: emp.id, name: "Max FRAIS", email: "max.frais@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier(emp.id);
  contractId = (await signedMission("Frais")).id;
  await updateDraft("adv", contractId, { consultantId: emp.id, startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true, expensesBillable: true });
  await activateContract("adv", contractId);
});

describe("expense rules", () => {
  it("recovers VAT by category only (RG-CONF-08, CA-193)", () => {
    expect(netCents({ category: "hotel", ttcCents: 12000, vatCents: 1091 })).toBe(12000);
    expect(netCents({ category: "repas", ttcCents: 2200, vatCents: 200 })).toBe(2000);
  });
  it("computes the mileage allowance and flags the hotel cap", () => {
    expect(mileage(120, 5)).toBe(7632);
    expect(overCap({ category: "hotel", ttcCents: 15001 })).toBe(true);
  });
});

describe("expense workflow (RG-NDF)", () => {
  it("needs a receipt, a past date and a coherent VAT", async () => {
    await expect(addExpense(emp, { ...meal, proof: undefined })).rejects.toThrow("justificatif");
    await expect(addExpense(emp, { ...meal, spentOn: "2026-12-01" })).rejects.toThrow("futur");
    await expect(addExpense(emp, { ...meal, vatCents: 2200 })).rejects.toThrow("TVA");
    await expect(addExpense(emp, { ...meal, category: "km", proof: undefined })).rejects.toThrow("Kilomètres");
  });
  it("is validated once, never by its author; managers are approved automatically", async () => {
    const line = await addExpense(emp, meal);
    expect([line.status, line.billable]).toEqual(["soumise", true]);
    await expect(decideExpense({ id: emp.id, roles: ["ADV"] }, line.id, true)).rejects.toThrow("pas décider");
    await expect(decideExpense({ id: "x", roles: ["CO"] }, line.id, true)).rejects.toThrow("pas décider");
    await decideExpense(adv, line.id, true);
    await expect(decideExpense(adv, line.id, true)).rejects.toThrow("plus à décider");
    expect((await addExpense({ id: "boss", roles: ["BU"] }, meal)).status).toBe("validee");
  });
  it("adds billable expenses to the pre-invoice, outside revenue (CA-225)", async () => {
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 19 ? 1 : 0]));
    await saveTimesheet(emp.id, contractId, "2026-10", days, { submit: true, attested: true });
    await lockTimesheet("adv", (await latestSheet(contractId, "2026-10")).id);
    const [invoice] = await db.query.preInvoice.findMany();
    expect([invoice.total, invoice.expensesCents]).toEqual([11_400, 2000]);
    expect(await reconcile("adv", invoice.id, "F-1", 11_400)).toBe("ecart");
    expect(await reconcile("adv", invoice.id, "F-1", 11_420)).toBe("facturee");
  });
});
