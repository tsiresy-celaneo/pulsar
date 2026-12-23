import { Hono } from "hono";
import { electionStepFile } from "@/domain/elections";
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
  });
