/**
 * « Outils » de l'assistant : chacun appelle une fonction de domaine existante avec l'utilisateur connecté, donc dans ses droits
 * et son périmètre. L'assistant n'a aucun autre accès aux données.
 */
import { today } from "./contracts";
import { teamLeaves, myLeaves } from "./leaves";
import { unreadThreads } from "./messages";
import { myDay } from "./my-day";
import { listNeeds } from "./need-list";
import { needRef } from "./needs";
import { STAGES } from "./pipeline";
import { listInvoices } from "./receivables";
import { scopeOf, seesNeed, type Viewer } from "./scope";
import { scrubHealth, type ToolKey } from "./ai-rules";
import { formatCents, formatDate } from "@/lib/format";
import { can, type Feature } from "@/lib/permissions";

export type Source = { label: string; href: string };
export type ToolResult = { title: string; lines: string[]; source: Source };
type Tool = { feature: Feature | null; topic: string; run: (viewer: Viewer) => Promise<ToolResult> };

const LIMIT = 8;
const more = (lines: string[]) => (lines.length > LIMIT ? [...lines.slice(0, LIMIT), `… et ${lines.length - LIMIT} autre(s) sur l’écran.`] : lines);

export const TOOLS: Record<ToolKey, Tool> = {
  tasks: {
    feature: null, topic: "vos tâches",
    run: async (viewer) => {
      const { tasks } = await myDay(viewer);
      return { title: `Vos tâches (${tasks.length})`, lines: more(scrubHealth(tasks.map((t) => `${t.title} — ${t.detail}`))), source: { label: "Ma journée", href: "/" } };
    },
  },
  needs: {
    feature: "besoins", topic: "les besoins",
    run: async (viewer) => {
      const scope = await scopeOf(viewer);
      const open = (await listNeeds()).filter((n) => seesNeed(scope, n) && n.stage !== "perdu" && n.stage !== "signe");
      return { title: `Besoins ouverts (${open.length})`, lines: more(open.map((n) => `${needRef(n.id)} ${n.title} · ${n.company} · ${STAGES[n.stage].label}${n.late ? " · en retard" : ""}`)), source: { label: "Besoins ESN", href: "/besoins" } };
    },
  },
  invoices: {
    feature: "facturation", topic: "les factures",
    run: async () => {
      const late = (await listInvoices()).filter((i) => i.lateDays > 0);
      return { title: `Factures en retard (${late.length})`, lines: more(late.map((i) => `${i.number} · ${i.company} · reste ${formatCents(i.totalCents - i.paidCents)} TTC · ${i.lateDays} j de retard`)), source: { label: "Encaissements", href: "/factures" } };
    },
  },
  leaves: {
    feature: null, topic: "les congés",
    run: async (viewer) => {
      // Jamais le type d'une absence : une absence maladie reste une « absence ».
      const mine = (await myLeaves(viewer.id)).filter((l) => l.endDate >= today() && l.status !== "refusee");
      const lines = mine.map((l) => `Du ${formatDate(l.startDate)} au ${formatDate(l.endDate)} · ${l.status === "validee" ? "validée" : "en attente"}`);
      const pending = can(viewer, "conges") ? (await teamLeaves(viewer)).filter((l) => l.status === "demande").length : 0;
      if (pending) lines.push(`${pending} demande(s) de votre équipe à valider.`);
      return { title: `Vos absences à venir (${mine.length})`, lines: more(lines), source: { label: "Mes congés", href: "/mes-conges" } };
    },
  },
  messages: {
    feature: "messagerie", topic: "la messagerie",
    run: async (viewer) => {
      const unread = await unreadThreads(viewer);
      return { title: `Messages non lus (${unread.reduce((n, t) => n + t.unread, 0)})`, lines: more(unread.map((t) => `${t.subject} · ${t.unread} non lu(s)`)), source: { label: "Messagerie", href: "/messages" } };
    },
  },
};
