import { Hono } from "hono";
import { createCandidate, positionCandidate, setPositioningStatus } from "@/domain/candidates";
import { createCompany, createContact } from "@/domain/companies";
import { advanceDeal, approveDiscount, createDeal, createOffer, loseDeal, updateDeal } from "@/domain/deals";
import { addMilestone, issueInvoice, openSolutionIncident, payInvoice, reachMilestone, removeMilestone, saveContractSheet, updateSolutionIncident } from "@/domain/solution-billing";
import { createCandidateLink } from "@/domain/candidate-links";
import { addNeedSkill, removeNeedSkill, setCandidateSkills } from "@/domain/skills";
import { createNeed, loseNeed, qualifyNeed } from "@/domain/needs";
import { revokeExtensionToken } from "@/domain/extension";
import { importAircallCalls, pushListToSequence } from "@/domain/call-journal";
import { depositMeetingReport } from "@/domain/meeting-reports";
import { addLead, archiveLead, assignLead, importList, recordCall, setUrgent } from "@/domain/prospecting";
import { assertNeed, assertPositioning } from "@/domain/scope";
import { text } from "@/lib/action";
import type { AppEnv } from "../context";
import { form, num } from "../form";
import { access } from "../middleware";

const dealInput = (f: FormData) => {
  const [companyId, contactId] = text(f, "contact").split(":").map(Number);
  return {
    title: text(f, "title"), companyId, contactId,
    offerId: Number(f.get("offerId")) || null, amount: num(f, "amount"),
    discount: Number(f.get("discount") || 0), pain: text(f, "pain"),
  };
};

