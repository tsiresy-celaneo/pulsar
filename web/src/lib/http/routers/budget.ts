import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { budgetReport } from "@/domain/budget";
import { POSTS } from "@/domain/budget-rules";
import { today } from "@/domain/contracts";
import { csv } from "@/lib/csv";
import type { AppEnv } from "../context";
import { access } from "../middleware";

const euros = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
const percent = (v: number | null) => (v === null ? "" : v.toFixed(1).replace(".", ","));
const STATUS = { ok: "", depassement: "Dépassement", sous_realisation: "Sous-réalisation" };

/** Export CSV du compte de résultat mensuel, du budget et de la comparaison : mêmes chiffres que l'écran. */
export const budgetRouter = new Hono<AppEnv>().get(
  "/",
  access("budget"),
  zValidator("query", z.object({ annee: z.coerce.number().int().optional() })),
  async (c) => {
    const year = c.req.valid("query").annee ?? Number(today().slice(0, 4));
    const r = await budgetReport(year);
    const monthRow = (label: string, values: number[]) => [label, ...values.map(euros), euros(values.reduce((s, v) => s + v, 0))];
    const body = csv([
      [`Compte de résultat ${year} (€ HT)`, ...r.months.map((m) => `${m.month}${m.forecast ? " (prévu)" : ""}`), "Total"],
      ...POSTS.map((p) => monthRow(p.label, r.months.map((m) => m.amounts[p.key]))),
      monthRow("Produits", r.months.map((m) => m.revenueCents)),
      monthRow("Charges", r.months.map((m) => m.chargesCents)),
      monthRow("Résultat", r.months.map((m) => m.resultCents)),
      ["Marge (%)", ...r.months.map((m) => percent(m.marginRate)), percent(r.total.marginRate)],
      [],
      [`Budget ${year} (€ HT)`, ...r.months.map((m) => m.month), "Total"],
      ...POSTS.map((p) => monthRow(p.label, r.budget[p.key])),
      [],
      [`Budget contre réalisé, mois clos (${r.closed.length})`, "Budget", "Réalisé", "Écart (€)", "Écart (%)", "Alerte"],
      ...r.comparison.map((row) => [row.label, euros(row.budgetCents), euros(row.actualCents), euros(row.varianceCents), percent(row.variancePct), STATUS[row.status]]),
    ]);
    return c.body(body, 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="resultat-budget-${year}.csv"`, "cache-control": "private, no-store" });
  },
);
