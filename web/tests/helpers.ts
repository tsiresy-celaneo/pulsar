import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Vide les tables métier entre deux suites. */
export async function resetBusinessTables() {
  const { rows } = await db.execute(sql`select tablename from pg_tables where schemaname = 'public'
    and tablename not in ('user','session','account','verification','two_factor')`);
  const names = rows.map((r) => `"${r.tablename}"`).join(",");
  if (names) await db.execute(sql.raw(`truncate ${names} restart identity cascade`));
}
