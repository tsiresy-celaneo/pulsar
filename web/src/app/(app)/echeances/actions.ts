"use server";

import { revalidatePath } from "next/cache";
import { addDeadline, closeDeadline } from "@/domain/follow-up";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function newDeadline(_: string, form: FormData) {
  const user = await requireAccess("echeances", "write");
  const error = await formResult(() => addDeadline(user.id, text(form, "userId"), text(form, "type"), text(form, "dueOn")));
  revalidatePath("/echeances");
  return error;
}
export async function done(_: string, form: FormData) {
  const user = await requireAccess("echeances", "write");
  const error = await formResult(() => closeDeadline(user.id, Number(form.get("id"))));
  revalidatePath("/echeances");
  return error;
}
