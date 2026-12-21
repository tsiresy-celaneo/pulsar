/** Listes d'appels (D93, D108, D119, D125, D177). Module pur. */
export const OUTCOMES = {
  messagerie: { label: "Messagerie", again: true },
  non_joint: { label: "Non joint", again: true },
  interesse: { label: "Joint · intéressé", again: false },
  pas_maintenant: { label: "Joint · pas maintenant", again: false },
  mauvais_numero: { label: "Mauvais numéro", again: false },
  rdv: { label: "RDV pris", again: false },
} as const;
export type Outcome = keyof typeof OUTCOMES;

export const normalizePhone = (s: string) => s.replace(/[^\d+]/g, "").replace(/^\+33/, "0");

export type Row = { firstName: string; lastName: string; jobTitle: string; companyName: string; phone: string; email: string };

/** CSV « first_name;last_name;job_title;company;siret;phone;email » ; téléphone et société obligatoires. */
export function parseProspects(csv: string): { rows: Row[]; rejected: { line: number; reason: string }[] } {
  const lines = csv.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const header = (lines.shift() ?? "").split(/[;,]/).map((h) => h.trim().toLowerCase());
  const at = (cells: string[], name: string) => (cells[header.indexOf(name)] ?? "").trim().replace(/^"(.*)"$/, "$1");
  const separator = (csv.split("\n")[0].includes(";") ? ";" : ",");
  const rows: Row[] = [];
  const rejected: { line: number; reason: string }[] = [];
  const seen = new Set<string>();
  lines.forEach((line, i) => {
    const cells = line.split(separator);
    const phone = normalizePhone(at(cells, "phone"));
    const companyName = at(cells, "company");
    const reason = phone.length < 9 ? "pas de numéro de téléphone" : !companyName ? "pas de nom de société" : seen.has(phone) ? "doublon dans le fichier" : null;
    if (reason) return rejected.push({ line: i + 2, reason });
    seen.add(phone);
    rows.push({ firstName: at(cells, "first_name"), lastName: at(cells, "last_name"), jobTitle: at(cells, "job_title"), companyName, phone, email: at(cells, "email").toLowerCase() });
  });
  return { rows, rejected };
}

type Queued = { id: number; urgent: boolean; outcome: string | null; lastCallAt: Date | null };

const open = (p: Queued) => p.outcome === null || OUTCOMES[p.outcome as Outcome].again;

/** D119 : urgents d'abord, puis à rappeler (les plus anciens), puis les autres dans l'ordre d'import. */
export function queue<P extends Queued>(prospects: P[]): P[] {
  const rank = (p: P) => (p.urgent ? 0 : p.outcome ? 1 : 2);
  return prospects.filter(open).sort((a, b) => rank(a) - rank(b) || (a.lastCallAt?.getTime() ?? 0) - (b.lastCallAt?.getTime() ?? 0) || a.id - b.id);
}

export function listStatus(prospects: Queued[]) {
  if (prospects.every((p) => p.outcome === null)) return "Affectée";
  return prospects.some(open) ? "En cours" : "Terminée";
}
