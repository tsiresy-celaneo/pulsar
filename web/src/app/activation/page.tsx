import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Activation } from "./activation";

export default async function ActivationPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/connexion");
  return <Activation alreadyActive={!!session.user.twoFactorEnabled} />;
}
