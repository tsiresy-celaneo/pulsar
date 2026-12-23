import { Hono } from "hono";
import { companyDocumentFile } from "@/domain/company-documents";
import { fileResponse } from "@/lib/download";
import type { AppEnv } from "../context";
import { access } from "../middleware";

/** Téléchargement protégé : réservé aux rôles qui voient l'écran des documents de la société. Chaque version reste téléchargeable. */
export const companyDocumentsRouter = new Hono<AppEnv>().get("/:id", access("documents-societe"), async (c) => {
  const id = Number(c.req.param("id"));
  const row = Number.isInteger(id) ? await companyDocumentFile(id) : null;
  if (!row) return c.json({ error: "introuvable" }, 404);
  return fileResponse(row.storedName, row.fileName);
});
