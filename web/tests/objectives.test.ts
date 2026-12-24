import { beforeAll, describe, expect, it } from "vitest";
import { attainment, getObjectives, setObjective } from "@/domain/objectives";
import { rangeOf } from "@/domain/stats-rules";
import { resetBusinessTables } from "./helpers";

const dd = { id: "dd", roles: ["DD"] };
const sal = { id: "sal", roles: ["SAL"] };

beforeAll(async () => { await resetBusinessTables(); });

describe("objectifs annuels (F-106, CA-235)", () => {
  it("réserve la saisie à la direction et valide l’entrée", async () => {
    await expect(setObjective(sal, "ca", 2026, 1000)).rejects.toThrow("direction");
    await expect(setObjective(dd, "inconnu", 2026, 1000)).rejects.toThrow("inconnu");
    await expect(setObjective(dd, "ca", 2026, -1)).rejects.toThrow("Objectif");
    await setObjective(dd, "appels", 2026, 1000);
    await setObjective(dd, "appels", 2026, 1200); // deuxième saisie : remplace
    expect((await getObjectives(2026)).filter((o) => o.metric === "appels").map((o) => o.target)).toEqual([1200]);
  });

  it("calcule le réalisé à date, le reste et le rythme hebdomadaire", async () => {
    const goals = await attainment(dd, rangeOf("annee", "2026-01"));
    const appels = goals.find((g) => g.key === "appels")!;
    expect(appels).toMatchObject({ target: 1200, realise: 0, remaining: 1200, pct: 0, tone: "bad" });
    expect(appels.weeklyRate).toBeGreaterThan(0);
  });
});
