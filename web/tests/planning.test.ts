import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { preInvoice, user } from "@/db/schema";
import { reconcile } from "@/domain/billing";
import { activateContract, updateDraft } from "@/domain/contracts";
import { planning } from "@/domain/planning";
import { cellFor, freeFrom, monthsFrom } from "@/domain/planning-rules";
import { treasury } from "@/domain/treasury";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

describe("planning rules", () => {
  const m = [{ client: "A", startDate: "2026-10-01", endDate: "2027-01-15" }];
  it("lists months across a year end", () => expect(monthsFrom("2026-11", 3)).toEqual(["2026-11", "2026-12", "2027-01"]));
  it("flags intercontract outside the mission", () => {
    expect(cellFor(m, "2026-09").kind).toBe("intercontrat");
    expect(cellFor(m, "2027-01")).toEqual({ kind: "mission", client: "A" });
    expect(cellFor(m, "2027-02").kind).toBe("intercontrat");
    expect(freeFrom(m, "2026-11-10")).toBe("2027-01-15");
    expect(freeFrom(m, "2027-03-01")).toBeNull();
  });
});

describe("planning and treasury", () => {
  beforeAll(async () => {
    await resetBusinessTables();
    await db.insert(user).values([
      { id: "emp-pl", name: "Pia PLAN", email: "pia.plan@celaneo.test", roles: ["SAL"] },
      { id: "emp-id", name: "Ida IDLE", email: "ida.idle@celaneo.test", roles: ["SAL"] },
    ]).onConflictDoNothing();
    await completeDossier("emp-pl");
    const c = await signedMission("Plan");
    await updateDraft("adv", c.id, { consultantId: "emp-pl", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
    await activateContract("adv", c.id);
  });
  it("shows everyone to the back office, only their people to a sales person", async () => {
    const all = await planning({ id: "adv", roles: ["ADV"] });
    expect(all.rows.filter((r) => ["emp-id", "emp-pl"].includes(r.id)).map((r) => [r.name, r.cells[0].kind])).toEqual([["Ida IDLE", "intercontrat"], ["Pia PLAN", "mission"]]);
    expect((await planning({ id: "u", roles: ["CO"] })).rows.map((r) => r.name)).toContain("Pia PLAN");
    expect((await planning({ id: "u", roles: ["CO"] })).rows.map((r) => r.name)).not.toContain("Ida IDLE");
    expect((await planning({ id: "x", roles: ["CO"] })).rows).toEqual([]);
  });
  it("projects the balance in two scenarios", async () => {
    const [{ id, contractId }] = await db.insert(preInvoice).values({ contractId: (await db.query.contract.findFirst())!.id, month: "2026-10", lines: [], total: 10_000 }).returning().then((r) => r.map((x) => ({ id: x.id, contractId: x.contractId })));
    expect(contractId).toBeGreaterThan(0);
    await reconcile("adv", id, "F-T", 10_000);
    const [first, second, third] = await treasury(1_000_000);
    expect(first.inflow).toBe(0);
    expect(second.inflow).toBe(1_200_000); // échéance du 31 décembre
    expect(third.inflow).toBe(0);
    expect(first.central).toBe(1_000_000 - first.outflow);
    expect(second.central).toBeGreaterThanOrEqual(second.cautious);
  });
});
