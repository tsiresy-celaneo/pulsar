import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { reconcile } from "@/domain/billing";
import { commissionCents, parseTiers } from "@/domain/commission-rules";
import { commissions, createPlan, validateCommission } from "@/domain/commissions";
import { activateContract, updateDraft } from "@/domain/contracts";
import { markEntered, payrollRecap } from "@/domain/payroll";
import { recordPayment } from "@/domain/receivables";
import { expectedDays } from "@/domain/timesheet-rules";
import { latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const admin = { id: "admin", roles: ["AD"] };
const mine = async () => (await commissions("u"))[0];
let invoiceId: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "emp-c", name: "Cam COM", email: "cam.com@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier("emp-c");
  const c = await signedMission("Com");
  await updateDraft("adv", c.id, { consultantId: "emp-c", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
  await activateContract("adv", c.id);
  const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 20 ? 1 : 0]));
  await saveTimesheet("emp-c", c.id, "2026-10", days, { submit: true, attested: true });
  await lockTimesheet("adv", (await latestSheet(c.id, "2026-10")).id);
  invoiceId = (await db.query.preInvoice.findFirst())!.id;
});

describe("scale (RG-VAR-03, 14)", () => {
  const plan = { minMargin: 15, tiers: [{ from: 0, rate: 4 }, { from: 20, rate: 8 }] };
  it("applies the reached tier to the whole base (CA-070, CA-071)", () => {
    expect(commissionCents(180_000, 18, plan).cents).toBe(7_200);
    expect(commissionCents(200_000, 20, plan).cents).toBe(16_000);
    expect(commissionCents(100_000, 12, plan).cents).toBe(0);
  });
  it("reads the scale", () => {
    expect(parseTiers("0:4, 20:8")).toEqual([{ from: 0, rate: 4 }, { from: 20, rate: 8 }]);
    expect(parseTiers("abc")).toBeNull();
  });
});

describe("lifecycle (RG-VAR-04, 05)", () => {
  it("goes from potential to acquired when the invoice is fully paid", async () => {
    expect(await commissions("u")).toEqual([]); // sans plan, rien
    await createPlan("admin", { userId: "u", startDate: "2026-01-01", minMargin: 15, tiers: "0:4, 20:8" });
    expect(await mine()).toMatchObject({ status: "potentielle", rate: 8, cents: 48_000 });
    await reconcile("adv", invoiceId, "F-C", 12_000);
    expect((await mine()).status).toBe("theorique");
    await recordPayment("adv", invoiceId, "2026-11-10", 700_000);
    await expect(validateCommission(admin, invoiceId)).rejects.toThrow("acquise");
    await recordPayment("adv", invoiceId, "2026-11-10", 740_000);
    expect((await mine()).status).toBe("acquise");
  });
  it("is validated by another administrator, then frozen", async () => {
    await expect(validateCommission({ id: "x", roles: ["CO"] }, invoiceId)).rejects.toThrow("administrateur");
    await expect(validateCommission({ id: "u", roles: ["AD"] }, invoiceId)).rejects.toThrow("autre");
    await validateCommission(admin, invoiceId);
    await createPlan("admin", { userId: "u", startDate: "2026-11-01", minMargin: 0, tiers: "0:50" });
    expect(await mine()).toMatchObject({ status: "validee", cents: 48_000 });
  });
  it("joins the payroll recap once (RG-PAIE-01)", async () => {
    await db.insert(user).values({ id: "u", name: "Ugo CO", email: "ugo.co@celaneo.test", roles: ["CO"] }).onConflictDoNothing();
    const line = async () => (await payrollRecap("2026-10")).find((l) => l.userId === "u")!;
    expect((await line()).commissionCents).toBe(48_000);
    await markEntered("adv", "u", "2026-10");
    expect(await line()).toMatchObject({ entered: true, commissionCents: 48_000 });
    expect((await payrollRecap("2026-11")).find((l) => l.userId === "u")!.commissionCents).toBe(0);
  });
});
