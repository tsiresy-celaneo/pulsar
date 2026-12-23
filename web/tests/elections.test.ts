import { sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { user } from "@/db/schema";
import { addCandidate, completeStep, createElection, electionAlerts, listElections, recordOutcome, setSecondRound } from "@/domain/elections";
import { eligibilityError, electionStatus, mandateEnd, mandateState, protectedUntil, schedule } from "@/domain/election-rules";
import { saveStaffRecord } from "@/domain/staff";
import { resetBusinessTables } from "./helpers";

const PDF = new TextEncoder().encode("%PDF-1.4 test");
const pdf = { name: "pv.pdf", bytes: PDF };
const admin = "elec-ad";
const ids = ["elec-1", "elec-2", "elec-3", "elec-4"];

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values([admin, ...ids].map((id) => ({ id, name: id.toUpperCase(), email: `${id}@celaneo.test`, roles: id === admin ? ["AD"] : ["SAL"] }))).onConflictDoNothing();
  const rec = (userId: string, entryOn: string) => saveStaffRecord(admin, { userId, jobTitle: "Dev", contractType: "cdi", fte: 100, college: "cadres", entryOn, exitOn: null });
  await rec("elec-1", "2020-01-01");
  await rec("elec-2", "2026-06-01"); // moins d'un an
  await rec("elec-3", "2020-03-01");
});

describe("election rules", () => {
  it("builds the retro-planning from the first round, with an optional second round", () => {
    const s = schedule("2026-12-15", null);
    expect(s.map((x) => x.kind)).toEqual(["information", "invitation", "protocole", "listes", "candidatures", "tour_1", "pv"]);
    expect(s.find((x) => x.kind === "information")!.dueOn).toBe("2026-10-31");
    expect(s.find((x) => x.kind === "pv")!.dueOn).toBe("2026-12-17");
    const two = schedule("2026-12-15", "2026-12-30");
    expect(two.find((x) => x.kind === "tour_2")!.dueOn).toBe("2026-12-30");
    expect(two.find((x) => x.kind === "pv")!.dueOn).toBe("2027-01-01");
  });
  it("requires 12 months of seniority at the first round and presence that day", () => {
    expect(eligibilityError("2025-12-15", null, "2026-12-15")).toBeNull();
    expect(eligibilityError("2025-12-16", null, "2026-12-15")).toContain("Ancienneté");
    expect(eligibilityError("2020-01-01", "2026-12-01", "2026-12-15")).toContain("quitté");
  });
  it("derives status, mandate end, mandate state and protection", () => {
    expect(electionStatus({ firstRoundOn: "2026-12-15", proclaimedOn: null }, "2026-11-10")).toBe("preparation");
    expect(electionStatus({ firstRoundOn: "2026-11-01", proclaimedOn: null }, "2026-11-10")).toBe("en_cours");
    expect(electionStatus({ firstRoundOn: "2026-11-01", proclaimedOn: "2026-11-03" }, "2026-11-10")).toBe("termine");
    expect(mandateEnd("2026-11-03", 4)).toBe("2030-11-03");
    expect(mandateState("2027-02-01", "2026-11-10", 180)).toBe("bientot");
    expect(mandateState("2029-02-01", "2026-11-10", 180)).toBe("en_cours");
    expect(mandateState("2026-11-10", "2026-11-10", 180)).toBe("echu");
    expect(protectedUntil("titulaire", "2026-11-01", "2030-11-03")).toBe("2031-05-03");
    expect(protectedUntil("non_elu", "2026-11-01", "2030-11-03")).toBe("2027-05-01");
  });
});

