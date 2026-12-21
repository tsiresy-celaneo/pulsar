"use server";

import { revalidatePath } from "next/cache";
import { addVigilance, createSupplier, setSupplierContract } from "@/domain/suppliers";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

async function run(work: (actorId: string) => Promise<unknown>) {
  const user = await requireAccess("fournisseurs", "write");
  const error = await formResult(() => work(user.id));
  revalidatePath("/fournisseurs");
  return error;
}

export async function addSupplier(_: string, form: FormData) {
  return run((actor) => createSupplier(actor, { name: text(form, "name"), siret: text(form, "siret"), iban: text(form, "iban"), userId: text(form, "userId") }));
}
export async function linkContract(_: string, form: FormData) {
  return run((actor) => setSupplierContract(actor, {
    contractId: Number(form.get("contractId")), supplierId: Number(form.get("supplierId")),
    buyRate: Number(form.get("buyRate")), payWhenPaid: !!form.get("payWhenPaid"),
  }));
}
export async function addAttestation(_: string, form: FormData) {
  return run((actor) => addVigilance(actor, { supplierId: Number(form.get("supplierId")), type: text(form, "type"), issuedOn: text(form, "issuedOn"), verificationCode: text(form, "code") }));
}
