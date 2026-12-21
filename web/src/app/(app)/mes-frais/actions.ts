"use server";

import { revalidatePath } from "next/cache";
import { addExpense } from "@/domain/expenses";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

/** « 12,50 » ou « 12.50 » → centimes. */
const toCents = (form: FormData, name: string) => Math.round(Number(text(form, name).replace(",", ".") || 0) * 100);

export async function declare(_: string, form: FormData) {
  const user = await requireAccess("mon-cra", "write");
  const file = form.get("proof");
  const error = await formResult(async () => addExpense(user, {
    spentOn: text(form, "spentOn"), category: text(form, "category"),
    ttcCents: toCents(form, "ttc"), vatCents: toCents(form, "vat"),
    km: Number(form.get("km")) || undefined, power: Number(form.get("power")) || undefined,
    proof: file instanceof File && file.size ? new Uint8Array(await file.arrayBuffer()) : undefined,
  }));
  revalidatePath("/mes-frais");
  return error;
}
