"use server";

import { revalidatePath } from "next/cache";
import { addEquipment, lendEquipment } from "@/domain/follow-up";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function newEquipment(_: string, form: FormData) {
  const user = await requireAccess("materiel", "write");
  const error = await formResult(() => addEquipment(user.id, text(form, "label"), text(form, "serialNumber"), text(form, "warrantyUntil")));
  revalidatePath("/materiel");
  return error;
}
export async function lend(_: string, form: FormData) {
  const user = await requireAccess("materiel", "write");
  const error = await formResult(() => lendEquipment(user.id, Number(form.get("id")), text(form, "holderId") || null));
  revalidatePath("/materiel");
  return error;
}
