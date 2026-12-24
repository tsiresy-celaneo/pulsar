import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { company, contact } from "@/db/schema";
import { searchCompanies } from "@/integrations/insee";
import { audit } from "./audit";
import { DomainError } from "./errors";

export type CompanyInput =
  | { foreign: false; siren: string; domain?: string }
  | { foreign: true; name: string; country: string; foreignId: string; domain?: string };

/** D402 : liaison INSEE obligatoire, sauf société étrangère (pays et numéro d'identification). */
export async function createCompany(actorId: string, input: CompanyInput) {
  let values: typeof company.$inferInsert;
  if (input.foreign) {
    const name = input.name.trim();
    const country = input.country.trim();
    const foreignId = input.foreignId.trim();
    if (!name || !country || !foreignId) throw new DomainError("Nom, pays et numéro d’identification sont obligatoires.");
    if (country.toLowerCase() === "france") throw new DomainError("Une société française se crée par la base INSEE.");
    values = { name, country, foreignId };
  } else {
    const siren = input.siren.replace(/\s/g, "");
    const [found] = /^\d{9}$/.test(siren) ? await searchCompanies(siren) : [];
    if (!found) throw new DomainError("Société introuvable dans la base INSEE.");
    values = { name: found.name, siren: found.siren, city: found.city };
  }
  values.domain = input.domain?.trim().toLowerCase() || null;

  const duplicate = await findDuplicate(values);
  if (duplicate) throw new DomainError(`Doublon : « ${duplicate.name} » existe déjà.`);
  const [created] = await db.insert(company).values(values).returning();
  await audit(actorId, "create", `company:${created.id}`, { name: created.name });
  return created;
}

/** Contrôle de doublon : SIREN, numéro étranger, raison sociale ou domaine. */
async function findDuplicate(v: typeof company.$inferInsert) {
  const checks = [
    sql`lower(${company.name}) = ${v.name.toLowerCase()}`,
    v.siren ? eq(company.siren, v.siren) : null,
    v.foreignId ? and(eq(company.country, v.country!), eq(company.foreignId, v.foreignId)) : null,
    v.domain ? eq(company.domain, v.domain) : null,
  ];
  for (const where of checks) {
    if (!where) continue;
    const [row] = await db.select().from(company).where(where).limit(1);
    if (row) return row;
  }
}

export type ContactInput = { companyId: number; firstName: string; lastName: string; jobTitle?: string; email?: string; phone?: string; profileUrl?: string };

/** « Prénom NOM » : capitale initiale au prénom, nom en capitales. */
export const personName = (first: string, last: string) => ({
  firstName: first.trim().toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase()),
  lastName: last.trim().toUpperCase(),
});

/** D278 : email et téléphone uniques dans Pulsar. */
export async function createContact(actorId: string, input: ContactInput) {
  const name = personName(input.firstName, input.lastName);
  if (!name.firstName || !name.lastName) throw new DomainError("Prénom et nom sont obligatoires.");
  const email = input.email?.trim().toLowerCase() || null;
  const phone = input.phone?.replace(/[^\d+]/g, "") || null;
  if (email) {
    const [other] = await db.select().from(contact).where(eq(contact.email, email));
    if (other) throw new DomainError(`Cet email appartient déjà à ${other.firstName} ${other.lastName}.`);
  }
  if (phone) {
    const [other] = await db.select().from(contact).where(eq(contact.phone, phone));
    if (other) throw new DomainError(`Ce téléphone appartient déjà à ${other.firstName} ${other.lastName}.`);
  }
  const [created] = await db
    .insert(contact)
    .values({ companyId: input.companyId, ...name, jobTitle: input.jobTitle?.trim() || null, email, phone, profileUrl: input.profileUrl || null })
    .returning();
  await audit(actorId, "create", `contact:${created.id}`);
  return created;
}
