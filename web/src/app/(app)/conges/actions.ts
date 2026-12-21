"use server";

import { revalidatePath } from "next/cache";
import { decideLeave, markReported } from "@/domain/leaves";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function decideRequest(_: string, form: FormData) {
  const user = await requireAccess("conges", "write");
  const id = Number(form.get("id"));
  const intent = text(form, "intent");
  const error = await formResult(() => (intent === "report" ? markReported(user, id) : decideLeave(user, id, intent === "accept", text(form, "reason"))));
  revalidatePath("/conges");
  return error;
}
