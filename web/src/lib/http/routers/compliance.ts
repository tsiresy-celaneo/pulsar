import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { controlArchive } from "@/domain/control-export";
import { das2Report } from "@/domain/das2";
import { today } from "@/domain/contracts";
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
  })
  // État DAS2 d'une année : tous les bénéficiaires, avec la mention « à déclarer ».
  .get("/das2", access("conformite"), zValidator("query", z.object({ annee: z.coerce.number().int().min(2000).max(2100).optional() })), async (c) => {
    const year = c.req.valid("query").annee ?? Number(today().slice(0, 4));
    const r = await das2Report(year);
    const euros = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
    const body = csv([
      [`DAS2 ${year}`, `Seuil : ${euros(r.thresholdCents)} € TTC`, `TVA freelances : ${r.vatPercent} %`, `État à générer le ${r.generatedOn}`],
      ["Bénéficiaire", "SIRET", "Règlements freelances (TTC)", "Autres versements (TTC)", "Total TTC", "Natures", "À déclarer"],
      ...r.lines.map((l) => [l.beneficiary, l.siret ?? "", euros(l.freelanceCents), euros(l.otherCents), euros(l.totalCents), l.natures.map(r.natureLabel).join(", "), l.declarable ? "Oui" : "Non"]),
    ]);
    return c.body(body, 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="das2-${year}.csv"`, "cache-control": "private, no-store" });
  })
  // Archive d'un export de contrôle déjà journalisé : le téléchargement est tracé à son tour.
  .get("/controle/:id", access("conformite"), async (c) => {
    const id = Number(c.req.param("id"));
    const row = Number.isInteger(id) ? await controlArchive(c.get("user").id, id) : null;
    if (!row) return c.json({ error: "introuvable" }, 404);
    return fileResponse(row.storedName, `export-controle-${row.id}.zip`);
  });
