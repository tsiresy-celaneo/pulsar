import { Banknote, BookOpen, Briefcase, Building2, CalendarCheck, CalendarDays, ChartColumn, ClipboardList, Clock, Coins, FileSignature, FolderCheck, FolderOpen, Gift, GanttChart, HandCoins, History, House, IdCard, Inbox, Landmark, Laptop, Layers, ListChecks, Mail, MessagesSquare, Palmtree, Percent, Phone, Plug, Puzzle, Receipt, ReceiptText, Scale, ScrollText, ShieldCheck, Settings2, SlidersHorizontal, Table2, TrendingUp, TriangleAlert, Truck, User, UserPlus, UsersRound, type LucideIcon } from "lucide-react";

/** Une icône par écran du menu (même trait et même taille partout). */
export const ICONS: Record<string, LucideIcon> = {
  "/": House, "/societes": Building2, "/prospection": Phone, "/leads": Inbox, "/besoins": Briefcase, "/forecast": TrendingUp,
  "/candidats": IdCard, "/solution": Layers, "/offres": BookOpen, "/contrats": FileSignature, "/incidents": TriangleAlert,
  "/cra": Table2, "/conges": CalendarDays, "/frais": ReceiptText, "/paie": Coins, "/dossiers": FolderCheck, "/echeances": Clock, "/materiel": Laptop, "/onboarding": UserPlus, "/mon-onboarding": ListChecks, "/messages": MessagesSquare, "/documents-societe": Landmark,
  "/facturation": Banknote, "/factures": HandCoins, "/fournisseurs": Truck, "/marges": Percent, "/statistiques": ChartColumn, "/planning": GanttChart, "/tresorerie": Landmark, "/resultat-budget": Scale, "/plans-variable": SlidersHorizontal,
  "/mon-cra": CalendarCheck, "/mon-releve": ClipboardList, "/mes-bons": ScrollText, "/mes-conges": Palmtree, "/mes-frais": Receipt,
  "/mon-dossier": FolderOpen, "/ma-variable": Gift, "/mon-compte/extension": Puzzle, "/utilisateurs": UsersRound, "/integrations": Plug, "/audit": History, "/emails": Mail,
  "/conformite/effectif": UsersRound, "/conformite/elections": Landmark, "/conformite/registres": ClipboardList, "/conformite/das2": Coins, "/conformite/cloture": CalendarCheck, "/conformite/controle": FolderCheck, "/cse": ShieldCheck,
  "/parametres": Settings2,
};

/** Icône de chaque groupe repliable du menu. */
export const GROUP_ICONS: Record<string, LucideIcon> = {
  Commercial: Briefcase, Missions: Layers, RH: IdCard, "Conformité": ShieldCheck, Finance: Coins, Pilotage: ChartColumn, "Mon espace": User, Administration: SlidersHorizontal,
};
