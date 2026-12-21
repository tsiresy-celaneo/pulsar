"use server";

import { revalidatePath } from "next/cache";
import { saveTimesheet } from "@/domain/timesheets";
import { daysFromForm } from "@/components/day-grid";
import { formResult, text } from "@/lib/action";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

export async function saveSheet(_: string, form: FormData) {
  const user = await requireUser();
  if (!can(user, "mon-cra", "write") && !can(user, "portail", "write")) return "Action non autorisée.";
  const error = await formResult(() => saveTimesheet(user.id, Number(form.get("contractId")), text(form, "month"), daysFromForm(form), {
    submit: form.get("intent") === "submit",
    attested: !!form.get("attested"),
  }));
  revalidatePath("/mon-cra");
  revalidatePath("/mon-releve");
  return error;
}
