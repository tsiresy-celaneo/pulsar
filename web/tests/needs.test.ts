import { beforeAll, describe, expect, it } from "vitest";
import { createCompany, createContact } from "@/domain/companies";
import { createNeed, loseNeed, qualifyNeed } from "@/domain/needs";
import { needAmount, stageFromPositionings, weightedAmount } from "@/domain/pipeline";
import { resetBusinessTables } from "./helpers";

let companyId: number;
let contactId: number;

beforeAll(async () => {
  await resetBusinessTables();
  companyId = (await createCompany("u", { foreign: false, siren: "552100554" })).id;
  contactId = (await createContact("u", { companyId, firstName: "Claire", lastName: "Morvan" })).id;
});

const input = () => ({ title: "Développeur Java", companyId, contactId, receivedAt: new Date("2026-11-06T09:00:00Z"), channel: "Salon", targetRate: 620, months: 6, positions: 1 });

describe("need", () => {
  it("requires a target rate and a contact of the company", async () => {
    await expect(createNeed("u", { ...input(), targetRate: 0 })).rejects.toThrow("TJM");
    await expect(createNeed("u", { ...input(), contactId: 999 })).rejects.toThrow("contact");
    await expect(createNeed("u", { ...input(), receivedAt: new Date("2027-01-01") })).rejects.toThrow("futur");
  });
  it("is qualified once and needs a reason to be lost", async () => {
    const need = await createNeed("u", input());
    await qualifyNeed("u", need.id);
    await expect(qualifyNeed("u", need.id)).rejects.toThrow();
    await expect(loseNeed("u", need.id, "")).rejects.toThrow("motif");
    await loseNeed("u", need.id, "Prix");
  });
});

describe("pipeline (D280, RG-CRM-06)", () => {
  it("derives the stage from the best positioning", () => {
    expect(stageFromPositionings("recu", [])).toBe("recu");
    expect(stageFromPositionings("recu", ["propose"])).toBe("recu");
    expect(stageFromPositionings("qualifie", ["presente", "entretien"])).toBe("entretien");
    expect(stageFromPositionings("qualifie", ["perdu"])).toBe("qualifie");
    expect(stageFromPositionings("perdu", ["signe"])).toBe("perdu");
  });
  it("computes the amount and the weighted amount", () => {
    const amount = needAmount(620, 6, 2);
    expect(amount).toBe(148_800);
    expect(weightedAmount(amount, "presente")).toBe(44_640);
  });
});
