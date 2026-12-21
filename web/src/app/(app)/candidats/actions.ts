"use server";

import { revalidatePath } from "next/cache";
import { createCandidate } from "@/domain/candidates";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function addCandidate(_: string, form: FormData) {
  const user = await requireAccess("candidats", "write");
  const error = await formResult(() => createCandidate(user.id, {
    firstName: text(form, "firstName"), lastName: text(form, "lastName"), title: text(form, "title"),
    email: text(form, "email"), phone: text(form, "phone"), city: text(form, "city"),
    skills: text(form, "skills"), targetRate: Number(form.get("targetRate")) || undefined,
  }));
  revalidatePath("/candidats");
  return error;
}
