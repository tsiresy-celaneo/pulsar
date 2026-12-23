import { eq } from "drizzle-orm";
import { TOTP, URI } from "otpauth";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { cseMeeting, user } from "@/db/schema";
import { depositMinutes } from "@/domain/cse";
import { auth } from "@/lib/auth";
import { app } from "@/lib/http/app";
import { createUser } from "@/lib/users";
import { resetBusinessTables } from "./helpers";

const PASSWORD = "Pulsar-Test-2026!";
const ORIGIN = "http://localhost:3100";
let ip = 200;

/** Connexion réelle (mot de passe puis TOTP) ; retourne l'en-tête Cookie. */
async function login(email: string, roles: string[]) {
  const exists = await db.query.user.findFirst({ where: (u, { eq }) => eq(u.email, email) });
  if (!exists) await createUser({ email, name: "Conf TEST", roles, password: PASSWORD });
  const jar = new Map<string, string>();
  const call = async (path: string, body: unknown) => {
    const res = await auth.handler(new Request(`${ORIGIN}/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": `10.8.0.${ip}`, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") },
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
const postForm = (path: string, data: Record<string, string | string[]>, cookie: string, origin: string | null = ORIGIN) => {
  const body = new FormData();
  for (const [k, v] of Object.entries(data)) for (const x of [v].flat()) body.append(k, x);
  return app.request(path, { method: "POST", headers: { cookie, ...(origin ? { origin } : {}) }, body });
};

let admin: string, adv: string, elected: string, employee: string, sales: string;
let minutesId: number;

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  [admin, adv, elected, employee, sales] = await Promise.all([
    login("conf.admin@celaneo.test", ["AD"]), login("conf.adv@celaneo.test", ["ADV"]), login("conf.cse@celaneo.test", ["CSE"]),
    login("conf.sal@celaneo.test", ["SAL"]), login("conf.co@celaneo.test", ["CO"]),
  ]);
  const [{ id: adminId }] = await db.select().from(user).where(eq(user.email, "conf.admin@celaneo.test"));
  const [m] = await db.insert(cseMeeting).values({ heldOn: "2026-10-01", kind: "ordinaire", place: "Salle", agenda: "OJ", createdBy: adminId }).returning();
  minutesId = (await depositMinutes(adminId, m.id, { name: "cr.pdf", bytes: new TextEncoder().encode("%PDF-1.4 cr") })).id;
});

describe("API conformité : droits", () => {
  it("refuse sans session", async () => {
    for (const path of ["/api/conformite/registres/personnel", "/api/conformite/das2", "/api/conformite/controle/1", "/api/cse/minutes/1"]) expect((await get(path)).status).toBe(401);
  });
  it("réserve registres, DAS2, PV et exports à la RH (AD, ADV) : élu, salarié et commercial reçoivent 404", async () => {
    for (const path of ["/api/conformite/registres/personnel", "/api/conformite/registres/accidents", "/api/conformite/das2", "/api/conformite/pv/1", "/api/conformite/controle/1"]) {
      for (const who of [admin, adv]) expect([200, 404]).toContain((await get(path, who)).status);
      for (const who of [elected, employee, sales]) expect((await get(path, who)).status).toBe(404);
    }
    const csv = await get("/api/conformite/registres/personnel", adv);
    expect([csv.status, csv.headers.get("content-type")]).toEqual([200, "text/csv; charset=utf-8"]);
    expect((await get("/api/conformite/registres/inconnu", admin)).status).toBe(404);
    expect((await get("/api/conformite/das2?annee=1900", admin)).status).toBe(400);
  });
  it("ouvre les comptes rendus du CSE aux élus et à la RH seulement, jamais aux autres rôles", async () => {
    for (const who of [admin, adv, elected]) {
      const res = await get(`/api/cse/minutes/${minutesId}`, who);
      expect([res.status, res.headers.get("content-disposition")?.startsWith("attachment")]).toEqual([200, true]);
    }
    for (const who of [employee, sales]) expect((await get(`/api/cse/minutes/${minutesId}`, who)).status).toBe(404);
    expect((await get("/api/cse/minutes/9999", elected)).status).toBe(404);
  });
});

describe("API conformité : formulaires et export de contrôle", () => {
  it("refuse une écriture d'un élu ou d'un salarié, ou d'une autre origine", async () => {
    const data = { authority: "urssaf", reference: "R-1", year: "2026", items: ["personnel"] };
    expect((await postForm("/api/forms/controle/export", data, elected)).status).toBe(404);
    expect((await postForm("/api/forms/controle/export", data, employee)).status).toBe(404);
    expect((await postForm("/api/forms/controle/export", data, admin, "https://evil.test")).status).toBe(403);
    expect((await postForm("/api/forms/cse/create", { heldOn: "2026-12-01", kind: "ordinaire", place: "X", agenda: "Y" }, elected)).status).toBe(404);
    expect((await postForm("/api/forms/cloture/reopen", { kind: "month", period: "2026-01", reason: "x" }, adv)).status).toBe(404);
  });
  it("génère une archive journalisée, puis la sert en pièce jointe ZIP à la RH seulement", async () => {
    const refused = await (await postForm("/api/forms/controle/export", { authority: "urssaf", reference: " ", year: "2026", items: ["personnel"] }, adv)).json();
    expect(refused.error).toContain("référence");
    const ok = await postForm("/api/forms/controle/export", { authority: "inspection", reference: "Inspection 2026-7", year: "2026", items: ["personnel", "accidents"] }, adv);
    expect(await ok.json()).toEqual({ error: "" });
    const res = await get("/api/conformite/controle/1", adv);
    expect([res.status, res.headers.get("content-type"), res.headers.get("content-disposition")?.includes("export-controle-1.zip")]).toEqual([200, "application/zip", true]);
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([bytes[0], bytes[1]]).toEqual([0x50, 0x4b]);
    expect((await get("/api/conformite/controle/1", elected)).status).toBe(404);
  });
});
