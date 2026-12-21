import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { can, type Feature } from "@/lib/permissions";

export type SessionUser = { id: string; name: string; email: string; roles: string[] };

/** À appeler dans chaque page et chaque action serveur : un layout ne protège pas les actions. */
export async function requireUser(): Promise<SessionUser> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.active === false) redirect("/connexion");
  // CA-001 : sans double authentification active, aucun autre écran.
  if (!session.user.twoFactorEnabled) redirect("/activation");
  const { id, name, email, roles } = session.user;
  return { id, name, email, roles: roles ?? [] };
}

export async function requireAccess(feature: Feature, level: "read" | "write" = "read") {
  const user = await requireUser();
  if (!can(user, feature, level)) redirect("/refuse");
  return user;
}
