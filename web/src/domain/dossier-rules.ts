/** Pièces du dossier salarié (RG-DOC-02, 04 ; RG-ETR-01). Module pur. */
export const PIECES = {
  identite: "Pièce d’identité",
  titre_sejour: "Titre de séjour",
  rib: "RIB",
  securite_sociale: "Attestation de sécurité sociale",
} as const;
export type Piece = keyof typeof PIECES;

/** UE, EEE et Suisse : pas d'autorisation de travail requise. */
const FREE = ["france", "allemagne", "autriche", "belgique", "bulgarie", "chypre", "croatie", "danemark", "espagne", "estonie", "finlande", "grèce", "hongrie", "irlande", "italie", "lettonie", "lituanie", "luxembourg", "malte", "pays-bas", "pologne", "portugal", "roumanie", "slovaquie", "slovénie", "suède", "tchéquie", "islande", "liechtenstein", "norvège", "suisse"];

export const needsPermit = (nationality: string) => !FREE.includes(nationality.trim().toLowerCase());

export const requiredPieces = (nationality: string): Piece[] =>
  (Object.keys(PIECES) as Piece[]).filter((p) => p !== "titre_sejour" || needsPermit(nationality));

export function dateError(issuedOn: string, expiresOn: string | null, today: string): string | null {
  if (!issuedOn || issuedOn > today) return "La date d’établissement ne peut pas être dans le futur.";
  if (expiresOn && expiresOn <= issuedOn) return "L’expiration doit suivre l’établissement.";
  if (expiresOn && expiresOn < today) return "Ce document est expiré.";
  return null;
}

export type Version = { type: string; status: string; expiresOn: string | null; id: number };

/** La dernière version validée est « en vigueur » ; seule elle compte. */
export const inForce = <V extends Version>(versions: V[], type: Piece) =>
  versions.filter((v) => v.type === type && v.status === "validee").sort((a, b) => b.id - a.id)[0];

/** Motifs d'incomplétude à la date `on` ; vide = dossier complet. */
export function missingPieces(versions: Version[], nationality: string, on: string): string[] {
  return requiredPieces(nationality).flatMap((type) => {
    const current = inForce(versions, type);
    if (!current) return [`${PIECES[type]} manquante ou non validée.`];
    if (current.expiresOn && current.expiresOn < on) return [`${PIECES[type]} expirée le ${current.expiresOn}.`];
    return [];
  });
}
