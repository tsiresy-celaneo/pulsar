import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { setting, settingHistory, user } from "@/db/schema";
import { audit } from "./audit";
import { LEVELS } from "./dunning-rules";
import { DomainError } from "./errors";
import { KM_RATE_CENTS } from "./expense-rules";
import { defaults, SETTING_BY_KEY } from "./setting-defs";

export type Settings = Record<string, number>;

/** Valeurs en vigueur : la base, avec repli sur la valeur par défaut du code. */
export async function getSettings(): Promise<Settings> {
  const out = defaults();
  for (const row of await db.select().from(setting)) if (SETTING_BY_KEY.has(row.key)) out[row.key] = row.value;
  return out;
}

export const kmRates = (s: Settings): Record<number, number> =>
  Object.fromEntries(Object.keys(KM_RATE_CENTS).map((p) => [Number(p), s[`expense.km_rate_${p}`]]));
export const hotelCapCents = (s: Settings) => Math.round(s["expense.hotel_cap"] * 100);
export const dunningLevels = (s: Settings) =>
  LEVELS.map((l) => ({ ...l, after: l.key === "rappel" ? -s["dunning.rappel"] : s[`dunning.${l.key}`] }));

/** Les paliers de relance doivent se suivre : niveau 1 < 2 < 3 < mise en demeure. */
function checkOrder(s: Settings) {
  const order = ["niveau_1", "niveau_2", "niveau_3", "mise_en_demeure"].map((k) => s[`dunning.${k}`]);
  if (order.some((v, i) => i > 0 && v <= order[i - 1])) throw new DomainError("Les relances doivent se suivre : niveau 1, niveau 2, niveau 3, puis mise en demeure.");
}

export async function setSetting(actorId: string, key: string, raw: string | number) {
  const def = SETTING_BY_KEY.get(key);
  if (!def) throw new DomainError("Paramètre inconnu.");
  const value = typeof raw === "number" ? raw : Number(raw.trim().replace(",", "."));
  if (typeof raw === "string" && !raw.trim()) throw new DomainError("La valeur est obligatoire.");
  if (!Number.isFinite(value)) throw new DomainError("La valeur doit être un nombre.");
  if (def.integer && !Number.isInteger(value)) throw new DomainError(`${def.label} : un nombre entier est attendu.`);
  if (value < def.min || value > def.max) throw new DomainError(`${def.label} : la valeur doit être comprise entre ${def.min} et ${def.max} ${def.unit}.`);
  const current = await getSettings();
  const old = current[key];
  if (old === value) return;
  checkOrder({ ...current, [key]: value });
  await db.transaction(async (tx) => {
    await tx.insert(setting).values({ key, value, updatedBy: actorId }).onConflictDoUpdate({ target: setting.key, set: { value, updatedBy: actorId, updatedAt: new Date() } });
    await tx.insert(settingHistory).values({ key, oldValue: old, newValue: value, changedBy: actorId });
  });
  await audit(actorId, "update", `setting:${key}`, { from: old, to: value });
}

export async function resetSetting(actorId: string, key: string) {
  const def = SETTING_BY_KEY.get(key);
  if (!def) throw new DomainError("Paramètre inconnu.");
  await setSetting(actorId, key, def.default);
}

export const settingHistoryEntries = (limit = 50) =>
  db.select({ id: settingHistory.id, key: settingHistory.key, oldValue: settingHistory.oldValue, newValue: settingHistory.newValue, at: settingHistory.changedAt, by: user.name })
    .from(settingHistory).leftJoin(user, eq(settingHistory.changedBy, user.id)).orderBy(desc(settingHistory.id)).limit(limit);
