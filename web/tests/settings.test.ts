import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, user } from "@/db/schema";
import { levelAt } from "@/domain/dunning-rules";
import { addExpense } from "@/domain/expenses";
import { mileage, overCap } from "@/domain/expense-rules";
import { requestLeave } from "@/domain/leaves";
import { addItem, assertActive, labelsOf, listItems, options, renameItem, setItemActive } from "@/domain/referentials";
import { dunningLevels, getSettings, hotelCapCents, kmRates, resetSetting, setSetting, settingHistoryEntries } from "@/domain/settings";
import { like } from "drizzle-orm";
import { resetBusinessTables } from "./helpers";

const admin = "adm-set";

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values([
    { id: admin, name: "Admin SET", email: "admin.set@celaneo.test", roles: ["AD"] },
    { id: "emp-set", name: "Zoé SET", email: "zoe.set@celaneo.test", roles: ["SAL"] },
  ]).onConflictDoNothing();
});

describe("numeric settings", () => {
  it("falls back to the hard-coded defaults when nothing is stored", async () => {
    const s = await getSettings();
    expect(hotelCapCents(s)).toBe(15_000);
    expect(mileage(120, 5, kmRates(s))).toBe(mileage(120, 5));
    expect(dunningLevels(s).find((l) => l.key === "rappel")!.after).toBe(-3);
  });

  it("refuses out-of-bounds, non numeric and unknown values", async () => {
    await expect(setSetting(admin, "expense.hotel_cap", "0")).rejects.toThrow("entre");
    await expect(setSetting(admin, "expense.hotel_cap", "5000")).rejects.toThrow("entre");
    await expect(setSetting(admin, "expense.hotel_cap", "abc")).rejects.toThrow("nombre");
    await expect(setSetting(admin, "expense.hotel_cap", "")).rejects.toThrow("obligatoire");
    await expect(setSetting(admin, "dunning.niveau_1", "7,5")).rejects.toThrow("entier");
    await expect(setSetting(admin, "nope", "1")).rejects.toThrow("inconnu");
    expect(await settingHistoryEntries()).toEqual([]);
  });

  it("applies a new value, dates the change and audits it", async () => {
    await setSetting(admin, "expense.hotel_cap", "180,5");
    await setSetting(admin, "expense.km_rate_5", "70");
    const s = await getSettings();
    expect(hotelCapCents(s)).toBe(18_050);
    expect(overCap({ category: "hotel", ttcCents: 16_000 }, hotelCapCents(s))).toBe(false);
    expect(mileage(100, 5, kmRates(s))).toBe(7000);
    const [last, first] = await settingHistoryEntries();
    expect(first).toMatchObject({ key: "expense.hotel_cap", oldValue: 150, newValue: 180.5, by: "Admin SET" });
    expect(last.key).toBe("expense.km_rate_5");
    expect(last.at).toBeInstanceOf(Date);
    const trail = await db.select().from(auditLog).where(like(auditLog.object, "setting:%"));
    expect(trail).toHaveLength(2);
  });

  it("does not log an unchanged value, and resets to the default with a trace", async () => {
    await setSetting(admin, "expense.hotel_cap", "180.5");
    expect(await settingHistoryEntries()).toHaveLength(2);
    await resetSetting(admin, "expense.hotel_cap");
    expect(hotelCapCents(await getSettings())).toBe(15_000);
    expect(await settingHistoryEntries()).toHaveLength(3);
  });

  it("keeps the dunning steps in order and drives the reminder levels", async () => {
    await expect(setSetting(admin, "dunning.niveau_2", "5")).rejects.toThrow("se suivre");
    await expect(setSetting(admin, "dunning.mise_en_demeure", "20")).rejects.toThrow("se suivre");
    await setSetting(admin, "dunning.niveau_1", "10");
    const levels = dunningLevels(await getSettings());
    expect(levelAt("2026-11-30", "2026-12-07", levels)!.key).toBe("rappel");
    expect(levelAt("2026-11-30", "2026-12-10", levels)!.key).toBe("niveau_1");
    expect(levelAt("2026-11-30", "2026-12-07")!.key).toBe("niveau_1");
  });

  it("uses the stored mileage rate when a mileage expense is declared", async () => {
    const created = await addExpense({ id: "emp-set", roles: ["SAL"] }, { spentOn: "2026-11-05", category: "km", ttcCents: 0, vatCents: 0, km: 100, power: 5 });
    expect(created.ttcCents).toBe(7000);
  });
});

describe("referentials", () => {
  it("serves the hard-coded values until the first change", async () => {
    expect((await listItems("leave_type")).map((i) => i.code)).toContain("maladie");
    expect((await options("need_channel")).map(([, label]) => label)).toContain("Salon");
    await expect(listItems("nope")).rejects.toThrow("inconnu");
  });

  it("adds, renames and disables without deleting", async () => {
    const created = await addItem(admin, "lead_source", "  Webinaire  ");
    expect(created.code).toBe("webinaire");
    await expect(addItem(admin, "lead_source", "webinaire")).rejects.toThrow("existe déjà");
    await expect(addItem(admin, "lead_source", "  ")).rejects.toThrow("obligatoire");
    await renameItem(admin, "lead_source", "Salon", "Salons professionnels");
    await setItemActive(admin, "lead_source", "Contact direct", false);

    const labelOf = await labelsOf("lead_source");
    expect(labelOf("Salon")).toBe("Salons professionnels");
    expect(labelOf("Contact direct")).toBe("Contact direct");
    expect((await options("lead_source")).map(([c]) => c)).not.toContain("Contact direct");
    expect((await listItems("lead_source")).find((i) => i.code === "Contact direct")!.active).toBe(false);
    await expect(assertActive("lead_source", "Contact direct", "Source inconnue.")).rejects.toThrow("Source inconnue.");
    await assertActive("lead_source", "webinaire", "Source inconnue.");
    await setItemActive(admin, "lead_source", "Contact direct", true);
    await assertActive("lead_source", "Contact direct", "Source inconnue.");
    const trail = await db.select().from(auditLog).where(like(auditLog.object, "ref_item:%"));
    expect(trail.map((t) => t.action).sort()).toEqual(["create", "disable", "enable", "rename"]);
  });

  it("keeps at least one active value per list", async () => {
    for (const code of ["essai", "annuel", "professionnel"]) await setItemActive(admin, "deadline_type", code, false);
    await expect(setItemActive(admin, "deadline_type", "medical", false)).rejects.toThrow("au moins une");
  });

  it("makes a disabled leave type unusable for new requests but readable on old ones", async () => {
    await requestLeave("emp-set", { type: "rtt", startDate: "2026-11-23", endDate: "2026-11-23" });
    await setItemActive(admin, "leave_type", "rtt", false);
    await expect(requestLeave("emp-set", { type: "rtt", startDate: "2026-11-24", endDate: "2026-11-24" })).rejects.toThrow("inconnu");
    expect((await labelsOf("leave_type"))("rtt")).toBe("RTT");
    await requestLeave("emp-set", { type: "conge", startDate: "2026-11-25", endDate: "2026-11-25" });
  });
});
