import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { document, onboardingStep, user } from "@/db/schema";
import { myDay } from "@/domain/my-day";
import { completeStep, myOnboarding, onboardingBoard, onboardingDetail, saveTemplate, startOnboarding, templateSteps } from "@/domain/onboarding";
import { addDays, DEFAULT_STEPS, linkError, onboardingStatus, progress, STEP_COUNT, templateError } from "@/domain/onboarding-rules";
import { resetBusinessTables } from "./helpers";

const adv = { id: "ob-adv", roles: ["ADV"] };
const manager = { id: "ob-mgr", roles: ["MGR"] };
const otherManager = { id: "ob-mgr2", roles: ["MGR"] };
const newcomer = { id: "ob-new", roles: ["SAL"] };
const stranger = { id: "ob-str", roles: ["SAL"] };
const freelance = { id: "ob-frl", roles: ["FRL"] };
const people = [adv, manager, otherManager, newcomer, stranger, freelance];

const stepAt = async (obId: number, position: number) => (await db.select().from(onboardingStep)).find((s) => s.onboardingId === obId && s.position === position)!;
const titles = async (who: { id: string; roles: string[] }) => (await myDay(who)).tasks.map((t) => t.title);

describe("onboarding rules", () => {
  it("ships exactly 15 default steps with valid definitions", () => {
    expect(DEFAULT_STEPS).toHaveLength(STEP_COUNT);
    expect(templateError(DEFAULT_STEPS)).toBeNull();
  });
  it("validates the template", () => {
    expect(templateError(DEFAULT_STEPS.slice(1))).toContain("15");
    const edit = (i: number, patch: object) => DEFAULT_STEPS.map((s, k) => (k === i ? { ...s, ...patch } : s));
    expect(templateError(edit(2, { label: " " }))).toContain("Étape 3");
    expect(templateError(edit(0, { owner: "dg" }))).toContain("responsable");
    expect(templateError(edit(0, { offset: 1.5 }))).toContain("entier");
    expect(templateError(edit(0, { offset: 200 }))).toContain("entier");
    expect(templateError(edit(0, { link: "autre" }))).toContain("lien");
  });
  it("derives due dates, progress and status", () => {
    expect(addDays("2026-12-01", -7)).toBe("2026-11-24");
    const step = (status: string, dueOn: string, blocking = false) => ({ status, dueOn, blocking });
    expect(progress([step("fait", "2026-11-01"), step("ignoree", "2026-11-01"), step("a_faire", "2026-12-01"), step("a_faire", "2026-12-01")])).toEqual({ done: 2, total: 4, percent: 50 });
    expect(onboardingStatus([step("fait", "2026-11-01"), step("a_faire", "2026-12-01")], "2026-11-10")).toBe("en_cours");
    expect(onboardingStatus([step("a_faire", "2026-11-01"), step("a_faire", "2026-12-01", true)], "2026-11-10")).toBe("retard");
    expect(onboardingStatus([step("a_faire", "2026-11-01", true)], "2026-11-10")).toBe("bloque");
    expect(onboardingStatus([step("fait", "2026-11-01"), step("ignoree", "2026-11-01")], "2026-11-10")).toBe("termine");
  });
  it("requires the dossier piece only when it applies to the nationality", () => {
    const rib = { id: 1, type: "rib", status: "validee", expiresOn: null };
    expect(linkError("rib", [], "France", "2026-11-10")).toContain("manquante");
    expect(linkError("rib", [rib], "France", "2026-11-10")).toBeNull();
    expect(linkError("titre_sejour", [], "France", "2026-11-10")).toBeNull();
    expect(linkError("titre_sejour", [], "Maroc", "2026-11-10")).toContain("manquante");
    expect(linkError("rib", [{ ...rib, expiresOn: "2026-01-01" }], "France", "2026-11-10")).toContain("expirée");
    expect(linkError("dossier", [rib], "France", "2026-11-10")).toContain("Dossier incomplet");
    expect(linkError(null, [], "France", "2026-11-10")).toBeNull();
  });
});

