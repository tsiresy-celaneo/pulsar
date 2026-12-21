"use server";

import { revalidatePath } from "next/cache";
import { saveTimesheet } from "@/domain/timesheets";
import { daysFromForm } from "@/components/day-grid";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function saveSheet(_: string, form: FormData) {
  const user = await requireAccess("mon-cra", "write");
  const error = await formResult(() => saveTimesheet(user.id, Number(form.get("contractId")), text(form, "month"), daysFromForm(form), {
    submit: form.get("intent") === "submit",
    attested: !!form.get("attested"),
  }));
  revalidatePath("/mon-cra");
  return error;
}
