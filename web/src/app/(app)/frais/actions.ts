"use server";

import { revalidatePath } from "next/cache";
import { decideExpense } from "@/domain/expenses";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function decideLine(_: string, form: FormData) {
  const user = await requireAccess("frais", "write");
  const error = await formResult(() => decideExpense(user, Number(form.get("id")), form.get("intent") === "accept", text(form, "reason")));
  revalidatePath("/frais");
  return error;
}
