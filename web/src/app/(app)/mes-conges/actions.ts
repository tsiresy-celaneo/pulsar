"use server";

import { revalidatePath } from "next/cache";
import { requestLeave } from "@/domain/leaves";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function ask(_: string, form: FormData) {
  const user = await requireAccess("mon-cra", "write");
  const file = form.get("proof");
  const error = await formResult(async () => requestLeave(user.id, {
    type: text(form, "type"), startDate: text(form, "startDate"), endDate: text(form, "endDate"),
    proof: file instanceof File && file.size ? new Uint8Array(await file.arrayBuffer()) : undefined,
  }));
  revalidatePath("/mes-conges");
  return error;
}
