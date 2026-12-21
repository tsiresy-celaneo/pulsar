"use server";

import { revalidatePath } from "next/cache";
import { createPlan, validateCommission } from "@/domain/commissions";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function addPlan(_: string, form: FormData) {
  const user = await requireAccess("plans-variable", "write");
  const error = await formResult(() => createPlan(user.id, { userId: text(form, "userId"), startDate: text(form, "startDate"), minMargin: Number(form.get("minMargin") || 0), tiers: text(form, "tiers") }));
  revalidatePath("/plans-variable");
  return error;
}

export async function validate(_: string, form: FormData) {
  const user = await requireAccess("plans-variable", "write");
  const error = await formResult(() => validateCommission(user, Number(form.get("id"))));
  revalidatePath("/plans-variable");
  return error;
}
