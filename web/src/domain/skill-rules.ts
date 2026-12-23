import { DomainError } from "./errors";

/** Niveaux d'une compétence, du plus faible au plus fort. */
export const LEVELS = [
  { value: 1, key: "debutant", label: "Débutant" },
  { value: 2, key: "intermediaire", label: "Intermédiaire" },
  { value: 3, key: "confirme", label: "Confirmé" },
  { value: 4, key: "expert", label: "Expert" },
] as const;

export const DEFAULT_LEVEL = 2;
export const levelLabel = (level: number) => LEVELS.find((l) => l.value === level)?.label ?? "—";

export type Skill = { tag: string; level: number };
export type Requirement = { tag: string; minLevel: number };

const norm = (tag: string) => tag.trim().toLowerCase();

/** Accepte « 3 », « confirme », « Confirmé » ; vide = niveau par défaut. */
export function parseLevel(raw: string | undefined): number {
  const value = (raw ?? "").trim().toLowerCase();
  if (!value) return DEFAULT_LEVEL;
  const found = LEVELS.find((l) => String(l.value) === value || l.key === value || l.label.toLowerCase() === value);
  if (!found) throw new DomainError(`Niveau inconnu : « ${raw?.trim()} ».`);
  return found.value;
}

/** « Java:expert, Spring, React:1 » → tags dédoublonnés (le dernier niveau saisi l'emporte). */
export function parseSkills(input: string | undefined): Skill[] {
  const byTag = new Map<string, Skill>();
  for (const part of (input ?? "").split(/[,\n;]/)) {
    const [name, level] = part.split(":");
    const tag = (name ?? "").trim().replace(/\s+/g, " ");
    if (!tag) continue;
    if (tag.length > 40) throw new DomainError("Un tag ne dépasse pas 40 caractères.");
    byTag.set(norm(tag), { tag, level: parseLevel(level) });
  }
  return [...byTag.values()];
}

export const formatSkills = (skills: Skill[]) => skills.map((s) => `${s.tag}:${LEVELS.find((l) => l.value === s.level)?.key ?? "intermediaire"}`).join(", ");

export type MatchLine = { tag: string; minLevel: number; level: number | null; status: "ok" | "partiel" | "manquant"; points: number; text: string };
export type Match = { score: number; lines: MatchLine[] };

/**
 * Score 0 à 10 d'un candidat face aux tags exigés d'un besoin.
 * Tag au niveau requis ou plus : 1 point ; tag présent mais trop faible : niveau / niveau requis (partiel) ; absent : 0.
 * Le score est la moyenne des points, ramenée sur 10 et arrondie au dixième. Sans tag exigé, il n'y a rien à évaluer.
 */
export function matchNeed(required: Requirement[], skills: Skill[]): Match | null {
  if (required.length === 0) return null;
  const owned = new Map(skills.map((s) => [norm(s.tag), s.level]));
  const lines = required.map((r): MatchLine => {
    const level = owned.get(norm(r.tag)) ?? null;
    if (level === null) return { ...r, level, status: "manquant", points: 0, text: `${r.tag} : absent (requis ${levelLabel(r.minLevel)})` };
    if (level >= r.minLevel) return { ...r, level, status: "ok", points: 1, text: `${r.tag} : ${levelLabel(level)} (requis ${levelLabel(r.minLevel)})` };
    return { ...r, level, status: "partiel", points: level / r.minLevel, text: `${r.tag} : ${levelLabel(level)}, insuffisant (requis ${levelLabel(r.minLevel)})` };
  });
  const total = lines.reduce((sum, l) => sum + l.points, 0);
  return { score: Math.round((total / lines.length) * 100) / 10, lines };
}

/** Filtre CVthèque : le candidat doit porter le tag (insensible à la casse) au niveau demandé au moins. */
export function hasSkill(skills: Skill[], tag: string, minLevel = 1) {
  const wanted = norm(tag);
  if (!wanted) return skills.some((s) => s.level >= minLevel) || minLevel <= 1;
  return skills.some((s) => norm(s.tag).includes(wanted) && s.level >= minLevel);
}

export const LINK_DAYS = 7;
export type LinkRow = { expiresAt: Date; usedAt: Date | null };

/** Un lien candidat sert une seule fois et expire au bout de 7 jours. */
export function linkState(link: LinkRow, at: Date): "valide" | "utilise" | "expire" {
  if (link.usedAt) return "utilise";
  if (at >= link.expiresAt) return "expire";
  return "valide";
}

export const LINK_REFUSAL = {
  utilise: "Ce lien a déjà été utilisé.",
  expire: "Ce lien a expiré : demandez-en un nouveau à votre interlocuteur CELANEO.",
} as const;
