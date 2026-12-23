import { eq } from "drizzle-orm";
import { db } from "@/db";
import { session, twoFactor, user } from "@/db/schema";
import { sendMail } from "@/integrations/email";
import { audit } from "./audit";
import { DomainError } from "./errors";

/** UC-02 : téléphone perdu. Réservé au Super administrateur, motivé, tracé et notifié. */
export async function resetSecondFactor(actor: { id: string; roles: readonly string[] }, userId: string, reason: string) {
  if (!actor.roles.includes("SA")) throw new DomainError("Réservé au Super administrateur.");
  if (actor.id === userId) throw new DomainError("Un autre Super administrateur doit réinitialiser votre compte.");
  if (!reason.trim()) throw new DomainError("Le motif est obligatoire.");
  const [target] = await db.select().from(user).where(eq(user.id, userId));
  if (!target) throw new DomainError("Compte introuvable.");
  await db.transaction(async (tx) => {
    await tx.delete(twoFactor).where(eq(twoFactor.userId, userId));
    await tx.update(user).set({ twoFactorEnabled: false }).where(eq(user.id, userId));
    await tx.delete(session).where(eq(session.userId, userId));
  });
  await audit(actor.id, "reset_totp", `user:${userId}`, { reason: reason.trim() });
  await sendMail({
    recipient: target.email,
    subject: "Sécurité de votre compte Pulsar",
    body: "Votre double authentification a été réinitialisée. Vous la réactiverez à la prochaine connexion. Si ce n’est pas attendu, contactez un administrateur.",
    link: `${process.env.BETTER_AUTH_URL}/connexion`,
  });
}
