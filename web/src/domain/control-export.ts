import { createHash } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { controlExport, user } from "@/db/schema";
import { csv } from "@/lib/csv";
import { readStored, storeArchive } from "@/lib/storage";
import { zip, type ZipFile } from "@/lib/zip";
import { audit } from "./audit";
import { companyDocuments } from "./company-documents";
import { today } from "./contracts";
import { das2Report } from "./das2";
import { listElections } from "./elections";
import { SEATS, STATUS_LABEL } from "./election-rules";
import { DomainError } from "./errors";
import { REGISTERS, registerTable, type RegisterKey } from "./registers";
import { assertActive, labelsOf } from "./referentials";
import { headcountReport } from "./staff";
import { STATE_LABEL } from "./staff-rules";

export const CONTROL_ITEMS = {
  effectif: "Effectif mensuel et seuils",
  personnel: REGISTERS.personnel,
  accidents: REGISTERS.accidents,
  delegues: REGISTERS.delegues,
  "mises-en-demeure": REGISTERS["mises-en-demeure"],
  das2: "État DAS2 de l’année",
  elections: "Élections du CSE (calendrier, candidatures, résultats) et procès-verbaux",
  pieces: "Pièces : documents réglementaires de la société en vigueur",
} as const;
export type ControlItem = keyof typeof CONTROL_ITEMS;

const encoder = new TextEncoder();
const text = (name: string, rows: (string | number)[][]): ZipFile => ({ name, data: encoder.encode(csv(rows)) });
const euros = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
const dec = (v: number) => String(v).replace(".", ",");

/** Type lisible d'une colonne, déduit de sa première valeur renseignée (dictionnaire des champs, RG-CONF-16). */
const kindOf = (rows: string[][], col: number) => {
  const v = rows.map((r) => String(r[col] ?? "")).find((x) => x !== "");
  return v === undefined ? "Texte" : /^\d{4}-\d{2}-\d{2}$/.test(v) ? "Date (AAAA-MM-JJ)" : /^-?\d+([,.]\d+)?$/.test(v) ? "Nombre" : "Texte";
};

/** Fichiers CSV d'un export, avec leurs lignes : source du dictionnaire. */
async function build(items: ControlItem[], year: number): Promise<{ files: ZipFile[]; tables: { name: string; head: string[]; rows: string[][] }[]; missing: string[] }> {
  const files: ZipFile[] = [];
  const tables: { name: string; head: string[]; rows: string[][] }[] = [];
  const missing: string[] = [];
  const add = (name: string, head: string[], rows: (string | number)[][]) => {
    const strings = rows.map((r) => r.map(String));
    tables.push({ name, head, rows: strings });
    files.push(text(name, [head, ...strings]));
  };
  for (const item of items) {
    if (item === "effectif") {
      const r = await headcountReport();
      add("effectif-mensuel.csv", ["Mois", "Effectif (ETP)", "Nature"], [...r.past.map((m) => [m.month, dec(m.value), "Réalisé"]), ...r.future.map((m) => [m.month, dec(m.value), "Prévu"])]);
      add("effectif-seuils.csv", ["Seuil", "Règle", "État", "Mois ou années consécutifs", "Depuis ou prévision", "Obligations"], r.thresholds.map((t) => [t.size, t.mode === "mois" ? "12 mois consécutifs" : "5 années consécutives", STATE_LABEL[t.state], t.streak, t.since ?? t.projectedMonth ?? "", t.obligations.join(" ; ")]));
    } else if (item === "personnel" || item === "accidents" || item === "delegues" || item === "mises-en-demeure") {
      const t = await registerTable(item as RegisterKey);
      add(`registre-${item}.csv`, t.head, t.rows);
    } else if (item === "das2") {
      const r = await das2Report(year);
      add(`das2-${year}.csv`, ["Bénéficiaire", "SIRET", "Règlements freelances (TTC)", "Autres versements (TTC)", "Total TTC", "Natures", "À déclarer"],
        r.lines.map((l) => [l.beneficiary, l.siret ?? "", euros(l.freelanceCents), euros(l.otherCents), euros(l.totalCents), l.natures.map(r.natureLabel).join(", "), l.declarable ? "Oui" : "Non"]));
    } else if (item === "elections") {
      const elections = await listElections();
      add("elections.csv", ["Intitulé", "Premier tour", "Second tour", "Statut", "Proclamation", "Fin des mandats"], elections.map((e) => [e.label, e.firstRoundOn, e.secondRoundOn ?? "", STATUS_LABEL[e.status], e.proclaimedOn ?? "", e.endOn ?? ""]));
      add("elections-candidatures.csv", ["Élection", "Candidat", "Collège", "Liste", "Résultat"], elections.flatMap((e) => e.candidates.map((c) => [e.label, c.name, c.college, c.listName, c.outcome ? SEATS[c.outcome as keyof typeof SEATS] : ""])));
      for (const e of elections) for (const s of e.steps.filter((s) => s.storedName)) {
        const data = await readStored(s.storedName!).catch(() => null);
        if (data) files.push({ name: `pieces/election-${e.id}-${s.kind}-${s.fileName}`, data: new Uint8Array(data) });
        else missing.push(`${s.label} (${e.label})`);
      }
    } else {
      for (const t of await companyDocuments()) if (t.current) {
        const data = await readStored(t.current.storedName).catch(() => null);
        if (data) files.push({ name: `pieces/${t.code}-${t.current.fileName}`, data: new Uint8Array(data) });
        else missing.push(`${t.label} (${t.current.fileName})`);
      }
    }
  }
  return { files, tables, missing };
}

