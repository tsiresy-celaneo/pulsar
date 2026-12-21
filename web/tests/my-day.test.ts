import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { activateContract, updateDraft } from "@/domain/contracts";
import { myDay } from "@/domain/my-day";
import { createNeed } from "@/domain/needs";
import { expectedDays } from "@/domain/timesheet-rules";
import { saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const adv = { id: "adv", roles: ["ADV"] };
const employee = { id: "day-emp", roles: ["SAL"] };
const sales = { id: "u", roles: ["CO"] };
const titles = async (who: { id: string; roles: string[] }) => (await myDay(who)).tasks.map((t) => t.title);

let contractId: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "day-emp", name: "Emma DAY", email: "emma.day@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier("day-emp");
  contractId = (await signedMission("Day")).id;
  const need = (await db.query.need.findFirst())!;
  await createNeed("u", { title: "Sans CV", companyId: need.companyId, contactId: need.contactId, receivedAt: new Date("2026-11-02T09:00:00"), channel: "Salon", targetRate: 500, months: 3, positions: 1 });
});

describe("my day", () => {
  it("shows the back office what is waiting for them", async () => {
    expect(await titles(adv)).toEqual(["Contrat à activer"]);
    await updateDraft("adv", contractId, { consultantId: "day-emp", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: 20, signedOn: "2026-09-25", questionnaireOk: true });
    await activateContract("adv", contractId);
  });
  it("asks the employee for their missing CRA, and nothing else", async () => {
    expect(await titles(employee)).toEqual(["CRA à remplir : octobre 2026", "CRA à remplir : novembre 2026"]);
    expect((await myDay(employee)).openNeeds).toBeNull();
  });
  it("warns at 85 % of the day cap (D377) and lists sheets to lock", async () => {
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 18 ? 1 : 0]));
    await saveTimesheet("day-emp", contractId, "2026-10", days, { submit: true, attested: true });
    expect(await titles(adv)).toEqual(["Plafond de jours atteint à 90 %", "CRA à verrouiller : octobre 2026"]);
  });
  it("flags late needs to their owner only (RG-CRM-02)", async () => {
    expect((await titles(sales))[0]).toMatch(/^Besoin sans CV/);
    expect(await titles({ id: "other", roles: ["CO"] })).toEqual([]);
    expect((await myDay(sales)).openNeeds).toBe(1);
  });
});
