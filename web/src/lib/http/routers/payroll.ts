import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { payrollRecap } from "@/domain/payroll";
import { csv } from "@/lib/csv";
import type { AppEnv } from "../context";
import { access } from "../middleware";

/** Export CSV des éléments variables, réservé à l'ADV et aux administrateurs. */
export const payrollRouter = new Hono<AppEnv>().get(
  "/",
  access("paie"),
  zValidator("query", z.object({ mois: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) })),
  async (c) => {
    const { mois } = c.req.valid("query");
    const euros = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
    const body = csv([
      ["Salarié", "Jours CRA", "Absences", "Titres-restaurant", "Frais à rembourser (€)", "Primes brutes (€)", "Saisi PayFit"],
      ...(await payrollRecap(mois)).map((r) => [r.name, r.days ?? "", r.absences, r.vouchers, euros(r.expensesCents), euros(r.commissionCents), r.entered ? "oui" : "non"]),
    ]);
    return c.body(body, 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="paie-${mois}.csv"`, "cache-control": "private, no-store" });
  },
);
