import { describe, expect, it } from "vitest";
import { can, navFor, navGroups, roleChangeError } from "@/lib/permissions";

const as = (...roles: string[]) => ({ roles });

describe("permissions", () => {
  it("gives the super administrator everything (RG-SEC-03)", () => {
    expect(can(as("SA"), "cra-admin", "write")).toBe(true);
    expect(can(as("SA"), "facturation", "write")).toBe(true);
  });
  it("lets only the back office write contracts and billing", () => {
    expect(can(as("CO"), "contrats", "read")).toBe(true);
    expect(can(as("CO"), "contrats", "write")).toBe(false);
    expect(can(as("ADV"), "contrats", "write")).toBe(true);
    expect(can(as("CO"), "facturation", "read")).toBe(false);
  });
  it("gives an employee only their own CRA", () => {
    expect(navFor(as("SAL")).map((n) => n.href)).toEqual(["/", "/messages", "/mon-cra", "/mes-conges", "/mes-frais", "/mon-dossier", "/mon-onboarding"]);
  });
  it("cumulates roles", () => {
    expect(can(as("DL", "ADV"), "facturation", "read")).toBe(true);
    expect(can(as("DL", "ADV"), "candidats", "write")).toBe(true);
  });
  it("reserves settings and referentials to administrators", () => {
    expect(can(as("AD"), "parametres", "write")).toBe(true);
    expect(can(as("SA"), "parametres", "write")).toBe(true);
    expect(can(as("ADV"), "parametres", "read")).toBe(false);
    expect(can(as("CO", "DL", "BU"), "parametres", "read")).toBe(false);
  });
  it("reserves the connector screen to administrators (SA, AD)", () => {
    for (const role of ["SA", "AD"]) { expect(can(as(role), "integrations", "read")).toBe(true); expect(can(as(role), "integrations", "write")).toBe(true); }
    for (const role of ["DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE", "FRL"]) expect(can(as(role), "integrations", "read")).toBe(false);
    expect(navFor(as("AD")).some((n) => n.href === "/integrations")).toBe(true);
    expect(navFor(as("ADV")).some((n) => n.href === "/integrations")).toBe(false);
  });
  it("keeps social compliance to HR (AD, ADV) and opens the CSE space to elected members", () => {
    for (const role of ["AD", "ADV", "SA"]) expect(can(as(role), "conformite", "write")).toBe(true);
    for (const role of ["DD", "BU", "MGR", "CO", "DL", "SAL", "CSE", "FRL"]) expect(can(as(role), "conformite", "read")).toBe(false);
    expect(can(as("CSE"), "cse", "read")).toBe(true);
    expect(can(as("CSE"), "cse", "write")).toBe(false);
    expect(can(as("SAL"), "cse", "read")).toBe(false);
    expect(can(as("ADV"), "conformite-reouverture", "write")).toBe(false);
    expect(can(as("AD"), "conformite-reouverture", "write")).toBe(true);
  });
  it("gives an unknown or missing role nothing", () => {
    expect(can(as(), "societes", "read")).toBe(false);
    expect(can(as("XX"), "societes", "read")).toBe(false);
  });
});

describe("role assignment (RG-SEC-06, CA-298, CA-299)", () => {
  const target = (email: string, ...roles: string[]) => ({ email, roles });
  it("keeps the super administrator role for super administrators", () => {
    expect(roleChangeError(as("AD"), target("a@b.test", "CO"), ["SA"])).toBeTruthy();
    expect(roleChangeError(as("AD"), target("a@b.test", "SA"), ["CO"])).toBeTruthy();
    expect(roleChangeError(as("SA"), target("a@b.test", "CO"), ["SA"])).toBeNull();
  });
  it("protects the primary account", () => {
    expect(roleChangeError(as("SA"), target("admin-pulsar@celaneo.com", "SA"), ["CO"])).toBeTruthy();
  });
  it("refuses unknown roles and non administrators", () => {
    expect(roleChangeError(as("SA"), target("a@b.test"), ["XX"])).toBeTruthy();
    expect(roleChangeError(as("CO"), target("a@b.test"), ["CO"])).toBeTruthy();
  });
});

describe("navigation groups", () => {
  it("groups the entries and drops the empty groups", () => {
    expect(navGroups(as("SAL")).map((g) => g.group)).toEqual(["", "Mon espace"]);
    const admin = navGroups(as("SA")).map((g) => g.group);
    expect(admin).toEqual(["", "Commercial", "Missions", "RH", "Conformité", "Finance", "Pilotage", "Mon espace", "Administration"]);
    expect(navGroups(as("FRL")).flatMap((g) => g.items.map((i) => i.href))).toEqual(["/", "/mon-releve", "/mes-bons"]);
  });
});

describe("assistant right", () => {
  it("opens the assistant to internal accounts and never to freelances", () => {
    expect(can(as("SAL"), "assistant", "write")).toBe(true);
    expect(can(as("CO"), "assistant")).toBe(true);
    expect(can(as("FRL"), "assistant")).toBe(false);
  });
});
