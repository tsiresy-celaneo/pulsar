import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { activationBlockers, updateDraft } from "@/domain/contracts";
import { dateError, requiredPieces } from "@/domain/dossier-rules";
import { depositPiece, dossierOf, grantWaiver, permitError, reviewPiece, setNationality } from "@/domain/dossiers";
import { expectedDays } from "@/domain/timesheet-rules";
import { saveTimesheet } from "@/domain/timesheets";
import { completeDossier, resetBusinessTables, signedMission } from "./helpers";

const PDF = new TextEncoder().encode("%PDF-1.4 test");
const deposit = (type: string, extra: Partial<Parameters<typeof depositPiece>[2]> = {}) =>
  depositPiece("emp-d", "emp-d", { type, issuedOn: "2026-01-01", expiresOn: null, fileName: "a.pdf", bytes: PDF, ...extra });

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values({ id: "emp-d", name: "Noa DOC", email: "noa.doc@celaneo.test", roles: ["SAL"] }).onConflictDoNothing();
});

describe("pieces", () => {
  it("requires a work permit outside the EU, EEA and Switzerland (RG-ETR-01)", () => {
    expect(requiredPieces("France")).not.toContain("titre_sejour");
    expect(requiredPieces("Suisse")).not.toContain("titre_sejour");
    expect(requiredPieces("Maroc")).toContain("titre_sejour");
  });
  it("checks the dates (RG-DOC-02, CA-120)", () => {
    expect(dateError("2027-01-01", null, "2026-11-10")).toContain("futur");
    expect(dateError("2026-01-01", "2026-01-01", "2026-11-10")).toContain("suivre");
    expect(dateError("2026-01-01", "2026-11-01", "2026-11-10")).toContain("expiré");
    expect(dateError("2026-01-01", "2027-01-01", "2026-11-10")).toBeNull();
  });
  it("accepts only real PDF, PNG or JPG files", async () => {
    await expect(deposit("rib", { bytes: new TextEncoder().encode("<script>") })).rejects.toThrow("Formats");
    await expect(deposit("rib", { bytes: new Uint8Array() })).rejects.toThrow("fichier");
    await expect(deposit("inconnu")).rejects.toThrow("inconnu");
  });
  it("counts only validated versions, keeping the history (RG-DOC-07)", async () => {
    const first = await deposit("identite", { expiresOn: "2027-01-01" });
    expect((await dossierOf("emp-d")).missing).toHaveLength(3);
    await expect(reviewPiece("emp-d", first.id, true)).rejects.toThrow("autre personne");
    await reviewPiece("adv", first.id, true);
    const second = await deposit("identite");
    await expect(reviewPiece("adv", second.id, false)).rejects.toThrow("motif");
    await reviewPiece("adv", second.id, false, "Illisible");
    const dossier = await dossierOf("emp-d");
    expect(dossier.missing).toHaveLength(2);
    expect(dossier.versions).toHaveLength(2);
    expect((await dossierOf("emp-d", "2027-02-01")).missing[0]).toContain("expirée");
  });
});

describe("effects on the mission (RG-CTR-03, RG-CRA-01)", () => {
  let contractId: number;
  it("blocks the activation and lists what is missing", async () => {
    contractId = (await signedMission("Doc")).id;
    await updateDraft("adv", contractId, { consultantId: "emp-d", startDate: "2026-10-01", endDate: "2027-03-31", rate: 600, capDays: null, signedOn: "2026-09-25", questionnaireOk: true });
    await setNationality("adv", "emp-d", "Maroc");
    const blockers = (await activationBlockers(contractId)).join(" ");
    expect(blockers).toContain("titre de séjour valide");
    expect(blockers).toContain("RIB manquante");
    await setNationality("adv", "emp-d", "France");
    await completeDossier("emp-d");
    expect(await activationBlockers(contractId)).toEqual([]);
    expect(await permitError("emp-d", "2026-10-01")).toBeNull();
  });
  it("blocks the CRA unless a dated waiver is granted (CA-031, CA-032)", async () => {
    const { activateContract } = await import("@/domain/contracts");
    await activateContract("adv", contractId);
    await setNationality("adv", "emp-d", "Maroc");
    const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").map((d) => [d, 1]));
    const submit = () => saveTimesheet("emp-d", contractId, "2026-10", days, { submit: true, attested: true });
    await expect(submit()).rejects.toThrow("Soumission bloquée");
    await expect(grantWaiver("adv", "emp-d", "2027-06-01", "trop long")).rejects.toThrow("60 jours");
    await expect(grantWaiver("adv", "emp-d", "2026-11-30", " ")).rejects.toThrow("motif");
    await grantWaiver("adv", "emp-d", "2026-11-30", "Récépissé attendu");
    expect(await submit()).toBe("controle");
  });
});
