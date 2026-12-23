import { beforeAll, describe, expect, it } from "vitest";
import { addMonths, depositError, expiryOf, standing } from "@/domain/company-document-rules";
import { companyDocumentAlerts, companyDocuments, depositCompanyDocument } from "@/domain/company-documents";
import { myDay } from "@/domain/my-day";
import { setSetting } from "@/domain/settings";
import { resetBusinessTables } from "./helpers";

const PDF = new TextEncoder().encode("%PDF-1.4 test");
const put = (type: string, extra: Partial<Parameters<typeof depositCompanyDocument>[1]> = {}) =>
  depositCompanyDocument("adv", { type, issuedOn: "2026-11-01", expiresOn: null, fileName: `${type}.pdf`, bytes: PDF, ...extra });

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
});

describe("company document rules", () => {
  it("computes the expiry from the type validity (RG-DOC-06)", () => {
    expect(expiryOf("kbis", "2026-10-30", null, 12)).toBe("2027-01-30");
    expect(expiryOf("fiscale", "2026-01-31", null, 12)).toBe("2027-01-31");
    expect(expiryOf("statuts", "2026-01-31", null, 12)).toBeNull();
    expect(expiryOf("rc_pro", "2026-01-01", "2026-12-31", 12)).toBe("2026-12-31");
    expect(addMonths("2026-11-30", 3)).toBe("2027-02-28");
  });
  it("is expired the day after the expiry, with a pre-alert window (RG-DOC-05, CA-122)", () => {
    expect(standing("2027-01-30", "2027-01-30", 15)).toBe("bientot");
    expect(standing("2027-01-30", "2027-01-31", 15)).toBe("perime");
    expect(standing("2027-01-30", "2026-12-01", 15)).toBe("valide");
    expect(standing(null, "2030-01-01", 15)).toBe("valide");
  });
  it("refuses future, inverted or already expired dates", () => {
    expect(depositError("2026-12-01", null, "2026-11-10")).toContain("futur");
    expect(depositError("2026-11-01", "2026-11-01", "2026-11-10")).toContain("suivre");
    expect(depositError("2026-01-01", "2026-06-01", "2026-11-10")).toContain("périmé");
    expect(depositError("2026-11-01", null, "2026-11-10")).toBeNull();
  });
});

describe("company documents", () => {
  it("keeps every version and uses the latest as the one in force (RG-DOC-07)", async () => {
    await put("kbis", { issuedOn: "2026-10-01" });
    const second = await put("kbis", { issuedOn: "2026-11-01" });
    const kbis = (await companyDocuments()).find((t) => t.code === "kbis")!;
    expect(kbis.current?.id).toBe(second.id);
    expect(kbis.current?.expiresOn).toBe("2027-02-01");
    expect(kbis.history).toHaveLength(1);
    expect((await companyDocuments()).find((t) => t.code === "statuts")!.current).toBeNull();
  });
  it("rejects unknown types, bad files and expired documents", async () => {
    await expect(put("inconnu")).rejects.toThrow("inconnu");
    await expect(put("statuts", { bytes: new TextEncoder().encode("<script>") })).rejects.toThrow("Formats");
    await expect(put("kbis", { issuedOn: "2026-01-01" })).rejects.toThrow("périmé");
  });
  it("alerts in My Day before expiry and after, for the back office only", async () => {
    expect(await companyDocumentAlerts()).toEqual([]);
    await put("urssaf", { issuedOn: "2026-08-15" }); // échéance 2026-11-15, dans 5 jours
    expect((await companyDocumentAlerts()).map((a) => a.standing)).toEqual(["bientot"]);
    const titles = async (roles: string[]) => (await myDay({ id: "x", roles })).tasks.map((t) => t.title);
    expect(await titles(["ADV"])).toEqual(["Document de la société bientôt périmé"]);
    expect(await titles(["SAL"])).toEqual([]);
    await setSetting("adv", "documents.alert_days", 2);
    expect(await companyDocumentAlerts()).toEqual([]);
  });
  it("serves files only to the roles allowed to see the screen", async () => {
    const row = (await companyDocuments()).find((t) => t.code === "kbis")!.current!;
    const call = (roles: string[]) => import("@/lib/http/routers/company-documents").then(async ({ companyDocumentsRouter }) => {
      const { Hono } = await import("hono");
      const host = new Hono().use("*", async (c, next) => { c.set("user" as never, { id: "x", roles } as never); await next(); }).route("/", companyDocumentsRouter);
      return host.request(`/${row.id}`);
    });
    expect((await call(["ADV"])).status).toBe(200);
    expect((await call(["SAL"])).status).toBe(404);
    expect((await call(["FRL"])).status).toBe(404);
  });
});
