/** Droits repris des « Rôles autorisés » de chaque écran de la maquette (mode Dév). */
export const ROLES = {
  SA: "Super administrateur",
  AD: "Administrateur",
  DD: "Directeur du développement",
  BU: "Responsable de BU",
  MGR: "Manager",
  CO: "Commercial",
  SDR: "SDR",
  DL: "Delivery",
  ADV: "ADV",
  AV: "Avant-vente",
  SAL: "Salarié",
  CSE: "Élu CSE",
  FRL: "Freelance",
  COS: "Commercial Solution",
  AVS: "Avant-vente Solution",
  DLS: "Delivery Solution",
} as const;
export type Role = keyof typeof ROLES;

type Level = "read" | "write";
type Rule = { read: Role[]; write: Role[] };

/** SA n'est pas listé : il a tout (RG-SEC-03). */
const RULES = {
  societes: {
    read: ["AD", "DD", "BU", "CO", "SDR", "DL", "AV", "COS", "AVS", "DLS"],
    write: ["AD", "DD", "BU", "CO", "SDR", "DL", "AV", "COS"],
  },
  besoins: { read: ["AD", "DD", "BU", "CO", "DL", "AV"], write: ["AD", "DD", "BU", "CO"] },
  candidats: { read: ["AD", "DD", "BU", "CO", "DL", "AV"], write: ["AD", "DD", "BU", "CO", "DL"] },
  contrats: { read: ["AD", "DD", "BU", "CO", "DL", "ADV"], write: ["AD", "ADV"] },
  avenants: { read: ["AD", "DD", "BU", "CO", "DL", "ADV"], write: ["AD", "ADV", "CO", "BU"] },
  "mon-cra": {
    read: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE"],
    write: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE"],
  },
  conges: { read: ["AD", "ADV", "CO", "MGR", "BU"], write: ["AD", "ADV", "CO", "MGR", "BU"] },
  frais: { read: ["AD", "DD", "ADV", "CO", "MGR", "BU"], write: ["AD", "DD", "ADV", "CO", "MGR", "BU"] },
  paie: { read: ["AD", "ADV"], write: ["AD", "ADV"] },
  portail: { read: ["FRL"], write: ["FRL"] },
  fournisseurs: { read: ["AD", "ADV"], write: ["AD", "ADV"] },
  journaux: { read: ["AD"], write: [] },
  marges: { read: ["AD", "DD", "BU", "CO"], write: [] },
  solution: { read: ["AD", "DD", "COS", "AVS", "DLS", "ADV"], write: ["AD", "DD", "COS"] },
  /** Jalons atteints, incidents et fiche contrat d'une affaire Solution. */
  "solution-suivi": { read: ["AD", "DD", "COS", "AVS", "DLS", "ADV"], write: ["AD", "DD", "COS", "DLS"] },
  /** Factures Pennylane des jalons : émission et encaissement. */
  "solution-facturation": { read: ["AD", "DD", "COS", "AVS", "DLS", "ADV"], write: ["AD", "ADV"] },
  prospection: { read: ["AD", "DD", "BU", "CO", "SDR", "COS"], write: ["AD", "DD", "BU", "CO", "SDR", "COS"] },
  /** Jeton personnel de l'extension Chrome (écran Mon compte). Chaque capture reste soumise aux droits de la fonctionnalité visée. */
  extension: { read: ["AD", "DD", "BU", "CO", "SDR", "COS"], write: ["AD", "DD", "BU", "CO", "SDR", "COS"] },
  "ma-variable": { read: ["AD", "DD", "BU", "CO", "SDR", "COS"], write: [] },
  "plans-variable": { read: ["AD"], write: ["AD"] },
  incidents: { read: ["AD", "DD", "BU", "CO", "DL", "ADV"], write: ["AD", "BU", "CO", "DL", "ADV"] },
  materiel: { read: ["AD", "ADV"], write: ["AD", "ADV"] },
  echeances: { read: ["AD", "ADV", "DL", "MGR"], write: ["AD", "ADV", "DL"] },
  planning: { read: ["AD", "DD", "BU", "CO", "DL", "ADV", "MGR"], write: [] },
  tresorerie: { read: ["AD"], write: [] },
  /** Compte de résultat prévisionnel et budget annuel : direction ; seul l'administrateur saisit. */
  budget: { read: ["AD", "DD"], write: ["AD"] },
  dossiers: { read: ["AD", "ADV"], write: ["AD", "ADV"] },
  "cra-admin": { read: ["AD", "DD", "BU", "ADV", "MGR"], write: ["AD", "ADV"] },
  facturation: { read: ["AD", "ADV"], write: ["AD", "ADV"] },
  utilisateurs: { read: ["AD"], write: ["AD"] },
  /** Écran de statistiques ; chaque indicateur reste soumis au droit de son domaine (marges, planning, besoins...). */
  statistiques: { read: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "COS"], write: [] },
  /** Objectifs annuels des indicateurs : fixés par la direction (F-106). */
  objectifs: { read: ["AD", "DD"], write: ["AD", "DD"] },
  /** Documents réglementaires de la société (E-56) : tous consultent, l'ADV et l'administrateur déposent. */
  "documents-societe": { read: ["AD", "ADV", "CO", "BU", "DL", "DD"], write: ["AD", "ADV"] },
  /** Messagerie interne : tout compte interne (pas le freelance) ; la visibilité d'un fil est celle de ses participants, jamais un rôle. */
  messagerie: {
    read: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE", "COS", "AVS", "DLS"],
    write: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE", "COS", "AVS", "DLS"],
  },
  /** Onboarding des nouveaux salariés : RH (AD, ADV) pilote ; un manager suit ses nouveaux arrivants ; le salarié voit le sien par « Mon onboarding ». */
  onboarding: { read: ["AD", "ADV", "MGR"], write: ["AD", "ADV"] },
  /** Conformité sociale (effectif, élections, registres, DAS2, clôture, export contrôle) : RH seulement (AD, ADV), pas de rôle dédié. */
  conformite: { read: ["AD", "ADV"], write: ["AD", "ADV"] },
  /** Réouverture d'une période clôturée : administrateur seulement. */
  "conformite-reouverture": { read: ["AD"], write: ["AD"] },
  /** Espace CSE : les élus (rôle CSE) lisent, la RH organise et dépose. */
  cse: { read: ["AD", "ADV", "CSE"], write: ["AD", "ADV"] },
  /** Assistant IA (E-05) : tout compte interne, jamais le freelance ni le candidat ; les réponses restent limitées aux droits et au périmètre de l'utilisateur. */
  assistant: {
    read: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE", "COS", "AVS", "DLS"],
    write: ["AD", "DD", "BU", "MGR", "CO", "SDR", "DL", "ADV", "AV", "SAL", "CSE", "COS", "AVS", "DLS"],
  },
  /** Connecteurs externes (PayFit, Pennylane, Gmail...) : état, test de connexion, interrupteur, journal des appels et renvois. Administrateurs seulement. */
  integrations: { read: ["AD"], write: ["AD"] },
  /** Référentiels et paramètres chiffrés : administrateurs seulement. */
  parametres: { read: ["AD"], write: ["AD"] },
} satisfies Record<string, Rule>;

