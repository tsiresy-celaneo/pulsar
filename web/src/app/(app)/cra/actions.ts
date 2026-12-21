"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { daysFromForm } from "@/components/day-grid";
import { controlTimesheet, correctTimesheet, lockTimesheet, refuseTimesheet } from "@/domain/timesheets";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function decide(_: string, form: FormData) {
  const user = await requireAccess("cra-admin", "write");
  const id = Number(form.get("id"));
  const intent = text(form, "intent");
  const error = await formResult(() =>
    intent === "control" ? controlTimesheet(user.id, id)
    : intent === "lock" ? lockTimesheet(user.id, id)
    : refuseTimesheet(user.id, id, text(form, "note")));
  revalidatePath("/cra");
  return error;
}

export async function correct(_: string, form: FormData) {
  const user = await requireAccess("cra-admin", "write");
  const error = await formResult(() => correctTimesheet(user.id, Number(form.get("id")), daysFromForm(form), text(form, "note")));
  if (error) return error;
  redirect(`/cra?mois=${text(form, "month")}`);
}
