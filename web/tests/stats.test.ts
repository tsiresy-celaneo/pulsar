import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, lead, leave, user } from "@/db/schema";
import { activateContract, updateDraft } from "@/domain/contracts";
import { statsReport } from "@/domain/stats";
import {
  buildIndicators, businessDaysIn, delta, DEAL_FUNNEL, formatValue, funnel, lastRanges, metricsFor, NEED_FUNNEL, parsePeriod, rangeOf, shiftRange, tone, type StatsData,
} from "@/domain/stats-rules";
import { csv } from "@/lib/csv";
import { expectedDays } from "@/domain/timesheet-rules";
import { lockTimesheet, latestSheet, saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

describe("periods", () => {
  it("builds month, quarter and year ranges", () => {
    expect(rangeOf("mois", "2026-10")).toMatchObject({ from: "2026-10-01", to: "2026-10-31", months: ["2026-10"], key: "2026-10" });
    expect(rangeOf("trimestre", "2026-11")).toMatchObject({ from: "2026-10-01", to: "2026-12-31", label: "T4 2026", key: "2026-10" });
    expect(rangeOf("annee", "2026-05")).toMatchObject({ from: "2026-01-01", to: "2026-12-31", label: "2026", months: expect.arrayContaining(["2026-01", "2026-12"]) });
    expect(rangeOf("mois", "2028-02").to).toBe("2028-02-29");
  });
  it("shifts across year ends and lists the last six periods ending on the chosen one", () => {
    expect(shiftRange(rangeOf("trimestre", "2026-02"), -1).key).toBe("2025-10");
    expect(lastRanges(rangeOf("mois", "2026-02"), 3).map((r) => r.key)).toEqual(["2025-12", "2026-01", "2026-02"]);
    expect(lastRanges(rangeOf("annee", "2026-02")).at(0)!.key).toBe("2021-01");
  });
  it("falls back on the current month for invalid or future parameters", () => {
    expect(parsePeriod({ periode: "x", ref: "n'importe quoi" }, "2026-12").key).toBe("2026-12");
    expect(parsePeriod({ periode: "trimestre", ref: "2027-05" }, "2026-12")).toMatchObject({ kind: "trimestre", key: "2026-10" });
    expect(parsePeriod({ periode: "annee", ref: "2025-03" }, "2026-12")).toMatchObject({ kind: "annee", key: "2025-01" });
  });
});

describe("evolution", () => {
  it("is relative for amounts and in points for rates", () => {
    expect(delta("cents", 120, 100)).toEqual({ kind: "pct", value: 20 });
    expect(delta("percent", 62.5, 60)).toEqual({ kind: "pt", value: 2.5 });
    expect(delta("count", 5, 0)).toBeNull();
    expect(delta("count", 0, 0)).toEqual({ kind: "pct", value: 0 });
    expect(delta("days", null, 3)).toBeNull();
  });
  it("judges the direction by what is good for the indicator", () => {
    expect(tone({ kind: "pct", value: 5 }, "up")).toBe("good");
    expect(tone({ kind: "pt", value: 5 }, "down")).toBe("bad");
    expect(tone(null, "up")).toBe("neutral");
  });
  it("formats values", () => {
    const euros = (c: number) => `${c / 100} €`;
    expect(formatValue("cents", 12_300, euros)).toBe("123 €");
    expect(formatValue("percent", 12.5, euros)).toContain("12,5");
    expect(formatValue("days", null, euros)).toBe("—");
  });
});

describe("funnel", () => {
  it("counts files that went at least as far, with step and overall conversion", () => {
    const rows = funnel([0, 0, 1, 2, 5], NEED_FUNNEL);
    expect(rows.map((r) => r.reached)).toEqual([5, 3, 2, 1, 1, 1]);
    expect(rows[1]).toMatchObject({ fromPrevious: 60, fromStart: 60 });
    expect(rows[2].fromPrevious).toBe(66.7);
    expect(rows[5].fromStart).toBe(20);
    expect(funnel([], DEAL_FUNNEL)[3]).toMatchObject({ reached: 0, fromPrevious: null, fromStart: null });
  });
});

const oct = rangeOf("mois", "2026-10");
const sep = rangeOf("mois", "2026-09");

describe("metrics", () => {
  it("counts business days of an absence inside the period only", () => {
    // 28 sept. (lundi) au 2 oct. (vendredi) : 3 jours ouvrés en octobre ? non, 2 (1er et 2 octobre).
    expect(businessDaysIn("2026-09-28", "2026-10-02", oct)).toBe(2);
    expect(businessDaysIn("2026-09-28", "2026-10-02", sep)).toBe(3);
    expect(businessDaysIn("2026-10-10", "2026-10-11", oct)).toBe(0);
  });
  const data: StatsData = {
    margins: [{ month: "2026-10", revenueCents: 1_000_000, costCents: 700_000 }, { month: "2026-09", revenueCents: 800_000, costCents: 600_000 }],
    occupancy: [...["2026-09", "2026-10"].flatMap((month) => [true, true, false, false].map((onMission) => ({ month, onMission })))],
    needs: [{ receivedOn: "2026-10-02", rank: 5 }, { receivedOn: "2026-10-09", rank: 1 }, { receivedOn: "2026-09-09", rank: 0 }],
    deals: [
      { createdOn: "2026-10-01", rank: 6, signedOn: "2026-10-20", netCents: 900_000 },
      { createdOn: "2026-09-01", rank: 6, signedOn: "2026-10-03", netCents: 100_000 },
      { createdOn: "2026-10-05", rank: 0, signedOn: null, netCents: 0 },
    ],
    payments: [
      { paidOn: "2026-10-10", dueOn: "2026-10-05", amountCents: 100_000 },
      { paidOn: "2026-10-12", dueOn: "2026-10-20", amountCents: 50_000 },
    ],
    absences: [{ start: "2026-10-12", end: "2026-10-14" }],
    headcount: 3,
    calls: [{ on: "2026-10-02", outcome: "rdv" }, { on: "2026-10-03", outcome: "messagerie" }, { on: "2026-09-03", outcome: "interesse" }],
    leads: [{ receivedOn: "2026-10-01", converted: true }, { receivedOn: "2026-10-02", converted: false }],
  };
  it("computes every indicator of a period", () => {
    const m = metricsFor(data, oct);
    expect(m.ca!.value).toBe(1_000_000);
    expect(m.marge!.value).toBe(300_000);
    expect(m.marge!.detail).toContain("30 %");
    expect(m.occupation!.value).toBe(50);
    expect(m.besoins!.value).toBe(50);
    expect(m.solution!.value).toBe(1_000_000);
    expect(m.encaissements!.value).toBe(150_000);
    expect(m.retard!.value).toBe(2.5);
    // 3 jours / (3 salariés × 22 jours ouvrés)
    expect(m.absenteisme!.value).toBe(4.5);
    expect(m.appels!.value).toBe(2);
    expect(m.appels!.detail).toContain("50 % joints");
    expect(m.leads!.value).toBe(1);
  });
  it("leaves a rate empty when there is nothing to divide by", () => {
    const m = metricsFor({ ...data, needs: [], absences: [], headcount: 0 }, rangeOf("mois", "2026-01"));
    expect(m.besoins!.value).toBeNull();
    expect(m.absenteisme!.value).toBeNull();
    expect(m.ca!.value).toBeNull();
    expect(m.retard!.value).toBeNull();
  });
  it("shows only the sections present in the data, with evolution and a six point series", () => {
    const list = buildIndicators({ margins: data.margins, calls: data.calls }, oct);
    expect(list.map((i) => i.key)).toEqual(["ca", "marge", "appels"]);
    const ca = list[0];
    expect(ca.series).toHaveLength(6);
    expect(ca.series.slice(0, 4)).toEqual([null, null, null, null]);
    expect(ca).toMatchObject({ value: 1_000_000, previous: 800_000, delta: { kind: "pct", value: 25 } });
    expect(buildIndicators({}, oct)).toEqual([]);
  });
  it("exports signed numbers without a formula guard", () => {
    expect(csv([["-12,50", "=1+1", "+3"]])).toContain("-12,50;'=1+1;'+3");
  });
});

describe("statistics by role and perimeter", () => {
  beforeAll(async () => {
    await resetBusinessTables();
    await db.insert(user).values([
      { id: "emp-s", name: "Sam STAT", email: "sam.stat@celaneo.test", roles: ["SAL"] },
      { id: "sdr-s", name: "Sdr STAT", email: "sdr.stat@celaneo.test", roles: ["SDR"] },
    ]).onConflictDoNothing();
    await completeDossier("emp-s");
    const c = await signedMission("Stat");
    await updateDraft("adv", c.id, { consultantId: "emp-s", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
    await activateContract("adv", c.id);
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 20 ? 1 : 0]));
    await saveTimesheet("emp-s", c.id, "2026-10", days, { submit: true, attested: true });
    await lockTimesheet("adv", (await latestSheet(c.id, "2026-10")).id);
    await db.insert(leave).values({ userId: "emp-s", type: "maladie", startDate: "2026-10-12", endDate: "2026-10-14", status: "validee" });
    await db.insert(leave).values({ userId: "emp-s", type: "conge", startDate: "2026-10-19", endDate: "2026-10-23", status: "validee" });
    await db.insert(auditLog).values([
      { actorId: "sdr-s", action: "call", object: "prospect:1", detail: { outcome: "rdv" }, at: new Date("2026-10-05T10:00:00Z") },
      { actorId: "other-sdr", action: "call", object: "prospect:2", detail: { outcome: "rdv" }, at: new Date("2026-10-05T10:00:00Z") },
    ]);
    await db.insert(lead).values({ firstName: "L", lastName: "Ead", companyName: "Acme", source: "Site", status: "traite", receivedAt: new Date("2026-10-04T10:00:00Z") });
  });
  const keys = async (id: string, roles: string[]) => (await statsReport({ id, roles }, oct)).indicators.map((i) => i.key);
  const value = async (id: string, roles: string[], key: string) => (await statsReport({ id, roles }, oct)).indicators.find((i) => i.key === key)?.value;

  it("gives each role only the indicators of its domains", async () => {
    expect(await keys("sdr-s", ["SDR"])).toEqual(["appels", "leads"]);
    expect(await keys("dl", ["DL"])).toEqual(["occupation", "besoins"]);
    expect(await keys("adv", ["ADV"])).toEqual(["occupation", "solution", "encaissements", "retard", "absenteisme"]);
    expect(await keys("sal", ["SAL"])).toEqual([]);
    expect(await keys("sa", ["SA"])).toHaveLength(10);
  });
  it("computes margins from the viewer's perimeter", async () => {
    expect(await value("u", ["CO"], "ca")).toBe(1_200_000);
    expect(await value("u", ["CO"], "marge")).toBe(600_000);
    expect(await value("other", ["CO"], "ca")).toBeNull();
  });
  it("counts calls of the perimeter only, and absences without paid leave", async () => {
    expect(await value("sdr-s", ["SDR"], "appels")).toBe(1);
    expect(await value("sa", ["AD"], "appels")).toBe(2);
    expect(await value("sa", ["AD"], "leads")).toBe(1);
    // Maladie 12 au 14 oct. (3 jours) ; le congé payé n'est pas une absence.
    const rate = (await value("adv", ["ADV"], "absenteisme"))!;
    expect(rate).toBeGreaterThan(0);
    expect(await value("mgr", ["MGR"], "absenteisme")).toBeNull();
  });
  it("sees a person on mission in the occupancy rate", async () => {
    expect(await value("u", ["CO"], "occupation")).toBe(100);
    expect(await value("other", ["CO"], "occupation")).toBeNull();
  });
});
