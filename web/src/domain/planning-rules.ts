/** Planning des ressources (F-030). Module pur, mois "AAAA-MM". */
export type Mission = { client: string; startDate: string; endDate: string };

export const monthsFrom = (start: string, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(Number(start.slice(0, 4)), Number(start.slice(5, 7)) - 1 + i, 1));
    return d.toISOString().slice(0, 7);
  });

const monthStart = (m: string) => `${m}-01`;
const monthEnd = (m: string) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).toISOString().slice(0, 10);

/** Une mission couvre un mois si les périodes se recoupent ; « intercontrat » sinon. */
export function cellFor(missions: Mission[], month: string) {
  const hit = missions.find((m) => m.startDate <= monthEnd(month) && m.endDate >= monthStart(month));
  return hit ? { kind: "mission" as const, client: hit.client } : { kind: "intercontrat" as const };
}

/** Première date où la personne est libérée, si une mission court encore. */
export const freeFrom = (missions: Mission[], today: string) => {
  const ends = missions.filter((m) => m.endDate >= today).map((m) => m.endDate).sort();
  return ends.length ? ends.at(-1)! : null;
};
