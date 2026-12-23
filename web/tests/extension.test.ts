import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, candidate, company, contact, extensionToken, lead, user } from "@/db/schema";
import { createCompany, createContact } from "@/domain/companies";
import { createExtensionToken, listExtensionTokens, revokeExtensionToken } from "@/domain/extension";
import { allowedOrigins, hashToken, normalizeProfileUrl, rateLimited, resetRateLimits, tokenState } from "@/domain/extension-rules";
import { app } from "@/lib/http/app";
import { createUser } from "@/lib/users";
import { resetBusinessTables } from "./helpers";

const EXT = "chrome-extension://abcdefghijklmnopabcdefghijklmnop";
const PROFILE = "https://www.linkedin.com/in/jean-dupont/?trk=abc";

async function account(email: string, roles: string[]) {
  const [known] = await db.select().from(user).where(eq(user.email, email));
  const row = known ?? (await createUser({ email, name: "Ext TEST", roles }));
  await db.update(user).set({ roles, active: true, twoFactorEnabled: true }).where(eq(user.id, row.id));
  return row.id;
}

type Init = { method?: string; token?: string; origin?: string | null; body?: unknown; ip?: string; headers?: Record<string, string> };
const call = (path: string, { method = "GET", token, origin = EXT, body, ip = "10.1.0.1", headers = {} }: Init = {}) =>
  app.request(`/api/extension${path}`, {
    method,
    headers: {
      ...(origin ? { origin } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}), "x-forwarded-for": ip,
      ...(body ? { "content-type": "application/json" } : {}), ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

const profile = { firstName: "jean", lastName: "dupont", companyName: "Acme SAS", jobTitle: "DSI", city: "Lyon", profileUrl: PROFILE, note: "Rencontré au salon" };

let userId: string;
let token: string;

beforeAll(async () => {
  await resetBusinessTables();
  userId = await account("ext.co@celaneo.test", ["CO"]);
});

beforeEach(async () => {
  await resetBusinessTables();
  process.env.EXTENSION_ORIGINS = EXT;
  delete process.env.EXTENSION_RATE_LIMIT;
  resetRateLimits();
  await db.update(user).set({ roles: ["CO"], active: true }).where(eq(user.id, userId));
  token = (await createExtensionToken(userId, { label: "Chrome", days: 30 })).token;
});

describe("règles pures", () => {
  it("normalise une URL de profil et refuse ce qui n'est pas une URL web", () => {
    expect(normalizeProfileUrl(PROFILE)).toBe("linkedin.com/in/jean-dupont");
    expect(normalizeProfileUrl("http://LinkedIn.com/in/Jean-Dupont/#x")).toBe("linkedin.com/in/jean-dupont");
    expect(normalizeProfileUrl("javascript:alert(1)")).toBe("");
    expect(normalizeProfileUrl("pas une url")).toBe("");
  });
  it("n'autorise que des origines d'extension bien formées", () => {
    expect(allowedOrigins(`${EXT}, https://evil.test, chrome-extension://court, `)).toEqual([EXT]);
    expect(allowedOrigins("")).toEqual([]);
  });
  it("distingue jeton actif, révoqué et expiré", () => {
    const at = new Date("2026-11-10T09:00:00Z");
    expect(tokenState({ revokedAt: null, expiresAt: new Date("2026-12-01") }, at)).toBe("actif");
    expect(tokenState({ revokedAt: null, expiresAt: new Date("2026-11-10T09:00:00Z") }, at)).toBe("expire");
    expect(tokenState({ revokedAt: at, expiresAt: new Date("2027-01-01") }, at)).toBe("revoque");
  });
  it("limite le débit sur une fenêtre glissante", () => {
    expect([1, 2, 3, 4].map((i) => rateLimited("k", 3, 1000, i))).toEqual([false, false, false, true]);
    expect(rateLimited("k", 3, 1000, 2000)).toBe(false);
  });
});

describe("jeton personnel", () => {
  it("n'est conservé que haché et journalisé à la création", async () => {
    const [row] = await db.select().from(extensionToken).where(eq(extensionToken.userId, userId));
    expect(row.tokenHash).toBe(hashToken(token));
    expect(JSON.stringify(row)).not.toContain(token);
    expect(token.startsWith(row.prefix)).toBe(true);
    const logs = await db.select().from(auditLog).where(eq(auditLog.object, `extension_token:${row.id}`));
    expect(logs.map((l) => l.action)).toContain("create");
    expect(JSON.stringify(logs)).not.toContain(token);
  });
  it("expire au plus tard après 90 jours, 30 par défaut", async () => {
    const long = await createExtensionToken(userId, { label: "Long", days: 3650 });
    const [row] = await db.select().from(extensionToken).where(eq(extensionToken.id, long.id));
    expect(Math.round((row.expiresAt.getTime() - row.createdAt.getTime()) / 86_400_000)).toBe(30);
    await expect(createExtensionToken(userId, { label: " ", days: 30 })).rejects.toThrow("nom au jeton");
  });
  it("accepte un jeton valide et ne renvoie que l'essentiel", async () => {
    const res = await call("/ping", { token });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, name: "Ext TEST", can: { lead: true, candidat: true, societe: true } });
    expect(Object.keys(body).sort()).toEqual(["can", "expiresAt", "name", "ok"]);
    expect((await listExtensionTokens(userId))[0].lastUsedAt).not.toBeNull();
  });
  it("refuse l'absence de jeton, un jeton inventé ou un cookie de session", async () => {
    expect((await call("/ping")).status).toBe(401);
    const res = await call("/ping", { token: "pxt_" + "a".repeat(43) });
    expect([res.status, (await res.json()).code]).toEqual([401, "invalide"]);
    expect((await call("/ping", { headers: { cookie: "better-auth.session_token=faux" } })).status).toBe(401);
  });
  it("refuse un jeton révoqué dès la révocation, et seul son propriétaire peut le révoquer", async () => {
    const [row] = await db.select().from(extensionToken);
    await expect(revokeExtensionToken("autre", row.id)).rejects.toThrow("introuvable");
    await revokeExtensionToken(userId, row.id);
    const res = await call("/ping", { token });
    expect([res.status, (await res.json()).code]).toEqual([401, "revoque"]);
    await expect(revokeExtensionToken(userId, row.id)).rejects.toThrow("déjà révoqué");
    expect((await db.select().from(auditLog).where(eq(auditLog.object, `extension_token:${row.id}`))).map((l) => l.action)).toContain("revoke");
  });
  it("refuse un jeton expiré", async () => {
    await db.update(extensionToken).set({ expiresAt: new Date("2026-11-09T09:00:00Z") });
    const res = await call("/ping", { token });
    expect([res.status, (await res.json()).code]).toEqual([401, "expire"]);
  });
  it("refuse le jeton d'un compte désactivé", async () => {
    await db.update(user).set({ active: false }).where(eq(user.id, userId));
    expect((await call("/ping", { token })).status).toBe(401);
  });
  it("n'ouvre rien en dehors des routes de capture", async () => {
    for (const path of ["/api/societes", "/api/budget/x"]) {
      const res = await app.request(path, { headers: { authorization: `Bearer ${token}`, origin: EXT } });
      expect([401, 404]).toContain(res.status);
      expect(JSON.stringify(await res.json())).not.toContain("Ext TEST");
    }
  });
});