export type Feature = keyof typeof RULES;
type WithRoles = { roles: readonly string[] };

export function can(user: WithRoles, feature: Feature, level: Level = "read") {
  const allowed: readonly string[] = RULES[feature][level];
  return (user.roles.includes("SA") && feature !== "portail") || user.roles.some((r) => allowed.includes(r));
}

type NavItem = { href: string; label: string; feature?: Feature };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: "", items: [{ href: "/", label: "Ma journée" }, { href: "/messages", label: "Messagerie", feature: "messagerie" }] },
  { group: "Commercial", items: [
    { href: "/societes", label: "Sociétés", feature: "societes" },
    { href: "/prospection", label: "Listes d’appels", feature: "prospection" },
    { href: "/leads", label: "Leads entrants", feature: "prospection" },
    { href: "/besoins", label: "Besoins ESN", feature: "besoins" },
    { href: "/forecast", label: "Forecast", feature: "marges" },
    { href: "/candidats", label: "CVthèque", feature: "candidats" },
    { href: "/solution", label: "Affaires Solution", feature: "solution" },
    { href: "/offres", label: "Catalogue d’offres", feature: "solution" },
  ] },
  { group: "Missions", items: [
    { href: "/contrats", label: "Contrats", feature: "contrats" },
    { href: "/planning", label: "Planning des ressources", feature: "planning" },
    { href: "/incidents", label: "Incidents qualité", feature: "incidents" },
  ] },
  { group: "RH", items: [
    { href: "/cra", label: "Tableau de bord CRA", feature: "cra-admin" },
    { href: "/conges", label: "Congés de l’équipe", feature: "conges" },
    { href: "/frais", label: "Validation des frais", feature: "frais" },
    { href: "/paie", label: "Éléments de paie", feature: "paie" },
    { href: "/dossiers", label: "Dossiers salariés", feature: "dossiers" },
    { href: "/onboarding", label: "Onboarding", feature: "onboarding" },
    { href: "/echeances", label: "Échéances RH", feature: "echeances" },
    { href: "/materiel", label: "Matériel", feature: "materiel" },
    { href: "/documents-societe", label: "Documents de la société", feature: "documents-societe" },
  ] },
  { group: "Conformité", items: [
    { href: "/conformite/effectif", label: "Effectif et seuils", feature: "conformite" },
    { href: "/conformite/elections", label: "Élections CSE", feature: "conformite" },
    { href: "/conformite/registres", label: "Registres", feature: "conformite" },
    { href: "/conformite/das2", label: "DAS2", feature: "conformite" },
    { href: "/conformite/cloture", label: "Clôtures", feature: "conformite" },
    { href: "/conformite/controle", label: "Export contrôle", feature: "conformite" },
    { href: "/cse", label: "Espace CSE", feature: "cse" },
  ] },
  { group: "Finance", items: [
    { href: "/facturation", label: "Facturation", feature: "facturation" },
    { href: "/factures", label: "Encaissements", feature: "facturation" },
    { href: "/fournisseurs", label: "Fournisseurs", feature: "fournisseurs" },
  ] },
  { group: "Pilotage", items: [
    { href: "/statistiques", label: "Statistiques", feature: "statistiques" },
    { href: "/marges", label: "Marges", feature: "marges" },
    { href: "/tresorerie", label: "Trésorerie", feature: "tresorerie" },
    { href: "/resultat-budget", label: "Résultat et budget", feature: "budget" },
    { href: "/plans-variable", label: "Plans et primes", feature: "plans-variable" },
  ] },
  { group: "Mon espace", items: [
    { href: "/mon-cra", label: "Mon CRA", feature: "mon-cra" },
    { href: "/mon-releve", label: "Mon relevé d’activité", feature: "portail" },
    { href: "/mes-bons", label: "Mes bons à facturer", feature: "portail" },
    { href: "/mes-conges", label: "Mes congés", feature: "mon-cra" },
    { href: "/mes-frais", label: "Mes frais", feature: "mon-cra" },
    { href: "/mon-dossier", label: "Mon dossier", feature: "mon-cra" },
    { href: "/mon-onboarding", label: "Mon onboarding", feature: "mon-cra" },
    { href: "/ma-variable", label: "Ma variable", feature: "ma-variable" },
    { href: "/mon-compte/extension", label: "Extension Chrome", feature: "extension" },
  ] },
  { group: "Administration", items: [
    { href: "/utilisateurs", label: "Utilisateurs", feature: "utilisateurs" },
    { href: "/parametres", label: "Paramètres", feature: "parametres" },
    { href: "/integrations", label: "Intégrations", feature: "integrations" },
    { href: "/audit", label: "Journal d’audit", feature: "journaux" },
    { href: "/emails", label: "Journal des emails", feature: "journaux" },
  ] },
];

export const navGroups = (user: WithRoles) =>
  NAV.map((g) => ({ group: g.group, items: g.items.filter((n) => !n.feature || can(user, n.feature)) })).filter((g) => g.items.length);
export const navFor = (user: WithRoles) => navGroups(user).flatMap((g) => g.items);

export const PRIMARY_ACCOUNT = "admin-pulsar@celaneo.com";

/** RG-SEC-06 : qui peut donner quels rôles. Retourne le motif du refus, ou null. */
export function roleChangeError(actor: WithRoles, target: WithRoles & { email: string }, next: string[]): string | null {
  if (!can(actor, "utilisateurs", "write")) return "Action réservée aux administrateurs.";
  if (next.some((r) => !(r in ROLES))) return "Rôle inconnu.";
  if (!actor.roles.includes("SA") && (next.includes("SA") || target.roles.includes("SA"))) {
    return "Seul un Super administrateur peut attribuer ou retirer ce rôle.";
  }
  if (target.email === PRIMARY_ACCOUNT && !next.includes("SA")) return "Compte primaire : rôle non retirable.";
  return null;
}
