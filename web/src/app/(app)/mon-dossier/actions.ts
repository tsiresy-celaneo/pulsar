"use server";

import { revalidatePath } from "next/cache";
import { depositPiece } from "@/domain/dossiers";
import { formResult, text } from "@/lib/action";
import { requireAccess } from "@/lib/session";

export async function deposit(_: string, form: FormData) {
  const user = await requireAccess("mon-cra", "write");
  const file = form.get("file");
  // Toujours mon propre dossier : aucun identifiant ne vient du formulaire.
  const error = await formResult(async () => depositPiece(user.id, user.id, {
    type: text(form, "type"), issuedOn: text(form, "issuedOn"), expiresOn: text(form, "expiresOn") || null,
    fileName: file instanceof File ? file.name : "", bytes: file instanceof File ? new Uint8Array(await file.arrayBuffer()) : new Uint8Array(),
  }));
  revalidatePath("/mon-dossier");
  return error;
}
