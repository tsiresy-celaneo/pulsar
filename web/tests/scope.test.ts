import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { reporting } from "@/db/schema";
import { assertContract, assertNeed, assertPositioning, scopeOf, seesContract, seesNeed, setManager } from "@/domain/scope";
import { resetBusinessTables, signedMission } from "./helpers";

const admin = { id: "admin", roles: ["AD"] };
const bu = { id: "bu", roles: ["BU"] };
const sales = { id: "u", roles: ["CO"] };
const other = { id: "other", roles: ["CO"] };
const manager = { id: "mgr", roles: ["MGR"] };

let contractId: number;

beforeAll(async () => {
  await resetBusinessTables();
  // Les dossiers du parcours appartiennent à « u ».
  contractId = (await signedMission("Scope")).id;
});

describe("perimeter (RG-SEC-02)", () => {
  it("limits a sales person to their own files", async () => {
    await expect(assertNeed(sales, 1)).resolves.toBeUndefined();
    await expect(assertNeed(other, 1)).rejects.toThrow("périmètre");
    await expect(assertPositioning(other, 1)).rejects.toThrow("périmètre");
    await expect(assertContract(other, contractId)).rejects.toThrow("périmètre");
    await expect(assertNeed(sales, 999)).rejects.toThrow("périmètre");
  });
  it("lets management and back office see everything", async () => {
    for (const roles of [["SA"], ["DD"], ["ADV"], ["DL"], ["CO", "DD"]]) {
      expect((await scopeOf({ id: "x", roles })).all).toBe(true);
    }
  });
  it("cascades down the org chart", async () => {
    await expect(assertNeed(bu, 1)).rejects.toThrow("périmètre");
    await setManager(admin, "lead", "bu");
    await setManager(admin, "u", "lead");
    await expect(assertNeed(bu, 1)).resolves.toBeUndefined();
  });
  it("shows an operational manager the contracts of their consultants (RG-SEC-04)", async () => {
    const scope = await scopeOf(manager);
    expect(seesContract(scope, { ownerId: "u", consultantId: "lea" })).toBe(false);
    await setManager(admin, "lea", "mgr");
    expect(seesContract(await scopeOf(manager), { ownerId: "u", consultantId: "lea" })).toBe(true);
    expect(seesNeed(await scopeOf(manager), { ownerId: "u" })).toBe(false);
  });
  it("keeps the history, refuses loops and non administrators", async () => {
    await setManager(admin, "u", null);
    await expect(assertNeed(bu, 1)).rejects.toThrow("périmètre");
    expect((await db.select().from(reporting)).filter((r) => r.userId === "u")).toMatchObject([{ managerId: "lead", endDate: "2026-11-10" }]);
    await expect(setManager(admin, "bu", "lead")).rejects.toThrow("circulaire");
    await expect(setManager(admin, "bu", "bu")).rejects.toThrow("circulaire");
    await expect(setManager(sales, "u", "bu")).rejects.toThrow("administrateurs");
  });
});
