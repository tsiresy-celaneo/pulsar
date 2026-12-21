import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { activateContract, updateDraft } from "@/domain/contracts";
import { daysError, expectedDays, splitAtCap, totalDays } from "@/domain/timesheet-rules";
import { controlTimesheet, correctTimesheet, latestSheet, lockTimesheet, refuseTimesheet, saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const october = expectedDays("2026-10", "2026-10-01", "2027-03-31");
/** Mois complet en tenant compte des absences simulées de Léa (14 entière, 23 demie). */
const octoberDays = () => {
  const days = Object.fromEntries(october.filter((d) => d !== "2026-10-14").map((d) => [d, 1]));
  days["2026-10-23"] = 0.5;
  return days;
};

let contractId: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "lea", name: "Léa MOREAU", email: "lea.moreau@celaneo.test", roles: ["SAL"] })
    .onConflictDoUpdate({ target: user.email, set: { id: "lea" } });
  await completeDossier("lea");
  const c = await signedMission("Lea");
  contractId = c.id;
  await updateDraft("adv", c.id, { consultantId: "lea", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: 30, signedOn: "2026-09-25", questionnaireOk: true });
  await activateContract("adv", c.id);
});

describe("entry rules", () => {
  it("accepts working days only, with values 0, 0.5 or 1 (RG-ACT-02)", () => {
    expect(october).toHaveLength(22);
    expect(daysError({ "2026-10-03": 1 }, october, {})).toContain("jour ouvré");
    expect(daysError({ "2026-10-01": 2 }, october, {})).toContain("0, 0,5 ou 1");
  });
  it("respects payroll absences (RG-ACT-03, CA-030)", () => {
    expect(daysError({ "2026-10-14": 1 }, october, { "2026-10-14": 1 })).toContain("absence");
    expect(daysError({ "2026-10-23": 1 }, october, { "2026-10-23": 0.5 })).toContain("absence");
    expect(daysError({ "2026-10-23": 0.5 }, october, { "2026-10-23": 0.5 })).toBeNull();
  });
  it("leaves days beyond the cap unbilled (RG-ACT-05)", () => {
    const { billable, excess } = splitAtCap({ a: 1, b: 1, c: 1 }, 10, 8.5);
    expect(billable).toEqual({ a: 1, b: 0.5 });
    expect(excess).toBe(1.5);
  });
});

describe("workflow (RG-CRA-01, 02, 07, 08)", () => {
  const save = (days: Record<string, number>, options?: { submit?: boolean; attested?: boolean }, who = "lea") =>
    saveTimesheet(who, contractId, "2026-10", days, options);

  it("belongs to the consultant and to a started month", async () => {
    await expect(save({}, {}, "intruder")).rejects.toThrow("pas le vôtre");
    await expect(saveTimesheet("lea", contractId, "2026-12", {})).rejects.toThrow("pas encore commencé");
  });
  it("needs the attestation and every day before submission", async () => {
    await save({ "2026-10-01": 1 });
    await expect(save(octoberDays(), { submit: true })).rejects.toThrow("attestation");
    await expect(save({ "2026-10-01": 1 }, { submit: true, attested: true })).rejects.toThrow("non renseigné");
  });
  it("is controlled automatically when there is no anomaly, then read-only", async () => {
    expect(await save(octoberDays(), { submit: true, attested: true })).toBe("controle");
    expect(totalDays(octoberDays())).toBe(20.5);
    await expect(save(octoberDays())).rejects.toThrow("plus modifiable");
  });
  it("goes back to draft when refused", async () => {
    const sheet = await latestSheet(contractId, "2026-10");
    await expect(refuseTimesheet("adv", sheet.id, " ")).rejects.toThrow("motif");
    await refuseTimesheet("adv", sheet.id, "Jour manquant");
    process.env.PAYFIT_STALE = "1";
    expect(await save(octoberDays(), { submit: true, attested: true })).toBe("soumis"); // CA-311
    delete process.env.PAYFIT_STALE;
  });
  it("is locked after control, and corrected by a new version", async () => {
    const sheet = await latestSheet(contractId, "2026-10");
    await expect(lockTimesheet("adv", sheet.id)).rejects.toThrow("contrôlé");
    await controlTimesheet("adv", sheet.id);
    await lockTimesheet("adv", sheet.id);
    const corrected = await correctTimesheet("adv", sheet.id, { ...octoberDays(), "2026-10-01": 0 }, "Jour non travaillé");
    expect([corrected.version, corrected.status]).toEqual([2, "verrouille"]);
    await expect(correctTimesheet("adv", sheet.id, octoberDays(), "x")).rejects.toThrow("plus récente");
  });
  it("flags a month that exceeds the cap", async () => {
    const days = Object.fromEntries(expectedDays("2026-11", "2026-10-01", "2027-03-31").filter((d) => d !== "2026-11-20").map((d) => [d, 1]));
    expect(await saveTimesheet("lea", contractId, "2026-11", days, { submit: true, attested: true })).toBe("soumis");
    expect((await latestSheet(contractId, "2026-11")).anomalies[0]).toContain("Plafond");
  });
});
