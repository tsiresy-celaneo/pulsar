"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createCompany, createContact } from "@/domain/companies";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function addCompany(_: string, form: FormData) {
  const user = await requireAccess("societes", "write");
  const domain = text(form, "domain");
  let id = 0;
  const error = await formResult(async () => {
    const created = await createCompany(user.id, form.get("foreign")
      ? { foreign: true, name: text(form, "name"), country: text(form, "country"), foreignId: text(form, "foreignId"), domain }
      : { foreign: false, siren: text(form, "siren"), domain });
    id = created.id;
  });
  if (error) return error;
  redirect(`/societes/${id}`);
}

export async function addContact(_: string, form: FormData) {
  const user = await requireAccess("societes", "write");
  const companyId = Number(form.get("companyId"));
  const error = await formResult(() => createContact(user.id, {
    companyId,
    firstName: text(form, "firstName"),
    lastName: text(form, "lastName"),
    jobTitle: text(form, "jobTitle"),
    email: text(form, "email"),
    phone: text(form, "phone"),
  }));
  revalidatePath(`/societes/${companyId}`);
  return error;
}
