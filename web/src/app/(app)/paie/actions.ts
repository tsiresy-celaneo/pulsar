"use server";

import { revalidatePath } from "next/cache";
import { closeRectification, markEntered } from "@/domain/payroll";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function enter(_: string, form: FormData) {
  const user = await requireAccess("paie", "write");
  const error = await formResult(() => markEntered(user.id, text(form, "userId"), text(form, "month")));
  revalidatePath("/paie");
  return error;
}

export async function rectified(_: string, form: FormData) {
  const user = await requireAccess("paie", "write");
  const error = await formResult(() => closeRectification(user.id, Number(form.get("id"))));
  revalidatePath("/paie");
  return error;
}
