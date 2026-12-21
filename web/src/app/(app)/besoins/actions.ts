"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { positionCandidate, setPositioningStatus } from "@/domain/candidates";
import { createNeed, loseNeed, qualifyNeed } from "@/domain/needs";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function addNeed(_: string, form: FormData) {
  const user = await requireAccess("besoins", "write");
  let id = 0;
  const error = await formResult(async () => {
    const [companyId, contactId] = text(form, "contact").split(":").map(Number);
    const created = await createNeed(user.id, {
      title: text(form, "title"), companyId, contactId,
      receivedAt: new Date(text(form, "receivedAt")),
      channel: text(form, "channel"), description: text(form, "description"),
      targetRate: Number(form.get("targetRate")), months: Number(form.get("months")),
      positions: Number(form.get("positions")), exclusive: !!form.get("exclusive"),
    });
    id = created.id;
  });
  if (error) return error;
  redirect(`/besoins/${id}`);
}

export async function qualify(_: string, form: FormData) {
  const user = await requireAccess("besoins", "write");
  const id = Number(form.get("id"));
  const error = await formResult(() => qualifyNeed(user.id, id));
  revalidatePath(`/besoins/${id}`);
  return error;
}

export async function lose(_: string, form: FormData) {
  const user = await requireAccess("besoins", "write");
  const id = Number(form.get("id"));
  const error = await formResult(() => loseNeed(user.id, id, text(form, "reason")));
  revalidatePath(`/besoins/${id}`);
  return error;
}

export async function position(_: string, form: FormData) {
  const user = await requireAccess("candidats", "write");
  const needId = Number(form.get("needId"));
  const error = await formResult(() => positionCandidate(user.id, needId, Number(form.get("candidateId"))));
  revalidatePath(`/besoins/${needId}`);
  return error;
}

export async function changeStatus(_: string, form: FormData) {
  const user = await requireAccess("candidats", "write");
  const error = await formResult(() => setPositioningStatus(user.id, Number(form.get("id")), text(form, "status")));
  revalidatePath(`/besoins/${Number(form.get("needId"))}`);
  return error;
}
