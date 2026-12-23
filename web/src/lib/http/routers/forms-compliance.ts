import { Hono } from "hono";
import { addCandidate, completeStep, createElection, recordOutcome, setSecondRound } from "@/domain/elections";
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
  .post("/elections/outcome", access("conformite", "write"), form(async (user, f) => { await recordOutcome(user.id, num(f, "candidateId"), text(f, "outcome")); }));
