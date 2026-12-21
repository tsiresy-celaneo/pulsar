import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { positioning } from "@/db/schema";
import { createCandidate, positionCandidate, setPositioningStatus } from "@/domain/candidates";
import { createCompany, createContact } from "@/domain/companies";
import { listNeeds } from "@/domain/need-list";
import { createNeed, loseNeed } from "@/domain/needs";
import { resetBusinessTables } from "./helpers";

let needId: number;
let first: number;
let second: number;

beforeAll(async () => {
  await resetBusinessTables();
  const companyId = (await createCompany("u", { foreign: false, siren: "552100554" })).id;
  const contactId = (await createContact("u", { companyId, firstName: "Claire", lastName: "Morvan", email: "claire@a.test" })).id;
  needId = (await createNeed("u", { title: "Java", companyId, contactId, receivedAt: new Date("2026-11-09T09:00:00Z"), channel: "Salon", targetRate: 600, months: 6, positions: 1 })).id;
  first = (await createCandidate("u", { firstName: "antoine", lastName: "morin", title: "Dev React", skills: "React, React, GraphQL" })).id;
  second = (await createCandidate("u", { firstName: "Manon", lastName: "Picard", title: "Dev Java" })).id;
});

describe("candidates", () => {
  it("keeps emails unique across contacts and candidates (D278)", async () => {
    await expect(createCandidate("u", { firstName: "X", lastName: "Y", title: "Dev", email: "CLAIRE@a.test" })).rejects.toThrow("existe déjà");
  });
});

describe("positioning", () => {
  it("blocks a double presentation (RG-CRM-03)", async () => {
    await positionCandidate("u", needId, first);
    await expect(positionCandidate("other", needId, first)).rejects.toThrow("déjà positionné");
  });
  it("moves the need stage with the best positioning and stops the clock", async () => {
    const row = await positionCandidate("u", needId, second);
    await setPositioningStatus("u", row.id, "entretien");
    const [need] = await listNeeds(needId);
    expect(need.stage).toBe("entretien");
    expect(need.delayHours).toBe(9); // du 9 à 10 h au 10 à 10 h
  });
  it("signs only a retained candidate, once per position", async () => {
    const rows = await db.select().from(positioning).orderBy(positioning.id);
    await expect(setPositioningStatus("u", rows[0].id, "signe")).rejects.toThrow("retenu");
    await setPositioningStatus("u", rows[0].id, "retenu");
    await setPositioningStatus("u", rows[0].id, "signe");
    await setPositioningStatus("u", rows[1].id, "retenu");
    await expect(setPositioningStatus("u", rows[1].id, "signe")).rejects.toThrow("pourvu");
    await expect(setPositioningStatus("u", rows[0].id, "perdu")).rejects.toThrow("ne change plus");
    expect((await listNeeds(needId))[0].stage).toBe("signe");
  });
  it("refuses a positioning on a lost need", async () => {
    await loseNeed("u", needId, "Prix");
    await expect(positionCandidate("u", needId, 999)).rejects.toThrow("plus ouvert");
  });
});
