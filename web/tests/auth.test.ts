import { TOTP, URI } from "otpauth";
import { beforeAll, describe, expect, it } from "vitest";
import { auth } from "@/lib/auth";
import { createUser, invite, passwordError } from "@/lib/users";
import { db } from "@/db";
import { email as outbox, verification } from "@/db/schema";

const PASSWORD = "Pulsar-Test-2026!";
let ipSuffix = 1;

/** Minimal browser: keeps cookies and talks to the real auth HTTP handler. */
function client() {
  const jar = new Map<string, string>();
  const ip = `10.0.0.${ipSuffix++}`;
  return async (path: string, body?: unknown) => {
    const res = await auth.handler(
      new Request(`http://localhost:3100/api/auth${path}`, {
        method: body === undefined ? "GET" : "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:3100",
          "x-forwarded-for": ip,
          cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    );
    for (const c of res.headers.getSetCookie()) {
      const [name, value] = c.split(";")[0].split(/=(.*)/);
      if (value) jar.set(name, value);
      else jar.delete(name);
    }
    return { status: res.status, body: await res.json().catch(() => null) };
  };
}

const code = (totpURI: string) => (URI.parse(totpURI) as TOTP).generate();

async function enrolled(email: string) {
  await createUser({ email, name: "Test USER", roles: ["CO"], password: PASSWORD });
  const call = client();
  await call("/sign-in/email", { email, password: PASSWORD });
  const enabled = await call("/two-factor/enable", { password: PASSWORD });
  const { totpURI, backupCodes } = enabled.body as { totpURI: string; backupCodes: string[] };
  const verified = await call("/two-factor/verify-totp", { code: code(totpURI) });
  expect(verified.status).toBe(200);
  return { call, totpURI, backupCodes };
}

describe("password policy (UC-01)", () => {
  it("requires 12 characters, an uppercase, a digit and a special character", () => {
    expect(passwordError("Court-1!")).toBeTruthy();
    expect(passwordError("sans-majuscule-1")).toBeTruthy();
    expect(passwordError("Sans-Chiffre-ici")).toBeTruthy();
    expect(passwordError("SansSpecial12345")).toBeTruthy();
    expect(passwordError(PASSWORD)).toBeNull();
  });
});

describe("authentication (RG-SEC-01)", () => {
  let totpURI: string;
  let backupCodes: string[];
  beforeAll(async () => {
    ({ totpURI, backupCodes } = await enrolled("secu@celaneo.test"));
  });

  it("refuses public sign-up", async () => {
    const res = await client()("/sign-up/email", { email: "x@y.test", password: PASSWORD, name: "X" });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it("asks for a second factor after the password", async () => {
    const call = client();
    const signIn = await call("/sign-in/email", { email: "secu@celaneo.test", password: PASSWORD });
    expect(signIn.body.twoFactorRedirect).toBe(true);
    expect((await call("/get-session")).body).toBeNull();
    await call("/two-factor/verify-totp", { code: code(totpURI) });
    expect((await call("/get-session")).body.user.roles).toEqual(["CO"]);
  });

  it("accepts a backup code once", async () => {
    const attempt = async () => {
      const call = client();
      await call("/sign-in/email", { email: "secu@celaneo.test", password: PASSWORD });
      return (await call("/two-factor/verify-backup-code", { code: backupCodes[0] })).status;
    };
    expect(await attempt()).toBe(200);
    expect(await attempt()).toBeGreaterThanOrEqual(400);
  });

  it("lets nobody give themselves a role or reactivate themselves", async () => {
    const { call } = await enrolled("climb@celaneo.test");
    await call("/update-user", { roles: ["SA"] });
    await call("/update-user", { name: "Autre", active: true, roles: ["SA"] });
    expect((await call("/get-session")).body.user.roles).toEqual(["CO"]);
  });

  it("cannot be disabled", async () => {
    const { call } = await enrolled("nodisable@celaneo.test");
    expect((await call("/two-factor/disable", { password: PASSWORD })).status).toBe(404);
  });

  it("locks the account after 5 wrong codes, even for the right one (CA-002)", async () => {
    const account = await enrolled("lock@celaneo.test");
    for (let i = 0; i < 5; i++) {
      // A fresh sign-in each time: the lock is per account, not per challenge.
      const call = client();
      await call("/sign-in/email", { email: "lock@celaneo.test", password: PASSWORD });
      await call("/two-factor/verify-totp", { code: "000000" });
    }
    const call = client();
    await call("/sign-in/email", { email: "lock@celaneo.test", password: PASSWORD });
    const res = await call("/two-factor/verify-totp", { code: code(account.totpURI) });
    expect(res.status).toBe(429);
    expect(res.body.code).toBe("ACCOUNT_TEMPORARILY_LOCKED");
  });

  it("refuses a deactivated account", async () => {
    await createUser({ email: "gone@celaneo.test", name: "Gone", roles: ["CO"], password: PASSWORD, active: false });
    const res = await client()("/sign-in/email", { email: "gone@celaneo.test", password: PASSWORD });
    expect(res.status).toBe(403);
  });
});

const mailsTo = async (to: string) => (await db.select().from(outbox)).filter((m) => m.recipient === to);
const lastToken = async (to: string) => new URL((await mailsTo(to)).at(-1)!.link).searchParams.get("token")!;
const signInStatus = async (to: string, password: string) => (await client()("/sign-in/email", { email: to, password })).status;

describe("invitation and forgotten password (UC-01, F-001)", () => {
  it("lets the invited person choose a password once, within the policy", async () => {
    const user = await createUser({ email: "new@celaneo.test", name: "New", roles: ["CO"] });
    expect(await signInStatus("new@celaneo.test", PASSWORD)).toBe(401);
    await invite(user);
    const token = await lastToken("new@celaneo.test");
    const call = client();
    expect((await call("/reset-password", { token, newPassword: "trop-simple-mais-long" })).body.code).toBe("WEAK_PASSWORD");
    expect((await call("/reset-password", { token, newPassword: PASSWORD })).status).toBe(200);
    expect(await signInStatus("new@celaneo.test", PASSWORD)).toBe(200);
    expect((await call("/reset-password", { token, newPassword: PASSWORD })).status).toBe(400);
  });

  it("refuses an expired link", async () => {
    await invite(await createUser({ email: "late@celaneo.test", name: "Late", roles: ["CO"] }));
    const token = await lastToken("late@celaneo.test");
    await db.update(verification).set({ expiresAt: new Date(Date.now() - 1000) });
    expect((await client()("/reset-password", { token, newPassword: PASSWORD })).status).toBe(400);
  });

  it("answers the same for unknown or closed accounts, and sends nothing", async () => {
    await createUser({ email: "closed@celaneo.test", name: "Closed", roles: ["CO"], password: PASSWORD, active: false });
    const answers = [];
    for (const to of ["nobody@celaneo.test", "closed@celaneo.test"]) {
      answers.push(await client()("/request-password-reset", { email: to }));
      expect(await mailsTo(to)).toHaveLength(0);
    }
    expect(answers[0]).toEqual(answers[1]);
  });

  it("closes open sessions and still asks for the second factor", async () => {
    const { call, totpURI } = await enrolled("reset@celaneo.test");
    expect((await client()("/request-password-reset", { email: "reset@celaneo.test" })).status).toBe(200);
    const next = "Nouveau-Secret-2026!";
    await client()("/reset-password", { token: await lastToken("reset@celaneo.test"), newPassword: next });
    expect((await call("/get-session")).body).toBeNull();
    const again = client();
    expect((await again("/sign-in/email", { email: "reset@celaneo.test", password: next })).body.twoFactorRedirect).toBe(true);
    expect((await again("/two-factor/verify-totp", { code: code(totpURI) })).status).toBe(200);
  });
});
