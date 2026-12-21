"use server";

import { revalidatePath } from "next/cache";
import { reconcile } from "@/domain/billing";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function readPennylane(_: string, form: FormData) {
  const user = await requireAccess("facturation", "write");
  const error = await formResult(() => reconcile(user.id, Number(form.get("id")), text(form, "number"), Math.round(Number(form.get("amount")))));
  revalidatePath("/facturation");
  return error;
}
