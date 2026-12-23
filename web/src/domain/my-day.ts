/** « Ma journée » : tâches en tête, chacune avec son action (CA-206), puis indicateurs. */
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { preInvoice, timesheet } from "@/db/schema";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { monthLabel, shiftMonth } from "@/lib/timesheet-status";
import { expectedCents } from "./billing";
import { complianceTasks } from "./compliance-tasks";
import { companyDocumentAlerts } from "./company-documents";
import { listContracts } from "./contract-list";
import { today } from "./contracts";
import { teamLeaves } from "./leaves";
import { expensesToReview } from "./expenses";
import { listDeadlines, listEquipment, listIncidents } from "./follow-up";
import { daysBetween } from "./dunning-rules";
import { onboardingTasks } from "./onboarding";
import { unreadThreads } from "./messages";
import { listNeeds } from "./need-list";
import { pendingRectifications } from "./payroll";
import { listInvoices } from "./receivables";
import { needRef } from "./needs";
import { scopeOf, seesContract, seesNeed, type Viewer } from "./scope";
import { expectedDays } from "./timesheet-rules";
import { consumedBefore, latestSheet } from "./timesheets";

export type Task = { key: string; title: string; detail: string; href: string; action: string; tone: "coral" | "amber" | "sky" };

/** D377 : alerte au-delà de 85 % du plafond de jours. */
const CAP_ALERT = 0.85;

const gap = (p: { pennylaneAmount: number | null; total: number; expensesCents: number }) =>
  (Math.round(p.pennylaneAmount! * 100) - expectedCents(p)) / 100;