describe("CORS", () => {
  it("refuse une requête sans origine ou d'une autre origine, même avec un bon jeton", async () => {
    expect((await call("/ping", { token, origin: null })).status).toBe(403);
    expect((await call("/ping", { token, origin: "https://evil.test" })).status).toBe(403);
    expect((await call("/ping", { token, origin: "chrome-extension://ponmlkjihgfedcbaponmlkjihgfedcba" })).status).toBe(403);
  });
  it("répond au préavis de l'extension et à elle seule", async () => {
    const ok = await call("/lead", { method: "OPTIONS" });
    expect(ok.status).toBe(204);
    expect(ok.headers.get("access-control-allow-origin")).toBe(EXT);
    expect(ok.headers.get("access-control-allow-headers")).toContain("authorization");
    const evil = await call("/lead", { method: "OPTIONS", origin: "https://evil.test" });
    expect(evil.status).toBe(403);
    expect(evil.headers.get("access-control-allow-origin")).toBeNull();
  });
  it("marque les réponses de l'origine autorisée, jamais d'un joker", async () => {
    const res = await call("/ping", { token });
    expect(res.headers.get("access-control-allow-origin")).toBe(EXT);
  });
  it("est désactivée quand aucune origine n'est configurée", async () => {
    process.env.EXTENSION_ORIGINS = "";
    expect((await call("/ping", { token })).status).toBe(403);
  });
});

