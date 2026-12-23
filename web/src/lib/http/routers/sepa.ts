import { Hono } from "hono";
import { payBatch } from "@/domain/suppliers";
import { now } from "@/lib/clock";
import { sepaXml } from "@/lib/sepa";
import type { AppEnv } from "../context";

/** UC-24 : le lot de virements est validé par un administrateur. */
export const sepaRouter = new Hono<AppEnv>().post("/", async (c) => {
  if (!c.get("user").roles.some((r) => r === "AD" || r === "SA")) return c.json({ error: "Réservé aux administrateurs." }, 403);
  const paid = await payBatch(c.get("user").id); // un refus métier devient une réponse 409
  const body = sepaXml(now(), paid.map((o) => ({ id: o.id, supplier: o.supplier, iban: o.iban, invoiceNumber: o.invoiceNumber!, cents: Math.round(o.amountCents * 1.2) })));
  return c.body(body, 200, { "content-type": "application/xml; charset=utf-8", "content-disposition": 'attachment; filename="virements-sepa.xml"', "cache-control": "private, no-store" });
});
