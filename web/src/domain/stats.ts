/** Statistiques : charge les données que la personne a le droit de voir, puis délègue le calcul à stats-rules. */
import { and, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, deal, lead, leave, user } from "@/db/schema";
import { can } from "@/lib/permissions";
import { listContracts } from "./contract-list";
import { seesDeal } from "./deals";
import { marginsFor } from "./margins";
import { listNeeds } from "./need-list";
import { cellFor, type Mission } from "./planning-rules";
import { listInvoices } from "./receivables";
import { scopeOf, seesContract, seesNeed, type Viewer } from "./scope";
import { ORDER, type DealStage } from "./solution-pipeline";
import { buildIndicators, DEAL_FUNNEL, funnel, lastRanges, NEED_FUNNEL, type Range, type StatsData } from "./stats-rules";

const NEED_RANK = ["recu", "qualifie", "presente", "entretien", "retenu", "signe"];
const ABSENCE_TYPES = ["maladie", "sans_solde", "autre"];
const day = (d: Date) => d.toISOString().slice(0, 10);

export async function statsData(viewer: Viewer, range: Range): Promise<StatsData> {
  const scope = await scopeOf(viewer);
  const ranges = lastRanges(range, 6);
  const data: StatsData = {};

  if (can(viewer, "marges")) data.margins = (await marginsFor(viewer)).map((m) => ({ month: m.month, revenueCents: m.revenueCents, costCents: m.costCents }));

  if (can(viewer, "planning")) {
    const contracts = (await listContracts()).filter((c) => c.status !== "brouillon" && c.consultantId);
    const people = (await db.select().from(user)).filter((u) => u.active && u.roles.includes("SAL"));
    const months = ranges.flatMap((r) => r.months);
    data.occupancy = people.flatMap((p) => {
      const own = contracts.filter((c) => c.consultantId === p.id);
      // Même règle que le planning : seules les personnes de ses missions ou de son équipe.
      if (!scope.all && !own.some((c) => seesContract(scope, c)) && !scope.ids.has(p.id)) return [];
      const missions: Mission[] = own.map((c) => ({ client: c.company, startDate: c.startDate, endDate: c.current.endDate }));
      return months.map((month) => ({ month, onMission: cellFor(missions, month).kind === "mission" }));
    });
  }

  if (can(viewer, "besoins")) {
    data.needs = (await listNeeds()).filter((n) => seesNeed(scope, n)).map((n) => ({ receivedOn: day(n.receivedAt), rank: Math.max(0, NEED_RANK.indexOf(n.stage)) }));
  }

  if (can(viewer, "solution")) {
    data.deals = (await db.select().from(deal)).filter((d) => seesDeal(viewer, d)).map((d) => ({
      createdOn: day(d.createdAt),
      rank: Math.max(0, ORDER.indexOf(d.stage as DealStage)),
      signedOn: d.stage === "signe" ? d.signedOn : null,
      netCents: Math.round(d.amount * (1 - d.discount / 100)) * 100,
    }));
  }

  // Les encaissements ne sont pas rattachés à un périmètre : seuls l'ADV et la direction y ont droit.
  if (can(viewer, "facturation")) {
    data.payments = (await listInvoices()).flatMap((i) => i.payments.map((p) => ({ paidOn: p.paidOn, dueOn: i.dueOn, amountCents: p.amountCents })));
  }

  if (can(viewer, "conges")) {
    const people = (await db.select().from(user)).filter((u) => u.active && u.roles.includes("SAL") && (scope.all || scope.ids.has(u.id)));
    const ids = people.map((p) => p.id);
    data.headcount = people.length;
    data.absences = ids.length
      ? (await db.select().from(leave).where(and(inArray(leave.userId, ids), eq(leave.status, "validee")))).filter((l) => ABSENCE_TYPES.includes(l.type)).map((l) => ({ start: l.startDate, end: l.endDate }))
      : [];
  }

  if (can(viewer, "prospection")) {
    const since = new Date(`${ranges[0].from}T00:00:00Z`);
    const calls = await db.select().from(auditLog).where(and(eq(auditLog.action, "call"), gte(auditLog.at, since)));
    data.calls = calls.filter((c) => c.actorId && (scope.all || scope.ids.has(c.actorId))).map((c) => ({ on: day(c.at), outcome: String((c.detail as { outcome?: string } | null)?.outcome ?? "") }));
    // Les leads entrants n'ont pas de propriétaire : tous ceux de l'écran « Leads entrants ».
    data.leads = (await db.select().from(lead)).map((l) => ({ receivedOn: day(l.receivedAt), converted: l.status === "traite" }));
  }
  return data;
}

export async function statsReport(viewer: Viewer, range: Range) {
  const data = await statsData(viewer, range);
  const within = (on: string) => on >= range.from && on <= range.to;
  return {
    range,
    indicators: buildIndicators(data, range),
    needFunnel: data.needs ? funnel(data.needs.filter((n) => within(n.receivedOn)).map((n) => n.rank), NEED_FUNNEL) : null,
    dealFunnel: data.deals ? funnel(data.deals.filter((x) => within(x.createdOn)).map((x) => x.rank), DEAL_FUNNEL) : null,
  };
}

export type StatsReport = Awaited<ReturnType<typeof statsReport>>;
