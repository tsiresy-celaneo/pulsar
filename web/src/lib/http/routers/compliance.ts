import { Hono } from "hono";
import { isRegisterKey, registerTable } from "@/domain/registers";
import { electionStepFile } from "@/domain/elections";
import { csv } from "@/lib/csv";
import { fileResponse } from "@/lib/download";
import type { AppEnv } from "../context";
import { access } from "../middleware";

/** Fichiers et exports de conformité sociale, réservés à la RH (AD, ADV). */
export const complianceRouter = new Hono<AppEnv>()
  .get("/pv/:id", access("conformite"), async (c) => {
    const id = Number(c.req.param("id"));
    const file = Number.isInteger(id) ? await electionStepFile(id) : null;
    if (!file) return c.json({ error: "introuvable" }, 404);
    return fileResponse(file.storedName, file.fileName);
  })
  // Export CSV d'un registre : mêmes lignes que l'écran, dates AAAA-MM-JJ.
  .get("/registres/:key", access("conformite"), async (c) => {
    const key = c.req.param("key");
    if (!isRegisterKey(key)) return c.json({ error: "introuvable" }, 404);
    const { head, rows } = await registerTable(key);
    return c.body(csv([head, ...rows]), 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="registre-${key}.csv"`, "cache-control": "private, no-store" });
  });
