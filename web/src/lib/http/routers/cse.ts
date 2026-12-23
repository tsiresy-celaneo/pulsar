import { Hono } from "hono";
import { minutesFile } from "@/domain/cse";
import { fileResponse } from "@/lib/download";
import type { AppEnv } from "../context";
import { access } from "../middleware";

/** Comptes rendus du CSE : réservés aux élus (rôle CSE) et à la RH ; tout autre rôle reçoit 404. */
export const cseRouter = new Hono<AppEnv>().get("/minutes/:id", access("cse"), async (c) => {
  const id = Number(c.req.param("id"));
  const row = Number.isInteger(id) ? await minutesFile(id) : null;
  if (!row) return c.json({ error: "introuvable" }, 404);
  return fileResponse(row.storedName, row.fileName);
});
