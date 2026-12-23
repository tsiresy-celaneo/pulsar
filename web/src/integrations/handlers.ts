import { eq } from "drizzle-orm";
import { db } from "@/db";
import { signatureRequest } from "@/db/schema";
import { deliverMail, type Mail } from "./email";
import { onOutbox } from "./outbox";
import { connector } from "./runner";
import type { PayfitLine } from "./types";

/**
 * Rejeu des envois « à renvoyer » : un gestionnaire par service et opération, avec la clé d'idempotence d'origine.
 * Importé par l'écran Intégrations et ses routes ; chaque service qui range un envoi dans l'outbox doit être listé ici.
 */
onOutbox("resend", "send", (payload, key) => deliverMail(payload as unknown as Mail, key));
onOutbox("pennylane", "registerPayment", async (p, key) => { await connector("pennylane").registerPayment({ number: String(p.number), paidOn: String(p.paidOn), amountCents: Number(p.amountCents), idempotencyKey: key }); });
onOutbox("payfit", "exportVariables", async (p, key) => { await connector("payfit").exportVariables({ month: String(p.month), lines: p.lines as PayfitLine[], idempotencyKey: key }); });
onOutbox("zohosign", "sendForSignature", async (p, key) => {
  const { requestId } = await connector("zohosign").sendForSignature({
    documentName: String(p.documentName), signerName: String(p.signerName), signerEmail: String(p.signerEmail), reference: String(p.reference), idempotencyKey: key,
  });
  await db.update(signatureRequest).set({ requestId, status: "envoye", updatedAt: new Date() }).where(eq(signatureRequest.id, Number(p.signatureId)));
});
