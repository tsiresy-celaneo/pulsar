import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { activateContract, activationBlockers, updateDraft } from "@/domain/contracts";
import { addVigilance, createSupplier, depositInvoice, listPurchaseOrders, payBatch, setSupplierContract, validIban } from "@/domain/suppliers";
import { expectedDays } from "@/domain/timesheet-rules";
import { controlTimesheet, correctTimesheet, latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { sepaXml } from "@/lib/sepa";
import { resetBusinessTables, signedMission } from "./helpers";

const frl = "frl-1";
const IBAN = "FR76 3000 6000 0112 3456 7890 189";
let contractId: number;
let supplierId: number;

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: frl, name: "Romain DUVAL", email: "romain.frl@celaneo.test", roles: ["FRL"] }).onConflictDoNothing();
  contractId = (await signedMission("Free")).id;
  await updateDraft("adv", contractId, { consultantId: frl, startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
});

describe("supplier", () => {
  it("checks the SIRET, IBAN and freelance account", async () => {
    expect(validIban(IBAN)).toBe(true);
    expect(validIban("FR76 3000 6000 0112 3456 7890 188")).toBe(false);
    const input = { name: "DUVAL CONSEIL", siret: "123 456 789 00012", iban: IBAN, userId: frl };
    await expect(createSupplier("adv", { ...input, siret: "12" })).rejects.toThrow("SIRET");
    await expect(createSupplier("adv", { ...input, userId: "u" })).rejects.toThrow("Freelance");
    supplierId = (await createSupplier("adv", input)).id;
    await expect(createSupplier("adv", input)).rejects.toThrow("existe déjà");
  });
  it("is required to activate a freelance mission, without the employee dossier", async () => {
    expect(await activationBlockers(contractId)).toEqual(["Contrat fournisseur manquant pour ce freelance."]);
    await setSupplierContract("adv", { contractId, supplierId, buyRate: 450, payWhenPaid: false });
    await activateContract("adv", contractId);
  });
});

describe("activity report to payment (RG-REL, RG-CONF-03)", () => {
  it("needs no attestation and waits for the back office", async () => {
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 18 ? 1 : 0]));
    expect(await saveTimesheet(frl, contractId, "2026-10", days, { submit: true })).toBe("soumis");
    const sheet = await latestSheet(contractId, "2026-10");
    await controlTimesheet("adv", sheet.id);
    await lockTimesheet("adv", sheet.id);
    const [order] = await listPurchaseOrders(frl);
    expect([order.days, order.amountCents]).toEqual([18, 810_000]);
    expect(order.blockers).toContain("Facture non reçue");
  });
  it("blocks only the transfer while vigilance is missing", async () => {
    const [order] = await listPurchaseOrders(frl);
    await expect(depositInvoice("intruder", order.id, "DC-1", 810_000)).rejects.toThrow("introuvable");
    await depositInvoice(frl, order.id, "DC-1", 900_000);
    expect((await listPurchaseOrders())[0].blockers[0]).toContain("Écart");
    await depositInvoice(frl, order.id, "DC-1", 810_000);
    expect((await listPurchaseOrders())[0].blockers[0]).toContain("Ne pas faire le virement");
    await expect(payBatch("admin")).rejects.toThrow("Aucune ligne payable");
    await expect(addVigilance("adv", { supplierId, type: "urssaf", issuedOn: "2026-11-01", verificationCode: " " })).rejects.toThrow("authenticité");
    await addVigilance("adv", { supplierId, type: "urssaf", issuedOn: "2026-11-01", verificationCode: "ABC" });
    await addVigilance("adv", { supplierId, type: "kbis", issuedOn: "2026-07-01", verificationCode: "" });
    expect((await listPurchaseOrders())[0].blockers).toEqual(["Ne pas faire le virement : Kbis expirée"]);
    await addVigilance("adv", { supplierId, type: "kbis", issuedOn: "2026-10-30", verificationCode: "" });
  });
  it("pays once", async () => {
    expect((await payBatch("admin")).map((o) => o.amountCents)).toEqual([810_000]);
    await expect(payBatch("admin")).rejects.toThrow("Aucune ligne payable");
  });
  it("carries a correction of a paid month onto the next order (RG-REL-01)", async () => {
    const october = await latestSheet(contractId, "2026-10");
    const free = Object.keys(october.days).filter((d) => !october.days[d]).slice(0, 2);
    await correctTimesheet("adv", october.id, { ...october.days, [free[0]]: 1, [free[1]]: 1 }, "Oubli");
    const days = Object.fromEntries(expectedDays("2026-11", "2026-10-01", "2027-03-31").map((d, i) => [d, i < 10 ? 1 : 0]));
    await saveTimesheet(frl, contractId, "2026-11", days, { submit: true });
    const sheet = await latestSheet(contractId, "2026-11");
    await controlTimesheet("adv", sheet.id);
    await lockTimesheet("adv", sheet.id);
    const [november, paid] = await listPurchaseOrders(frl);
    expect([november.days, november.amountCents, paid.days]).toEqual([12, 540_000, 18]);
    // Un bon sans facture est simplement mis à jour.
    await correctTimesheet("adv", sheet.id, { ...sheet.days, [Object.keys(sheet.days)[0]]: 0 }, "Erreur");
    expect((await listPurchaseOrders(frl))[0].days).toBe(11);
  });
  it("escapes the SEPA file", () => {
    const xml = sepaXml(new Date("2026-11-10T00:00:00Z"), [{ id: 1, supplier: "A & <B>", iban: "FR76", invoiceNumber: "x", cents: 100 }]);
    expect(xml).toContain("A &#38; &#60;B&#62;");
    expect(xml).toContain("<CtrlSum>1.00</CtrlSum>");
  });
});