export async function myDay(user: Viewer) {
  const tasks: Task[] = [];
  const scope = await scopeOf(user);
  const month = today().slice(0, 7);
  const needs = can(user, "besoins") ? (await listNeeds()).filter((n) => seesNeed(scope, n)) : [];
  const all = await listContracts();
  const contracts = all.filter((c) => can(user, "contrats") && seesContract(scope, c));
  const active = contracts.filter((c) => c.status === "actif");

  if (can(user, "besoins", "write")) {
    for (const n of needs.filter((n) => n.late && n.stage !== "perdu" && (n.stage === "recu" || n.stage === "qualifie"))) {
      tasks.push({ key: `need-${n.id}`, title: `Besoin sans CV depuis ${n.delayHours} h ouvrées`, detail: `${n.title} · ${n.company} · ${needRef(n.id)}`, href: `/besoins/${n.id}`, action: "Positionner", tone: "coral" });
    }
  }

  if (can(user, "messagerie")) {
    const unread = await unreadThreads(user);
    if (unread.length) {
      const messages = unread.reduce((n, t) => n + t.unread, 0);
      tasks.push({ key: "messages", title: `${messages} message(s) non lu(s)`, detail: unread.map((t) => t.subject).join(", "), href: "/messages", action: "Lire", tone: "sky" });
    }
  }

  for (const t of await onboardingTasks(user)) {
    tasks.push({ key: t.key, title: t.title, detail: t.detail, href: t.href, action: "Ouvrir", tone: t.late ? "coral" : "amber" });
  }

  for (const t of await complianceTasks(user)) tasks.push({ key: t.key, title: t.title, detail: t.detail, href: t.href, action: "Ouvrir", tone: t.late ? "coral" : "amber" });

  // Mon propre CRA : mois précédent puis mois en cours.
  for (const c of all.filter((c) => c.status === "actif" && c.consultantId === user.id)) {
    for (const m of [shiftMonth(month, -1), month]) {
      if (expectedDays(m, c.startDate, c.current.endDate).length === 0) continue;
      const sheet = await latestSheet(c.id, m);
      if (sheet && sheet.status !== "brouillon") continue;
      tasks.push({ key: `cra-${c.id}-${m}`, title: `${user.roles.includes("FRL") ? "Relevé" : "CRA"} à ${sheet?.note ? "corriger" : "remplir"} : ${monthLabel(m)}`, detail: sheet?.note ?? c.company, href: `${user.roles.includes("FRL") ? "/mon-releve" : "/mon-cra"}?mois=${m}`, action: "Remplir", tone: sheet?.note || m < month ? "coral" : "sky" });
    }
  }

  if (can(user, "cra-admin", "write") && all.length) {
    const sheets = await db.select().from(timesheet).where(inArray(timesheet.status, ["soumis", "controle"]));
    for (const s of sheets) {
      const c = all.find((c) => c.id === s.contractId);
      if (!c) continue;
      const check = s.status === "soumis";
      tasks.push({ key: `sheet-${s.id}`, title: `${check ? "CRA à contrôler" : "CRA à verrouiller"} : ${monthLabel(s.month)}`, detail: `${c.person} · ${c.number}${s.anomalies.length ? ` · ${s.anomalies.join(", ")}` : ""}`, href: `/cra?mois=${s.month}`, action: check ? "Contrôler" : "Verrouiller", tone: s.anomalies.length ? "amber" : "sky" });
    }
  }

  if (can(user, "conges", "write")) {
    for (const l of (await teamLeaves(user)).filter((l) => l.status === "demande")) {
      tasks.push({ key: `leave-${l.id}`, title: "Absence à valider", detail: `${l.name} · ${l.typeLabel} · du ${formatDate(l.startDate)} au ${formatDate(l.endDate)}`, href: "/conges", action: "Décider", tone: "sky" });
    }
  }

  if (can(user, "frais", "write")) {
    const pending = (await expensesToReview(user)).filter((e) => e.status === "soumise");
    if (pending.length) tasks.push({ key: "expenses", title: `${pending.length} dépense(s) à valider`, detail: [...new Set(pending.map((e) => e.name))].join(", "), href: "/frais", action: "Valider", tone: "sky" });
  }

  if (can(user, "facturation")) {
    const late = (await listInvoices()).filter((i) => i.lateDays > 0);
    if (late.length) tasks.push({ key: "late", title: `${late.length} facture(s) en retard`, detail: [...new Set(late.map((i) => i.company))].join(", "), href: "/factures", action: "Suivre", tone: "coral" });
  }

  if (can(user, "paie", "write")) {
    const pending = await pendingRectifications();
    if (pending.length) tasks.push({ key: "rectifications", title: `${pending.length} rectificatif(s) à faire`, detail: [...new Set(pending.map((p) => p.name))].join(", "), href: "/paie", action: "Ouvrir", tone: "coral" });
  }

  if (can(user, "incidents")) {
    const late = (await listIncidents(user)).filter((i) => i.late);
    if (late.length) tasks.push({ key: "incidents", title: `${late.length} incident(s) ouvert(s) depuis plus de 30 jours`, detail: late.map((i) => i.title).join(", "), href: "/incidents", action: "Traiter", tone: "coral" });
  }
  if (can(user, "materiel", "write")) {
    // RG-MAT-01 : matériel encore prêté à une personne dont le compte est fermé.
    const kept = (await listEquipment()).filter((e) => e.item.holderId && e.active === false);
    if (kept.length) tasks.push({ key: "equipment", title: `${kept.length} matériel(s) à récupérer`, detail: kept.map((e) => `${e.item.label} · ${e.holder}`).join(", "), href: "/materiel", action: "Restituer", tone: "coral" });
  }
  if (can(user, "echeances")) {
    for (const d of (await listDeadlines(user)).filter((d) => !d.doneOn && daysBetween(today(), d.dueOn) <= 30)) {
      tasks.push({ key: `deadline-${d.id}`, title: d.overdue ? "Échéance RH dépassée" : "Échéance RH à venir", detail: `${d.name} · ${formatDate(d.dueOn)}`, href: "/echeances", action: "Voir", tone: d.overdue ? "coral" : "amber" });
    }
  }

  if (can(user, "documents-societe", "write")) {
    for (const d of await companyDocumentAlerts()) {
      const late = d.standing === "perime";
      tasks.push({ key: `company-doc-${d.id}`, title: late ? "Document de la société périmé" : "Document de la société bientôt périmé", detail: `${d.label} · échéance ${formatDate(d.expiresOn!)}`, href: "/documents-societe", action: "Déposer une version", tone: late ? "coral" : "amber" });
    }
  }

  if (can(user, "contrats", "write")) {
    for (const c of contracts) {
      if (c.status === "brouillon") tasks.push({ key: `draft-${c.id}`, title: "Contrat à activer", detail: `${c.number} · ${c.person} · ${c.company}`, href: `/contrats/${c.id}`, action: "Compléter", tone: "amber" });
      for (const a of c.amendments.filter((a) => a.status === "prevu")) {
        tasks.push({ key: `amendment-${a.id}`, title: "Avenant à faire signer", detail: `${c.number} · ${c.person}`, href: `/contrats/${c.id}`, action: "Ouvrir", tone: "amber" });
      }
    }
  }

  for (const c of active) {
    if (!c.current.capDays) continue;
    const used = await consumedBefore(c.id, shiftMonth(month, 1));
    const ratio = used / c.current.capDays;
    if (ratio >= CAP_ALERT) tasks.push({ key: `cap-${c.id}`, title: `Plafond de jours atteint à ${Math.round(ratio * 100)} %`, detail: `${c.number} · ${c.person} · ${used} j sur ${c.current.capDays}`, href: `/contrats/${c.id}`, action: "Arbitrer", tone: ratio >= 1 ? "coral" : "amber" });
  }

  const invoices = can(user, "facturation") ? await db.select().from(preInvoice).where(inArray(preInvoice.status, ["prete", "ecart"])) : [];
  for (const p of invoices.filter((p) => p.status === "ecart")) {
    tasks.push({ key: `invoice-${p.id}`, title: `Écart de facturation : ${monthLabel(p.month)}`, detail: `${p.pennylaneNumber} · ${gap(p) > 0 ? "+" : ""}${gap(p)} € HT`, href: "/facturation", action: "Vérifier", tone: "coral" });
  }

  const open = needs.filter((n) => n.stage !== "perdu" && n.stage !== "signe");
  const order = { coral: 0, amber: 1, sky: 2 };
  return {
    tasks: tasks.sort((a, b) => order[a.tone] - order[b.tone]),
    openNeeds: can(user, "besoins") ? open.length : null,
    weighted: can(user, "besoins") ? open.reduce((s, n) => s + n.weighted, 0) : null,
    activeContracts: can(user, "contrats") ? active.length : null,
    toInvoice: can(user, "facturation") ? invoices.filter((p) => p.status === "prete").reduce((s, p) => s + p.total, 0) : null,
  };
}