/** Formulaires commerciaux : sociétés, besoins, candidats, prospection, pipeline solution. */
export const salesForms = new Hono<AppEnv>()
  // Sociétés
  .post("/societes/addCompany", access("societes", "write"), form(async (user, f) => {
    const domain = text(f, "domain");
    const created = await createCompany(user.id, f.get("foreign")
      ? { foreign: true, name: text(f, "name"), country: text(f, "country"), foreignId: text(f, "foreignId"), domain }
      : { foreign: false, siren: text(f, "siren"), domain });
    return { redirect: `/societes/${created.id}` };
  }))
  .post("/societes/addContact", access("societes", "write"), form(async (user, f) => {
    await createContact(user.id, {
      companyId: num(f, "companyId"), firstName: text(f, "firstName"), lastName: text(f, "lastName"),
      jobTitle: text(f, "jobTitle"), email: text(f, "email"), phone: text(f, "phone"),
    });
  }))
  // Extension Chrome : révocation d'un jeton personnel
  .post("/extension/revoke", access("extension", "write"), form(async (user, f) => { await revokeExtensionToken(user.id, num(f, "id")); }))
  // Besoins
  .post("/besoins/add", access("besoins", "write"), form(async (user, f) => {
    const [companyId, contactId] = text(f, "contact").split(":").map(Number);
    const created = await createNeed(user.id, {
      title: text(f, "title"), companyId, contactId,
      receivedAt: new Date(text(f, "receivedAt")),
      channel: text(f, "channel"), description: text(f, "description"),
      targetRate: num(f, "targetRate"), months: num(f, "months"),
      positions: num(f, "positions"), exclusive: !!f.get("exclusive"),
    });
    return { redirect: `/besoins/${created.id}` };
  }))
  .post("/besoins/qualify", access("besoins", "write"), form(async (user, f) => {
    const id = num(f, "id");
    await assertNeed(user, id);
    await qualifyNeed(user.id, id);
  }))
  .post("/besoins/lose", access("besoins", "write"), form(async (user, f) => {
    const id = num(f, "id");
    await assertNeed(user, id);
    await loseNeed(user.id, id, text(f, "reason"));
  }))
  .post("/besoins/position", access("candidats", "write"), form(async (user, f) => {
    const needId = num(f, "needId");
    await assertNeed(user, needId);
    await positionCandidate(user.id, needId, num(f, "candidateId"));
  }))
  .post("/besoins/changeStatus", access("candidats", "write"), form(async (user, f) => {
    const id = num(f, "id");
    await assertPositioning(user, id);
    await setPositioningStatus(user.id, id, text(f, "status"));
  }))
  // Candidats
  .post("/candidats/add", access("candidats", "write"), form(async (user, f) => {
    await createCandidate(user.id, {
      firstName: text(f, "firstName"), lastName: text(f, "lastName"), title: text(f, "title"),
      email: text(f, "email"), phone: text(f, "phone"), city: text(f, "city"),
      skills: text(f, "skills"), targetRate: Number(f.get("targetRate")) || undefined,
    });
  }))
  .post("/candidats/skills", access("candidats", "write"), form(async (user, f) => {
    await setCandidateSkills(user.id, num(f, "id"), text(f, "skills"));
  }))
  .post("/candidats/link", access("candidats", "write"), form(async (user, f) => {
    const id = num(f, "id");
    const { token } = await createCandidateLink(user.id, id);
    return { redirect: `/candidats/${id}?onglet=lien&lien=${token}` };
  }))
  .post("/besoins/addSkill", access("besoins", "write"), form(async (user, f) => {
    const id = num(f, "needId");
    await assertNeed(user, id);
    await addNeedSkill(user.id, id, text(f, "tag"), text(f, "level"));
  }))
  .post("/besoins/removeSkill", access("besoins", "write"), form(async (user, f) => {
    const needId = num(f, "needId");
    await assertNeed(user, needId);
    await removeNeedSkill(user.id, needId, num(f, "id"));
  }))
  // Prospection et leads
  .post("/prospection/createList", access("prospection", "write"), form(async (user, f) => {
    const file = f.get("file");
    if (!(file instanceof File) || !file.size) return "Choisissez un fichier CSV.";
    if (file.size > 1024 * 1024) return "Fichier trop volumineux (1 Mo maximum).";
    const { list } = await importList(user, { name: text(f, "name"), assigneeId: text(f, "assigneeId") || user.id, csv: await file.text() });
    return { redirect: `/prospection/${list.id}` };
  }))
  .post("/prospection/call", access("prospection", "write"), form(async (user, f) => {
    await recordCall(user, num(f, "id"), text(f, "outcome"), text(f, "notes"));
  }))
  .post("/prospection/urgent", access("prospection", "write"), form(async (user, f) => {
    await setUrgent(user, num(f, "id"), f.get("urgent") === "true");
  }))
  // Connecteurs : journal d'appels Aircall, séquence Lemlist, compte rendu Read AI
  .post("/prospection/importCalls", access("prospection", "write"), form(async (user, f) => { await importAircallCalls(user, num(f, "listId")); }))
  .post("/prospection/pushSequence", access("prospection", "write"), form(async (user, f) => { await pushListToSequence(user, num(f, "listId"), text(f, "sequenceId")); }))
  .post("/besoins/depositReport", access("besoins", "write"), form(async (user, f) => { await depositMeetingReport(user, { needId: num(f, "needId"), meetingRef: text(f, "meetingRef") }); }))
  .post("/societes/depositReport", access("societes", "write"), form(async (user, f) => { await depositMeetingReport(user, { companyId: num(f, "companyId"), meetingRef: text(f, "meetingRef") }); }))
  .post("/prospection/newLead", access("prospection", "write"), form(async (user, f) => {
    await addLead(user.id, {
      firstName: text(f, "firstName"), lastName: text(f, "lastName"), companyName: text(f, "companyName"),
      phone: text(f, "phone"), email: text(f, "email"), source: text(f, "source"), message: text(f, "message"),
    });
  }))
  .post("/prospection/handleLead", access("prospection", "write"), form(async (user, f) => {
    if (f.get("intent") === "archive") await archiveLead(user.id, num(f, "id"));
    else await assignLead(user, num(f, "id"), num(f, "listId"));
  }))
  // Solution : affaires et catalogue
  .post("/solution/addDeal", access("solution", "write"), form(async (user, f) => {
    const created = await createDeal(user.id, dealInput(f));
    return { redirect: `/solution/${created.id}` };
  }))
  .post("/solution/saveDeal", access("solution", "write"), form(async (user, f) => { await updateDeal(user, num(f, "id"), dealInput(f)); }))
  .post("/solution/advance", access("solution", "write"), form(async (user, f) => { await advanceDeal(user, num(f, "id")); }))
  .post("/solution/approve", access("solution", "write"), form(async (user, f) => { await approveDiscount(user, num(f, "id")); }))
  .post("/solution/lose", access("solution", "write"), form(async (user, f) => { await loseDeal(user, num(f, "id"), text(f, "reason")); }))
  // Solution : jalons, factures Pennylane simulées, incidents, fiche contrat
  .post("/solution/addMilestone", access("solution", "write"), form(async (user, f) => {
    await addMilestone(user, num(f, "dealId"), { label: text(f, "label"), amount: num(f, "amount"), dueOn: text(f, "dueOn") });
  }))
  .post("/solution/removeMilestone", access("solution", "write"), form(async (user, f) => { await removeMilestone(user, num(f, "id")); }))
  .post("/solution/reachMilestone", access("solution-suivi", "write"), form(async (user, f) => { await reachMilestone(user, num(f, "id")); }))
  .post("/solution/issueInvoice", access("solution-facturation", "write"), form(async (user, f) => { await issueInvoice(user, num(f, "id")); }))
  .post("/solution/payInvoice", access("solution-facturation", "write"), form(async (user, f) => { await payInvoice(user, num(f, "id"), text(f, "paidOn")); }))
  .post("/solution/saveSheet", access("solution", "write"), form(async (user, f) => {
    await saveContractSheet(user, num(f, "dealId"), { startOn: text(f, "startOn"), endOn: text(f, "endOn"), paymentDays: num(f, "paymentDays"), scopeNote: text(f, "scopeNote") });
  }))
  .post("/solution/declareIncident", access("solution-suivi", "write"), form(async (user, f) => { await openSolutionIncident(user, num(f, "dealId"), text(f, "title")); }))
  .post("/solution/followIncident", access("solution-suivi", "write"), form(async (user, f) => { await updateSolutionIncident(user, num(f, "id"), text(f, "status"), text(f, "plan")); }))
  .post("/solution/addOffer", access("solution", "write"), form(async (user, f) => {
    if (!user.roles.some((r) => r === "DD" || r === "AD" || r === "SA")) return "Le catalogue est tenu par le Directeur du développement.";
    await createOffer(user.id, { name: text(f, "name"), floorPrice: num(f, "floorPrice"), targetPrice: num(f, "targetPrice") });
  }));
