import { Hono } from "hono";
import { ZodError } from "zod";
import { DomainError } from "@/domain/errors";
import { auth } from "@/lib/auth";
import type { AppEnv } from "./context";
import { sameOrigin, session } from "./middleware";
import { assistantRouter } from "./routers/assistant";
import { budgetRouter } from "./routers/budget";
import { cseRouter } from "./routers/cse";
import { complianceRouter } from "./routers/compliance";
import { companiesRouter } from "./routers/companies";
import { companyDocumentsRouter } from "./routers/company-documents";
import { extensionRouter } from "./routers/extension";
import { extensionTokensRouter } from "./routers/extension-tokens";
import { documentsRouter } from "./routers/documents";
import { expensesRouter } from "./routers/expenses";
import { complianceForms } from "./routers/forms-compliance";
import { adminForms } from "./routers/forms-admin";
import { financeForms } from "./routers/forms-finance";
import { hrForms } from "./routers/forms-hr";
import { opsForms } from "./routers/forms-ops";
import { publicForms } from "./routers/forms-public";
import { salesForms } from "./routers/forms-sales";
import { payrollRouter } from "./routers/payroll";
import { sepaRouter } from "./routers/sepa";
import { statsRouter } from "./routers/stats";
import { webhooksRouter } from "./routers/webhooks";

/**
 * API HTTP de Pulsar, montée sur /api (comme onehunt). Les formulaires postent leur FormData sur /api/forms/<ressource>/<action> ;
 * l'API sert aussi les fichiers, les exports, le SEPA et une interface JSON typée.
 */
export const app = new Hono<AppEnv>()
  .basePath("/api")
  // better-auth gère ses propres cookies, sa limite de débit et son contrôle d'origine.
  .on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw))
  // Formulaires publics (lien candidat) : sans session, mais toujours avec contrôle d'origine.
  .route("/forms/public", publicForms)
  // Extension Chrome : jeton personnel et CORS limité à l'extension, ni session ni origine du site.
  .route("/extension", extensionRouter)
  // Webhooks des connecteurs : signature HMAC à la place de la session.
  .route("/webhooks", webhooksRouter)
  .use("*", sameOrigin(), session())
  .route("/extension-tokens", extensionTokensRouter)
  .route("/documents", documentsRouter)
  .route("/documents-societe", companyDocumentsRouter)
  .route("/frais", expensesRouter)
  .route("/paie", payrollRouter)
  .route("/sepa", sepaRouter)
  .route("/statistiques", statsRouter)
  .route("/assistant", assistantRouter)
  .route("/budget", budgetRouter)
  .route("/conformite", complianceRouter)
  .route("/cse", cseRouter)
  .route("/societes", companiesRouter)
  .route("/forms", salesForms)
  .route("/forms", opsForms)
  .route("/forms", financeForms)
  .route("/forms", hrForms)
  .route("/forms", adminForms)
  .route("/forms", complianceForms)
  .onError((error, c) => {
    // Un refus métier est une réponse normale ; le reste est loggé sans fuiter de détail.
    if (error instanceof DomainError) return c.json({ error: error.message }, 409);
    if (error instanceof ZodError) return c.json({ error: "requête invalide" }, 400);
    console.error(error);
    return c.json({ error: "erreur interne" }, 500);
  })
  .notFound((c) => c.json({ error: "introuvable" }, 404));

export type AppType = typeof app;
