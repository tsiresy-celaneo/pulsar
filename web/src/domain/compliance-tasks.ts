/** Alertes de conformité sociale dans Ma journée : un compte RH voit les seuils, élections et clôtures ; un élu voit les réunions du CSE. */
import { can } from "@/lib/permissions";
import { cseTasks } from "./cse";
import { das2Alerts } from "./das2";
import { registerAlerts } from "./registers";
import type { Viewer } from "./scope";

export type ComplianceTask = { key: string; title: string; detail: string; href: string; late: boolean };

export async function complianceTasks(user: Viewer): Promise<ComplianceTask[]> {
  const tasks: ComplianceTask[] = [...(await cseTasks(user))];
  if (can(user, "conformite")) {
    for (const a of await registerAlerts()) tasks.push({ ...a, href: "/conformite/registres" });
    for (const a of await das2Alerts()) tasks.push({ ...a, href: "/conformite/das2" });
  }
  return tasks;
}
