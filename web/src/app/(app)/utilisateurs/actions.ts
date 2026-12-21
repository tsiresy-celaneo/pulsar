"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { account, session, user } from "@/db/schema";
import { setManager } from "@/domain/scope";
import { resetSecondFactor } from "@/domain/accounts";
import { formResult } from "@/lib/action";
import { PRIMARY_ACCOUNT, roleChangeError } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { createUser, invite } from "@/lib/users";

export async function addUser(_: string, form: FormData): Promise<string> {
  const actor = await requireAccess("utilisateurs", "write");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const roles = form.getAll("roles").map(String);
  if (!email.includes("@") || !name) return "Nom et email obligatoires.";
  if (roles.length === 0) return "Choisissez au moins un rôle.";
  const refused = roleChangeError(actor, { email, roles: [] }, roles);
  if (refused) return refused;
  const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
  if (existing) return "Cet email est déjà utilisé.";
  await invite(await createUser({ email, name, roles }));
  revalidatePath("/utilisateurs");
  return "";
}

export async function setActive(form: FormData) {
  const actor = await requireAccess("utilisateurs", "write");
  const id = String(form.get("id"));
  const active = form.get("active") === "true";
  const [target] = await db.select().from(user).where(eq(user.id, id));
  if (!target || target.email === PRIMARY_ACCOUNT || target.id === actor.id) return;
  if (target.roles.includes("SA") && !actor.roles.includes("SA")) return;
  await db.update(user).set({ active }).where(eq(user.id, id));
  // Fermeture immédiate des sessions ouvertes.
  if (!active) await db.delete(session).where(eq(session.userId, id));
  revalidatePath("/utilisateurs");
}

export async function assignManager(_: string, form: FormData): Promise<string> {
  const actor = await requireAccess("utilisateurs", "write");
  const error = await formResult(() => setManager(actor, String(form.get("id")), String(form.get("managerId")) || null));
  revalidatePath("/utilisateurs");
  return error;
}

export async function resendInvitation(form: FormData) {
  await requireAccess("utilisateurs", "write");
  const [target] = await db.select().from(user).where(eq(user.id, String(form.get("id"))));
  if (!target?.active) return;
  // Seulement tant que la personne n'a pas choisi son mot de passe.
  const [credential] = await db.select({ id: account.id }).from(account).where(eq(account.userId, target.id));
  if (!credential) await invite(target);
  revalidatePath("/utilisateurs");
}

export async function resetTotp(_: string, form: FormData): Promise<string> {
  const actor = await requireAccess("utilisateurs", "write");
  const error = await formResult(() => resetSecondFactor(actor, String(form.get("id")), String(form.get("reason") ?? "")));
  revalidatePath("/utilisateurs");
  return error;
}
