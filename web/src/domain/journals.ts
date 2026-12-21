import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, email, user } from "@/db/schema";

const pattern = (q: string) => `%${q.replace(/[%_\\]/g, "\\$&")}%`;

export function auditEntries(q = "", limit = 100) {
  const like = pattern(q);
  return db.select({ id: auditLog.id, at: auditLog.at, actor: user.name, action: auditLog.action, object: auditLog.object, detail: auditLog.detail })
    .from(auditLog).leftJoin(user, eq(auditLog.actorId, user.id))
    .where(q ? or(ilike(auditLog.action, like), ilike(auditLog.object, like), ilike(user.name, like)) : undefined)
    .orderBy(desc(auditLog.id)).limit(limit);
}

/** Sans le contenu ni le lien : certains donnent accès à un compte. */
export function emailEntries(q = "", limit = 100) {
  const like = pattern(q);
  return db.select({ id: email.id, at: email.at, recipient: email.recipient, subject: email.subject }).from(email)
    .where(and(q ? or(ilike(email.recipient, like), ilike(email.subject, like)) : undefined))
    .orderBy(desc(email.id)).limit(limit);
}
