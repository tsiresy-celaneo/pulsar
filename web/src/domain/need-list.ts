import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { company, contact, need } from "@/db/schema";
import { now } from "@/lib/clock";
import { businessHoursBetween } from "@/lib/calendar";
import { needAmount, stageFromPositionings, weightedAmount, type PositioningStatus, type Stage } from "./pipeline";

/** Positionnements par besoin ; alimenté par la CVthèque. */
export type PositioningInfo = { needId: number; status: PositioningStatus; presentedAt: Date | null };

export async function listNeeds(positionings: PositioningInfo[] = [], id?: number) {
  const rows = await db
    .select({ need, company: company.name, contactFirst: contact.firstName, contactLast: contact.lastName })
    .from(need)
    .innerJoin(company, eq(need.companyId, company.id))
    .innerJoin(contact, eq(need.contactId, contact.id))
    .where(id === undefined ? undefined : eq(need.id, id))
    .orderBy(desc(need.receivedAt));

  return rows.map(({ need: n, company, contactFirst, contactLast }) => {
    const own = positionings.filter((p) => p.needId === n.id);
    const stage: Stage = stageFromPositionings(n.manualStage as Stage, own.map((p) => p.status));
    const amount = needAmount(n.targetRate, n.months, n.positions);
    const firstCv = own.map((p) => p.presentedAt).filter((d): d is Date => !!d).sort((a, b) => a.getTime() - b.getTime())[0];
    const waiting = stage === "recu" || stage === "qualifie";
    const hours = waiting || firstCv ? businessHoursBetween(n.receivedAt, firstCv ?? now()) : null;
    return {
      ...n, company, contact: `${contactFirst} ${contactLast}`, stage, amount,
      weighted: weightedAmount(amount, stage),
      delayHours: hours === null ? null : Math.floor(hours),
      /** RG-CRM-02 : alerte au-delà de 48 heures ouvrées. */
      late: hours !== null && hours > 48,
    };
  });
}
