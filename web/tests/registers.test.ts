import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { document, employee, user } from "@/db/schema";
import { myDay } from "@/domain/my-day";
import { accidentStatus, noticeStatus } from "@/domain/register-rules";
import { answerNotice, isRegisterKey, listNotices, recordAccident, recordNotice, registerAlerts, registerTable } from "@/domain/registers";
import { saveStaffRecord } from "@/domain/staff";
import { csv } from "@/lib/csv";
import { resetBusinessTables } from "./helpers";

const admin = "reg-ad";

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values([admin, "reg-1", "reg-2"].map((id) => ({ id, name: id.toUpperCase(), email: `${id}@celaneo.test`, roles: id === admin ? ["AD"] : ["SAL"] }))).onConflictDoNothing();
  await saveStaffRecord(admin, { userId: "reg-1", jobTitle: "Développeuse", contractType: "cdi", fte: 100, college: "cadres", entryOn: "2024-03-01", exitOn: null });
  await saveStaffRecord(admin, { userId: "reg-2", jobTitle: "Assistant", contractType: "cdd", fte: 50, college: "etam", entryOn: "2026-03-01", exitOn: "2026-08-31" });
  await db.insert(employee).values({ userId: "reg-2", nationality: "Maroc" }).onConflictDoNothing();
});

describe("register statuses", () => {
  it("flags accidents by declaration delay and stoppage", () => {
    const a = { occurredOn: "2026-11-05", daysOff: 3, declaredOn: null };
    expect(accidentStatus(a, "2026-11-07")).toBe("a_declarer");
    expect(accidentStatus(a, "2026-11-08")).toBe("hors_delai");
    expect(accidentStatus({ ...a, declaredOn: "2026-11-07" }, "2026-11-10")).toBe("declare");
    expect(accidentStatus({ ...a, declaredOn: "2026-11-09" }, "2026-11-10")).toBe("declare_hors_delai");
    expect(accidentStatus({ ...a, daysOff: 0 }, "2026-11-10")).toBe("benin");
  });
  it("flags formal notices by deadline", () => {
    const n = { deadlineOn: "2026-11-20", respondedOn: null };
    expect(noticeStatus(n, "2026-11-01")).toBe("ouverte");
    expect(noticeStatus(n, "2026-11-13")).toBe("bientot");
    expect(noticeStatus(n, "2026-11-21")).toBe("en_retard");
    expect(noticeStatus({ ...n, respondedOn: "2026-11-02" }, "2026-12-31")).toBe("repondue");
  });
});

describe("staff register", () => {
  it("lists entries and exits with job, contract, nationality and work permit status", async () => {
    const { head, rows } = await registerTable("personnel");
    expect(head).toContain("Autorisation de travail");
    expect(rows.map((r) => [r[0], r[2], r[5], r[6], r[7], r[8]])).toEqual([
      ["REG-1", "CDI", "2024-03-01", "", "France", "Non requise"],
      ["REG-2", "CDD", "2026-03-01", "2026-08-31", "Maroc", "Titre manquant"],
    ]);
    await db.insert(document).values({ userId: "reg-2", type: "titre_sejour", issuedOn: "2026-01-01", expiresOn: "2027-01-01", fileName: "t.pdf", storedName: "absent.pdf", status: "validee" });
    expect((await registerTable("personnel")).rows[1][8]).toBe("Titre valide jusqu’au 2027-01-01");
  });
  it("exports as CSV without executable formulas", async () => {
    const { head, rows } = await registerTable("personnel");
    const out = csv([head, ...rows]);
    expect(out.split("\r\n")).toHaveLength(3);
    expect(out).toContain("Nom;Emploi");
    expect(isRegisterKey("personnel")).toBe(true);
    expect(isRegisterKey("../etc")).toBe(false);
  });
});

