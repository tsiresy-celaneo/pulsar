import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { daysFromForm } from "@/components/day-grid";
import { db } from "@/db";
import { account, session, user as userTable } from "@/db/schema";
import { resetSecondFactor } from "@/domain/accounts";
import { depositCompanyDocument } from "@/domain/company-documents";
import { depositPiece, grantWaiver, reviewPiece, setNationality } from "@/domain/dossiers";
import { addExpense, decideExpense } from "@/domain/expenses";
import { createThread, reply } from "@/domain/messages";
import { completeStep, saveTemplate, startOnboarding } from "@/domain/onboarding";
import { LINKS, OWNERS, STEP_COUNT, type Link, type Owner } from "@/domain/onboarding-rules";
import { decideLeave, markReported, requestLeave } from "@/domain/leaves";
import { setManager } from "@/domain/scope";
import { controlTimesheet, correctTimesheet, lockTimesheet, refuseTimesheet, saveTimesheet } from "@/domain/timesheets";
import { text } from "@/lib/action";
import { can, PRIMARY_ACCOUNT, roleChangeError } from "@/lib/permissions";
import { createUser, invite } from "@/lib/users";
import type { AppEnv } from "../context";
import { bytesOf, cents, form, num } from "../form";
import { access } from "../middleware";

const accepted = (f: FormData) => f.get("intent") === "accept";

