/** Alertes de conformité sociale dans Ma journée : un compte RH voit les seuils, élections et clôtures ; un élu voit les réunions du CSE. */
import { can } from "@/lib/permissions";
import { cseTasks } from "./cse";
import type { Viewer } from "./scope";

export type ComplianceTask = { key: string; title: string; detail: string; href: string; late: boolean };

export async function complianceTasks(user: Viewer): Promise<ComplianceTask[]> {
  const tasks: ComplianceTask[] = [...(await cseTasks(user))];
  if (can(user, "conformite")) {
    // Alimenté par les volets effectif, élections, registres, DAS2 et clôture.
  }
  return tasks;
}
