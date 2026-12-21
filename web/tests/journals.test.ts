import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { email, twoFactor, user } from "@/db/schema";
import { resetSecondFactor } from "@/domain/accounts";
import { audit } from "@/domain/audit";
import { auditEntries, emailEntries } from "@/domain/journals";
import { eq } from "drizzle-orm";
import { resetBusinessTables } from "./helpers";

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values({ id: "tfa", name: "Tim TFA", email: "tim.tfa@celaneo.test", roles: ["CO"], twoFactorEnabled: true }).onConflictDoNothing();
  await db.insert(twoFactor).values({ id: "tf1", userId: "tfa", secret: "s", backupCodes: "b" }).onConflictDoNothing();
});

describe("second factor reset (UC-02)", () => {
  const sa = { id: "root", roles: ["SA"] };
  it("is for a super administrator, with a reason, never on oneself", async () => {
    await expect(resetSecondFactor({ id: "a", roles: ["AD"] }, "tfa", "perdu")).rejects.toThrow("Super");
    await expect(resetSecondFactor(sa, "tfa", " ")).rejects.toThrow("motif");
    await expect(resetSecondFactor(sa, "root", "perdu")).rejects.toThrow("autre");
  });
  it("removes the factor, warns the person and leaves a trace", async () => {
    await resetSecondFactor(sa, "tfa", "Téléphone perdu");
    expect((await db.select().from(user).where(eq(user.id, "tfa")))[0].twoFactorEnabled).toBe(false);
    expect(await db.select().from(twoFactor).where(eq(twoFactor.userId, "tfa"))).toHaveLength(0);
    expect((await db.select().from(email))[0].recipient).toBe("tim.tfa@celaneo.test");
  });
});

describe("journals", () => {
  it("searches the audit trail and never exposes email links", async () => {
    await audit("tfa", "create", "company:1");
    expect((await auditEntries("company")).map((e) => e.actor)).toEqual(["Tim TFA"]);
    expect(await auditEntries("%")).toEqual([]);
    expect(Object.keys((await emailEntries("tim"))[0]).sort()).toEqual(["at", "id", "recipient", "subject"]);
  });
});
