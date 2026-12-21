/** Jours au format "AAAA-MM-JJ", mois au format "AAAA-MM". */
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

/** Dimanche de Pâques (algorithme de Meeus). */
function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return utc(y, Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
}

export function holidays(year: number): Set<string> {
  const e = easter(year).getTime();
  const after = (days: number) => iso(new Date(e + days * 86_400_000));
  const fixed = ["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25"].map((d) => `${year}-${d}`);
  return new Set([...fixed, after(1), after(39), after(50)]);
}

export function isBusinessDay(day: string) {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays(Number(day.slice(0, 4))).has(day);
}

export function monthDays(month: string): string[] {
  const [y, m] = month.split("-").map(Number);
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

export const businessDays = (month: string) => monthDays(month).filter(isBusinessDay);

/** Heures ouvrées (9 h - 18 h, heure de Paris : le serveur doit tourner avec TZ=Europe/Paris). */
export function businessHoursBetween(from: Date, to: Date): number {
  let ms = 0;
  for (const day = new Date(from.getFullYear(), from.getMonth(), from.getDate()); day < to; day.setDate(day.getDate() + 1)) {
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    if (!isBusinessDay(key)) continue;
    const open = new Date(day).setHours(9);
    const close = new Date(day).setHours(18);
    ms += Math.max(0, Math.min(close, to.getTime()) - Math.max(open, from.getTime()));
  }
  return ms / 3_600_000;
}
