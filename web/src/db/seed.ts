import { eq } from "drizzle-orm";
import { createUser } from "@/lib/users";
import { db } from "./index";
import { user } from "./schema";

/** Mot de passe de démonstration, données fictives seulement. */
export const DEMO_PASSWORD = "Pulsar-Demo-2026!";

/** Personas de la maquette (mq/assets/roles.js). */
export const DEMO_USERS = [
  { email: "nicolas.rolland@celaneo.test", name: "Nicolas ROLLAND", roles: ["SA"] },
  { email: "selim.bouaila@celaneo.test", name: "Selim BOUAILA", roles: ["CO"] },
  { email: "camille.marois@celaneo.test", name: "Camille MAROIS", roles: ["DL"] },
  { email: "isabelle.marchal@celaneo.test", name: "Isabelle MARCHAL", roles: ["ADV"] },
  { email: "lea.moreau@celaneo.test", name: "Léa MOREAU", roles: ["SAL"] },
];

export async function seedUsers() {
  for (const demo of DEMO_USERS) {
    const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, demo.email));
    if (!existing) await createUser({ ...demo, password: DEMO_PASSWORD });
  }
}

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Pas de données de démonstration en production.");
  await seedUsers();
  console.log("Seed OK");
  process.exit(0);
}

main();
