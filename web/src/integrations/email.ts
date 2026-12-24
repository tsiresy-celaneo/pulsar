import { db } from "@/db";
import { email } from "@/db/schema";
import { providerOf } from "./core";
import { deferred } from "./outbox";
import { connector } from "./runner";

/** La boîte simulée n'existe que pour le simulateur, avec l'opt-in explicite EMAIL_MODE=simulation (elle est publique). */
export const emailIsSimulated = () => providerOf("resend") === "sim" && process.env.EMAIL_MODE === "simulation";

export type Mail = { recipient: string; subject: string; body: string; link: string };

/** Un envoi, rejouable avec la même clé : utilisé par l'envoi direct et par le renvoi depuis l'écran Intégrations. */
export async function deliverMail(mail: Mail, idempotencyKey: string) {
  await connector("resend").send({ ...mail, idempotencyKey });
  // En réel, le journal ne garde ni le contenu ni le lien (ils peuvent donner accès à un compte). Le simulateur écrit lui-même la boîte simulée.
  if (providerOf("resend") === "live") await db.insert(email).values({ recipient: mail.recipient, subject: mail.subject, body: "(contenu non conservé)", link: "" });
}

/** Envoi d'un email transactionnel via Resend (simulé par défaut). Une panne du fournisseur n'interrompt pas le flux : l'email passe « à renvoyer ». */
export async function sendMail(mail: Mail) {
  return deferred("resend", "send", { payload: mail, ref: "email" }, (key) => deliverMail(mail, key));
}
