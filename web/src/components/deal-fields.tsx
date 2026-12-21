import { asc, eq } from "drizzle-orm";
import { Field, SelectField } from "@/components/field";
import { db } from "@/db";
import { company, contact, offer } from "@/db/schema";

type Values = { title: string; companyId: number; contactId: number; offerId: number | null; amount: number; discount: number; pain: string | null };

export async function DealFields({ deal }: { deal?: Values }) {
  const contacts = await db.select({ id: contact.id, companyId: company.id, first: contact.firstName, last: contact.lastName, company: company.name })
    .from(contact).innerJoin(company, eq(contact.companyId, company.id)).orderBy(asc(company.name));
  const offers = await db.select().from(offer).orderBy(asc(offer.name));
  return (
    <>
      <Field label="Intitulé" name="title" defaultValue={deal?.title} required />
      <SelectField label="Société et contact" name="contact" required empty="Choisir…" defaultValue={deal ? `${deal.companyId}:${deal.contactId}` : ""} options={contacts.map((c) => [`${c.companyId}:${c.id}`, `${c.company} · ${c.first} ${c.last}`])} />
      <SelectField label="Offre" name="offerId" empty="Autre" defaultValue={deal?.offerId ?? ""} options={offers.map((o) => [o.id, o.name])} />
      <Field label="Montant forfait (€ HT)" name="amount" type="number" min={1} defaultValue={deal?.amount} required />
      <Field label="Remise (%)" name="discount" type="number" min={0} max={99} defaultValue={deal?.discount ?? 0} />
      <Field label="Douleur et enjeu client" name="pain" defaultValue={deal?.pain ?? ""} />
    </>
  );
}