describe("onboarding workflow", () => {
  let obId: number;
  beforeAll(async () => {
    await resetBusinessTables();
    await db.insert(user).values(people.map((u) => ({ id: u.id, name: u.id.toUpperCase(), email: `${u.id}@celaneo.test`, roles: u.roles }))).onConflictDoNothing();
  });

  it("creates the 15 steps with due dates relative to the arrival", async () => {
    await expect(startOnboarding(adv.id, { userId: freelance.id, arrivalOn: "2026-11-16", managerId: null })).rejects.toThrow("salarié actif");
    await expect(startOnboarding(adv.id, { userId: newcomer.id, arrivalOn: "", managerId: null })).rejects.toThrow("date d’arrivée");
    await expect(startOnboarding(adv.id, { userId: newcomer.id, arrivalOn: "2026-11-16", managerId: newcomer.id })).rejects.toThrow("invalide");
    obId = (await startOnboarding(adv.id, { userId: newcomer.id, arrivalOn: "2026-11-16", managerId: manager.id })).id;
    await expect(startOnboarding(adv.id, { userId: newcomer.id, arrivalOn: "2026-11-16", managerId: null })).rejects.toThrow("existe déjà");
    const detail = (await onboardingDetail(adv, obId))!;
    expect(detail.steps).toHaveLength(15);
    expect(detail.steps[0].dueOn).toBe("2026-11-09");
    expect(detail.steps[14].dueOn).toBe("2026-11-21");
    expect(detail.progress).toEqual({ done: 0, total: 15, percent: 0 });
  });
  it("shows an onboarding only to RH, its manager and the employee", async () => {
    expect(await onboardingDetail(manager, obId)).not.toBeNull();
    expect(await onboardingDetail(newcomer, obId)).not.toBeNull();
    expect(await onboardingDetail(otherManager, obId)).toBeNull();
    expect(await onboardingDetail(stranger, obId)).toBeNull();
    expect(await onboardingBoard(adv)).toHaveLength(1);
    expect(await onboardingBoard(manager)).toHaveLength(1);
    expect(await onboardingBoard(otherManager)).toHaveLength(0);
    expect(await onboardingBoard(stranger)).toHaveLength(0);
    expect((await myOnboarding(newcomer.id))?.id).toBe(obId);
  });
  it("puts each person's steps in My Day, in coral once late", async () => {
    // Arrivée le 16/11, aujourd'hui le 10/11 : les étapes RH d'avant l'arrivée sont déjà en retard ou proches.
    expect(await titles(adv)).toEqual(expect.arrayContaining([expect.stringContaining("d’onboarding à traiter")]));
    expect(await titles(newcomer)).toEqual([expect.stringContaining("de votre onboarding à faire")]);
    expect(await titles(manager)).toEqual(["2 étape(s) d’onboarding à traiter"]);
    const task = (await myDay(adv)).tasks.find((t) => t.key === `onboarding-${obId}`)!;
    expect(task.tone).toBe("coral");
    expect(await titles(stranger)).toEqual([]);
  });
  it("ties blocking steps to the employee dossier", async () => {
    const identity = await stepAt(obId, 3);
    expect(identity.blocking).toBe(true);
    await expect(completeStep(newcomer, identity.id, "fait")).rejects.toThrow("manquante ou non validée");
    await db.insert(document).values({ userId: newcomer.id, type: "identite", issuedOn: "2026-01-01", expiresOn: null, fileName: "id.pdf", storedName: "absent.pdf", status: "validee" });
    await completeStep(newcomer, identity.id, "fait");
    await expect(completeStep(newcomer, identity.id, "fait")).rejects.toThrow("déjà traitée");
    // Le titre de séjour ne concerne pas une personne de nationalité française.
    await completeStep(adv, (await stepAt(obId, 4)).id, "fait");
    const final = await stepAt(obId, 15);
    await expect(completeStep(adv, final.id, "fait")).rejects.toThrow("Dossier incomplet");
  });
  it("lets only the responsible person act, RH being able to unblock anything", async () => {
    const managerStep = await stepAt(obId, 11);
    await expect(completeStep(stranger, managerStep.id, "fait")).rejects.toThrow("introuvable");
    await expect(completeStep(newcomer, managerStep.id, "fait")).rejects.toThrow("autre personne");
    await expect(completeStep(manager, (await stepAt(obId, 1)).id, "fait")).rejects.toThrow("autre personne");
    await expect(completeStep(otherManager, managerStep.id, "fait")).rejects.toThrow("introuvable");
    await completeStep(manager, managerStep.id, "fait");
    expect((await onboardingDetail(adv, obId))!.progress.done).toBe(3);
  });
  it("lets RH skip a non-blocking step but never a blocking one", async () => {
    await expect(completeStep(manager, (await stepAt(obId, 12)).id, "ignoree")).rejects.toThrow("équipe RH");
    await expect(completeStep(adv, (await stepAt(obId, 2)).id, "ignoree")).rejects.toThrow("bloquante");
    await completeStep(adv, (await stepAt(obId, 12)).id, "ignoree");
  });
  it("completes the onboarding when every step is resolved", async () => {
    await db.insert(document).values(["rib", "securite_sociale"].map((type) => ({ userId: newcomer.id, type, issuedOn: "2026-01-01", expiresOn: null, fileName: "p.pdf", storedName: "absent.pdf", status: "validee" })));
    for (const s of (await onboardingDetail(adv, obId))!.steps.filter((s) => s.status === "a_faire")) await completeStep(adv, s.id, "fait");
    const done = (await onboardingDetail(adv, obId))!;
    expect(done.status).toBe("termine");
    expect(done.completedOn).toBe("2026-11-10");
    expect(await titles(adv)).not.toEqual(expect.arrayContaining([expect.stringContaining("onboarding")]));
  });
  it("applies a new checklist configuration to the next onboarding only", async () => {
    const steps = await templateSteps();
    await expect(saveTemplate(adv.id, steps.slice(0, 14))).rejects.toThrow("15");
    await saveTemplate(adv.id, steps.map((s, i) => (i === 0 ? { ...s, label: "Accueil personnalisé", offset: -10, owner: "it" as const } : s)));
    const next = await startOnboarding(adv.id, { userId: stranger.id, arrivalOn: "2026-12-01", managerId: null });
    const first = (await stepAt(next.id, 1));
    expect(first).toMatchObject({ label: "Accueil personnalisé", owner: "it", dueOn: "2026-11-21" });
    expect((await stepAt(obId, 1)).label).toBe(DEFAULT_STEPS[0].label);
    expect((await onboardingDetail(adv, next.id))!.manager).toBeNull();
  });
});
