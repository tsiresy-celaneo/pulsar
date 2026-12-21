import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { activateContract, updateDraft } from "@/domain/contracts";
import { margin, marginsFor } from "@/domain/margins";
import { expectedDays } from "@/domain/timesheet-rules";
import { correctTimesheet, latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "emp-m", name: "Mia MARGE", email: "mia.marge@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier("emp-m");
  const c = await signedMission("Marge");
  await updateDraft("adv", c.id, { consultantId: "emp-m", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
  await activateContract("adv", c.id);
  const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 20 ? 1 : 0]));
  await saveTimesheet("emp-m", c.id, "2026-10", days, { submit: true, attested: true });
  await lockTimesheet("adv", (await latestSheet(c.id, "2026-10")).id);
});

describe("margins (RG-COUT-05..07, 10)", () => {
  it("computes margin, rate and margin per day", () => {
    expect(margin(1_300_000, 900_000, 20)).toEqual({ marginCents: 400_000, rate: 30.77, perDayCents: 20_000 });
    expect(margin(0, 100, 0)).toEqual({ marginCents: -100, rate: null, perDayCents: null });
  });
  it("uses the employer cost, inside the viewer's perimeter", async () => {
    const [row] = await marginsFor({ id: "u", roles: ["CO"] });
    expect(row).toMatchObject({ days: 20, revenueCents: 1_200_000, costCents: 600_000, rate: 50 });
    expect(await marginsFor({ id: "other", roles: ["CO"] })).toEqual([]);
  });
  it("books a correction on its own month", async () => {
    const sheet = (await db.query.timesheet.findFirst())!;
    const worked = Object.keys(sheet.days).find((d) => sheet.days[d] === 1)!;
    await correctTimesheet("adv", sheet.id, { ...sheet.days, [worked]: 0 }, "Erreur");
    expect((await marginsFor({ id: "u", roles: ["CO"] }))[0]).toMatchObject({ days: 19, revenueCents: 1_140_000 });
  });
});
