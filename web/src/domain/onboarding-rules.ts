/** Onboarding d'un nouveau salarié : checklist de 15 étapes (F-140, UC-03). Module pur. */
import { missingPieces, PIECES, requiredPieces, inForce, type Piece, type Version } from "./dossier-rules";

export const STEP_COUNT = 15;
export const OWNERS = { rh: "RH", manager: "Manager", it: "IT", salarie: "Salarié" } as const;
export type Owner = keyof typeof OWNERS;

/** Une étape peut dépendre du dossier salarié : une pièce validée, ou le dossier complet. */
export const LINKS = { ...PIECES, dossier: "Dossier complet" } as const;
export type Link = keyof typeof LINKS;

export type StepDef = { label: string; owner: Owner; offset: number; blocking: boolean; link: Link | null };

/** Valeurs par défaut de la checklist ; l'échéance (`offset`) est en jours par rapport à la date d'arrivée. */
export const DEFAULT_STEPS: StepDef[] = [
  { label: "Créer le compte Pulsar et envoyer l’invitation", owner: "rh", offset: -7, blocking: false, link: null },
  { label: "Préparer le contrat de travail et la déclaration d’embauche", owner: "rh", offset: -5, blocking: true, link: null },
  { label: "Recevoir la pièce d’identité", owner: "salarie", offset: -3, blocking: true, link: "identite" },
  { label: "Vérifier le droit de travailler (titre de séjour hors UE)", owner: "rh", offset: -3, blocking: true, link: "titre_sejour" },
  { label: "Recevoir le RIB", owner: "salarie", offset: -3, blocking: true, link: "rib" },
  { label: "Recevoir l’attestation de sécurité sociale", owner: "salarie", offset: -3, blocking: true, link: "securite_sociale" },
  { label: "Lire le règlement intérieur et la charte", owner: "salarie", offset: 0, blocking: false, link: null },
  { label: "Commander et préparer le poste de travail", owner: "it", offset: -5, blocking: false, link: null },
  { label: "Créer les comptes et accès (email, outils)", owner: "it", offset: -2, blocking: true, link: null },
  { label: "Remettre le matériel", owner: "it", offset: 0, blocking: false, link: null },
  { label: "Accueillir et présenter l’équipe", owner: "manager", offset: 0, blocking: false, link: null },
  { label: "Présenter la mission, le client et le contexte", owner: "manager", offset: 1, blocking: false, link: null },
  { label: "Fixer les objectifs de la période d’essai", owner: "manager", offset: 7, blocking: false, link: null },
  { label: "Planifier la visite médicale", owner: "rh", offset: 15, blocking: false, link: null },
  { label: "Valider le dossier salarié complet", owner: "rh", offset: 5, blocking: true, link: "dossier" },
];

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type StepStatus = "a_faire" | "fait" | "ignoree";
export type StepState = { status: string; dueOn: string; blocking: boolean };

export const resolved = (s: { status: string }) => s.status === "fait" || s.status === "ignoree";

export function progress(steps: { status: string }[]) {
  const done = steps.filter(resolved).length;
  return { done, total: steps.length, percent: steps.length ? Math.round((done / steps.length) * 100) : 0 };
}

export const isLate = (s: StepState, today: string) => !resolved(s) && s.dueOn < today;

export type Status = "termine" | "bloque" | "retard" | "en_cours";
export const STATUS_LABEL: Record<Status, string> = { termine: "Terminé", bloque: "Bloqué", retard: "En retard", en_cours: "En cours" };

/** Bloqué : une étape bloquante est en retard. En retard : une autre étape l'est. Terminé : tout est traité. */
export function onboardingStatus(steps: StepState[], today: string): Status {
  if (steps.length > 0 && steps.every(resolved)) return "termine";
  if (steps.some((s) => s.blocking && isLate(s, today))) return "bloque";
  if (steps.some((s) => isLate(s, today))) return "retard";
  return "en_cours";
}

/** Motif pour lequel une étape liée au dossier ne peut pas être clôturée, ou null. Une pièce non requise (titre de séjour pour un citoyen UE) est sans objet. */
export function linkError(link: string | null, versions: (Version & { id: number })[], nationality: string, today: string): string | null {
  if (!link) return null;
  if (link === "dossier") {
    const missing = missingPieces(versions, nationality, today);
    return missing.length ? `Dossier incomplet : ${missing[0]}` : null;
  }
  if (!(link in PIECES) || !requiredPieces(nationality).includes(link as Piece)) return null;
  const current = inForce(versions, link as Piece);
  if (!current) return `${PIECES[link as Piece]} manquante ou non validée dans le dossier.`;
  if (current.expiresOn && current.expiresOn < today) return `${PIECES[link as Piece]} expirée le ${current.expiresOn}.`;
  return null;
}

export function templateError(rows: StepDef[]): string | null {
  if (rows.length !== STEP_COUNT) return `La checklist compte exactement ${STEP_COUNT} étapes.`;
  for (const [i, r] of rows.entries()) {
    const n = i + 1;
    if (!r.label.trim()) return `Étape ${n} : l’intitulé est obligatoire.`;
    if (r.label.trim().length > 120) return `Étape ${n} : intitulé trop long (120 caractères maximum).`;
    if (!(r.owner in OWNERS)) return `Étape ${n} : responsable inconnu.`;
    if (!Number.isInteger(r.offset) || r.offset < -90 || r.offset > 90) return `Étape ${n} : l’échéance est un nombre entier de jours entre -90 et 90.`;
    if (r.link !== null && !(r.link in LINKS)) return `Étape ${n} : lien avec le dossier inconnu.`;
  }
  return null;
}
