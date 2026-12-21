import { db } from "@/db";
import { auditLog } from "@/db/schema";

/** Toute création, modification ou validation est tracée (F-008). */
export const audit = (actorId: string, action: string, object: string, detail?: unknown) =>
  db.insert(auditLog).values({ actorId, action, object, detail });
