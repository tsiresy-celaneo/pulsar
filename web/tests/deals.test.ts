import { beforeAll, describe, expect, it } from "vitest";
import { createCompany, createContact } from "@/domain/companies";
import { advanceDeal, approveDiscount, createDeal, createOffer, listDeals, loseDeal, updateDeal } from "@/domain/deals";
import { netAmount } from "@/domain/solution-pipeline";
import { resetBusinessTables } from "./helpers";

const cos = { id: "cos", roles: ["COS"] };
const dd = { id: "dd", roles: ["DD"] };
let input: Parameters<typeof createDeal>[1];

beforeAll(async () => {
  await resetBusinessTables();
  const companyId = (await createCompany("cos", { foreign: false, siren: "380129866" })).id;
  const contactId = (await createContact("cos", { companyId, firstName: "Marc", lastName: "Laurent" })).id;
  const offerId = (await createOffer("dd", { name: "Hub IA", floorPrice: 40_000, targetPrice: 60_000 })).id;
  input = { title: "Hub IA service client", companyId, contactId, offerId, amount: 60_000, discount: 0 };
});

const advance = async (id: number, times: number) => {
  for (let i = 0; i < times; i++) await advanceDeal(cos, id);
};

describe("Solution pipeline (D11, D45, D369)", () => {
  it("keeps the price above the offer floor", async () => {
    await expect(createOffer("dd", { name: "X", floorPrice: 10, targetPrice: 5 })).rejects.toThrow("plancher");
    await expect(createDeal(cos.id, { ...input, amount: 45_000, discount: 20 })).rejects.toThrow("plancher");
    expect(netAmount(60_000, 15)).toBe(51_000);
  });
  it("needs the client pain and an approved discount before the proposal", async () => {
    const d = await createDeal(cos.id, { ...input, discount: 15 });
    await advance(d.id, 2);
    await expect(advanceDeal(cos, d.id)).rejects.toThrow("douleur");
    await updateDeal(cos, d.id, { ...input, discount: 15, pain: "Délais de réponse trop longs" });
    await expect(advanceDeal(cos, d.id)).rejects.toThrow("Remise");
    await expect(approveDiscount(cos, d.id)).rejects.toThrow("Directeur");
    await approveDiscount(dd, d.id);
    await advanceDeal(cos, d.id);
    expect((await listDeals(cos, d.id))[0]).toMatchObject({ stage: "proposition", net: 51_000, weighted: 20_400 });
  });
  it("numbers the deal at signature, once", async () => {
    const first = await createDeal(cos.id, { ...input, pain: "x" });
    const second = await createDeal(cos.id, { ...input, pain: "y" });
    await advance(first.id, 6);
    await advance(second.id, 6);
    expect((await listDeals(dd)).filter((d) => d.code).map((d) => d.code).sort()).toEqual(["SOL-2026-0001", "SOL-2026-0002"]);
    await expect(advanceDeal(cos, first.id)).rejects.toThrow("close");
    await expect(loseDeal(cos, first.id, "Prix")).rejects.toThrow("signée");
  });
  it("requires a reason to lose, and hides deals from other sales people", async () => {
    const d = await createDeal(cos.id, input);
    await expect(loseDeal(cos, d.id, " ")).rejects.toThrow("motif");
    expect(await listDeals({ id: "other", roles: ["COS"] })).toEqual([]);
    await expect(advanceDeal({ id: "other", roles: ["COS"] }, d.id)).rejects.toThrow("périmètre");
  });
});
