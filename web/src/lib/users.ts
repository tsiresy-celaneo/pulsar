import { auth } from "@/lib/auth";

/** UC-01 : 12 caractères minimum, majuscule, chiffre, caractère spécial. */
export function passwordError(password: string): string | null {
  const ok = password.length >= 12 && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
  return ok ? null : "12 caractères minimum, avec une majuscule, un chiffre et un caractère spécial.";
}

export async function createUser(input: { email: string; name: string; roles: string[]; password: string; active?: boolean }) {
  const error = passwordError(input.password);
  if (error) throw new Error(error);
  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser({
    email: input.email.toLowerCase(),
    name: input.name,
    emailVerified: true,
    roles: input.roles,
    active: input.active ?? true,
  }, { method: "admin" } as never);
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(input.password),
  });
  return user;
}
