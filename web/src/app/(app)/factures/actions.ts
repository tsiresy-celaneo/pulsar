"use server";

import { revalidatePath } from "next/cache";
import { pauseDunning, recordPayment, runDunning } from "@/domain/receivables";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

async function run(work: (actorId: string) => Promise<unknown>) {
  const user = await requireAccess("facturation", "write");
  const error = await formResult(() => work(user.id));
  revalidatePath("/factures");
  return error;
}

export async function pay(_: string, form: FormData) {
  return run((actor) => recordPayment(actor, Number(form.get("id")), text(form, "paidOn"), Math.round(Number(text(form, "amount").replace(",", ".")) * 100)));
}
export async function pause(_: string, form: FormData) {
  return run((actor) => pauseDunning(actor, Number(form.get("companyId")), text(form, "until"), text(form, "reason")));
}
export async function remind() {
  return run(() => runDunning());
}
