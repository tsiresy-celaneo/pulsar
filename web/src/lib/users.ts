import { randomBytes } from "node:crypto";
import { auth } from "@/lib/auth";
import { passwordError } from "@/lib/password";
import { sendMail } from "@/integrations/email";

export { passwordError };

/** Sans mot de passe, le compte attend que la personne le choisisse par son lien d'invitation. */
export async function createUser(input: { email: string; name: string; roles: string[]; password?: string; active?: boolean }) {
  const error = input.password === undefined ? null : passwordError(input.password);
  if (error) throw new Error(error);
  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser({
    email: input.email.toLowerCase(),
    name: input.name,
    emailVerified: true,
    roles: input.roles,
    active: input.active ?? true,
  }, { method: "admin" } as never);
  if (input.password !== undefined) {
    await ctx.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: await ctx.password.hash(input.password),
    });
  }
  return user;
}

const WEEK = 7 * 86_400_000;

export const passwordLink = (token: string) => `${process.env.BETTER_AUTH_URL}/nouveau-mot-de-passe?token=${token}`;

/** UC-01 : lien d'invitation valable 7 jours, à usage unique. */
export async function invite(user: { id: string; email: string; name: string }) {
  const ctx = await auth.$context;
  const token = randomBytes(24).toString("base64url");
  await ctx.internalAdapter.createVerificationValue({
    identifier: `reset-password:${token}`,
    value: user.id,
    expiresAt: new Date(Date.now() + WEEK),
  });
  await sendMail({
    recipient: user.email,
    subject: "Bienvenue sur Pulsar : activez votre espace",
    body: `Bonjour ${user.name}, choisissez votre mot de passe. Ce lien est valable 7 jours.`,
    link: passwordLink(token),
  });
}