describe("election lifecycle", () => {
  let electionId: number;
  it("creates the calendar and refuses a second round before the first or a bad mandate", async () => {
    await expect(createElection(admin, { label: "X", firstRoundOn: "2026-12-15", secondRoundOn: "2026-12-01", mandateYears: 4 })).rejects.toThrow("second tour");
    await expect(createElection(admin, { label: "X", firstRoundOn: "2026-12-15", secondRoundOn: null, mandateYears: 5 })).rejects.toThrow("mandat");
    electionId = (await createElection(admin, { label: "CSE 2026", firstRoundOn: "2026-12-15", secondRoundOn: null, mandateYears: 4 })).id;
    const [e] = await listElections();
    expect(e.status).toBe("preparation");
    expect(e.steps).toHaveLength(7);
  });
  it("controls candidacies: record, seniority, duplicates", async () => {
    await expect(addCandidate(admin, { electionId, userId: "elec-4", listName: "" })).rejects.toThrow("fiche de personnel");
    await expect(addCandidate(admin, { electionId, userId: "elec-2", listName: "" })).rejects.toThrow("Ancienneté");
    await addCandidate(admin, { electionId, userId: "elec-1", listName: "Liste A" });
    await addCandidate(admin, { electionId, userId: "elec-3", listName: "" });
    await expect(addCandidate(admin, { electionId, userId: "elec-1", listName: "Liste A" })).rejects.toThrow("déjà candidate");
  });
  it("does not close a ballot before its date nor record results before the first round", async () => {
    const [e] = await listElections();
    const tour = e.steps.find((s) => s.kind === "tour_1")!;
    await expect(completeStep(admin, tour.id)).rejects.toThrow("pas encore eu lieu");
    await expect(recordOutcome(admin, e.candidates[0].id, "titulaire")).rejects.toThrow("pas encore eu lieu");
  });
  it("runs a past election through to the proclamation, with a mandate, protection and an expiry alert", async () => {
    const past = (await createElection(admin, { label: "CSE 2022", firstRoundOn: "2022-11-01", secondRoundOn: null, mandateYears: 4 })).id;
    await addCandidate(admin, { electionId: past, userId: "elec-1", listName: "Liste A" });
    await addCandidate(admin, { electionId: past, userId: "elec-3", listName: "Liste B" });
    const steps = (await listElections()).find((x) => x.id === past)!.steps;
    const id = (kind: string) => steps.find((s) => s.kind === kind)!.id;
    await expect(completeStep(admin, id("pv"), { file: pdf, proclaimedOn: "2022-11-03" })).rejects.toThrow("scrutins");
    await completeStep(admin, id("tour_1"));
    await expect(completeStep(admin, id("tour_1"))).rejects.toThrow("déjà clôturée");
    await expect(completeStep(admin, id("pv"), { proclaimedOn: "2022-11-03" })).rejects.toThrow("procès-verbal");
    await expect(completeStep(admin, id("pv"), { file: pdf, proclaimedOn: "2022-11-03" })).rejects.toThrow("titulaire");
    const [one, two] = (await listElections()).find((x) => x.id === past)!.candidates;
    await recordOutcome(admin, one.id, "titulaire");
    await recordOutcome(admin, two.id, "non_elu");
    await expect(completeStep(admin, id("pv"), { file: pdf, proclaimedOn: "2022-10-01" })).rejects.toThrow("proclamation");
    await completeStep(admin, id("pv"), { file: pdf, proclaimedOn: "2022-11-03" });

    const done = (await listElections()).find((x) => x.id === past)!;
    expect(done.status).toBe("termine");
    expect(done.endOn).toBe("2026-11-03");
    expect(done.mandates.map((m) => [m.name, m.seat, m.state, m.protectedUntil])).toEqual([["ELEC-1", "titulaire", "echu", "2027-05-03"]]);
    await expect(recordOutcome(admin, two.id, "titulaire")).rejects.toThrow("proclamés");
    await expect(addCandidate(admin, { electionId: past, userId: "elec-3", listName: "" })).rejects.toThrow("proclamés");

    // La nouvelle élection est en retard sur l'information et l'invitation (échues le 31/10) ; les mandats de 2022, échus, sont remplacés par elle : pas d'alerte de mandat.
    expect((await electionAlerts()).map((a) => a.title)).toEqual(["Élection « CSE 2026 » : 2 étape(s) en retard"]);
    expect((await electionAlerts("2026-12-20")).map((a) => a.title)).toEqual(["Élection « CSE 2026 » : 7 étape(s) en retard"]);
  });
  it("adds a second round and moves the minutes after it", async () => {
    await setSecondRound(admin, electionId, "2026-12-30");
    await expect(setSecondRound(admin, electionId, "2027-01-05")).rejects.toThrow("déjà planifié");
    const e = (await listElections()).find((x) => x.id === electionId)!;
    expect(e.steps.find((s) => s.kind === "pv")!.dueOn).toBe("2027-01-01");
    expect(e.steps.some((s) => s.kind === "tour_2")).toBe(true);
  });
  it("alerts when the last mandate expires and nothing replaces it", async () => {
    await db.execute(sql`truncate election_candidate, election_step, election restart identity cascade`);
    const id = (await createElection(admin, { label: "CSE 2022", firstRoundOn: "2022-11-01", secondRoundOn: null, mandateYears: 4 })).id;
    await addCandidate(admin, { electionId: id, userId: "elec-1", listName: "" });
    const steps = (await listElections())[0].steps;
    await completeStep(admin, steps.find((s) => s.kind === "tour_1")!.id);
    await recordOutcome(admin, (await listElections())[0].candidates[0].id, "titulaire");
    await completeStep(admin, steps.find((s) => s.kind === "pv")!.id, { file: pdf, proclaimedOn: "2022-11-03" });
    const alerts = await electionAlerts();
    expect(alerts.map((a) => a.title)).toContain("Mandat du CSE échu");
    expect((await electionAlerts("2026-06-01")).map((a) => a.title)).toContain("Fin du mandat du CSE proche");
    expect(await electionAlerts("2025-01-01")).toEqual([]);
  });
});
