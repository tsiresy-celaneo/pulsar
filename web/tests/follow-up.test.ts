import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { equipment, user } from "@/db/schema";
import { addDeadline, addEquipment, closeDeadline, lendEquipment, listDeadlines, listIncidents, openIncident, updateIncident } from "@/domain/follow-up";
import { setManager } from "@/domain/scope";
import { resetBusinessTables, signedMission } from "./helpers";

const sales = { id: "u", roles: ["CO"] };
let contractId: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values([
    { id: "emp-s", name: "Sam SUIVI", email: "sam.suivi@celaneo.test", roles: ["SAL"] },
    { id: "frl-s", name: "Fred FREE", email: "fred.free@celaneo.test", roles: ["FRL"] },
  ]).onConflictDoNothing();
  contractId = (await signedMission("Suivi")).id;
});

describe("quality incidents (RG-QUA-01, D362)", () => {
  it("stays inside the perimeter, moves forward only, and closes with a plan", async () => {
    await expect(openIncident({ id: "x", roles: ["CO"] }, contractId, "Retard")).rejects.toThrow("périmètre");
    const i = await openIncident(sales, contractId, "Livrable en retard");
    await updateIncident(sales, i.id, "analyse", "");
    await expect(updateIncident(sales, i.id, "ouvert", "")).rejects.toThrow("arrière");
    await expect(updateIncident(sales, i.id, "clos", "")).rejects.toThrow("plan");
    await updateIncident(sales, i.id, "clos", "Point hebdomadaire");
    process.env.PULSAR_NOW = "2026-12-20T09:00:00Z";
    await openIncident(sales, contractId, "Autre");
    process.env.PULSAR_NOW = "2027-02-01T09:00:00Z";
    expect((await listIncidents(sales)).map((x) => x.late)).toEqual([true, false]);
    process.env.PULSAR_NOW = "2026-11-10T09:00:00Z";
  });
});

describe("equipment (RG-MAT-01, RG-CONF-01)", () => {
  it("is lent once, never to a freelance, and returned", async () => {
    await addEquipment("adv", "PC portable", "SN-1", "2028-01-01");
    await expect(addEquipment("adv", "PC", "SN-1", "")).rejects.toThrow("existe déjà");
    const [{ id }] = await db.select().from(equipment);
    await expect(lendEquipment("adv", id, "frl-s")).rejects.toThrow("salariés");
    await lendEquipment("adv", id, "emp-s");
    await expect(lendEquipment("adv", id, "emp-s")).rejects.toThrow("déjà prêté");
    await lendEquipment("adv", id, null);
    expect((await db.select().from(equipment).where(eq(equipment.id, id)))[0].holderId).toBeNull();
  });
});

describe("HR deadlines (RG-RH-01)", () => {
  it("is visible to the operational manager and closed once", async () => {
    await addDeadline("adv", "emp-s", "essai", "2026-11-01");
    const manager = { id: "mgr-s", roles: ["MGR"] };
    expect(await listDeadlines(manager)).toEqual([]);
    await setManager({ id: "a", roles: ["AD"] }, "emp-s", manager.id);
    const [d] = await listDeadlines(manager);
    expect(d.overdue).toBe(true);
    await closeDeadline("adv", d.id);
    await expect(closeDeadline("adv", d.id)).rejects.toThrow("déjà");
  });
});
