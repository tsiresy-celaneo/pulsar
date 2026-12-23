import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cseMeeting, cseMinutes } from "@/db/schema";
import { can } from "@/lib/permissions";
import { storeFile } from "@/lib/storage";
import { audit } from "./audit";
import { today } from "./contracts";
import { daysBetween } from "./dunning-rules";
import { DomainError } from "./errors";
import type { Viewer } from "./scope";

export const MEETING_KINDS = { ordinaire: "Ordinaire", extraordinaire: "Extraordinaire" } as const;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function checkMeeting(input: { heldOn: string; kind?: string; place?: string; agenda: string }) {
  if (!DATE.test(input.heldOn)) throw new DomainError("La date de la réunion est obligatoire.");
  if (input.kind !== undefined && !(input.kind in MEETING_KINDS)) throw new DomainError("Type de réunion inconnu.");
  if (input.place !== undefined && (!input.place.trim() || input.place.length > 150)) throw new DomainError("Le lieu est obligatoire (150 caractères au plus).");
  if (!input.agenda.trim() || input.agenda.length > 5000) throw new DomainError("L’ordre du jour est obligatoire (5 000 caractères au plus).");
}

export async function createMeeting(actorId: string, input: { heldOn: string; kind: string; place: string; agenda: string }) {
  checkMeeting(input);
  if (input.heldOn < today()) throw new DomainError("Une réunion se planifie à partir d’aujourd’hui.");
  const [created] = await db.insert(cseMeeting).values({ heldOn: input.heldOn, kind: input.kind, place: input.place.trim(), agenda: input.agenda.trim(), createdBy: actorId }).returning();
  await audit(actorId, "create", `cse_meeting:${created.id}`, { heldOn: created.heldOn });
  return created;
}

async function findMeeting(id: number) {
  const [row] = await db.select().from(cseMeeting).where(eq(cseMeeting.id, id));
  if (!row) throw new DomainError("Réunion introuvable.");
  return row;
}

/** L'ordre du jour se modifie jusqu'au jour de la réunion. */
export async function updateAgenda(actorId: string, id: number, agenda: string) {
  const meeting = await findMeeting(id);
  checkMeeting({ heldOn: meeting.heldOn, agenda });
  if (meeting.heldOn < today()) throw new DomainError("La réunion a eu lieu : l’ordre du jour ne se modifie plus.");
  await db.update(cseMeeting).set({ agenda: agenda.trim() }).where(eq(cseMeeting.id, id));
  await audit(actorId, "agenda", `cse_meeting:${id}`);
}

export async function depositMinutes(actorId: string, meetingId: number, file: { name: string; bytes: Uint8Array }) {
  const meeting = await findMeeting(meetingId);
  if (meeting.heldOn > today()) throw new DomainError("La réunion n’a pas encore eu lieu.");
  const storedName = await storeFile(file.bytes);
  const [row] = await db.insert(cseMinutes).values({ meetingId, fileName: file.name.slice(0, 200), storedName, uploadedBy: actorId }).returning();
  await audit(actorId, "deposit", `cse_minutes:${row.id}`, { meetingId });
  return row;
}

export type MeetingState = "a_venir" | "cr_a_deposer" | "cr_depose";
export const MEETING_STATE_LABEL: Record<MeetingState, string> = { a_venir: "À venir", cr_a_deposer: "Compte rendu à déposer", cr_depose: "Compte rendu déposé" };

/** Réunions de la plus récente à la plus ancienne, avec leurs comptes rendus (le dernier en vigueur). */
export async function listMeetings(on = today()) {
  const [meetings, minutes] = await Promise.all([
    db.select().from(cseMeeting).orderBy(desc(cseMeeting.heldOn), desc(cseMeeting.id)),
    db.select().from(cseMinutes).orderBy(desc(cseMinutes.id)),
  ]);
  return meetings.map((m) => {
    const versions = minutes.filter((x) => x.meetingId === m.id);
    const state: MeetingState = m.heldOn > on ? "a_venir" : versions.length ? "cr_depose" : "cr_a_deposer";
    return { ...m, state, minutes: versions[0] ?? null, olderMinutes: versions.slice(1) };
  });
}

export async function minutesFile(id: number) {
  const [row] = await db.select().from(cseMinutes).where(eq(cseMinutes.id, id));
  return row ?? null;
}

/** Ma journée : un élu voit les réunions des 14 prochains jours ; la RH voit aussi les comptes rendus à déposer. */
export async function cseTasks(user: Viewer, on = today()) {
  if (!can(user, "cse")) return [];
  const tasks: { key: string; title: string; detail: string; href: string; late: boolean }[] = [];
  const meetings = (await listMeetings(on)).sort((a, b) => a.heldOn.localeCompare(b.heldOn));
  for (const m of meetings.filter((m) => m.state === "a_venir" && daysBetween(on, m.heldOn) <= 14)) {
    tasks.push({ key: `cse-${m.id}`, title: `Réunion du CSE le ${m.heldOn}`, detail: `${m.place} · ${m.agenda.split("\n")[0]}`, href: "/cse", late: false });
  }
  if (can(user, "cse", "write")) {
    for (const m of meetings.filter((m) => m.state === "cr_a_deposer")) tasks.push({ key: `cse-cr-${m.id}`, title: `Compte rendu du CSE du ${m.heldOn} à déposer`, detail: m.place, href: "/cse", late: true });
  }
  return tasks;
}
