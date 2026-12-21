/**
 * Envoi d'emails simulé : rien ne part, l'email est lisible sur /boite-simulee.
 * Un fournisseur réel (Resend, D381) se branchera ici.
 */
import { db } from "@/db";
import { email } from "@/db/schema";

export const emailIsSimulated = () => process.env.EMAIL_MODE === "simulation";

export async function sendMail(message: { recipient: string; subject: string; body: string; link: string }) {
  // Sans fournisseur, mieux vaut échouer que laisser croire à un envoi.
  if (!emailIsSimulated()) throw new Error("Aucun fournisseur d’email configuré (EMAIL_MODE=simulation pour la démonstration).");
  await db.insert(email).values(message);
}
