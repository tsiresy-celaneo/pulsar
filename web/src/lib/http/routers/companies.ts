import { zValidator } from "@hono/zod-validator";
import { asc, count, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "@/db";
import { company, contact } from "@/db/schema";
import { createCompany, createContact } from "@/domain/companies";
import type { AppEnv } from "../context";
import { access } from "../middleware";

const newCompany = z.discriminatedUnion("foreign", [
  z.object({ foreign: z.literal(false), siren: z.string().min(9), domain: z.string().optional() }),
  z.object({ foreign: z.literal(true), name: z.string().min(1), country: z.string().min(1), foreignId: z.string().min(1), domain: z.string().optional() }),
]);
const newContact = z.object({ firstName: z.string().min(1), lastName: z.string().min(1), jobTitle: z.string().optional(), email: z.string().email().optional(), phone: z.string().optional() });
const idParam = z.object({ id: z.coerce.number().int().positive() });

/** Sociétés et contacts (CRM), mêmes règles que l'écran : base INSEE, doublons, unicité email et téléphone. */
export const companiesRouter = new Hono<AppEnv>()
  .use("*", access("societes"))
  .get("/", async (c) =>
    c.json(await db.select({ id: company.id, name: company.name, siren: company.siren, country: company.country, city: company.city, contacts: count(contact.id) })
      .from(company).leftJoin(contact, eq(contact.companyId, company.id)).groupBy(company.id).orderBy(asc(company.name))))
  .get("/:id", zValidator("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await db.select().from(company).where(eq(company.id, id));
    if (!row) return c.json({ error: "introuvable" }, 404);
    return c.json({ ...row, contacts: await db.select().from(contact).where(eq(contact.companyId, id)).orderBy(asc(contact.lastName)) }, 200);
  })
  .post("/", access("societes", "write"), zValidator("json", newCompany), async (c) =>
    c.json(await createCompany(c.get("user").id, c.req.valid("json")), 201))
  .post("/:id/contacts", access("societes", "write"), zValidator("param", idParam), zValidator("json", newContact), async (c) =>
    c.json(await createContact(c.get("user").id, { companyId: c.req.valid("param").id, ...c.req.valid("json") }), 201));
