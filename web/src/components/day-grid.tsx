import type { Days } from "@/domain/timesheet-rules";

const label = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", timeZone: "UTC" });
const OPTIONS: [number, string][] = [[1, "1 jour"], [0.5, "½ jour"], [0, "0"]];

/** Un choix par jour ouvré, pré-rempli ; les absences de paie sont imposées (RG-ACT-03). */
export function DayGrid({ expected, absences, days, readOnly }: { expected: string[]; absences: Days; days?: Days; readOnly?: boolean }) {
  return (
    <div className="col-span-full grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
      {expected.map((day) => {
        const off = absences[day] ?? 0;
        const max = 1 - off;
        const name = label.format(new Date(day));
        return (
          <label key={day} className={`grid gap-1 rounded-lg border p-2 ${off ? "bg-amber" : "bg-card"}`}>
            <span className="text-xs font-bold">{name}{off > 0 && <span className="text-amber-ink"> · {off === 1 ? "absent" : "½ absent"}</span>}</span>
            {max === 0 ? (
              <span aria-label={name}>0</span>
            ) : (
              <select name={`d:${day}`} aria-label={name} disabled={readOnly} defaultValue={days?.[day] ?? max} className="h-7 rounded-md border border-input bg-card px-1">
                {OPTIONS.filter(([v]) => v <= max).map(([v, text]) => <option key={v} value={v}>{text}</option>)}
              </select>
            )}
          </label>
        );
      })}
    </div>
  );
}

export const daysFromForm = (form: FormData): Days =>
  Object.fromEntries([...form].filter(([k]) => k.startsWith("d:")).map(([k, v]) => [k.slice(2), Number(v)]));
