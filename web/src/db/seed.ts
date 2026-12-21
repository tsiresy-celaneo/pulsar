import { seedUsers } from "./seed-users";

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Pas de données de démonstration en production.");
  await seedUsers();
  console.log("Seed OK");
  process.exit(0);
}

main();
