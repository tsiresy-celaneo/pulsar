"use server";

import { revalidatePath } from "next/cache";
import { openIncident, updateIncident } from "@/domain/follow-up";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function declareIncident(_: string, form: FormData) {
  const user = await requireAccess("incidents", "write");
  const error = await formResult(() => openIncident(user, Number(form.get("contractId")), text(form, "title")));
  revalidatePath("/incidents");
  return error;
}
export async function followIncident(_: string, form: FormData) {
  const user = await requireAccess("incidents", "write");
  const error = await formResult(() => updateIncident(user, Number(form.get("id")), text(form, "status"), text(form, "plan")));
  revalidatePath("/incidents");
  return error;
}
