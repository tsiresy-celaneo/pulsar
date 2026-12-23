import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { periodClose } from "@/db/schema";
import { periodLabel } from "./close-rules";
import { DomainError } from "./errors";

/** Refuse toute écriture datée dans un mois (« AAAA-MM ») ou un jour (« AAAA-MM-JJ ») clos, ou dans une année close. */
export async function assertOpen(when: string) {
  const month = when.slice(0, 7);
  const [closed] = await db.select().from(periodClose).where(and(eq(periodClose.closed, true), inArray(periodClose.period, [month, month.slice(0, 4)])));
  if (closed) throw new DomainError(`La période ${periodLabel(closed.kind as "month" | "year", closed.period)} est clôturée : un administrateur doit la rouvrir avant toute modification.`);
}
