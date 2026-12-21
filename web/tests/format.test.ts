import { describe, expect, it } from "vitest";
import { now } from "@/lib/clock";
import { formatDate, formatEuros } from "@/lib/format";

describe("formats", () => {
  it("formats dates and amounts in French", () => {
    expect(formatDate("2026-11-10")).toBe("10 nov. 2026");
    expect(formatEuros(132000).replace(/\s/g, " ")).toBe("132 000 €");
  });
  it("uses the simulated date", () => {
    expect(now().toISOString()).toBe("2026-11-10T09:00:00.000Z");
  });
});
