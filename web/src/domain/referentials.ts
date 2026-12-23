import { and, asc, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { refItem } from "@/db/schema";
import { audit } from "./audit";
import { DomainError } from "./errors";
import { LIST_BY_KEY } from "./referential-defs";

export type Item = { id: number | null; code: string; label: string; active: boolean };

const defOf = (list: string) => {
  const def = LIST_BY_KEY.get(list);
  if (!def) throw new DomainError("Référentiel inconnu.");
  return def;
};

/** Valeurs d'une liste, actives ou non ; sans ligne en base, les valeurs par défaut du code. */
export async function listItems(list: string): Promise<Item[]> {
  const def = defOf(list);
  const rows = await db.select().from(refItem).where(eq(refItem.list, list)).orderBy(asc(refItem.position), asc(refItem.id));
  return rows.length ? rows : def.defaults.map(([code, label]) => ({ id: null, code, label, active: true }));
}

/** Choix proposés dans un formulaire : les valeurs actives seulement. */
export async function options(list: string): Promise<[string, string][]> {
  return (await listItems(list)).filter((i) => i.active).map((i) => [i.code, i.label]);
}

/** Libellé d'un code, même désactivé (les anciens dossiers gardent leur valeur). */
export async function labelsOf(list: string): Promise<(code: string) => string> {
  const map = new Map((await listItems(list)).map((i) => [i.code, i.label]));
  return (code) => map.get(code) ?? code;
}

/** Refuse un code inconnu ou désactivé. */
export async function assertActive(list: string, code: string, message: string) {
  if (!(await listItems(list)).some((i) => i.active && i.code === code)) throw new DomainError(message);
}

/** À la première modification, les valeurs par défaut deviennent des lignes en base. */
async function ensureSeeded(list: string) {
  const def = defOf(list);
  const [{ n }] = await db.select({ n: max(refItem.position) }).from(refItem).where(eq(refItem.list, list));
  if (n !== null) return;
  await db.insert(refItem).values(def.defaults.map(([code, label], position) => ({ list, code, label, position }))).onConflictDoNothing();
}

const slug = (label: string) => label.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

export async function addItem(actorId: string, list: string, rawLabel: string) {
  const label = rawLabel.trim();
  if (!label) throw new DomainError("Le libellé est obligatoire.");
  if (label.length > 80) throw new DomainError("Le libellé est limité à 80 caractères.");
  const code = slug(label);
  if (!code) throw new DomainError("Le libellé doit contenir des lettres ou des chiffres.");
  const items = await listItems(list);
  if (items.some((i) => i.code === code || i.label.toLowerCase() === label.toLowerCase())) throw new DomainError("Cette valeur existe déjà.");
  await ensureSeeded(list);
  const [{ n }] = await db.select({ n: max(refItem.position) }).from(refItem).where(eq(refItem.list, list));
  const [created] = await db.insert(refItem).values({ list, code, label, position: (n ?? -1) + 1 }).returning();
  await audit(actorId, "create", `ref_item:${created.id}`, { list, label });
  return created;
}

/** Cible une valeur par liste et code : fonctionne aussi avant la première écriture en base. */
async function target(list: string, code: string) {
  defOf(list);
  await ensureSeeded(list);
  const [row] = await db.select().from(refItem).where(and(eq(refItem.list, list), eq(refItem.code, code)));
  if (!row) throw new DomainError("Valeur introuvable.");
  return row;
}

export async function renameItem(actorId: string, list: string, code: string, rawLabel: string) {
  const label = rawLabel.trim();
  if (!label || label.length > 80) throw new DomainError("Le libellé est obligatoire (80 caractères au plus).");
  const row = await target(list, code);
  const items = await listItems(list);
  if (items.some((i) => i.code !== code && i.label.toLowerCase() === label.toLowerCase())) throw new DomainError("Cette valeur existe déjà.");
  if (row.label === label) return;
  await db.update(refItem).set({ label }).where(eq(refItem.id, row.id));
  await audit(actorId, "rename", `ref_item:${row.id}`, { list, from: row.label, to: label });
}

export async function setItemActive(actorId: string, list: string, code: string, active: boolean) {
  const row = await target(list, code);
  if (row.active === active) return;
  if (!active && (await listItems(list)).filter((i) => i.active).length <= 1) throw new DomainError("Une liste doit garder au moins une valeur active.");
  await db.update(refItem).set({ active }).where(eq(refItem.id, row.id));
  await audit(actorId, active ? "enable" : "disable", `ref_item:${row.id}`, { list, label: row.label });
}
