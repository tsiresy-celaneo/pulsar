import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { db } from "@/db";

/** RG-SEC-01 : TOTP obligatoire, verrouillage 15 minutes après 5 codes faux. */
export const auth = betterAuth({
  appName: "Pulsar",
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
    // Les comptes sont créés par l'administration, jamais par inscription libre.
    disableSignUp: true,
    minPasswordLength: 12,
  },
  user: {
    additionalFields: {
      roles: { type: "string[]", required: true, defaultValue: [], input: false },
      active: { type: "boolean", required: true, defaultValue: true, input: false },
    },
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
