import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { cseMeeting, user } from "@/db/schema";
import { createMeeting, cseTasks, depositMinutes, listMeetings, minutesFile, updateAgenda } from "@/domain/cse";
import { myDay } from "@/domain/my-day";
import { resetBusinessTables } from "./helpers";

const PDF = new TextEncoder().encode("%PDF-1.4 test");
const admin = "cse-ad";
const base = { kind: "ordinaire", place: "Salle Seine", agenda: "1. Orientations\n2. Questions diverses" };

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values({ id: admin, name: "CSE AD", email: "cse-ad@celaneo.test", roles: ["AD"] }).onConflictDoNothing();
});

describe("CSE meetings", () => {
  it("plans a meeting with an agenda and refuses past dates, empty agenda, unknown kind", async () => {
    await expect(createMeeting(admin, { ...base, heldOn: "2026-11-09" })).rejects.toThrow("à partir d’aujourd’hui");
    await expect(createMeeting(admin, { ...base, heldOn: "2026-11-20", agenda: "  " })).rejects.toThrow("ordre du jour");
    await expect(createMeeting(admin, { ...base, heldOn: "2026-11-20", kind: "autre" })).rejects.toThrow("Type");
    const m = await createMeeting(admin, { ...base, heldOn: "2026-11-20" });
    expect((await listMeetings()).map((x) => [x.id, x.state])).toEqual([[m.id, "a_venir"]]);
  });
  it("edits the agenda until the meeting day, not after", async () => {
    const [m] = await listMeetings();
    await updateAgenda(admin, m.id, "1. Budget");
    expect((await listMeetings())[0].agenda).toBe("1. Budget");
    const [past] = await db.insert(cseMeeting).values({ heldOn: "2026-10-01", kind: "ordinaire", place: "Salle Loire", agenda: "Ancien", createdBy: admin }).returning();
    await expect(updateAgenda(admin, past.id, "Trop tard")).rejects.toThrow("a eu lieu");
  });
  it("accepts minutes only once the meeting took place, keeps every version, checks the file", async () => {
    const [upcoming, past] = await listMeetings();
    await expect(depositMinutes(admin, upcoming.id, { name: "cr.pdf", bytes: PDF })).rejects.toThrow("pas encore eu lieu");
    expect(past.state).toBe("cr_a_deposer");
    await expect(depositMinutes(admin, past.id, { name: "cr.pdf", bytes: new TextEncoder().encode("<html>") })).rejects.toThrow("Formats");
    const v1 = await depositMinutes(admin, past.id, { name: "cr-v1.pdf", bytes: PDF });
    const v2 = await depositMinutes(admin, past.id, { name: "cr-v2.pdf", bytes: PDF });
    const after = (await listMeetings()).find((m) => m.id === past.id)!;
    expect(after.state).toBe("cr_depose");
    expect(after.minutes?.id).toBe(v2.id);
    expect(after.olderMinutes.map((x) => x.id)).toEqual([v1.id]);
    expect((await minutesFile(v1.id))?.fileName).toBe("cr-v1.pdf");
    expect(await minutesFile(999)).toBeNull();
  });
});

describe("CSE tasks in My Day", () => {
  it("shows the next meeting to elected members and HR, and the missing minutes to HR only", async () => {
    await db.insert(cseMeeting).values({ heldOn: "2026-11-05", kind: "ordinaire", place: "Salle Marne", agenda: "Sans CR", createdBy: admin });
    const titles = async (roles: string[]) => (await myDay({ id: "x", roles })).tasks.map((t) => t.title);
    expect(await titles(["CSE"])).toEqual(["Réunion du CSE le 2026-11-20"]);
    expect(await titles(["ADV"])).toEqual(["Compte rendu du CSE du 2026-11-05 à déposer", "Réunion du CSE le 2026-11-20"]);
    expect(await titles(["SAL"])).toEqual([]);
    expect(await cseTasks({ id: "x", roles: ["CO"] })).toEqual([]);
  });
});
