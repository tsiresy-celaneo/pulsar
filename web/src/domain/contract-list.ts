import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { amendment, candidate, company, contract, need, positioning, user } from "@/db/schema";
import { consolidated } from "./contract-terms";
import { today } from "./contracts";

export async function listContracts(id?: number) {
  const rows = await db
    .select({ contract, ownerId: need.ownerId, company: company.name, first: candidate.firstName, last: candidate.lastName, consultant: user.name })
    .from(contract)
    .innerJoin(company, eq(contract.companyId, company.id))
    .innerJoin(positioning, eq(contract.positioningId, positioning.id))
    .innerJoin(candidate, eq(positioning.candidateId, candidate.id))
    .innerJoin(need, eq(positioning.needId, need.id))
    .leftJoin(user, eq(contract.consultantId, user.id))
    .where(id === undefined ? undefined : eq(contract.id, id))
    .orderBy(desc(contract.number));
  const amendments = rows.length
    ? await db.select().from(amendment).where(inArray(amendment.contractId, rows.map((r) => r.contract.id))).orderBy(asc(amendment.rank))
    : [];
  return rows.map(({ contract: c, ownerId, company, first, last, consultant }) => {
    const own = amendments.filter((a) => a.contractId === c.id);
    return { ...c, ownerId, company, person: consultant ?? `${first} ${last}`, amendments: own, current: consolidated(c, own, today()) };
  });
}
