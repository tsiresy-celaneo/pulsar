import { Hono } from "hono";
import { recordThirdPartyPayment } from "@/domain/das2";
import { closePeriod, confirmCheck, reopenPeriod } from "@/domain/closing";
import { createControlExport } from "@/domain/control-export";
import { createMeeting, depositMinutes, updateAgenda } from "@/domain/cse";
import { addCandidate, completeStep, createElection, recordOutcome, setSecondRound } from "@/domain/elections";
import { answerNotice, recordAccident, recordNotice } from "@/domain/registers";
import { saveStaffRecord } from "@/domain/staff";
import { text } from "@/lib/action";
import type { AppEnv } from "../context";
import { bytesOf, form, num } from "../form";
import { access } from "../middleware";

/** Formulaires de conformité sociale : effectif, élections, espace CSE, registres, DAS2, clôtures. Droits AD et ADV. */
export const complianceForms = new Hono<AppEnv>()
  .post("/effectif/save", access("conformite", "write"), form(async (user, f) => {
    await saveStaffRecord(user.id, { userId: text(f, "userId"), jobTitle: text(f, "jobTitle"), contractType: text(f, "contractType"), fte: num(f, "fte"), college: text(f, "college"), entryOn: text(f, "entryOn"), exitOn: text(f, "exitOn") || null });
  }))
  // Élections du CSE
  .post("/elections/create", access("conformite", "write"), form(async (user, f) => {
    await createElection(user.id, { label: text(f, "label"), firstRoundOn: text(f, "firstRoundOn"), secondRoundOn: text(f, "secondRoundOn") || null, mandateYears: num(f, "mandateYears") });
  }))
  .post("/elections/secondRound", access("conformite", "write"), form(async (user, f) => { await setSecondRound(user.id, num(f, "electionId"), text(f, "secondRoundOn")); }))
  .post("/elections/completeStep", access("conformite", "write"), form(async (user, f) => {
    const file = f.get("file");
    const bytes = await bytesOf(f, "file");
    await completeStep(user.id, num(f, "stepId"), { file: bytes && file instanceof File ? { name: file.name, bytes } : undefined, proclaimedOn: text(f, "proclaimedOn") });
  }))
  .post("/elections/candidate", access("conformite", "write"), form(async (user, f) => { await addCandidate(user.id, { electionId: num(f, "electionId"), userId: text(f, "userId"), listName: text(f, "listName") }); }))
  .post("/elections/outcome", access("conformite", "write"), form(async (user, f) => { await recordOutcome(user.id, num(f, "candidateId"), text(f, "outcome")); }))
  // Espace CSE : la RH organise et dépose, les élus lisent.
  .post("/cse/create", access("cse", "write"), form(async (user, f) => { await createMeeting(user.id, { heldOn: text(f, "heldOn"), kind: text(f, "kind"), place: text(f, "place"), agenda: text(f, "agenda") }); }))
  .post("/cse/agenda", access("cse", "write"), form(async (user, f) => { await updateAgenda(user.id, num(f, "id"), text(f, "agenda")); }))
  .post("/cse/minutes", access("cse", "write"), form(async (user, f) => {
    const file = f.get("file");
    await depositMinutes(user.id, num(f, "id"), { name: file instanceof File ? file.name : "", bytes: (await bytesOf(f, "file")) ?? new Uint8Array() });
  }))
  // Registres obligatoires
  .post("/registres/accident", access("conformite", "write"), form(async (user, f) => {
    await recordAccident(user.id, { userId: text(f, "userId"), occurredOn: text(f, "occurredOn"), place: text(f, "place"), description: text(f, "description"), daysOff: num(f, "daysOff"), declaredOn: text(f, "declaredOn") || null });
  }))
  .post("/registres/notice", access("conformite", "write"), form(async (user, f) => {
    await recordNotice(user.id, { authority: text(f, "authority"), receivedOn: text(f, "receivedOn"), subject: text(f, "subject"), deadlineOn: text(f, "deadlineOn") });
  }))
  .post("/registres/answer", access("conformite", "write"), form(async (user, f) => { await answerNotice(user.id, num(f, "id"), { respondedOn: text(f, "respondedOn"), response: text(f, "response") }); }))
  // DAS2 : versements à des tiers non salariés
  .post("/das2/payment", access("conformite", "write"), form(async (user, f) => {
    await recordThirdPartyPayment(user.id, { beneficiary: text(f, "beneficiary"), siret: text(f, "siret"), nature: text(f, "nature"), paidOn: text(f, "paidOn"), amountEuros: text(f, "amount"), reference: text(f, "reference") });
  }))
  // Clôtures de période : la RH confirme et clôt, seul l'administrateur rouvre.
  .post("/cloture/confirm", access("conformite", "write"), form(async (user, f) => { await confirmCheck(user.id, text(f, "kind"), text(f, "period"), text(f, "key"), text(f, "done") === "true"); }))
  .post("/cloture/close", access("conformite", "write"), form(async (user, f) => { await closePeriod(user.id, text(f, "kind"), text(f, "period")); }))
  .post("/cloture/reopen", access("conformite-reouverture", "write"), form(async (user, f) => { await reopenPeriod(user.id, text(f, "kind"), text(f, "period"), text(f, "reason")); }))
  // Export de contrôle : génère et journalise l'archive ; la page propose ensuite son téléchargement.
  .post("/controle/export", access("conformite", "write"), form(async (user, f) => {
    await createControlExport(user.id, { authority: text(f, "authority"), reference: text(f, "reference"), year: num(f, "year"), items: f.getAll("items").map(String) });
  }));
