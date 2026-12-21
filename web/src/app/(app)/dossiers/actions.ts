"use server";

import { revalidatePath } from "next/cache";
import { grantWaiver, reviewPiece, setNationality } from "@/domain/dossiers";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

async function run(form: FormData, work: (actorId: string, userId: string) => Promise<unknown>) {
  const actor = await requireAccess("dossiers", "write");
  const userId = text(form, "userId");
  const error = await formResult(() => work(actor.id, userId));
  revalidatePath(`/dossiers/${userId}`);
  return error;
}

export async function review(_: string, form: FormData) {
  return run(form, (actor) => reviewPiece(actor, Number(form.get("id")), form.get("intent") === "accept", text(form, "reason")));
}
export async function nationality(_: string, form: FormData) {
  return run(form, (actor, userId) => setNationality(actor, userId, text(form, "nationality")));
}
export async function waiver(_: string, form: FormData) {
  return run(form, (actor, userId) => grantWaiver(actor, userId, text(form, "until"), text(form, "reason")));
}
