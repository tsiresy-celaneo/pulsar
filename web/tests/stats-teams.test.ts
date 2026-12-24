import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { deal, need, user } from "@/db/schema";
import { createCompany, createContact } from "@/domain/companies";
import { setManager } from "@/domain/scope";
import { rangeOf } from "@/domain/stats-rules";
import { teamComparison } from "@/domain/stats-teams";
import { resetBusinessTables } from "./helpers";

const ad = { id: "ad", roles: ["AD"] };
const range = rangeOf("mois", "2026-11");

beforeAll(async () => {
  await resetBusinessTables();
  await db.insert(user).values([
    { id: "bu1", name: "Bea BU", email: "bea@t.test", roles: ["BU"] },
    { id: "co1", name: "Carl CO", email: "carl@t.test", roles: ["CO"] },
    { id: "co2", name: "Dan CO", email: "dan@t.test", roles: ["CO"] },
  ]).onConflictDoNothing();
  await setManager({ id: "a", roles: ["AD"] }, "co1", "bu1");
  await setManager({ id: "a", roles: ["AD"] }, "co2", "bu1");
  const companyId = (await createCompany("ad", { foreign: false, siren: "552100554" })).id;
  const contactId = (await createContact("ad", { companyId, firstName: "Claire", lastName: "Morvan" })).id;
  await db.insert(need).values({ title: "Java", companyId, contactId, ownerId: "co1", receivedAt: new Date("2026-11-05T09:00:00Z"), channel: "Salon", targetRate: 500, months: 6 });
  await db.insert(deal).values({ title: "Plateforme", companyId, contactId, ownerId: "co2", amount: 50_000, stage: "signe", signedOn: "2026-11-07" });
});

describe("comparaison d’équipes (D352, F-182)", () => {
  it("agrège par commercial et par BU, dans le périmètre", async () => {
    // Le compte `user` n'est pas remis à zéro entre fichiers : on cible nos identifiants.
    const byCo = await teamComparison(ad, range, "commercial");
    const co1 = byCo.find((r) => r.id === "co1")!;
    const co2 = byCo.find((r) => r.id === "co2")!;
    expect(co1).toMatchObject({ size: 1, needsReceived: 1, needsSigned: 0, solutionCents: 0 });
    expect(co2).toMatchObject({ needsReceived: 0, solutionCents: 5_000_000 });
    expect(byCo.indexOf(co2)).toBeLessThan(byCo.indexOf(co1)); // trié par CA Solution signé

    const byBu = await teamComparison(ad, range, "bu");
    expect(byBu.find((r) => r.id === "bu1")).toMatchObject({ size: 3, needsReceived: 1, solutionCents: 5_000_000 });
    // bu1 n'est pas une tête d'équipe « manager ».
    expect((await teamComparison(ad, range, "manager")).some((r) => r.id === "bu1")).toBe(false);
  });

  it("borne au périmètre du lecteur", async () => {
    // Un commercial sans équipe ne se compare qu'à lui-même.
    const self = await teamComparison({ id: "co1", roles: ["CO"] }, range, "commercial");
    expect(self.map((r) => r.id)).toEqual(["co1"]);
  });
});
