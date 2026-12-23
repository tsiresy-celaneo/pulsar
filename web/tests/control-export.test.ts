import { readFile } from "node:fs/promises";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { auditLog, user } from "@/db/schema";
import { depositCompanyDocument } from "@/domain/company-documents";
import { controlArchive, createControlExport, listControlExports } from "@/domain/control-export";
import { recordNotice } from "@/domain/registers";
import { saveStaffRecord } from "@/domain/staff";
import { crc32, zip } from "@/lib/zip";
import { resetBusinessTables } from "./helpers";

/** Relit une archive « stored » : nom, octets, CRC vérifié. */
function unzip(bytes: Uint8Array) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = v.getUint16(bytes.length - 22 + 10, true);
  let at = v.getUint32(bytes.length - 22 + 16, true);
  const out = new Map<string, Uint8Array>();
  for (let i = 0; i < count; i++) {
    expect(v.getUint32(at, true)).toBe(0x02014b50);
    const crc = v.getUint32(at + 16, true), size = v.getUint32(at + 24, true), nameLen = v.getUint16(at + 28, true), local = v.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.slice(at + 46, at + 46 + nameLen));
    const data = bytes.slice(local + 30 + nameLen, local + 30 + nameLen + size);
    expect(crc32(data)).toBe(crc);
    out.set(name, data);
    at += 46 + nameLen;
  }
  return out;
}

describe("zip writer", () => {
  it("round-trips files with UTF-8 names and valid CRC, and an empty archive", () => {
    const files = [{ name: "a.csv", data: new TextEncoder().encode("é;1") }, { name: "pieces/Kbis é.pdf", data: new Uint8Array([1, 2, 3, 255]) }];
    const back = unzip(zip(files));
    expect([...back.keys()]).toEqual(["a.csv", "pieces/Kbis é.pdf"]);
    expect([...back.get("pieces/Kbis é.pdf")!]).toEqual([1, 2, 3, 255]);
    expect(unzip(zip([])).size).toBe(0);
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
});

const admin = "ctl-ad";
const PDF = new TextEncoder().encode("%PDF-1.4 kbis");
const base = { authority: "urssaf", reference: "Courrier URSSAF 2026-0042", year: 2026, items: ["personnel", "mises-en-demeure", "das2", "pieces", "effectif"] };

beforeAll(async () => {
  process.env.STORAGE_DIR = "test-results/storage";
  await resetBusinessTables();
  await db.insert(user).values([admin, "ctl-1"].map((id) => ({ id, name: id.toUpperCase(), email: `${id}@celaneo.test`, roles: id === admin ? ["AD"] : ["SAL"] }))).onConflictDoNothing();
  await saveStaffRecord(admin, { userId: "ctl-1", jobTitle: "Développeuse", contractType: "cdi", fte: 100, college: "etam", entryOn: "2025-01-01", exitOn: null });
  await recordNotice(admin, { authority: "urssaf", receivedOn: "2026-10-01", subject: "Cotisations", deadlineOn: "2026-12-01" });
  await depositCompanyDocument(admin, { type: "kbis", issuedOn: "2026-10-30", expiresOn: null, fileName: "kbis.pdf", bytes: PDF });
});

describe("control export", () => {
  it("bundles the requested registers, statements and documents, with dictionary and manifest, and journals it", async () => {
    const row = await createControlExport(admin, base);
    expect(row).toMatchObject({ authority: "urssaf", reference: "Courrier URSSAF 2026-0042", year: 2026 });
    const archive = new Uint8Array(await readFile(path.join(process.env.STORAGE_DIR!, row.storedName)));
    expect(row.sizeBytes).toBe(archive.length);
    const files = unzip(archive);
    expect([...files.keys()].sort()).toEqual(["das2-2026.csv", "dictionnaire.csv", "effectif-mensuel.csv", "effectif-seuils.csv", "manifeste.csv", "pieces/kbis-kbis.pdf", "registre-mises-en-demeure.csv", "registre-personnel.csv"]);
    const text = (name: string) => new TextDecoder().decode(files.get(name)!);
    expect(text("registre-personnel.csv")).toContain("CTL-1;Développeuse;CDI");
    expect(text("registre-mises-en-demeure.csv")).toContain("URSSAF;Cotisations");
    expect(text("manifeste.csv")).toContain("Référence : Courrier URSSAF 2026-0042");
    expect(text("manifeste.csv")).toContain("pieces/kbis-kbis.pdf;13;");
    expect(text("dictionnaire.csv")).toContain("registre-personnel.csv;Entrée;Date (AAAA-MM-JJ)");
    expect(text("dictionnaire.csv")).toContain("registre-personnel.csv;Quotité (%);Nombre");
    expect([...files.get("pieces/kbis-kbis.pdf")!]).toEqual([...PDF]);
    expect((await listControlExports()).map((e) => [e.id, e.by, e.fileCount])).toEqual([[row.id, "CTL-AD", 8]]);
    expect((await db.select().from(auditLog)).some((a) => a.object === `control_export:${row.id}` && a.action === "control_export")).toBe(true);
  });
  it("journals every download and answers null for an unknown export", async () => {
    const [{ id }] = await listControlExports();
    expect((await controlArchive(admin, id))?.id).toBe(id);
    expect((await db.select().from(auditLog)).filter((a) => a.action === "control_download")).toHaveLength(1);
    expect(await controlArchive(admin, 999)).toBeNull();
  });
  it("refuses an unknown authority, a missing reference, no item, an unknown item and a bad year", async () => {
    await expect(createControlExport(admin, { ...base, authority: "x" })).rejects.toThrow("Autorité");
    await expect(createControlExport(admin, { ...base, reference: "  " })).rejects.toThrow("référence");
    await expect(createControlExport(admin, { ...base, items: [] })).rejects.toThrow("au moins un");
    await expect(createControlExport(admin, { ...base, items: ["salaires"] })).rejects.toThrow("inconnu");
    await expect(createControlExport(admin, { ...base, year: 2099 })).rejects.toThrow("Exercice");
    expect(await listControlExports()).toHaveLength(1);
  });
});
