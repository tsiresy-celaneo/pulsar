import { integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  at: timestamp("at").defaultNow().notNull(),
  actorId: text("actor_id"),
  action: text("action").notNull(),
  object: text("object").notNull(),
  detail: jsonb("detail"),
});

export const company = pgTable(
  "company",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    siren: text("siren").unique(),
    country: text("country").default("France").notNull(),
    foreignId: text("foreign_id"),
    city: text("city"),
    domain: text("domain"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("company_foreign_uq").on(t.country, t.foreignId)],
);

export const contact = pgTable("contact", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => company.id),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  jobTitle: text("job_title"),
  email: text("email").unique(),
  phone: text("phone").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
