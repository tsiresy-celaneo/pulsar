import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { existsSync } from "node:fs";
import { Pool } from "pg";

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgres://tsiresymila@localhost:5432/pulsar_test";
  // This wipes the database: refuse anything that is not a test database.
  if (!/_(test|e2e)$/.test(new URL(url).pathname)) throw new Error(`Refusing to wipe non-test database: ${url}`);
  const pool = new Pool({ connectionString: url });
  await pool.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public");
  if (existsSync("drizzle/meta/_journal.json")) await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  await pool.end();
}
