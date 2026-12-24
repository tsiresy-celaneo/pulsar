import { Hono } from "hono";
import { activateContract, createAmendment, signAmendment, updateDraft } from "@/domain/contracts";
import { addEquipment, addDeadline, closeDeadline, lendEquipment, openIncident, updateIncident } from "@/domain/follow-up";
import { assertContract } from "@/domain/scope";
import { refreshSignature, resendSignature, sendForSignature } from "@/domain/signatures";
import { addVigilance, createSupplier, depositInvoice, setSupplierContract } from "@/domain/suppliers";
import { text } from "@/lib/action";
import { can } from "@/lib/permissions";
import type { AppEnv } from "../context";
import { cents, form, num } from "../form";
import { access } from "../middleware";

const optional = (f: FormData, name: string) => Number(f.get(name)) || null;

/** Formulaires d'exploitation : contrats et avenants, fournisseurs, incidents, matériel, échéances. */
export const opsForms = new Hono<AppEnv>()
  .post("/contrats/saveDraft", access("contrats", "write"), form(async (user, f) => {
    await updateDraft(user.id, num(f, "contractId"), {
      consultantId: text(f, "consultantId"), startDate: text(f, "startDate"), endDate: text(f, "endDate"),
      rate: num(f, "rate"), capDays: optional(f, "capDays"), signedOn: text(f, "signedOn"),
      questionnaireOk: !!f.get("questionnaireOk"), expensesBillable: !!f.get("expensesBillable"),
    });
  }))
  .post("/contrats/activate", access("contrats", "write"), form(async (user, f) => { await activateContract(user.id, num(f, "contractId")); }))
  .post("/contrats/addAmendment", access("avenants", "write"), form(async (user, f) => {
    const id = num(f, "contractId");
    await assertContract(user, id); // UC-48 : une mission de son périmètre
    await createAmendment(user.id, id, {
      effectiveDate: text(f, "effectiveDate"), rate: optional(f, "rate"),
      endDate: text(f, "endDate") || null, capDays: optional(f, "capDays"),
    }, { rateOnly: !can(user, "contrats", "write") });
  }))
  // Signature électronique (Zoho Sign) : envoi, relève de l'état, renvoi d'un envoi en attente.
  .post("/contrats/sendSignature", access("contrats", "write"), form(async (user, f) => {
    await sendForSignature(user, { contractId: num(f, "contractId"), amendmentId: optional(f, "amendmentId"), signerName: text(f, "signerName"), signerEmail: text(f, "signerEmail") });
  }))
  .post("/contrats/refreshSignature", access("contrats", "write"), form(async (user, f) => { await refreshSignature(user, num(f, "id")); }))
  .post("/contrats/resendSignature", access("contrats", "write"), form(async (user, f) => { await resendSignature(user, num(f, "id")); }))
  .post("/contrats/sign", access("contrats", "write"), form(async (user, f) => { await signAmendment(user.id, num(f, "id")); }))
  // Fournisseurs
  .post("/fournisseurs/addSupplier", access("fournisseurs", "write"), form(async (user, f) => {
    await createSupplier(user.id, { name: text(f, "name"), siret: text(f, "siret"), iban: text(f, "iban"), userId: text(f, "userId") });
  }))
  .post("/fournisseurs/linkContract", access("fournisseurs", "write"), form(async (user, f) => {
    await setSupplierContract(user.id, { contractId: num(f, "contractId"), supplierId: num(f, "supplierId"), buyRate: num(f, "buyRate"), payWhenPaid: !!f.get("payWhenPaid") });
  }))
  .post("/fournisseurs/addAttestation", access("fournisseurs", "write"), form(async (user, f) => {
    await addVigilance(user.id, { supplierId: num(f, "supplierId"), type: text(f, "type"), issuedOn: text(f, "issuedOn"), verificationCode: text(f, "code") });
  }))
  .post("/mes-bons/sendInvoice", access("portail", "write"), form(async (user, f) => {
    await depositInvoice(user.id, num(f, "id"), text(f, "number"), cents(f, "amount"));
  }))
  // Incidents, matériel, échéances
  .post("/incidents/declare", access("incidents", "write"), form(async (user, f) => { await openIncident(user, num(f, "contractId"), text(f, "title")); }))
  .post("/incidents/follow", access("incidents", "write"), form(async (user, f) => { await updateIncident(user, num(f, "id"), text(f, "status"), text(f, "plan")); }))
  .post("/materiel/add", access("materiel", "write"), form(async (user, f) => { await addEquipment(user.id, text(f, "label"), text(f, "serialNumber"), text(f, "warrantyUntil")); }))
  .post("/materiel/lend", access("materiel", "write"), form(async (user, f) => { await lendEquipment(user.id, num(f, "id"), text(f, "holderId") || null); }))
  .post("/echeances/add", access("echeances", "write"), form(async (user, f) => { await addDeadline(user.id, text(f, "userId"), text(f, "type"), text(f, "dueOn")); }))
  .post("/echeances/done", access("echeances", "write"), form(async (user, f) => { await closeDeadline(user.id, num(f, "id")); }));
