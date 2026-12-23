import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "@/db";
import { document } from "@/db/schema";
import { fileResponse } from "@/lib/download";
import { can } from "@/lib/permissions";
import type { AppEnv } from "../context";

/** Pièce de dossier : la personne concernée ou l'ADV, jamais d'autre (RG-SEC-02). */
export const documentsRouter = new Hono<AppEnv>().get("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const [row] = Number.isInteger(id) ? await db.select().from(document).where(eq(document.id, id)) : [];
  const user = c.get("user");
  if (!row || (row.userId !== user.id && !can(user, "dossiers"))) return c.json({ error: "introuvable" }, 404);
  return fileResponse(row.storedName, row.fileName);
});
