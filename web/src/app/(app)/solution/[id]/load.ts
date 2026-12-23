import { notFound } from "next/navigation";
import { dealFile } from "@/domain/solution-billing";
import { DomainError } from "@/domain/errors";
import { can } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";

/** Charge l'affaire signée d'un sous-écran ; 404 si elle n'existe pas, n'est pas signée ou hors périmètre. */
export async function loadSignedDeal(params: Promise<{ id: string }>) {
  const user = await requireAccess("solution-suivi");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const file = await dealFile(user, id).catch((e) => { if (e instanceof DomainError) notFound(); throw e; });
  if (file.deal.stage !== "signe") notFound();
  return {
    user, file, id,
    plan: can(user, "solution", "write"),
    follow: can(user, "solution-suivi", "write"),
    bill: can(user, "solution-facturation", "write"),
  };
}