export type ControlInput = { authority: string; reference: string; year: number; items: string[] };

/** Génère l'archive (CSV, dictionnaire, manifeste, pièces), la conserve et journalise l'export. */
export async function createControlExport(actorId: string, input: ControlInput) {
  await assertActive("notice_authority", input.authority, "Autorité inconnue.");
  const reference = input.reference.trim();
  if (!reference || reference.length > 120) throw new DomainError("La référence du courrier de contrôle est obligatoire (120 caractères au plus).");
  if (!Number.isInteger(input.year) || input.year < 2000 || input.year > Number(today().slice(0, 4))) throw new DomainError("Exercice invalide.");
  const items = [...new Set(input.items)];
  if (!items.length) throw new DomainError("Choisissez au moins un élément à exporter.");
  if (!items.every((i): i is ControlItem => i in CONTROL_ITEMS)) throw new DomainError("Élément inconnu.");
  const [authority, [requester]] = await Promise.all([labelsOf("notice_authority"), db.select().from(user).where(eq(user.id, actorId))]);
  const { files, tables, missing } = await build(items, input.year);
  const dictionary = text("dictionnaire.csv", [["Fichier", "Colonne", "Type"], ...tables.flatMap((t) => t.head.map((h, i) => [t.name, h, kindOf(t.rows, i)]))]);
  const manifestRows: (string | number)[][] = [
    ["Export de contrôle Pulsar", `Généré le ${today()}`, `Autorité : ${authority(input.authority)}`, `Référence : ${reference}`, `Exercice : ${input.year}`, `Demandé par : ${requester?.name ?? actorId}`],
    ["Fichier", "Octets", "SHA-256"],
    ...[...files, dictionary].map((f) => [f.name, f.data.length, createHash("sha256").update(f.data).digest("hex")]),
    ...missing.map((m) => [`Fichier introuvable : ${m}`, "", ""]),
  ];
  const archive = zip([text("manifeste.csv", manifestRows), dictionary, ...files]);
  const storedName = await storeArchive(archive);
  const [row] = await db.insert(controlExport).values({
    requestedBy: actorId, authority: input.authority, reference, year: input.year, items, fileCount: files.length + 2, sizeBytes: archive.length,
    sha256: createHash("sha256").update(archive).digest("hex"), storedName,
  }).returning();
  await audit(actorId, "control_export", `control_export:${row.id}`, { authority: input.authority, reference, items });
  return row;
}

export const listControlExports = () =>
  db.select({ e: controlExport, by: user.name }).from(controlExport).leftJoin(user, eq(user.id, controlExport.requestedBy)).orderBy(desc(controlExport.id)).then((rows) => rows.map((r) => ({ ...r.e, by: r.by ?? r.e.requestedBy })));

/** Téléchargement d'une archive conservée : journalisé aussi. */
export async function controlArchive(actorId: string, id: number) {
  const [row] = await db.select().from(controlExport).where(eq(controlExport.id, id));
  if (!row) return null;
  await audit(actorId, "control_download", `control_export:${id}`);
  return row;
}
