import { execFileSync } from "node:child_process";
import setup from "../tests/global-setup";

async function main() {
  process.env.TEST_DATABASE_URL = process.env.DATABASE_URL;
  await setup();
  execFileSync("tsx", ["src/db/seed.ts"], { stdio: "inherit", env: { ...process.env, NODE_ENV: "development" } });
}

main();
