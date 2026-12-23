import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { today } from "@/domain/contracts";
import { statsReport } from "@/domain/stats";
import { parsePeriod } from "@/domain/stats-rules";
import { csv } from "@/lib/csv";
import type { AppEnv } from "../context";
import { access } from "../middleware";

/** Export CSV des indicateurs visibles par la personne connectée, même périmètre que l'écran. */
export const statsRouter = new Hono<AppEnv>().get(
  "/",
  access("statistiques"),
  zValidator("query", z.object({ periode: z.string().optional(), ref: z.string().optional() })),
  async (c) => {
    const range = parsePeriod(c.req.valid("query"), today().slice(0, 7));
    const { indicators } = await statsReport(c.get("user"), range);
    const decimals = { cents: 2, percent: 1, days: 1, count: 0 };
    const number = (format: keyof typeof decimals, v: number | null) => (v === null ? "" : (format === "cents" ? v / 100 : v).toFixed(decimals[format]).replace(".", ","));
    const body = csv([
      ["Indicateur", "Période", "Valeur", "Unité", "Période précédente", "Évolution", "Unité d’évolution", "Détail"],
      ...indicators.map((i) => [i.label, range.label, number(i.format, i.value), { cents: "€", percent: "%", days: "jours", count: "" }[i.format], number(i.format, i.previous), i.delta ? i.delta.value.toFixed(1).replace(".", ",") : "", i.delta?.kind === "pt" ? "points" : i.delta ? "%" : "", i.detail]),
    ]);
    return c.body(body, 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="statistiques-${range.kind}-${range.key}.csv"`, "cache-control": "private, no-store" });
  },
);
