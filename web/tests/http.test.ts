import { TOTP, URI } from "otpauth";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { document, expense } from "@/db/schema";
import { auth } from "@/lib/auth";
import { app } from "@/lib/http/app";
import { createUser } from "@/lib/users";
import { resetBusinessTables } from "./helpers";

const PASSWORD = "Pulsar-Test-2026!";
const ORIGIN = "http://localhost:3100";
let ip = 100;

/** Se connecte pour de vrai (mot de passe puis code TOTP) et retourne l'en-tête Cookie. */
async function login(email: string, roles: string[]) {
  const exists = await db.query.user.findFirst({ where: (u, { eq }) => eq(u.email, email) });
  if (!exists) await createUser({ email, name: "Api TEST", roles, password: PASSWORD });
  const jar = new Map<string, string>();
  const call = async (path: string, body: unknown) => {
    const res = await auth.handler(new Request(`${ORIGIN}/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": `10.9.0.${ip}`, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") },
      body: JSON.stringify(body),
    }));
    for (const c of res.headers.getSetCookie()) { const [k, v] = c.split(";")[0].split(/=(.*)/); if (v) jar.set(k, v); }
    return res.json();
  };
  ip++;
  await call("/sign-in/email", { email, password: PASSWORD });
  const { totpURI } = await call("/two-factor/enable", { password: PASSWORD });
  await call("/two-factor/verify-totp", { code: (URI.parse(totpURI) as TOTP).generate() });
  return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
}

const get = (path: string, cookie?: string) => app.request(path, { headers: cookie ? { cookie } : {} });
const post = (path: string, body: unknown, cookie: string, origin: string | null = ORIGIN) =>
  app.request(path, { method: "POST", headers: { cookie, "content-type": "application/json", ...(origin ? { origin } : {}) }, body: JSON.stringify(body) });

let admin: string;
let sales: string;
let employee: string;

beforeAll(async () => {
  await resetBusinessTables();
  [admin, sales, employee] = await Promise.all([login("api.admin@celaneo.test", ["AD"]), login("api.sales@celaneo.test", ["CO"]), login("api.emp@celaneo.test", ["SAL"])]);
});

describe("API Hono : sécurité commune", () => {
  it("refuse sans session ou sans double authentification", async () => {
    expect((await get("/api/societes")).status).toBe(401);
    expect((await get("/api/societes", "better-auth.session_token=faux")).status).toBe(401);
  });
  it("refuse une écriture venue d'une autre origine (CSRF)", async () => {
    expect((await post("/api/societes", { foreign: false, siren: "552100554" }, sales, "https://evil.test")).status).toBe(403);
    expect((await post("/api/societes", { foreign: false, siren: "552100554" }, sales, null)).status).toBe(403);
  });
  it("répond 404 JSON sur une route inconnue", async () => {
    const res = await get("/api/nimporte", sales);
    expect([res.status, await res.json()]).toEqual([404, { error: "introuvable" }]);
  });
  it("laisse better-auth gérer /api/auth", async () => {
    expect((await get("/api/auth/get-session")).status).toBe(200);
  });
});

describe("API Hono : sociétés", () => {
  it("applique les droits : un salarié n'y accède pas", async () => {
    expect((await get("/api/societes", employee)).status).toBe(404);
  });
  it("crée depuis l'INSEE, valide le JSON et traduit les refus métier en 409", async () => {
    expect((await post("/api/societes", { foreign: false, siren: "1" }, sales)).status).toBe(400);
    const created = await post("/api/societes", { foreign: false, siren: "552100554" }, sales);
    expect([created.status, (await created.json()).name]).toEqual([201, "Banque Arcadia"]);
    const duplicate = await post("/api/societes", { foreign: false, siren: "552100554" }, sales);
    expect(duplicate.status).toBe(409);
  });
  it("liste, lit et ajoute un contact", async () => {
    const [{ id, contacts }] = await (await get("/api/societes", sales)).json();
    expect(contacts).toBe(0);
    expect((await post(`/api/societes/${id}/contacts`, { firstName: "claire", lastName: "morvan", email: "claire@api.test" }, sales)).status).toBe(201);
    expect((await post(`/api/societes/${id}/contacts`, { firstName: "x", lastName: "y", email: "claire@api.test" }, sales)).status).toBe(409);
    const detail = await (await get(`/api/societes/${id}`, sales)).json();
    expect(detail.contacts[0]).toMatchObject({ firstName: "Claire", lastName: "MORVAN" });
    expect((await get("/api/societes/999", sales)).status).toBe(404);
    expect((await get("/api/societes/abc", sales)).status).toBe(400);
  });
});

describe("API Hono : fichiers et exports", () => {
  it("ne sert une pièce de dossier qu'à son propriétaire ou à l'ADV", async () => {
    const owner = (await db.query.user.findFirst({ where: (u, { eq }) => eq(u.email, "api.emp@celaneo.test") }))!;
    const [doc] = await db.insert(document).values({ userId: owner.id, type: "rib", issuedOn: "2026-01-01", fileName: "rib.pdf", storedName: "absent.pdf" }).returning();
    expect((await get(`/api/documents/${doc.id}`, sales)).status).toBe(404);
    // Fichier absent du disque : 404 aussi, sans fuite de chemin.
    expect((await get(`/api/documents/${doc.id}`, employee)).status).toBe(404);
    expect((await get("/api/documents/abc", employee)).status).toBe(404);
  });
  it("ne sert un justificatif qu'à son auteur ou son valideur", async () => {
    const owner = (await db.query.user.findFirst({ where: (u, { eq }) => eq(u.email, "api.emp@celaneo.test") }))!;
    const [line] = await db.insert(expense).values({ userId: owner.id, spentOn: "2026-10-01", category: "repas", ttcCents: 100, vatCents: 10, storedName: "absent.pdf" }).returning();
    expect((await get(`/api/frais/${line.id}`, sales)).status).toBe(404);
  });
  it("réserve l'export de paie à l'ADV et valide le mois", async () => {
    expect((await get("/api/paie?mois=2026-10", sales)).status).toBe(404);
    expect((await get("/api/paie?mois=octobre", admin)).status).toBe(400);
    const res = await get("/api/paie?mois=2026-10", admin);
    expect([res.status, res.headers.get("content-type")]).toEqual([200, "text/csv; charset=utf-8"]);
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]); // BOM pour Excel
    expect(new TextDecoder().decode(bytes)).toContain("Salarié;");
  });
  it("exporte les statistiques en CSV, selon le rôle, et refuse sans droit", async () => {
    expect((await get("/api/statistiques", employee)).status).toBe(404);
    const res = await get("/api/statistiques?periode=trimestre&ref=2026-10", sales);
    expect([res.status, res.headers.get("content-type")]).toEqual([200, "text/csv; charset=utf-8"]);
    expect(res.headers.get("content-disposition")).toContain("statistiques-trimestre-2026-10.csv");
    const text = new TextDecoder().decode(await res.arrayBuffer());
    expect(text).toContain("Indicateur;Période;Valeur");
    expect(text).toContain("Chiffre d’affaires facturé;T4 2026");
    expect(text).not.toContain("Encaissements");
  });
  it("réserve le SEPA aux administrateurs, sans ligne payable : refus métier", async () => {
    expect((await post("/api/sepa", {}, sales)).status).toBe(403);
    const res = await post("/api/sepa", {}, admin);
    expect([res.status, (await res.json()).error]).toEqual([409, "Aucune ligne payable."]);
  });
});

describe("API Hono : formulaires", () => {
  const send = (path: string, fields: Record<string, string>, cookie: string) => {
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.set(k, v);
    return app.request(path, { method: "POST", headers: { cookie, origin: ORIGIN }, body });
  };

  it("renvoie un refus métier comme message de formulaire, pas comme erreur", async () => {
    const res = await send("/api/forms/societes/addCompany", { siren: "123" }, admin);
    const body = await res.json();
    expect([res.status, typeof body.error, body.error.length > 0]).toEqual([200, "string", true]);
  });

  it("garde les droits d'écriture et le contrôle d'origine", async () => {
    expect((await send("/api/forms/societes/addCompany", { siren: "123456789" }, employee)).status).toBe(404);
    const res = await app.request("/api/forms/societes/addContact", { method: "POST", headers: { cookie: admin }, body: new FormData() });
    expect(res.status).toBe(403);
  });
});

describe("API Hono : webhooks", () => {
  it("refuse un corps trop volumineux avant de le lire", async () => {
    process.env.PENNYLANE_WEBHOOK_SECRET = "s";
    const res = await app.request("/api/webhooks/pennylane", { method: "POST", headers: { "content-length": "2000000" }, body: "x" });
    expect(res.status).toBe(413);
    delete process.env.PENNYLANE_WEBHOOK_SECRET;
  });
});
