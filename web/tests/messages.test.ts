import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, user } from "@/db/schema";
import { createThread, listThreads, openThread, recipients, reply, unreadThreads } from "@/domain/messages";
import { myDay } from "@/domain/my-day";
import { resetBusinessTables, signedMission } from "./helpers";

const alice = { id: "msg-a", roles: ["CO"] };
const bob = { id: "msg-b", roles: ["SAL"] };
const carol = { id: "msg-c", roles: ["DL"] };
const admin = { id: "msg-ad", roles: ["AD"] };
const freelance = { id: "msg-f", roles: ["FRL"] };

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values([alice, bob, carol, admin, freelance].map((u) => ({ id: u.id, name: u.id.toUpperCase(), email: `${u.id}@celaneo.test`, roles: u.roles }))).onConflictDoNothing();
});

describe("internal messaging", () => {
  let threadId: number;
  it("creates a thread with its first message, visible to participants only", async () => {
    const t = await createThread(alice, { subject: "Point staffing", recipientIds: [bob.id, bob.id, alice.id], body: "Bonjour Bob" });
    threadId = t.id;
    expect((await listThreads(alice)).map((x) => x.subject)).toEqual(["Point staffing"]);
    expect((await listThreads(bob)).map((x) => x.subject)).toEqual(["Point staffing"]);
    expect((await openThread(alice, threadId)).participants).toHaveLength(2);
    // Ni un tiers, ni un administrateur, ni un fil inexistant : même refus.
    for (const outsider of [carol, admin]) {
      expect(await listThreads(outsider)).toEqual([]);
      await expect(openThread(outsider, threadId)).rejects.toThrow("Fil introuvable");
      await expect(reply(outsider, threadId, "Je m’invite")).rejects.toThrow("Fil introuvable");
    }
    await expect(openThread(bob, 9999)).rejects.toThrow("Fil introuvable");
  });
  it("tracks unread messages per participant and clears them on reading", async () => {
    expect((await listThreads(alice))[0].unread).toBe(0);
    expect((await listThreads(bob))[0].unread).toBe(1);
    expect((await myDay(bob)).tasks.map((t) => t.title)).toContain("1 message(s) non lu(s)");
    const opened = await openThread(bob, threadId);
    expect(opened.messages[0].unread).toBe(true);
    expect(await unreadThreads(bob)).toEqual([]);
    await reply(bob, threadId, "Salut Alice");
    expect((await unreadThreads(alice)).map((t) => t.unread)).toEqual([1]);
    expect(await unreadThreads(bob)).toEqual([]);
    expect((await myDay(alice)).tasks.map((t) => t.title)).toContain("1 message(s) non lu(s)");
    expect((await myDay(carol)).tasks.map((t) => t.title)).not.toContain("1 message(s) non lu(s)");
  });
  it("refuses empty, oversized or misdirected messages", async () => {
    await expect(createThread(alice, { subject: " ", recipientIds: [bob.id], body: "x" })).rejects.toThrow("sujet");
    await expect(createThread(alice, { subject: "s", recipientIds: [bob.id], body: "  " })).rejects.toThrow("vide");
    await expect(createThread(alice, { subject: "s", recipientIds: [alice.id], body: "x" })).rejects.toThrow("destinataire");
    await expect(createThread(alice, { subject: "s", recipientIds: [freelance.id], body: "x" })).rejects.toThrow("sans messagerie");
    await expect(createThread(alice, { subject: "s", recipientIds: ["inconnu"], body: "x" })).rejects.toThrow("inconnu");
    await expect(reply(bob, threadId, "x".repeat(5001))).rejects.toThrow("trop long");
    expect((await recipients(alice.id)).map((r) => r.id)).not.toContain(freelance.id);
  });
  it("links a thread to an entity the author can see, without leaking its title", async () => {
    const mission = await signedMission("Msg");
    const need = (await db.query.need.findFirst())!;
    await db.update((await import("@/db/schema")).need).set({ ownerId: "someone-else" });
    // Alice (commerciale hors périmètre) ne peut pas lier ce besoin ; l'administrateur oui.
    await expect(createThread(alice, { subject: "Besoin", recipientIds: [bob.id], body: "x", entityType: "besoin", entityId: need.id })).rejects.toThrow("périmètre");
    await expect(createThread(bob, { subject: "Besoin", recipientIds: [alice.id], body: "x", entityType: "besoin", entityId: need.id })).rejects.toThrow("lier");
    await expect(createThread(admin, { subject: "Inconnu", recipientIds: [bob.id], body: "x", entityType: "contrat", entityId: 99999 })).rejects.toThrow("périmètre");
    await expect(createThread(admin, { subject: "Type", recipientIds: [bob.id], body: "x", entityType: "autre", entityId: 1 })).rejects.toThrow("inconnu");
    const t = await createThread(admin, { subject: "Contrat à signer", recipientIds: [bob.id], body: "x", entityType: "contrat", entityId: mission.id });
    const link = (await openThread(bob, t.id)).link!;
    expect(link.href).toBe(`/contrats/${mission.id}`);
    expect(link.label).toBe(`Contrat ${mission.number}`);
    expect((await db.select().from(auditLog)).some((a) => a.object === `thread:${t.id}`)).toBe(true);
  });
});
