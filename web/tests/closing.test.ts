import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, expense, leave, timesheet, user } from "@/db/schema";
import { closeOverview, closePeriod, closeReport, confirmCheck, reopenPeriod } from "@/domain/closing";
import { ended, months, validPeriod } from "@/domain/close-rules";
import { recordThirdPartyPayment } from "@/domain/das2";
import { addExpense } from "@/domain/expenses";
import { requestLeave } from "@/domain/leaves";
import { assertOpen } from "@/domain/period-lock";
import { controlTimesheet, saveTimesheet } from "@/domain/timesheets";
import { resetBusinessTables, signedMission } from "./helpers";

const admin = "clo-ad";
const payment = (paidOn: string) => recordThirdPartyPayment(admin, { beneficiary: "Cabinet X", siret: "", nature: "honoraires", paidOn, amountEuros: "10", reference: "" });

describe("close rules", () => {
  it("only closes ended periods and validates period formats", () => {
    expect(ended("month", "2026-10", "2026-11-01")).toBe(true);
    expect(ended("month", "2026-11", "2026-11-30")).toBe(false);
    expect(ended("year", "2025", "2026-01-01")).toBe(true);
    expect(ended("year", "2026", "2026-12-31")).toBe(false);
    expect(validPeriod("month", "2026-13")).toBe(false);
    expect(validPeriod("year", "26")).toBe(false);
    expect(months(2026)).toHaveLength(12);
  });
});

let sheetId: number;

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values([{ id: admin, name: "CLO AD", email: "clo-ad@celaneo.test", roles: ["AD"] }, { id: "clo-sal", name: "CLO SAL", email: "clo-sal@celaneo.test", roles: ["SAL"] }]).onConflictDoNothing();
  const c = await signedMission("Clo");
  [{ id: sheetId }] = await db.insert(timesheet).values({ contractId: c.id, month: "2026-10", days: {}, status: "soumis" }).returning({ id: timesheet.id });
  await db.insert(expense).values({ userId: "clo-sal", spentOn: "2026-10-15", category: "repas", ttcCents: 1500, vatCents: 150, status: "soumise" });
  await db.insert(leave).values({ userId: "clo-sal", type: "conge", startDate: "2026-10-20", endDate: "2026-10-21", status: "demande" });
});

describe("monthly close", () => {
  it("lists what blocks the close: pending sheets, expenses, leave requests and manual points", async () => {
    const r = await closeReport("month", "2026-10");
    expect(r.ended).toBe(true);
    expect(r.items.map((i) => [i.key, i.ok, i.pending])).toEqual([["cra", false, 1], ["frais", false, 1], ["conges", false, 1], ["paie", false, 0], ["rapprochement", false, 0]]);
    await expect(closePeriod(admin, "month", "2026-10")).rejects.toThrow("Clôture impossible");
    await expect(closePeriod(admin, "month", "2026-11")).rejects.toThrow("pas terminée");
    await expect(closePeriod(admin, "month", "n'importe quoi")).rejects.toThrow("Période inconnue");
    await expect(confirmCheck(admin, "month", "2026-10", "cra", true)).rejects.toThrow("se calcule");
  });
  it("closes once everything is handled and confirmed, then locks writes dated in the month", async () => {
    await db.update(timesheet).set({ status: "verrouille" });
    await db.update(expense).set({ status: "validee" });
    await db.update(leave).set({ status: "validee" });
    await confirmCheck(admin, "month", "2026-10", "paie", true);
    expect((await closeReport("month", "2026-10")).ready).toBe(false);
    await confirmCheck(admin, "month", "2026-10", "rapprochement", true);
    await confirmCheck(admin, "month", "2026-10", "rapprochement", false);
    await expect(closePeriod(admin, "month", "2026-10")).rejects.toThrow("Pennylane");
    await confirmCheck(admin, "month", "2026-10", "rapprochement", true);
    await closePeriod(admin, "month", "2026-10");
    await expect(closePeriod(admin, "month", "2026-10")).rejects.toThrow("déjà clôturée");
    await expect(confirmCheck(admin, "month", "2026-10", "paie", false)).rejects.toThrow("clôturée");

    await expect(assertOpen("2026-10-31")).rejects.toThrow("clôturée");
    await expect(assertOpen("2026-10")).rejects.toThrow("clôturée");
    await expect(assertOpen("2026-11-01")).resolves.toBeUndefined();
    await expect(addExpense({ id: "clo-sal", roles: ["SAL"] }, { spentOn: "2026-10-12", category: "repas", ttcCents: 1000, vatCents: 100 })).rejects.toThrow("clôturée");
    await expect(requestLeave("clo-sal", { type: "conge", startDate: "2026-10-26", endDate: "2026-10-27" })).rejects.toThrow("clôturée");
    await expect(payment("2026-10-05")).rejects.toThrow("clôturée");
    await expect(controlTimesheet(admin, sheetId)).rejects.toThrow("clôturée");
    await expect(saveTimesheet("clo-sal", 1, "2026-10", {})).rejects.toThrow("clôturée");
    await expect(payment("2026-11-05")).resolves.toBeDefined();
  });
  it("reopens with a mandatory reason, traced, and writes pass again", async () => {
    await expect(reopenPeriod(admin, "month", "2026-10", " ")).rejects.toThrow("motif");
    await expect(reopenPeriod(admin, "month", "2026-09", "x")).rejects.toThrow("pas clôturée");
    await reopenPeriod(admin, "month", "2026-10", "Facture fournisseur oubliée");
    await expect(payment("2026-10-05")).resolves.toBeDefined();
    expect((await closeReport("month", "2026-10")).state).toMatchObject({ closed: false, reopenedBy: admin, reopenReason: "Facture fournisseur oubliée" });
    expect((await db.select().from(auditLog)).filter((a) => a.object === "close:month:2026-10").map((a) => a.action)).toEqual(expect.arrayContaining(["close", "reopen"]));
    await closePeriod(admin, "month", "2026-10"); // les confirmations sont conservées
    expect((await closeOverview(2026)).months[9].state).toBe("close");
  });
});

describe("annual close", () => {
  it("needs the twelve months closed and its own manual points, then locks the year and the months under it", async () => {
    await expect(closePeriod(admin, "year", "2025")).rejects.toThrow("12 mois");
    for (const m of months(2025)) {
      await confirmCheck(admin, "month", m, "paie", true);
      await confirmCheck(admin, "month", m, "rapprochement", true);
      await closePeriod(admin, "month", m);
    }
    expect((await closeReport("year", "2025")).items[0]).toMatchObject({ key: "mois", ok: true });
    await expect(closePeriod(admin, "year", "2025")).rejects.toThrow("DAS2");
    for (const key of ["das2", "effectif", "registres"]) await confirmCheck(admin, "year", "2025", key, true);
    await closePeriod(admin, "year", "2025");
    await expect(reopenPeriod(admin, "month", "2025-03", "Erreur")).rejects.toThrow("Rouvrez d’abord l’exercice 2025");
    await reopenPeriod(admin, "year", "2025", "Régularisation");
    await reopenPeriod(admin, "month", "2025-03", "Erreur");
    await expect(assertOpen("2025-03-10")).resolves.toBeUndefined();
    await expect(assertOpen("2025-04-10")).rejects.toThrow("clôturée");
    const overview = await closeOverview(2025);
    expect(overview.months[2].state).toBe("rouverte");
    expect(overview.year.state).toBe("rouverte");
  });
});
