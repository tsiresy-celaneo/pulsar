"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { advanceDeal, approveDiscount, createDeal, createOffer, loseDeal, updateDeal } from "@/domain/deals";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

function dealInput(form: FormData) {
  const [companyId, contactId] = text(form, "contact").split(":").map(Number);
  return {
    title: text(form, "title"), companyId, contactId,
    offerId: Number(form.get("offerId")) || null, amount: Number(form.get("amount")),
    discount: Number(form.get("discount") || 0), pain: text(form, "pain"),
  };
}

export async function addDeal(_: string, form: FormData) {
  const user = await requireAccess("solution", "write");
  let id = 0;
  const error = await formResult(async () => { id = (await createDeal(user.id, dealInput(form))).id; });
  if (error) return error;
  redirect(`/solution/${id}`);
}

async function onDeal(form: FormData, work: (user: Awaited<ReturnType<typeof requireAccess>>, id: number) => Promise<unknown>) {
  const user = await requireAccess("solution", "write");
  const id = Number(form.get("id"));
  const error = await formResult(() => work(user, id));
  revalidatePath(`/solution/${id}`);
  return error;
}

export async function saveDeal(_: string, form: FormData) {
  return onDeal(form, (user, id) => updateDeal(user, id, dealInput(form)));
}
export async function advance(_: string, form: FormData) {
  return onDeal(form, (user, id) => advanceDeal(user, id));
}
export async function approve(_: string, form: FormData) {
  return onDeal(form, (user, id) => approveDiscount(user, id));
}
export async function lose(_: string, form: FormData) {
  return onDeal(form, (user, id) => loseDeal(user, id, text(form, "reason")));
}
export async function addOffer(_: string, form: FormData) {
  const user = await requireAccess("solution", "write");
  if (!user.roles.some((r) => r === "DD" || r === "AD" || r === "SA")) return "Le catalogue est tenu par le Directeur du développement.";
  const error = await formResult(() => createOffer(user.id, { name: text(form, "name"), floorPrice: Number(form.get("floorPrice")), targetPrice: Number(form.get("targetPrice")) }));
  revalidatePath("/offres");
  return error;
}
