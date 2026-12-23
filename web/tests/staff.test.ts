import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, user } from "@/db/schema";
import { headcountAlerts, headcountReport, saveStaffRecord, staffWithoutRecord } from "@/domain/staff";
import { annualHeadcount, headcountOn, monthlyHeadcount, THRESHOLDS, thresholdStatus, type StaffRow } from "@/domain/staff-rules";
import { resetBusinessTables } from "./helpers";

const row = (userId: string, entryOn: string, extra: Partial<StaffRow> = {}): StaffRow => ({ userId, contractType: "cdi", fte: 100, entryOn, exitOn: null, ...extra });

describe("headcount rules (RG-EFF-01)", () => {
  it("counts part-time as a prorata and skips excluded contracts", () => {
    const rows = [row("a", "2025-01-01"), row("b", "2025-01-01", { fte: 50 }), row("c", "2025-01-01", { contractType: "apprentissage" }), row("d", "2025-01-01", { contractType: "cdd_remplacement" })];
    expect(headcountOn(rows, "2026-03-15")).toBe(1.5);
    expect(monthlyHeadcount(rows, "2026-03")).toBe(1.5);
  });
  it("prorates the month on presence days, exit day included", () => {
    expect(monthlyHeadcount([row("a", "2026-11-16")], "2026-11")).toBe(0.5); // 15 jours sur 30
    expect(monthlyHeadcount([row("a", "2025-01-01", { exitOn: "2026-11-15" })], "2026-11")).toBe(0.5);
    expect(headcountOn([row("a", "2025-01-01", { exitOn: "2026-11-15" })], "2026-11-15")).toBe(1);
    expect(headcountOn([row("a", "2025-01-01", { exitOn: "2026-11-15" })], "2026-11-16")).toBe(0);
  });
  it("averages the twelve monthly headcounts for the year", () => {
    // 12 salariés présents toute l'année, 12 de plus à partir de juillet : (6 × 12 + 6 × 24) / 12 = 18
    const rows = [...Array.from({ length: 12 }, (_, i) => row(`s${i}`, "2024-01-01")), ...Array.from({ length: 12 }, (_, i) => row(`t${i}`, "2025-07-01"))];
    expect(annualHeadcount(rows, 2025)).toBe(18);
  });
});

const months = (n: number, value: number) => Array.from({ length: n }, (_, i) => ({ month: new Date(Date.UTC(2025, 11 + i, 1)).toISOString().slice(0, 7), value }));
const T11 = THRESHOLDS.find((t) => t.size === 11)!;
const T20 = THRESHOLDS.find((t) => t.size === 20)!;

describe("threshold activation (RG-EFF-02, RG-EFF-03)", () => {
  it("activates after 12 consecutive months at or above the threshold, resets below", () => {
    const eleven = thresholdStatus(T11, months(12, 11), [], []);
    expect(eleven).toMatchObject({ state: "active", streak: 12, since: "2026-11" });
    const partial = thresholdStatus(T11, months(11, 11), [], []);
    expect(partial).toMatchObject({ state: "en_cours", streak: 11, remaining: 1 });
    const broken = thresholdStatus(T11, [...months(8, 12), { month: "2026-08", value: 10.9 }, ...months(3, 12)], [], []);
    expect(broken).toMatchObject({ state: "en_cours", streak: 3, remaining: 9 });
  });
  it("needs 5 consecutive calendar years for a 5-year threshold", () => {
    const years = [2021, 2022, 2023, 2024, 2025].map((year) => ({ year, value: 21 }));
    expect(thresholdStatus(T20, [], years, [])).toMatchObject({ state: "active", since: "2025" });
    expect(thresholdStatus(T20, [], years.slice(1), [])).toMatchObject({ state: "en_cours", remaining: 1 });
    expect(thresholdStatus(T20, [], [...years.slice(0, 4), { year: 2025, value: 19 }], []).state).toBe("non_concernee");
  });
  it("warns early when the projection reaches the threshold, otherwise stays quiet", () => {
    const projected = thresholdStatus(T11, months(3, 9), [], [{ month: "2027-02", value: 9 }, { month: "2027-03", value: 11 }]);
    expect(projected).toMatchObject({ state: "projetee", projectedMonth: "2027-03" });
    expect(thresholdStatus(T11, months(3, 9), [], [{ month: "2027-02", value: 9 }]).state).toBe("non_concernee");
  });
});

const admin = { id: "staff-ad", roles: ["AD"] };
const people = ["staff-1", "staff-2", "staff-3"];

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values([admin.id, ...people, "staff-frl"].map((id) => ({ id, name: id.toUpperCase(), email: `${id}@celaneo.test`, roles: id === "staff-frl" ? ["FRL"] : id === admin.id ? ["AD"] : ["SAL"] }))).onConflictDoNothing();
});

const input = (userId: string, extra = {}) => ({ userId, jobTitle: "Développeur", contractType: "cdi", fte: 100, college: "etam", entryOn: "2025-01-01", exitOn: null, ...extra });

describe("staff records and report", () => {
  it("lists active employees without record, then counts them once the record exists", async () => {
    expect((await staffWithoutRecord()).map((p) => p.id)).toEqual(expect.arrayContaining(people));
    await saveStaffRecord(admin.id, input("staff-1"));
    await saveStaffRecord(admin.id, input("staff-2", { fte: 60 }));
    await saveStaffRecord(admin.id, input("staff-3", { contractType: "apprentissage" }));
    await saveStaffRecord(admin.id, input("staff-2", { fte: 80 })); // mise à jour, pas de doublon
    const r = await headcountReport("2026-11-10");
    expect(r.current).toBe(1.8);
    expect(r.lines).toHaveLength(3);
    expect(r.missing.map((m) => m.id)).not.toContain("staff-1");
    expect((await db.select().from(auditLog)).some((a) => a.object === "staff_record:staff-1")).toBe(true);
  });
  it("projects planned entries within the horizon and raises an alert", async () => {
    for (let i = 0; i < 10; i++) {
      await db.insert(user).values({ id: `staff-new-${i}`, name: `NEW ${i}`, email: `staff-new-${i}@celaneo.test`, roles: ["SAL"] }).onConflictDoNothing();
      await saveStaffRecord(admin.id, input(`staff-new-${i}`, { entryOn: "2027-02-01" }));
    }
    const r = await headcountReport("2026-11-10");
    const t = r.thresholds.find((x) => x.size === 11)!;
    expect(t.state).toBe("projetee");
    expect(t.projectedMonth).toBe("2027-02");
    expect(headcountAlerts(r).map((a) => a.title)).toContain("Seuil de 11 salariés atteint en 2027-02 selon les entrées prévues");
  });
  it("refuses freelances, bad quotas, unknown contracts and inverted dates", async () => {
    await expect(saveStaffRecord(admin.id, input("staff-frl"))).rejects.toThrow("freelance");
    await expect(saveStaffRecord(admin.id, input("staff-1", { fte: 5 }))).rejects.toThrow("quotité");
    await expect(saveStaffRecord(admin.id, input("staff-1", { contractType: "inconnu" }))).rejects.toThrow("Type de contrat");
    await expect(saveStaffRecord(admin.id, input("staff-1", { exitOn: "2024-01-01" }))).rejects.toThrow("sortie");
    await expect(saveStaffRecord(admin.id, input("nobody"))).rejects.toThrow("introuvable");
  });
});
