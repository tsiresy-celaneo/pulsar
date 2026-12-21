import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { activateContract, updateDraft } from "@/domain/contracts";
import { addExpense, decideExpense } from "@/domain/expenses";
import { closeRectification, markEntered, payrollRecap, pendingRectifications, vouchers } from "@/domain/payroll";
import { expectedDays } from "@/domain/timesheet-rules";
import { correctTimesheet, latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { csv } from "@/lib/csv";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const emp = "emp-p";
let contractId: number;
const line = async () => (await payrollRecap("2026-10")).find((l) => l.userId === emp)!;

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values({ id: emp, name: "Ana PAIE", email: "ana.paie@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier(emp);
  contractId = (await signedMission("Paie")).id;
  await updateDraft("adv", contractId, { consultantId: emp, startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
  await activateContract("adv", contractId);
});

describe("payroll (RG-PAIE, RG-TR-01, RG-RECT-01)", () => {
  it("gives one voucher per full day without a reimbursed meal (CA-050)", () => {
    expect(vouchers({ a: 1, b: 1, c: 0.5, d: 0 }, new Set(["b"]))).toBe(1);
  });
  it("waits for a validated CRA", async () => {
    expect((await line()).days).toBeNull();
    await expect(markEntered("adv", emp, "2026-10")).rejects.toThrow("CRA");
  });
  it("sums days, vouchers and expenses, then freezes them once entered", async () => {
    const meal = await addExpense({ id: emp, roles: ["SAL"] }, { spentOn: "2026-10-01", category: "repas", ttcCents: 1500, vatCents: 100, proof: new TextEncoder().encode("%PDF-1.4") });
    await decideExpense({ id: "adv", roles: ["ADV"] }, meal.id, true);
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d) => [d, 1]));
    await saveTimesheet(emp, contractId, "2026-10", days, { submit: true, attested: true });
    expect(await line()).toMatchObject({ days: 22, vouchers: 21, expensesCents: 1500, entered: false });
    await markEntered("adv", emp, "2026-10");
    expect(await line()).toMatchObject({ vouchers: 21, expensesCents: 1500, entered: true });
    expect((await db.query.expense.findMany())[0].status).toBe("remboursee");
    await expect(markEntered("adv", emp, "2026-10")).rejects.toThrow("Déjà");
  });
  it("raises rectifications when a locked CRA is corrected", async () => {
    const sheet = await latestSheet(contractId, "2026-10");
    await lockTimesheet("adv", sheet.id);
    await correctTimesheet("adv", sheet.id, { ...sheet.days, "2026-10-02": 0 }, "Jour non travaillé");
    const pending = await pendingRectifications();
    expect(pending.map((p) => [p.r.kind, p.r.delta])).toEqual([["paie", -1], ["titres", -1]]);
    await closeRectification("adv", pending[0].r.id);
    await expect(closeRectification("adv", pending[0].r.id)).rejects.toThrow("déjà fait");
  });
  it("exports a CSV that cannot run formulas", () => {
    expect(csv([["=1+1", 'a;"b"', -2]])).toBe('﻿\'=1+1;"a;""b""";-2');
  });
});
