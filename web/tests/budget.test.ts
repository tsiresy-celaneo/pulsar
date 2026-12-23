import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { addFixedCharge, budgetReport, getBudget, listFixedCharges, removeFixedCharge, saveBudget } from "@/domain/budget";
import { closedMonths, compare, fixedChargesFor, missionDays, parseEuros, statement, emptyAmounts } from "@/domain/budget-rules";
import { activateContract, updateDraft } from "@/domain/contracts";
import { listEmployees } from "@/domain/employees";
import { DomainError } from "@/domain/errors";
import { expectedDays } from "@/domain/timesheet-rules";
import { latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { monthlyEmployerCost } from "@/sim/payfit";
import { can } from "@/lib/permissions";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

describe("budget rules (pure)", () => {
  it("computes result and margin from products and charges", () => {
    const a = { ...emptyAmounts(), ca_esn: 1_000_000, ca_solution: 500_000, masse_salariale: 600_000, freelances: 100_000, frais: 50_000, charges_fixes: 150_000 };
    expect(statement(a)).toEqual({ revenueCents: 1_500_000, chargesCents: 900_000, resultCents: 600_000, marginRate: 40 });
    expect(statement(emptyAmounts())).toMatchObject({ resultCents: 0, marginRate: null });
  });
  it("flags a charge over budget and a product under budget beyond the threshold, in € and %", () => {
    expect(compare("charge", 100_000, 125_000, 10)).toEqual({ budgetCents: 100_000, actualCents: 125_000, varianceCents: 25_000, variancePct: 25, status: "depassement" });
    expect(compare("charge", 100_000, 108_000, 10).status).toBe("ok");
    expect(compare("charge", 100_000, 60_000, 10)).toMatchObject({ varianceCents: -40_000, variancePct: -40, status: "ok" });
    expect(compare("produit", 100_000, 70_000, 10)).toMatchObject({ variancePct: -30, status: "sous_realisation" });
    expect(compare("produit", 100_000, 150_000, 10).status).toBe("ok");
    expect(compare("charge", 0, 5_000, 10)).toMatchObject({ variancePct: null, status: "depassement" });
  });
  it("only compares closed months", () => {
    expect(closedMonths(2026, "2026-04")).toEqual(["2026-01", "2026-02", "2026-03"]);
    expect(closedMonths(2027, "2026-11")).toEqual([]);
    expect(closedMonths(2025, "2026-11")).toHaveLength(12);
  });
  it("applies fixed charges on their months and counts a mission's business days", () => {
    const charges = [{ label: "Loyer", amountCents: 200_000, fromMonth: "2026-03", toMonth: null }, { label: "Salon", amountCents: 50_000, fromMonth: "2026-04", toMonth: "2026-04" }];
    expect([fixedChargesFor(charges, "2026-02"), fixedChargesFor(charges, "2026-04"), fixedChargesFor(charges, "2026-05")]).toEqual([0, 250_000, 200_000]);
    expect(missionDays({ startDate: "2026-11-16", endDate: "2027-03-31" }, "2026-11")).toBe(11);
  });
  it("parses euro input and refuses negatives and text", () => {
    expect(parseEuros("1 250,50")).toBe(125_050);
    expect(parseEuros("")).toBe(0);
    expect(parseEuros("-5")).toBeNull();
    expect(parseEuros("abc")).toBeNull();
  });
});

describe("budget and income statement", () => {
  beforeAll(async () => {
    await resetBusinessTables();
    await db.insert(user).values({ id: "emp-b", name: "Bob BUDGET", email: "bob.budget@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
    await completeDossier("emp-b");
    const c = await signedMission("Budget");
    await updateDraft("adv", c.id, { consultantId: "emp-b", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
    await activateContract("adv", c.id);
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 20 ? 1 : 0]));
    await saveTimesheet("emp-b", c.id, "2026-10", days, { submit: true, attested: true });
    await lockTimesheet("adv", (await latestSheet(c.id, "2026-10")).id);
  });

  it("builds the monthly statement: billed month is actual, current month is projected", async () => {
    const r = await budgetReport(2026);
    const staff = (await Promise.all((await listEmployees()).map((u) => monthlyEmployerCost(u.email)))).reduce((t, v) => t + Math.round(v * 100), 0);
    const oct = r.months.find((m) => m.month === "2026-10")!;
    expect(oct).toMatchObject({ forecast: false, amounts: { ca_esn: 1_200_000, masse_salariale: staff } });
    expect(oct.resultCents).toBe(1_200_000 - staff);
    const nov = r.months.find((m) => m.month === "2026-11")!;
    expect(nov.forecast).toBe(true);
    expect(nov.amounts.ca_esn).toBe(missionDays({ startDate: "2026-10-01", endDate: "2027-03-31" }, "2026-11") * 600 * 100);
    expect(r.months.find((m) => m.month === "2026-08")!.amounts.ca_esn).toBe(0);
  });

  it("adds fixed charges to the statement and removes them", async () => {
    await addFixedCharge("u", { label: "Loyer", amount: "1 000", fromMonth: "2026-10", toMonth: "" });
    expect((await budgetReport(2026)).months.find((m) => m.month === "2026-10")!.amounts.charges_fixes).toBe(100_000);
    await expect(addFixedCharge("u", { label: "Erreur", amount: "10", fromMonth: "2026-05", toMonth: "2026-01" })).rejects.toBeInstanceOf(DomainError);
    await expect(addFixedCharge("u", { label: "", amount: "10", fromMonth: "2026-05", toMonth: "" })).rejects.toBeInstanceOf(DomainError);
    const [row] = await listFixedCharges();
    await removeFixedCharge("u", row.id);
    expect((await budgetReport(2026)).months.find((m) => m.month === "2026-10")!.amounts.charges_fixes).toBe(0);
  });

  it("saves the budget by month, audits it, compares to actuals and raises alerts", async () => {
    const empty = await budgetReport(2026);
    expect(empty.alerts).toEqual([]);
    await addFixedCharge("u", { label: "Loyer", amount: "1000", fromMonth: "2026-10", toMonth: "2026-10" });
    await saveBudget("u", 2026, [
      { post: "ca_esn", month: 10, raw: "15 000" },
      { post: "charges_fixes", month: 10, raw: "500,00" },
      { post: "frais", month: 3, raw: "" },
    ]);
    expect((await getBudget(2026)).amounts.ca_esn[9]).toBe(1_500_000);
    expect(await db.query.auditLog.findFirst({ where: (a, { eq }) => eq(a.object, "budget:2026") })).toBeTruthy();

    const r = await budgetReport(2026);
    const ca = r.comparison.find((c) => c.key === "ca_esn")!;
    expect(ca).toMatchObject({ budgetCents: 1_500_000, actualCents: 1_200_000, varianceCents: -300_000, variancePct: -20, status: "sous_realisation" });
    const fixed = r.comparison.find((c) => c.key === "charges_fixes")!;
    expect(fixed).toMatchObject({ varianceCents: 50_000, variancePct: 100, status: "depassement" });
    expect(r.alerts.map((a) => a.key)).toEqual(expect.arrayContaining(["ca_esn", "charges_fixes"]));
    // Novembre n'est pas clos : la projection ne compte pas dans le réalisé comparé.
    expect(r.closed).not.toContain("2026-11");
  });

  it("refuses invalid input without writing anything", async () => {
    const before = await getBudget(2026);
    await expect(saveBudget("u", 2026, [{ post: "ca_esn", month: 1, raw: "100" }, { post: "frais", month: 2, raw: "-3" }])).rejects.toBeInstanceOf(DomainError);
    await expect(saveBudget("u", 2026, [{ post: "inconnu", month: 1, raw: "1" }])).rejects.toBeInstanceOf(DomainError);
    await expect(saveBudget("u", 1999, [])).rejects.toBeInstanceOf(DomainError);
    expect(await getBudget(2026)).toEqual(before);
  });

  it("reserves reading to direction and writing to the administrator", () => {
    expect(can({ roles: ["AD"] }, "budget", "write")).toBe(true);
    expect(can({ roles: ["DD"] }, "budget", "read")).toBe(true);
    expect(can({ roles: ["DD"] }, "budget", "write")).toBe(false);
    expect(can({ roles: ["CO", "ADV", "BU"] }, "budget", "read")).toBe(false);
  });
});