describe("droits", () => {
  it("applique les droits actuels de la personne, pas ceux du jour de la création du jeton", async () => {
    await db.update(user).set({ roles: ["DL"] }).where(eq(user.id, userId));
    expect((await call("/lead", { method: "POST", token, body: profile })).status).toBe(403);
    expect((await call("/candidat", { method: "POST", token, body: { firstName: "A", lastName: "B", title: "Dev" } })).status).toBe(201);
    await db.update(user).set({ roles: ["SAL"] }).where(eq(user.id, userId));
    expect((await call("/ping", { token })).status).toBe(200);
    expect((await call("/societes?q=acme", { token })).status).toBe(403);
    expect((await call("/candidat", { method: "POST", token, body: { firstName: "C", lastName: "D", title: "Dev" } })).status).toBe(403);
  });
  it("interdit un lead à un profil sans droit de prospection, un candidat à un SDR", async () => {
    await db.update(user).set({ roles: ["SDR"] }).where(eq(user.id, userId));
    expect((await call("/lead", { method: "POST", token, body: { ...profile, profileUrl: "https://x.test/sdr" } })).status).toBe(201);
    expect((await call("/candidat", { method: "POST", token, body: { firstName: "E", lastName: "F", title: "Dev" } })).status).toBe(403);
  });
});

