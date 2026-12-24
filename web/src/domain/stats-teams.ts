/** Comparaison d'équipes des statistiques (D352/F-182) : par BU, par manager ou par commercial, dans le périmètre du lecteur. */
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, deal } from "@/db/schema";
import { listNeeds } from "./need-list";
import { scopeOf, team, type Viewer } from "./scope";
import { inRange, type Range } from "./stats-rules";

export const VUES = { commercial: "Par commercial", manager: "Par manager", bu: "Par BU" } as const;
export type Vue = keyof typeof VUES;
const HEAD_ROLES: Record<Vue, string[]> = { commercial: ["CO", "COS", "SDR"], manager: ["MGR"], bu: ["BU"] };

const day = (d: Date) => d.toISOString().slice(0, 10);

export type TeamRow = { id: string; name: string; size: number; needsReceived: number; needsSigned: number; solutionCents: number; calls: number };

/**
 * Une ligne par équipe (tête d'équipe) visible dans le périmètre : effectif et indicateurs attribuables à ses membres
 * — besoins reçus/signés, CA Solution signé, appels. (CA/marge/occupation ne sont pas rattachés à une personne : non comparés.)
 */
export async function teamComparison(viewer: Viewer, range: Range, vue: Vue): Promise<TeamRow[]> {
  const scope = await scopeOf(viewer);
  const visible = (id: string) => scope.all || scope.ids.has(id);
  const people = await db.query.user.findMany();
  const heads = people.filter((u) => u.active && u.roles.some((r) => HEAD_ROLES[vue].includes(r)) && visible(u.id));
  if (!heads.length) return [];

  const needs = await listNeeds();
  const deals = await db.select().from(deal);
  const calls = await db.select().from(auditLog).where(eq(auditLog.action, "call"));

  const rows = await Promise.all(heads.map(async (head) => {
    const ids = vue === "commercial" ? new Set([head.id]) : await team(head.id);
    const owns = (x: string | null) => !!x && ids.has(x);
    const received = needs.filter((n) => owns(n.ownerId) && inRange(day(n.receivedAt), range));
    const signed = deals.filter((d) => owns(d.ownerId) && d.stage === "signe" && d.signedOn && inRange(d.signedOn, range));
    return {
      id: head.id, name: head.name, size: ids.size,
      needsReceived: received.length,
      needsSigned: received.filter((n) => n.stage === "signe").length,
      solutionCents: signed.reduce((s, d) => s + Math.round(d.amount * (1 - d.discount / 100)) * 100, 0),
      calls: calls.filter((c) => owns(c.actorId) && inRange(day(c.at), range)).length,
    };
  }));
  return rows.sort((a, b) => b.solutionCents - a.solutionCents || b.needsSigned - a.needsSigned || a.name.localeCompare(b.name));
}
