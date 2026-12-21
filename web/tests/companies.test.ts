import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog } from "@/db/schema";
import { createCompany, createContact } from "@/domain/companies";
import { resetBusinessTables } from "./helpers";

beforeAll(resetBusinessTables);

describe("companies (D402)", () => {
  it("creates a French company from the INSEE register", async () => {
    const c = await createCompany("u1", { foreign: false, siren: "552 100 554" });
    expect(c).toMatchObject({ name: "Banque Arcadia", siren: "552100554", country: "France" });
  });
  it("refuses a French company unknown to INSEE", async () => {
    await expect(createCompany("u1", { foreign: false, siren: "000000000" })).rejects.toThrow("introuvable");
    await expect(createCompany("u1", { foreign: true, name: "X", country: "France", foreignId: "1" })).rejects.toThrow("INSEE");
  });
  it("creates a foreign company with country and identifier", async () => {
    const c = await createCompany("u1", { foreign: true, name: "Acme GmbH", country: "Allemagne", foreignId: "DE123", domain: "Acme.de" });
    expect(c).toMatchObject({ siren: null, domain: "acme.de" });
  });
  it("detects duplicates on SIREN, name, identifier and domain", async () => {
    await expect(createCompany("u1", { foreign: false, siren: "552100554" })).rejects.toThrow("Doublon");
    const other = { foreign: true as const, country: "Suisse", foreignId: "CH-9" };
    await expect(createCompany("u1", { ...other, name: "ACME GMBH" })).rejects.toThrow("Doublon");
    await expect(createCompany("u1", { ...other, name: "Autre", country: "Allemagne", foreignId: "DE123" })).rejects.toThrow("Doublon");
    await expect(createCompany("u1", { ...other, name: "Autre", domain: "acme.de" })).rejects.toThrow("Doublon");
  });
  it("writes the audit trail", async () => {
    expect((await db.select().from(auditLog)).length).toBe(2);
  });
});

describe("contacts (D278)", () => {
  it("formats the name and keeps email and phone unique", async () => {
    const c = await createContact("u1", { companyId: 1, firstName: "claire", lastName: "morvan", email: "Claire@arcadia.test", phone: "06 11 22 33 44" });
    expect(c).toMatchObject({ firstName: "Claire", lastName: "MORVAN", email: "claire@arcadia.test", phone: "0611223344" });
    await expect(createContact("u1", { companyId: 1, firstName: "A", lastName: "B", email: "claire@arcadia.test" })).rejects.toThrow("MORVAN");
    await expect(createContact("u1", { companyId: 1, firstName: "A", lastName: "B", phone: "0611223344" })).rejects.toThrow("MORVAN");
  });
});
