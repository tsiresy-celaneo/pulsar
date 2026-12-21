import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { contract, user } from "@/db/schema";
import { amendmentNumber, consolidated } from "@/domain/contract-terms";
import { activateContract, createAmendment, signAmendment, updateDraft } from "@/domain/contracts";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "sal-1", name: "Léa MOREAU", email: "lea@contracts.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier("sal-1");
});

describe("consolidated version (RG-CTR-01, CA-010)", () => {
  const base = { rate: 600, endDate: "2027-03-31", capDays: 200 };
  const list = [
    { rank: 2, effectiveDate: "2027-04-01", rate: 700, endDate: null, capDays: null, status: "prevu" },
    { rank: 1, effectiveDate: "2027-01-01", rate: 650, endDate: "2027-12-31", capDays: null, status: "signe" },
  ];
  it("applies signed amendments only, unless forecasting", () => {
    expect(consolidated(base, list, "2026-12-31").rate).toBe(600);
    expect(consolidated(base, list, "2027-02-15")).toEqual({ rate: 650, endDate: "2027-12-31", capDays: 200 });
    expect(consolidated(base, list, "2027-04-15").rate).toBe(650);
    expect(consolidated(base, list, "2027-04-15", { forecast: true }).rate).toBe(700);
  });
});

describe("contract lifecycle", () => {
  it("opens a numbered draft when a candidate is signed (UC-09, RG-CTR-07)", async () => {
    const first = await signedMission("Alpha");
    const second = await signedMission("Beta");
    expect([first.number, second.number]).toEqual(["CM-2026-0001", "CM-2026-0002"]);
    expect(first).toMatchObject({ status: "brouillon", rate: 600, startDate: "2026-11-10", endDate: "2027-05-09" });
    expect(amendmentNumber(first.number, 1)).toBe("CM-2026-0001-AV01");
  });

  it("lists every missing condition before activation (RG-CTR-03)", async () => {
    const [c] = await db.select().from(contract).limit(1);
    await expect(activateContract("adv", c.id)).rejects.toThrow(/signé.*ressource.*Questionnaire/s);
    await updateDraft("adv", c.id, { consultantId: "sal-1", startDate: "2026-11-01", endDate: "2027-04-30", rate: 620, capDays: 100, signedOn: "2026-11-05", questionnaireOk: true });
    await activateContract("adv", c.id);
    await expect(updateDraft("adv", c.id, { consultantId: "sal-1", startDate: "2026-11-01", endDate: "2027-04-30", rate: 700, capDays: null, signedOn: "", questionnaireOk: true })).rejects.toThrow("avenant");
  });

  it("limits sales people to rate amendments (RG-CTR-12)", async () => {
    const [c] = (await db.select().from(contract)).filter((x) => x.status === "actif");
    const none = { rate: null, endDate: null, capDays: null };
    await expect(createAmendment("co", c.id, { ...none, effectiveDate: "2027-01-01" })).rejects.toThrow("au moins");
    await expect(createAmendment("co", c.id, { ...none, endDate: "2027-12-31", effectiveDate: "2027-01-01" }, { rateOnly: true })).rejects.toThrow("TJM");
    const first = await createAmendment("co", c.id, { ...none, rate: 650, effectiveDate: "2027-01-01" }, { rateOnly: true });
    const second = await createAmendment("adv", c.id, { ...none, capDays: 150, effectiveDate: "2027-02-01" });
    expect([first.rank, second.rank, first.status]).toEqual([1, 2, "prevu"]);
    await signAmendment("adv", first.id);
    await expect(signAmendment("adv", first.id)).rejects.toThrow("déjà signé");
  });
});