describe("captures", () => {
  it("crée un lead depuis un profil, source Extension, avec accusé minimal et audit", async () => {
    const res = await call("/lead", { method: "POST", token, body: profile });
    expect([res.status, await res.json()]).toEqual([201, { ok: true, created: true }]);
    const [row] = await db.select().from(lead);
    expect(row).toMatchObject({ firstName: "Jean", lastName: "DUPONT", companyName: "Acme SAS", source: "extension", profileUrl: "linkedin.com/in/jean-dupont" });
    expect(row.message).toContain("Poste : DSI");
    const logs = (await db.select().from(auditLog).where(eq(auditLog.object, `lead:${row.id}`))).map((l) => l.action);
    expect(logs).toEqual(expect.arrayContaining(["create", "extension_capture"]));
  });
  it("signale un doublon sans rien créer : même profil sous une autre forme, email, téléphone", async () => {
    await call("/lead", { method: "POST", token, body: { ...profile, email: "Jean@Acme.test", phone: "06 11 22 33 44" } });
    const again = async (patch: object) => {
      const res = await call("/lead", { method: "POST", token, body: { ...profile, profileUrl: "https://x.test/autre", ...patch } });
      return [res.status, await res.json()];
    };
    expect(await again({ profileUrl: "http://linkedin.com/in/Jean-Dupont" })).toEqual([200, { ok: true, created: false, duplicate: "profil" }]);
    expect(await again({ email: "JEAN@acme.test" })).toEqual([200, { ok: true, created: false, duplicate: "email" }]);
    expect(await again({ phone: "+33 6 11 22 33 44" })).toEqual([200, { ok: true, created: false, duplicate: "telephone" }]);
    expect(await db.select().from(lead)).toHaveLength(1);
    expect((await db.select().from(auditLog).where(eq(auditLog.action, "extension_duplicate"))).length).toBe(3);
  });
  it("signale un candidat déjà connu comme contact ou lead", async () => {
    const companyId = (await createCompany("u", { foreign: false, siren: "552100554" })).id;
    await createContact("u", { companyId, firstName: "Claire", lastName: "Morvan", email: "claire@a.test", phone: "0699887766" });
    const res = await call("/candidat", { method: "POST", token, body: { firstName: "Claire", lastName: "Morvan", title: "DSI", email: "claire@a.test" } });
    expect(await res.json()).toEqual({ ok: true, created: false, duplicate: "email" });
    expect(await db.select().from(candidate)).toHaveLength(0);
  });
  it("crée un candidat avec son profil, puis le reconnaît", async () => {
    const body = { firstName: "Manon", lastName: "Picard", title: "Dev Java", city: "Nantes", profileUrl: "https://fr.linkedin.com/in/manon-picard", note: "Java, Spring" };
    expect((await call("/candidat", { method: "POST", token, body })).status).toBe(201);
    const [row] = await db.select().from(candidate);
    expect(row).toMatchObject({ lastName: "PICARD", title: "Dev Java", city: "Nantes", profileUrl: "fr.linkedin.com/in/manon-picard", summary: "Java, Spring" });
    const again = await call("/candidat", { method: "POST", token, body: { ...body, firstName: "M" } });
    expect((await again.json()).duplicate).toBe("profil");
  });
  it("rattache un profil à une société existante, avec recherche limitée à l'essentiel", async () => {
    const [acme] = await db.insert(company).values({ name: "Acme Industries", city: "Lyon" }).returning();
    const found = await (await call("/societes?q=acme", { token })).json();
    expect(found).toEqual([{ id: acme.id, name: "Acme Industries", city: "Lyon" }]);
    expect(await (await call("/societes?q=a", { token })).json()).toEqual([]);
    const body = { companyId: acme.id, firstName: "Paul", lastName: "Durand", jobTitle: "CTO", email: "paul@acme.test", profileUrl: "https://www.linkedin.com/in/paul-durand" };
    expect((await call("/contact", { method: "POST", token, body })).status).toBe(201);
    const [row] = await db.select().from(contact).where(eq(contact.companyId, acme.id));
    expect(row).toMatchObject({ lastName: "DURAND", jobTitle: "CTO", profileUrl: "linkedin.com/in/paul-durand" });
    const unknown = await call("/contact", { method: "POST", token, body: { ...body, companyId: 9999, email: "x@y.test", profileUrl: "" } });
    expect([unknown.status, await unknown.json()]).toEqual([409, { error: "Société introuvable." }]);
  });
  it("valide les entrées avec zod", async () => {
    expect((await call("/lead", { method: "POST", token, body: { firstName: "", lastName: "X", companyName: "Y" } })).status).toBe(400);
    expect((await call("/lead", { method: "POST", token, body: { ...profile, email: "pas-un-email" } })).status).toBe(400);
    expect((await call("/lead", { method: "POST", token, body: { ...profile, note: "x".repeat(2001) } })).status).toBe(400);
    expect((await call("/contact", { method: "POST", token, body: { firstName: "A", lastName: "B", companyId: "1" } })).status).toBe(400);
  });
  it("refuse un lead sans aucun moyen de recontact", async () => {
    const res = await call("/lead", { method: "POST", token, body: { firstName: "A", lastName: "B", companyName: "C" } });
    expect(res.status).toBe(409);
  });
});

describe("limitation de débit", () => {
  it("répond 429 au-delà du plafond par jeton, sans gêner les autres jetons", async () => {
    process.env.EXTENSION_RATE_LIMIT = "3";
    const other = (await createExtensionToken(userId, { label: "Autre", days: 7 })).token;
    const codes = [];
    for (let i = 0; i < 5; i++) codes.push((await call("/ping", { token })).status);
    expect(codes).toEqual([200, 200, 200, 429, 429]);
    expect((await call("/ping", { token: other })).status).toBe(200);
  });
  it("freine les essais de jetons faux depuis une même adresse", async () => {
    const codes = [];
    for (let i = 0; i < 22; i++) codes.push((await call("/ping", { token: "pxt_" + String(i).padStart(43, "z"), ip: "10.7.7.7" })).status);
    expect(codes.slice(0, 20).every((c) => c === 401)).toBe(true);
    expect(codes.slice(20)).toEqual([429, 429]);
  });
});