/** Formulaires RH : CRA, congés, dossiers, notes de frais, comptes utilisateurs. */
export const hrForms = new Hono<AppEnv>()
  // CRA
  .post("/cra/decide", access("cra-admin", "write"), form(async (user, f) => {
    const id = num(f, "id");
    const intent = text(f, "intent");
    if (intent === "control") await controlTimesheet(user.id, id);
    else if (intent === "lock") await lockTimesheet(user.id, id);
    else await refuseTimesheet(user.id, id, text(f, "note"));
  }))
  .post("/cra/correct", access("cra-admin", "write"), form(async (user, f) => {
    await correctTimesheet(user.id, num(f, "id"), daysFromForm(f), text(f, "note"));
    return { redirect: `/cra?mois=${text(f, "month")}` };
  }))
  .post("/cra/saveSheet", form(async (user, f) => {
    if (!can(user, "mon-cra", "write") && !can(user, "portail", "write")) return "Action non autorisée.";
    await saveTimesheet(user.id, num(f, "contractId"), text(f, "month"), daysFromForm(f), { submit: f.get("intent") === "submit", attested: !!f.get("attested") });
  }))
  // Congés
  .post("/conges/decide", access("conges", "write"), form(async (user, f) => {
    const id = num(f, "id");
    const intent = text(f, "intent");
    if (intent === "report") await markReported(user, id);
    else await decideLeave(user, id, intent === "accept", text(f, "reason"));
  }))
  .post("/mes-conges/ask", access("mon-cra", "write"), form(async (user, f) => {
    await requestLeave(user.id, { type: text(f, "type"), startDate: text(f, "startDate"), endDate: text(f, "endDate"), proof: await bytesOf(f, "proof") });
  }))
  // Dossiers du personnel
  .post("/dossiers/review", access("dossiers", "write"), form(async (user, f) => { await reviewPiece(user.id, num(f, "id"), accepted(f), text(f, "reason")); }))
  .post("/dossiers/nationality", access("dossiers", "write"), form(async (user, f) => { await setNationality(user.id, text(f, "userId"), text(f, "nationality")); }))
  .post("/dossiers/waiver", access("dossiers", "write"), form(async (user, f) => { await grantWaiver(user.id, text(f, "userId"), text(f, "until"), text(f, "reason")); }))
  .post("/mon-dossier/deposit", access("mon-cra", "write"), form(async (user, f) => {
    const file = f.get("file");
    // Toujours mon propre dossier : aucun identifiant ne vient du formulaire.
    await depositPiece(user.id, user.id, {
      type: text(f, "type"), issuedOn: text(f, "issuedOn"), expiresOn: text(f, "expiresOn") || null,
      fileName: file instanceof File ? file.name : "", bytes: file instanceof File ? new Uint8Array(await file.arrayBuffer()) : new Uint8Array(),
    });
  }))
  // Documents réglementaires de la société
  .post("/documents-societe/deposit", access("documents-societe", "write"), form(async (user, f) => {
    const file = f.get("file");
    await depositCompanyDocument(user.id, {
      type: text(f, "type"), issuedOn: text(f, "issuedOn"), expiresOn: text(f, "expiresOn") || null,
      fileName: file instanceof File ? file.name : "", bytes: (await bytesOf(f, "file")) ?? new Uint8Array(),
    });
  }))
  // Messagerie interne : l'auteur est toujours l'utilisateur connecté.
  .post("/messages/create", access("messagerie", "write"), form(async (user, f) => {
    const created = await createThread(user, {
      subject: text(f, "subject"), body: text(f, "body"), recipientIds: f.getAll("recipients").map(String),
      entityType: text(f, "entityType") || undefined, entityId: Number(f.get("entityId")) || undefined,
    });
    return { redirect: `/messages/${created.id}` };
  }))
  .post("/messages/reply", access("messagerie", "write"), form(async (user, f) => { await reply(user, num(f, "threadId"), text(f, "body")); }))
  // Onboarding : RH démarre et configure ; chaque responsable clôture ses étapes (droit contrôlé par le domaine).
  .post("/onboarding/start", access("onboarding", "write"), form(async (user, f) => {
    const created = await startOnboarding(user.id, { userId: text(f, "userId"), arrivalOn: text(f, "arrivalOn"), managerId: text(f, "managerId") || null });
    return { redirect: `/onboarding/${created.id}` };
  }))
  .post("/onboarding/configure", access("onboarding", "write"), form(async (user, f) => {
    await saveTemplate(user.id, Array.from({ length: STEP_COUNT }, (_, i) => {
      const owner = text(f, `owner-${i + 1}`);
      const link = text(f, `link-${i + 1}`);
      return {
        label: text(f, `label-${i + 1}`), owner: (owner in OWNERS ? owner : "") as Owner, offset: Number(text(f, `offset-${i + 1}`)),
        blocking: !!f.get(`blocking-${i + 1}`), link: link ? ((link in LINKS ? link : "?") as Link) : null,
      };
    }));
  }))
  .post("/onboarding/step", form(async (user, f) => { await completeStep(user, num(f, "id"), text(f, "intent") === "skip" ? "ignoree" : "fait"); }))
  // Notes de frais
  .post("/frais/decide", access("frais", "write"), form(async (user, f) => { await decideExpense(user, num(f, "id"), accepted(f), text(f, "reason")); }))
  .post("/mes-frais/declare", access("mon-cra", "write"), form(async (user, f) => {
    await addExpense(user, {
      spentOn: text(f, "spentOn"), category: text(f, "category"),
      ttcCents: cents(f, "ttc"), vatCents: cents(f, "vat"),
      km: Number(f.get("km")) || undefined, power: Number(f.get("power")) || undefined,
      proof: await bytesOf(f, "proof"),
    });
  }))
  // Utilisateurs
  .post("/utilisateurs/add", access("utilisateurs", "write"), form(async (actor, f) => {
    const email = String(f.get("email") ?? "").trim().toLowerCase();
    const name = String(f.get("name") ?? "").trim();
    const roles = f.getAll("roles").map(String);
    if (!email.includes("@") || !name) return "Nom et email obligatoires.";
    if (roles.length === 0) return "Choisissez au moins un rôle.";
    const refused = roleChangeError(actor, { email, roles: [] }, roles);
    if (refused) return refused;
    const [existing] = await db.select({ id: userTable.id }).from(userTable).where(eq(userTable.email, email));
    if (existing) return "Cet email est déjà utilisé.";
    await invite(await createUser({ email, name, roles }));
  }))
  .post("/utilisateurs/setActive", access("utilisateurs", "write"), form(async (actor, f) => {
    const id = String(f.get("id"));
    const active = f.get("active") === "true";
    const [target] = await db.select().from(userTable).where(eq(userTable.id, id));
    if (!target || target.email === PRIMARY_ACCOUNT || target.id === actor.id) return;
    if (target.roles.includes("SA") && !actor.roles.includes("SA")) return;
    await db.update(userTable).set({ active }).where(eq(userTable.id, id));
    // Fermeture immédiate des sessions ouvertes.
    if (!active) await db.delete(session).where(eq(session.userId, id));
  }))
  .post("/utilisateurs/assignManager", access("utilisateurs", "write"), form(async (actor, f) => { await setManager(actor, String(f.get("id")), String(f.get("managerId")) || null); }))
  .post("/utilisateurs/resendInvitation", access("utilisateurs", "write"), form(async (_actor, f) => {
    const [target] = await db.select().from(userTable).where(eq(userTable.id, String(f.get("id"))));
    if (!target?.active) return;
    // Seulement tant que la personne n'a pas choisi son mot de passe.
    const [credential] = await db.select({ id: account.id }).from(account).where(eq(account.userId, target.id));
    if (!credential) await invite(target);
  }))
  .post("/utilisateurs/resetTotp", access("utilisateurs", "write"), form(async (actor, f) => { await resetSecondFactor(actor, String(f.get("id")), String(f.get("reason") ?? "")); }));
