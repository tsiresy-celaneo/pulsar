import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { leave, user } from "@/db/schema";
import { listContracts } from "./contract-list";
import { today } from "./contracts";
import { cellFor, freeFrom, monthsFrom, type Mission } from "./planning-rules";
import { scopeOf, seesContract, type Viewer } from "./scope";

export async function planning(viewer: Viewer, from = today().slice(0, 7), count = 12) {
  const scope = await scopeOf(viewer);
  const contracts = (await listContracts()).filter((c) => c.status === "actif" && c.consultantId);
  const leaves = await db.select().from(leave).where(eq(leave.status, "validee"));
  const people = (await db.select().from(user).orderBy(asc(user.name))).filter((u) => u.active && u.roles.some((r) => r === "SAL" || r === "FRL"));
  const months = monthsFrom(from, count);
  return {
    months,
    rows: people
      .map((p) => {
        const own = contracts.filter((c) => c.consultantId === p.id);
        // Les profils non « tout voir » ne voient que les personnes de leurs missions.
        if (!scope.all && !own.some((c) => seesContract(scope, c)) && !scope.ids.has(p.id)) return null;
        const missions: Mission[] = own.map((c) => ({ client: c.company, startDate: c.startDate, endDate: c.current.endDate }));
        return {
          id: p.id, name: p.name, freelance: p.roles.includes("FRL"), freeFrom: freeFrom(missions, today()),
          cells: months.map((m) => ({ month: m, ...cellFor(missions, m), absentDays: leaves.filter((l) => l.userId === p.id && l.startDate.slice(0, 7) <= m && l.endDate.slice(0, 7) >= m).length })),
        };
      })
      .filter((r) => r !== null),
  };
}
