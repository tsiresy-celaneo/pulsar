import { sql } from "drizzle-orm";
import { db } from "@/db";
import { document } from "@/db/schema";
import { createCandidate, positionCandidate, setPositioningStatus } from "@/domain/candidates";
import { createCompany, createContact } from "@/domain/companies";
import { createNeed } from "@/domain/needs";

/** Vide les tables métier entre deux suites. */
export async function resetBusinessTables() {
  const { rows } = await db.execute(sql`select tablename from pg_tables where schemaname = 'public'
    and tablename not in ('user','session','account','verification','two_factor')`);
  const names = rows.map((r) => `"${r.tablename}"`).join(",");
  if (names) await db.execute(sql.raw(`truncate ${names} restart identity cascade`));
}

/** Parcours complet jusqu'au contrat brouillon. */
export async function signedMission(candidateName: string) {
  const companies = await db.query.company.findMany();
  const companyId = companies[0]?.id ?? (await createCompany("u", { foreign: false, siren: "552100554" })).id;
  const contacts = await db.query.contact.findMany();
  const contactId = contacts[0]?.id ?? (await createContact("u", { companyId, firstName: "Claire", lastName: "Morvan" })).id;
  const need = await createNeed("u", { title: "Java", companyId, contactId, receivedAt: new Date("2026-11-02T09:00:00Z"), channel: "Salon", targetRate: 600, months: 6, positions: 1 });
  const who = await createCandidate("u", { firstName: candidateName, lastName: "Test", title: "Dev" });
  const row = await positionCandidate("u", need.id, who.id);
  await setPositioningStatus("u", row.id, "retenu");
  await setPositioningStatus("u", row.id, "signe");
  return (await db.query.contract.findMany({ orderBy: (c, { desc }) => desc(c.id), limit: 1 }))[0];
}


/** Dossier complet et validé, sans passer par le dépôt de fichiers. */
export async function completeDossier(userId: string) {
  await db.insert(document).values(["identite", "rib", "securite_sociale"].map((type) => ({
    userId, type, issuedOn: "2026-01-01", expiresOn: null, fileName: "piece.pdf", storedName: "absent.pdf", status: "validee",
  })));
}
