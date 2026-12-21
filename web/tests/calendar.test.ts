import { describe, expect, it } from "vitest";
import { businessDays, businessHoursBetween, holidays } from "@/lib/calendar";

describe("French calendar (RG-ACT-01)", () => {
  it("knows fixed and Easter-based holidays", () => {
    const y2026 = holidays(2026);
    // Pâques 2026 : 5 avril → lundi 6 avril, Ascension 14 mai, Pentecôte 25 mai.
    for (const d of ["2026-01-01", "2026-04-06", "2026-05-01", "2026-05-14", "2026-05-25", "2026-07-14", "2026-11-11", "2026-12-25"]) {
      expect(y2026.has(d), d).toBe(true);
    }
    expect(y2026.size).toBe(11);
  });
  it("lists the working days of a month", () => {
    expect(businessDays("2026-10")).toHaveLength(22); // CA-050
    expect(businessDays("2026-11")).toHaveLength(20); // CA-223
    expect(businessDays("2026-11")).not.toContain("2026-11-11");
  });
});

describe("need response delay (RG-CRM-02)", () => {
  const h = (from: string, to: string) => businessHoursBetween(new Date(from), new Date(to));
  it("counts 9h-18h on working days only", () => {
    expect(h("2026-11-02T10:00:00", "2026-11-02T12:30:00")).toBe(2.5);
    expect(h("2026-11-02T17:00:00", "2026-11-03T10:00:00")).toBe(2);
    expect(h("2026-11-06T18:00:00", "2026-11-09T09:00:00")).toBe(0); // week-end
    expect(h("2026-11-10T09:00:00", "2026-11-12T09:00:00")).toBe(9); // 11 novembre férié
    expect(h("2026-11-03T12:00:00", "2026-11-02T12:00:00")).toBe(0);
  });
});
