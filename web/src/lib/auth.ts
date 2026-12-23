import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { db } from "@/db";
import { passwordError } from "@/lib/password";
import { sendMail } from "@/integrations/email";

/** RG-SEC-01 : TOTP obligatoire, verrouillage 15 minutes après 5 codes faux. */
export const auth = betterAuth({
  appName: "Pulsar",
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
    // Les comptes sont créés par l'administration, jamais par inscription libre.
    disableSignUp: true,
    minPasswordLength: 12,
    // F-001 : lien de réinitialisation à usage unique, valable 1 h.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      if ((user as { active?: boolean }).active === false) return;
      await sendMail({
        recipient: user.email,
        subject: "Réinitialisez votre mot de passe Pulsar",
        body: `Bonjour ${user.name}, ce lien est valable 1 heure. Ignorez cet email si vous n’êtes pas à l’origine de la demande.`,
        link: `${process.env.BETTER_AUTH_URL}/nouveau-mot-de-passe?token=${token}`,
      });
    },
  },
  user: {
    additionalFields: {
      roles: { type: "string[]", required: true, defaultValue: [], input: false },
      active: { type: "boolean", required: true, defaultValue: true, input: false },
    },
  },
  hooks: {
    // La règle de complexité s'applique aussi aux mots de passe choisis par la personne.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/reset-password" && ctx.path !== "/change-password") return;
      const error = passwordError(String(ctx.body?.newPassword ?? ""));
      if (error) throw new APIError("BAD_REQUEST", { message: error, code: "WEAK_PASSWORD" });
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session, ctx) => {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if ((user as { active?: boolean } | null)?.active === false) {
            throw new APIError("FORBIDDEN", { message: "Accès fermé" });
          }
        },
      },
    },
  },
  // Limite de débit active en production ; coupée seulement pour les parcours automatisés.
  rateLimit: process.env.AUTH_RATE_LIMIT === "off" ? { enabled: false } : undefined,
  // La double authentification est obligatoire : personne ne peut la désactiver.
  disabledPaths: ["/two-factor/disable"],
  plugins: [
    twoFactor({
      issuer: "Pulsar",
      accountLockout: { enabled: true, maxFailedAttempts: 5, durationSeconds: 15 * 60 },
    }),
    nextCookies(),
  ],
});
