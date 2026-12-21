import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { company, contact } from "@/db/schema";
import { listStatus, parseProspects, queue } from "@/domain/call-rules";
import { addLead, archiveLead, assignLead, importList, listDetail, listLeads, listsFor, recordCall, setUrgent } from "@/domain/prospecting";
import { resetBusinessTables } from "./helpers";

const co = { id: "co-p", roles: ["CO"] };
const other = { id: "other", roles: ["SDR"] };
const CSV = `first_name;last_name;job_title;company;siret;phone;email
claire;morvan;DSI;Banque Arcadia;;06 11 22 33 44;claire@arcadia.test
marc;laurent;CTO;Groupe Hélios;;+33 6 55 66 77 88;
x;y;;;;06 00 00 00 00;
a;b;;Acme;;;
dup;dup;;Acme;;0611223344;`;

let listId: number;

beforeAll(resetBusinessTables);

describe("import (D93, D177)", () => {
  it("requires phone and company, and drops duplicates", () => {
    const { rows, rejected } = parseProspects(CSV);
    expect(rows.map((r) => r.phone)).toEqual(["0611223344", "0655667788"]);
    expect(rejected).toEqual([{ line: 4, reason: "pas de nom de société" }, { line: 5, reason: "pas de numéro de téléphone" }, { line: 6, reason: "doublon dans le fichier" }]);
  });
  it("lets a sales person assign only to themselves", async () => {
    await expect(importList(co, { name: "L", assigneeId: other.id, csv: CSV })).rejects.toThrow("vous-même");
    listId = (await importList(co, { name: "DSI", assigneeId: co.id, csv: CSV })).list.id;
    expect(await listsFor(other)).toEqual([]);
    expect(await listDetail(other, listId)).toBeNull();
  });
});

describe("calls", () => {
  it("serves urgent prospects first, then callbacks (D119)", async () => {
    const [claire, marc] = (await listDetail(co, listId))!.prospects;
    await setUrgent(co, marc.id, true);
    expect(queue((await listDetail(co, listId))!.prospects).map((p) => p.id)).toEqual([marc.id, claire.id]);
    await expect(recordCall(other, claire.id, "messagerie")).rejects.toThrow("périmètre");
  });
  it("creates the contact only after a real conversation (D165)", async () => {
    const [claire, marc] = (await listDetail(co, listId))!.prospects;
    await recordCall(co, claire.id, "messagerie");
    expect(await db.select().from(contact)).toHaveLength(0);
    expect(listStatus((await listDetail(co, listId))!.prospects)).toBe("En cours");
    await recordCall(co, claire.id, "interesse", "Veut un devis");
    await recordCall(co, marc.id, "mauvais_numero");
    expect(await db.select().from(contact)).toMatchObject([{ firstName: "Claire", lastName: "MORVAN", phone: "0611223344" }]);
    expect((await db.select().from(company))[0]).toMatchObject({ name: "Banque Arcadia", siren: null });
    expect(listStatus((await listDetail(co, listId))!.prospects)).toBe("Terminée");
  });
});

describe("leads (D94, D118, D184)", () => {
  const input = { firstName: "nina", lastName: "lead", companyName: "Acme", phone: "07 00 00 00 01", email: "", source: "Salon", message: "" };
  it("goes into a call list as urgent, or is archived", async () => {
    await expect(addLead("u", { ...input, phone: "" })).rejects.toThrow("téléphone ou un email");
    const first = await addLead("u", input);
    await expect(assignLead(other, first.id, listId)).rejects.toThrow("vos listes");
    await assignLead(co, first.id, listId);
    await expect(assignLead(co, first.id, listId)).rejects.toThrow("plus à traiter");
    expect(queue((await listDetail(co, listId))!.prospects)[0]).toMatchObject({ lastName: "LEAD", urgent: true });
    const second = await addLead("u", { ...input, phone: "07 00 00 00 02" });
    await archiveLead("u", second.id);
    expect((await listLeads()).map((l) => l.status)).toEqual(["archive", "traite"]);
  });
});
