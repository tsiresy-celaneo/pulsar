import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { periodClose, user } from "@/db/schema";
import { reconcile } from "@/domain/billing";
import { serviceLines } from "@/domain/billing-rules";
import { activateContract, createAmendment, signAmendment, updateDraft } from "@/domain/contracts";
import { expectedDays } from "@/domain/timesheet-rules";
import { correctTimesheet, latestSheet, lockTimesheet, saveTimesheet, controlTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

let contractId: number;

const invoice = async (month: string) =>
  (await db.query.preInvoice.findMany()).find((p) => p.contractId === contractId && p.month === month)!;

/** Saisit, soumet, contrôle et verrouille `count` jours sur un mois. */
async function lockedMonth(month: string, count: number) {
  const expected = expectedDays(month, "2026-09-01", "2027-03-31");
  const days = Object.fromEntries(expected.map((d, i) => [d, i < count ? 1 : 0]));
  const status = await saveTimesheet("sal", contractId, month, days, { submit: true, attested: true });
  const sheet = await latestSheet(contractId, month);
  if (status === "soumis") await controlTimesheet("adv", sheet.id);
  await lockTimesheet("adv", sheet.id);
  return { sheet, days };
}

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "sal", name: "Paul GIRARD", email: "paul.billing@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
  await completeDossier("sal");
  contractId = (await signedMission("Bill")).id;
  await updateDraft("adv", contractId, { consultantId: "sal", startDate: "2026-09-01", endDate: "2027-03-31", rate: 600, capDays: 40, signedOn: "2026-08-20", questionnaireOk: true });
  await activateContract("adv", contractId);
});

describe("lines", () => {
  it("applies the daily consolidated rate", () => {
    expect(serviceLines({ "2026-10-01": 1, "2026-10-02": 0.5, "2026-10-05": 1 }, (d) => (d < "2026-10-05" ? 600 : 650)))
      .toEqual([{ label: "Prestation : 1,5 j", days: 1.5, rate: 600, amount: 900 }, { label: "Prestation : 1 j", days: 1, rate: 650, amount: 650 }]);
  });
});

describe("pre-invoices (RG-FAC-01, RG-RECT-01)", () => {
  it("is created when the CRA is locked (CA-225)", async () => {
    await lockedMonth("2026-09", 19);
    expect(await invoice("2026-09")).toMatchObject({ total: 11_400, status: "prete", lostDays: 0 });
  });
  it("carries a correction over to the next one (CA-290)", async () => {
    const sheet = await latestSheet(contractId, "2026-09");
    const v2 = await correctTimesheet("adv", sheet.id, { ...sheet.days, ...Object.fromEntries(Object.keys(sheet.days).slice(19, 21).map((d) => [d, 1])) }, "Oubli");
    // Une seconde correction ne doit compter que la différence.
    await correctTimesheet("adv", v2.id, { ...v2.days, [Object.keys(v2.days)[0]]: 0 }, "Erreur");
    await createAmendment("adv", contractId, { effectiveDate: "2026-10-01", rate: 650, endDate: null, capDays: null });
    const [amendment] = await db.query.amendment.findMany();
    await signAmendment("adv", amendment.id);
    await lockedMonth("2026-10", 10);
    const october = await invoice("2026-10");
    expect(october.lines.map((l) => l.label)).toEqual(["Prestation : 10 j", "Rattrapage septembre : +2 jours", "Rattrapage septembre : −1 jours"]);
    expect(october.total).toBe(10 * 650 + 600);
    expect((await invoice("2026-09")).total).toBe(11_400); // jamais réécrite
  });
  it("excludes the days beyond the cap without blocking (RG-ACT-05)", async () => {
    await lockedMonth("2026-11", 15); // 20 en septembre (corrigé) + 10 = 30 consommés, plafond 40
    expect(await invoice("2026-11")).toMatchObject({ lostDays: 5, total: 10 * 650 });
  });
  it("reconciles with the simulated Pennylane invoice (CA-113)", async () => {
    const september = await invoice("2026-09");
    expect(await reconcile("adv", september.id, "F-2026-001", 11_800)).toBe("ecart");
    expect(await reconcile("adv", september.id, "F-2026-001", 11_400)).toBe("facturee");
    await expect(reconcile("adv", september.id, " ", 1)).rejects.toThrow("obligatoires");
  });
  it("ne re-rapproche pas une facture dont le mois d’émission est clôturé", async () => {
    // Après le rapprochement ci-dessus, issuedOn = aujourd'hui (2026-11) ; on clôture ce mois.
    await db.insert(periodClose).values({ kind: "month", period: "2026-11", closedBy: "adv" });
    const september = await invoice("2026-09");
    await expect(reconcile("adv", september.id, "F-2026-001", 11_400)).rejects.toThrow("clôturée");
  });
});
