import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { purchaseOrder, supplier, supplierContract, user } from "@/db/schema";
import { aggregate, beneficiaryKey, das2Date, das2Year, ttcOf } from "@/domain/das2-rules";
import { das2Alerts, das2Report, recordThirdPartyPayment } from "@/domain/das2";
import { setSetting } from "@/domain/settings";
import { resetBusinessTables, signedMission } from "./helpers";

const admin = "das-ad";
const pay = (extra = {}) => recordThirdPartyPayment(admin, { beneficiary: "Cabinet Dupont", siret: "", nature: "commission", paidOn: "2026-03-10", amountEuros: "600", reference: "", ...extra });

describe("DAS2 rules (RG-CONF-11)", () => {
  it("cumulates by beneficiary, the same SIRET being the same beneficiary, and flags strictly above the threshold", () => {
    const lines = aggregate([
      { beneficiary: "Dupont Conseil", siret: "123 456 789 00012", amountCents: 70_000, source: "freelance", nature: "honoraires" },
      { beneficiary: "DUPONT CONSEIL SAS", siret: "12345678900012", amountCents: 50_000, source: "manuel", nature: "commission" },
      { beneficiary: "Martin", siret: null, amountCents: 120_000, source: "manuel", nature: "commission" },
      { beneficiary: "martin ", siret: null, amountCents: 1, source: "manuel", nature: "commission" },
      { beneficiary: "Léger", siret: null, amountCents: 100_000, source: "manuel", nature: "honoraires" },
    ], 120_000);
    expect(lines.map((l) => [l.beneficiary, l.totalCents, l.declarable])).toEqual([["Martin", 120_001, true], ["Dupont Conseil", 120_000, false], ["Léger", 100_000, false]]);
    expect(lines[1]).toMatchObject({ freelanceCents: 70_000, otherCents: 50_000, siret: "12345678900012", natures: ["honoraires", "commission"] });
    expect(beneficiaryKey({ beneficiary: "Éric  Dupont", siret: null })).toBe("nom:eric dupont");
  });
  it("converts HT to TTC, dates the state on 15 January and watches December to mid-January", () => {
    expect(ttcOf(100_000, 20)).toBe(120_000);
    expect(ttcOf(33_333, 5.5)).toBe(35_166);
    expect(das2Date(2026)).toBe("2027-01-15");
    expect([das2Year("2026-11-30"), das2Year("2026-12-01"), das2Year("2027-01-15"), das2Year("2027-01-16")]).toEqual([null, 2026, 2026, null]);
  });
});

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: admin, name: "DAS AD", email: "das-ad@celaneo.test", roles: ["AD"] }).onConflictDoNothing();
  await db.insert(user).values({ id: "das-frl", name: "Frl", email: "das-frl@celaneo.test", roles: ["FRL"] }).onConflictDoNothing();
});

describe("DAS2 report", () => {
  it("adds paid freelance invoices (HT to TTC) to manual payments, ignoring unpaid and other years", async () => {
    const c = await signedMission("Das");
    const [s] = await db.insert(supplier).values({ name: "Studio Orion", siret: "55210055400013", iban: "FR7630006000011234567890189", userId: "das-frl" }).returning();
    await db.insert(supplierContract).values({ contractId: c.id, supplierId: s.id, buyRate: 400 });
    await db.insert(purchaseOrder).values([
      { contractId: c.id, month: "2026-03", days: 10, amountCents: 100_000, invoiceCents: 100_000, paidOn: "2026-04-05" },
      { contractId: c.id, month: "2026-04", days: 10, amountCents: 50_000, invoiceCents: 50_000, paidOn: null },
      { contractId: c.id, month: "2025-12", days: 10, amountCents: 900_000, invoiceCents: 900_000, paidOn: "2026-01-04" },
      { contractId: c.id, month: "2025-11", days: 10, amountCents: 700_000, invoiceCents: 700_000, paidOn: "2025-12-20" },
    ]);
    await pay({ siret: "552 100 554 00013", amountEuros: "100,50", nature: "honoraires" }); // même SIRET que le freelance
    await pay({ amountEuros: "600" });
    await pay({ amountEuros: "601" });
    const r = await das2Report(2026);
    expect(r.thresholdCents).toBe(120_000);
    // Studio Orion : (100 000 + 900 000) × 1,2 + 10 050 = 1 210 050 ; Cabinet Dupont : 1 201 € > 1 200 €.
    expect(r.lines.map((l) => [l.beneficiary, l.totalCents, l.declarable])).toEqual([["Studio Orion", 1_210_050, true], ["Cabinet Dupont", 120_100, true]]);
    expect((await das2Report(2025)).lines.map((l) => [l.beneficiary, l.totalCents])).toEqual([["Studio Orion", 840_000]]);
  });
  it("applies the threshold parameter and the equal-to-threshold case", async () => {
    await setSetting(admin, "conformite.das2_threshold", 1201);
    expect((await das2Report(2026)).declarable.map((l) => l.beneficiary)).toEqual(["Studio Orion"]);
    await setSetting(admin, "conformite.das2_threshold", 1200);
  });
  it("alerts HR in December and until 15 January, never in between", async () => {
    expect(await das2Alerts("2026-11-10")).toEqual([]);
    expect((await das2Alerts("2026-12-02")).map((a) => a.title)).toEqual(["DAS2 2026 : 2 bénéficiaire(s) au-delà du seuil"]);
    expect((await das2Alerts("2027-01-15"))[0]).toMatchObject({ late: true });
  });
  it("refuses bad beneficiaries, SIRET, natures, dates and amounts", async () => {
    await expect(pay({ beneficiary: " " })).rejects.toThrow("bénéficiaire");
    await expect(pay({ siret: "123" })).rejects.toThrow("SIRET");
    await expect(pay({ nature: "x" })).rejects.toThrow("Nature");
    await expect(pay({ paidOn: "2027-01-01" })).rejects.toThrow("futur");
    await expect(pay({ amountEuros: "-5" })).rejects.toThrow("montant");
    await expect(pay({ amountEuros: "abc" })).rejects.toThrow("montant");
  });
});
