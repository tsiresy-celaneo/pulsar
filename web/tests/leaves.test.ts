import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { periodClose, user } from "@/db/schema";
import { absencesOf, decideLeave, markReported, requestLeave, teamLeaves } from "@/domain/leaves";
import { setManager } from "@/domain/scope";
import { resetBusinessTables } from "./helpers";

const adv = { id: "adv", roles: ["ADV"] };
const manager = { id: "mgr-l", roles: ["MGR"] };
const stranger = { id: "other", roles: ["MGR"] };
const emp = "emp-l";
const PDF = new TextEncoder().encode("%PDF-1.4");

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values({ id: emp, name: "Zoé LEAVE", email: "zoe.leave@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await setManager({ id: "a", roles: ["AD"] }, emp, manager.id);
});

describe("leaves (D56, D60, D66)", () => {
  it("refuses bad or overlapping periods", async () => {
    await requestLeave(emp, { type: "conge", startDate: "2026-11-16", endDate: "2026-11-17" });
    await expect(requestLeave(emp, { type: "rtt", startDate: "2026-11-17", endDate: "2026-11-18" })).rejects.toThrow("existe déjà");
    await expect(requestLeave(emp, { type: "conge", startDate: "2026-12-02", endDate: "2026-12-01" })).rejects.toThrow("suivre");
  });
  it("lets only the right person decide, never oneself", async () => {
    const [request] = await teamLeaves(manager);
    expect(await teamLeaves(stranger)).toEqual([]);
    await expect(decideLeave({ id: emp, roles: ["ADV"] }, request.id, true)).rejects.toThrow("pas décider");
    await expect(decideLeave(stranger, request.id, true)).rejects.toThrow("pas décider");
    expect(await absencesOf(emp, "zoe.leave@celaneo.test", "2026-11")).toEqual({});
    await expect(decideLeave(manager, request.id, false)).rejects.toThrow("motif");
    await decideLeave(manager, request.id, true);
    await expect(decideLeave(manager, request.id, true)).rejects.toThrow("plus à décider");
  });
  it("feeds the CRA with validated days, working days only", async () => {
    await requestLeave(emp, { type: "conge", startDate: "2026-11-06", endDate: "2026-11-09" });
    const [, second] = (await teamLeaves(adv)).sort((a, b) => b.startDate.localeCompare(a.startDate));
    await decideLeave(adv, second.id, true);
    expect(Object.keys(await absencesOf(emp, "zoe.leave@celaneo.test", "2026-11"))).toEqual(["2026-11-06", "2026-11-09", "2026-11-16", "2026-11-17"]);
  });
  it("needs a proof for sickness, hidden from the manager", async () => {
    await expect(requestLeave(emp, { type: "maladie", startDate: "2026-11-02", endDate: "2026-11-03" })).rejects.toThrow("arrêt");
    const sick = await requestLeave(emp, { type: "maladie", startDate: "2026-11-02", endDate: "2026-11-03", proof: PDF });
    expect(sick.status).toBe("validee");
    expect((await teamLeaves(manager)).find((l) => l.id === sick.id)!.typeLabel).toBe("Absent");
    expect((await teamLeaves(adv)).find((l) => l.id === sick.id)!.typeLabel).toBe("Maladie");
  });
  it("is reported to PayFit by the back office only", async () => {
    const [first] = (await teamLeaves(adv)).filter((l) => l.status === "validee");
    await expect(markReported(manager, first.id)).rejects.toThrow("ADV");
    await markReported(adv, first.id);
  });
  it("refuse de décider un congé dont le mois de fin est clôturé", async () => {
    const leave = await requestLeave(emp, { type: "conge", startDate: "2027-01-28", endDate: "2027-02-02" });
    await db.insert(periodClose).values({ kind: "month", period: "2027-02", closedBy: "adv" });
    await expect(decideLeave(adv, leave.id, true)).rejects.toThrow("clôturée");
  });
});