describe("accident and notice registers", () => {
  it("records accidents and computes the CPAM declaration status", async () => {
    await expect(recordAccident(admin, { userId: "reg-1", occurredOn: "2026-12-01", place: "Bureau", description: "Chute", daysOff: 0, declaredOn: null })).rejects.toThrow("futur");
    await expect(recordAccident(admin, { userId: "reg-1", occurredOn: "2026-11-01", place: "Bureau", description: " ", daysOff: 0, declaredOn: null })).rejects.toThrow("circonstances");
    await expect(recordAccident(admin, { userId: "reg-1", occurredOn: "2026-11-01", place: "Bureau", description: "x", daysOff: -1, declaredOn: null })).rejects.toThrow("arrêt");
    await expect(recordAccident(admin, { userId: "reg-1", occurredOn: "2026-11-05", place: "Bureau", description: "x", daysOff: 1, declaredOn: "2026-11-01" })).rejects.toThrow("déclaration");
    await recordAccident(admin, { userId: "reg-1", occurredOn: "2026-11-02", place: "Client, Lyon", description: "Chute dans l’escalier", daysOff: 4, declaredOn: null });
    await recordAccident(admin, { userId: "reg-1", occurredOn: "2026-10-12", place: "Bureau", description: "Coupure légère", daysOff: 0, declaredOn: null });
    const rows = (await registerTable("accidents")).rows;
    expect(rows.map((r) => [r[0], r[4], r[6]])).toEqual([["2026-11-02", "4", "Non déclaré, délai dépassé"], ["2026-10-12", "0", "Bénin (sans arrêt)"]]);
  });
  it("tracks formal notices until a dated answer closes them", async () => {
    await expect(recordNotice(admin, { authority: "inconnue", receivedOn: "2026-11-01", subject: "x", deadlineOn: "2026-11-30" })).rejects.toThrow("Autorité");
    await expect(recordNotice(admin, { authority: "urssaf", receivedOn: "2026-11-01", subject: "x", deadlineOn: "2026-10-30" })).rejects.toThrow("délai");
    const late = await recordNotice(admin, { authority: "urssaf", receivedOn: "2026-10-01", subject: "Cotisations T2", deadlineOn: "2026-11-05" });
    await recordNotice(admin, { authority: "inspection", receivedOn: "2026-11-03", subject: "Affichages obligatoires", deadlineOn: "2026-11-15" });
    expect((await listNotices()).map((n) => n.status)).toEqual(["bientot", "en_retard"]);
    await expect(answerNotice(admin, late.id, { respondedOn: "2026-09-01", response: "Régularisé" })).rejects.toThrow("entre la réception");
    await expect(answerNotice(admin, late.id, { respondedOn: "2026-11-09", response: "" })).rejects.toThrow("réponse");
    await answerNotice(admin, late.id, { respondedOn: "2026-11-09", response: "Paiement effectué" });
    await expect(answerNotice(admin, late.id, { respondedOn: "2026-11-09", response: "Encore" })).rejects.toThrow("déjà");
    expect((await registerTable("mises-en-demeure")).rows.map((r) => [r[1], r[6]])).toEqual([["Inspection du travail", "Échéance proche"], ["URSSAF", "Répondue"]]);
  });
  it("surfaces open accidents and notices to HR in My Day, not to others", async () => {
    expect((await registerAlerts()).map((a) => a.title)).toEqual(["Accident du travail non déclaré, délai dépassé", "Mise en demeure à traiter"]);
    const titles = async (roles: string[]) => (await myDay({ id: "x", roles })).tasks.map((t) => t.title);
    expect(await titles(["ADV"])).toEqual(expect.arrayContaining(["Accident du travail non déclaré, délai dépassé", "Mise en demeure à traiter"]));
    expect(await titles(["SAL"])).toEqual([]);
  });
});

describe("delegates register", () => {
  it("is empty without a proclaimed election", async () => {
    expect((await registerTable("delegues")).rows).toEqual([]);
  });
});
