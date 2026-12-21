"use server";

import { revalidatePath } from "next/cache";
import { activateContract, createAmendment, signAmendment, updateDraft } from "@/domain/contracts";
import { assertContract } from "@/domain/scope";
import { formResult, text } from "@/lib/action";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

const optional = (form: FormData, name: string) => Number(form.get(name)) || null;

async function run(form: FormData, work: (contractId: number) => Promise<unknown>) {
  const id = Number(form.get("contractId"));
  const error = await formResult(() => work(id));
  revalidatePath(`/contrats/${id}`);
  return error;
}

export async function saveDraft(_: string, form: FormData) {
  const user = await requireAccess("contrats", "write");
  return run(form, (id) => updateDraft(user.id, id, {
    consultantId: text(form, "consultantId"), startDate: text(form, "startDate"), endDate: text(form, "endDate"),
    rate: Number(form.get("rate")), capDays: optional(form, "capDays"), signedOn: text(form, "signedOn"),
    questionnaireOk: !!form.get("questionnaireOk"), expensesBillable: !!form.get("expensesBillable"),
  }));
}

export async function activate(_: string, form: FormData) {
  const user = await requireAccess("contrats", "write");
  return run(form, (id) => activateContract(user.id, id));
}

export async function addAmendment(_: string, form: FormData) {
  const user = await requireAccess("avenants", "write");
  return run(form, async (id) => {
    await assertContract(user, id); // UC-48 : une mission de son périmètre
    await createAmendment(user.id, id, {
      effectiveDate: text(form, "effectiveDate"), rate: optional(form, "rate"),
      endDate: text(form, "endDate") || null, capDays: optional(form, "capDays"),
    }, { rateOnly: !can(user, "contrats", "write") });
  });
}

export async function sign(_: string, form: FormData) {
  const user = await requireAccess("contrats", "write");
  return run(form, () => signAmendment(user.id, Number(form.get("id"))));
}
