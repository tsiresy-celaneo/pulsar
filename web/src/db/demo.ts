/** Scénario de démonstration (données fictives), construit avec les mêmes règles que l'application. */
import { eq } from "drizzle-orm";
import { createCandidate, positionCandidate, setPositioningStatus } from "@/domain/candidates";
import { createCompany, createContact } from "@/domain/companies";
import { activateContract, updateDraft } from "@/domain/contracts";
import { createNeed, qualifyNeed } from "@/domain/needs";
import { setObjective } from "@/domain/objectives";
import { expectedDays } from "@/domain/timesheet-rules";
import { latestSheet, lockTimesheet, saveTimesheet } from "@/domain/timesheets";
import { db } from "./index";
import { user } from "./schema";
import { seedUsers } from "./seed-users";

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Pas de données de démonstration en production.");
  await seedUsers();
  if ((await db.query.company.findFirst()) !== undefined) {
    console.log("Scénario déjà présent.");
    return;
  }
  const id = async (email: string) => (await db.select().from(user).where(eq(user.email, email)))[0].id;
  const [sales, adv, lea] = await Promise.all(["selim.bouaila@celaneo.test", "isabelle.marchal@celaneo.test", "lea.moreau@celaneo.test"].map(id));

  const bank = await createCompany(sales, { foreign: false, siren: "552100554" });
  const claire = await createContact(sales, { companyId: bank.id, firstName: "Claire", lastName: "Morvan", jobTitle: "Directrice des systèmes d’information", email: "claire.morvan@arcadia.test" });
  const helios = await createCompany(sales, { foreign: false, siren: "380129866" });
  const marc = await createContact(sales, { companyId: helios.id, firstName: "Marc", lastName: "Laurent", email: "marc.laurent@helios.test" });

  const java = await createNeed(sales, { title: "Développeuse Java senior", companyId: bank.id, contactId: claire.id, receivedAt: new Date("2026-09-01T10:00:00"), channel: "Appel SDR", targetRate: 620, months: 6, positions: 1, exclusive: true });
  const react = await createNeed(sales, { title: "Développeur React", companyId: helios.id, contactId: marc.id, receivedAt: new Date("2026-11-02T09:30:00"), channel: "Salon", targetRate: 560, months: 9, positions: 1 });
  await qualifyNeed(sales, react.id);

  const morin = await createCandidate(sales, { firstName: "Antoine", lastName: "Morin", title: "Développeur React senior", skills: "React, GraphQL", city: "Lyon", targetRate: 540 });
  const picard = await createCandidate(sales, { firstName: "Manon", lastName: "Picard", title: "Développeuse Java", skills: "Java, Spring", city: "Paris" });
  await setPositioningStatus(sales, (await positionCandidate(sales, react.id, morin.id)).id, "presente");

  const hired = await positionCandidate(sales, java.id, picard.id);
  await setPositioningStatus(sales, hired.id, "retenu");
  await setPositioningStatus(sales, hired.id, "signe");
  const contract = (await db.query.contract.findFirst())!;
  await updateDraft(adv, contract.id, { consultantId: lea, startDate: "2026-10-01", endDate: "2027-03-31", rate: 620, capDays: 200, signedOn: "2026-09-25", questionnaireOk: true });
  await activateContract(adv, contract.id);

  // Octobre : CRA saisi, contrôlé automatiquement puis verrouillé → pré-facture.
  const days = Object.fromEntries(expectedDays("2026-10", "2026-10-01", "2027-03-31").filter((d) => d !== "2026-10-14").map((d) => [d, d === "2026-10-23" ? 0.5 : 1]));
  await saveTimesheet(lea, contract.id, "2026-10", days, { submit: true, attested: true });
  await lockTimesheet(adv, (await latestSheet(contract.id, "2026-10")).id);

  // Objectifs annuels (montants en centimes pour le CA et la Solution, nombre sinon).
  const dir = { id: await id("nicolas.rolland@celaneo.test"), roles: ["SA"] };
  await setObjective(dir, "ca", 2026, 200_000_000);
  await setObjective(dir, "solution", 2026, 80_000_000);
  await setObjective(dir, "appels", 2026, 3_000);
  console.log("Scénario de démonstration créé.");
}

main().then(() => process.exit(0));
