"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addLead, archiveLead, assignLead, importList, recordCall, setUrgent } from "@/domain/prospecting";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

type User = Awaited<ReturnType<typeof requireAccess>>;

async function run(path: string, work: (user: User) => Promise<unknown>) {
  const user = await requireAccess("prospection", "write");
  const error = await formResult(() => work(user));
  revalidatePath(path);
  return error;
}

export async function createList(_: string, form: FormData) {
  const user = await requireAccess("prospection", "write");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return "Choisissez un fichier CSV.";
  if (file.size > 1024 * 1024) return "Fichier trop volumineux (1 Mo maximum).";
  let id = 0;
  const error = await formResult(async () => {
    id = (await importList(user, { name: text(form, "name"), assigneeId: text(form, "assigneeId") || user.id, csv: await file.text() })).list.id;
  });
  if (error) return error;
  redirect(`/prospection/${id}`);
}

export async function call(_: string, form: FormData) {
  return run(`/prospection/${Number(form.get("listId"))}`, (user) => recordCall(user, Number(form.get("id")), text(form, "outcome"), text(form, "notes")));
}
export async function urgent(_: string, form: FormData) {
  return run(`/prospection/${Number(form.get("listId"))}`, (user) => setUrgent(user, Number(form.get("id")), form.get("urgent") === "true"));
}
export async function newLead(_: string, form: FormData) {
  return run("/leads", (user) => addLead(user.id, {
    firstName: text(form, "firstName"), lastName: text(form, "lastName"), companyName: text(form, "companyName"),
    phone: text(form, "phone"), email: text(form, "email"), source: text(form, "source"), message: text(form, "message"),
  }));
}
export async function handleLead(_: string, form: FormData) {
  return run("/leads", (user) => form.get("intent") === "archive"
    ? archiveLead(user.id, Number(form.get("id")))
    : assignLead(user, Number(form.get("id")), Number(form.get("listId"))));
}
