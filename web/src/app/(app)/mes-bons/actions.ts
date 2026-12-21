"use server";

import { revalidatePath } from "next/cache";
import { depositInvoice } from "@/domain/suppliers";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function sendInvoice(_: string, form: FormData) {
  const user = await requireAccess("portail", "write");
  const error = await formResult(() => depositInvoice(user.id, Number(form.get("id")), text(form, "number"), Math.round(Number(text(form, "amount").replace(",", ".")) * 100)));
  revalidatePath("/mes-bons");
  return error;
}
