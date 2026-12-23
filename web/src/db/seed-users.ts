import { eq } from "drizzle-orm";
import { createUser } from "@/lib/users";
import { db } from "./index";
import { document, reporting, user } from "./schema";

/** Comptes de démonstration. Mot de passe de démonstration, données fictives seulement. */
export const DEMO_PASSWORD = "Pulsar-Demo-2026!";

/** Personas de la maquette (mq/assets/roles.js). */
export const DEMO_USERS = [
  { email: "nicolas.rolland@celaneo.test", name: "Nicolas ROLLAND", roles: ["SA"] },
  { email: "selim.bouaila@celaneo.test", name: "Selim BOUAILA", roles: ["CO"] },
  { email: "camille.marois@celaneo.test", name: "Camille MAROIS", roles: ["DL"] },
  { email: "isabelle.marchal@celaneo.test", name: "Isabelle MARCHAL", roles: ["ADV"] },
  { email: "lea.moreau@celaneo.test", name: "Léa MOREAU", roles: ["SAL"] },
  { email: "sophie.giraud@celaneo.test", name: "Sophie GIRAUD", roles: ["BU"] },
  { email: "jessica.vasseur@celaneo.test", name: "Jessica VASSEUR", roles: ["MGR"] },
  { email: "karim.bensalem@celaneo.test", name: "Karim BENSALEM", roles: ["CO"] },
  { email: "julie.leroy@celaneo.test", name: "Julie LEROY", roles: ["COS"] },
  { email: "romain.duval@celaneo.test", name: "Romain DUVAL", roles: ["FRL"] },
  { email: "hugo.perrin@celaneo.test", name: "Hugo PERRIN", roles: ["CSE"] },
];

export async function seedUsers() {
  for (const demo of DEMO_USERS) {
    const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, demo.email));
    if (!existing) await createUser({ ...demo, password: DEMO_PASSWORD });
  }
  await seedOrgChart();
  await seedDossier("lea.moreau@celaneo.test");
}

/** Organigramme de démonstration : [personne, responsable]. */
const REPORTS = [
  ["selim.bouaila@celaneo.test", "sophie.giraud@celaneo.test"],
  ["lea.moreau@celaneo.test", "jessica.vasseur@celaneo.test"],
];

export async function seedOrgChart() {
  const byEmail = new Map((await db.select().from(user)).map((u) => [u.email, u.id]));
  for (const [person, manager] of REPORTS) {
    const userId = byEmail.get(person)!;
    const [existing] = await db.select().from(reporting).where(eq(reporting.userId, userId));
    if (!existing) await db.insert(reporting).values({ userId, managerId: byEmail.get(manager)!, startDate: "2026-01-01" });
  }
}

async function seedDossier(email: string) {
  const [person] = await db.select().from(user).where(eq(user.email, email));
  const [existing] = await db.select().from(document).where(eq(document.userId, person.id));
  if (existing) return;
  await db.insert(document).values(["identite", "rib", "securite_sociale"].map((type) => ({
    userId: person.id, type, issuedOn: "2026-01-05", fileName: `${type}.pdf`, storedName: "demo-absent.pdf", status: "validee",
  })));
}
