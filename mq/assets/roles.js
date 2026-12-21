/* Pulsar — rôles, personas, inventaire des écrans et menus par rôle (spécifications section 6 et 8). Source unique. */
window.PULSAR = window.PULSAR || {};

/* Inventaire des 74 écrans actifs, lot de maquette et fichier quand il existe */
PULSAR.SCREENS = {
  'E-01':['Connexion',0,'e-01-connexion.html'],'E-02':['Ma journée',0,'e-02-ma-journee.html'],'E-03':['Recherche globale',0,'e-03-recherche.html'],
  'E-04':['Centre d’alertes',0,'e-04-alertes.html'],'E-05':['Assistant IA',0,'e-05-assistant.html'],
  'E-70':['Mon espace',1,'e-70-mon-espace.html'],'E-71':['Onboarding',1,'e-71-onboarding.html'],'E-72':['Mon dossier',1,'e-72-mon-dossier.html'],'E-73':['Mes documents',1,'e-73-mes-documents.html'],'E-74':['Informations entreprise',1,'e-74-informations-entreprise.html'],'E-75':['Écrire au service administratif',1,'e-75-messages.html'],'E-30':['Mon CRA',1,'e-30-mon-cra.html'],'E-33':['Mes frais',1,'e-33-mes-frais.html'],
  'E-10':['Sociétés',2,'e-10-comptes.html'],'E-11':['Fiche société',2,'e-11-fiche-compte.html'],'E-12':['Fiche contact',2,'e-12-fiche-contact.html'],'E-13':['Pipeline',2,'e-13-pipeline.html'],'E-14':['Fiche affaire',2,'e-14-fiche-affaire.html'],'E-15':['RDV à qualifier',2,'e-15-rdv.html'],'E-104':['Forecast',2,'e-104-forecast.html'],'E-53':['Simulateur',2,'e-53-simulateur.html'],'E-82':['Portail partenaire SDR',2,'e-82-portail-partenaire.html'],
  'E-16':['Besoins ESN',3,'e-16-besoins.html'],'E-17':['Fiche besoin',3,'e-17-fiche-besoin.html'],'E-18':['CVthèque',3,'e-18-candidats.html'],'E-19':['Fiche candidat',3,'e-19-fiche-candidat.html'],'E-105':['Plan de recrutement',3,'e-105-plan-recrutement.html'],'E-83':['Lien candidat',3,'e-83-lien-candidat.html'],
  'E-20':['Contrats ESN',4,'e-20-pilotage-contractuel.html'],'E-21':['Fiche contrat',4,'e-21-fiche-contrat.html'],'E-22':['Formulaire contrat',4,'e-22-formulaire-contrat.html'],'E-23':['Formulaire avenant',4,'e-23-avenant.html'],'E-24':['Fournisseurs',4,'e-24-fournisseurs.html'],'E-25':['Planning ressources',4,'e-25-planning.html'],'E-26':['Ressources',4,'e-26-ressources.html'],'E-27':['Fiche ressource',4,'e-27-fiche-ressource.html'],'E-55':['Matériel',4,'e-55-materiel.html'],'E-98':['Incidents qualité',4,'e-98-incidents.html'],
  'E-31':['Tableau de bord CRA',5,'e-31-tableau-cra.html'],'E-32':['Astreintes',5,'e-32-astreintes.html'],'E-34':['Validation des frais',5,'e-34-validation-frais.html'],'E-35':['Titres-restaurant',5,'e-35-titres-restaurant.html'],'E-36':['Éléments variables de paie',5,'e-36-elements-variables.html'],'E-100':['Rectificatifs',5,'e-100-rectificatifs.html'],'E-76':['Messages salariés',5,'e-76-messages-salaries.html'],'E-81':['Portail freelance',5,'e-81-portail-freelance.html'],'E-103':['Échéances RH',5,'e-103-echeances-rh.html'],'E-106':['Dossiers d’alerte de charge',5,'e-106-alertes-charge.html'],
  'E-40':['Facturation du mois',6,'e-40-facturation.html'],'E-41':['Factures et encaissements',6,'e-41-factures.html'],'E-42':['Fournisseurs à payer',6,'e-42-fournisseurs-a-payer.html'],'E-51':['Trésorerie',6,'e-51-tresorerie.html'],'E-52':['Compte de résultat et budget',6,'e-52-resultat-budget.html'],
  'E-45':['Ma variable',7,'e-45-ma-variable.html'],'E-46':['Plans de variable',7,'e-46-plans-variable.html'],'E-47':['Primes à valider',7,'e-47-primes-a-valider.html'],'E-50':['Tableaux de bord',7,'e-50-tableaux-de-bord.html'],'E-101':['BU et organigramme',7,'e-101-organigramme.html'],
  'E-56':['Documents réglementaires',8,'e-56-documents-reglementaires.html'],'E-57':['Titres de séjour',8,'e-57-titres-sejour.html'],'E-58':['Effectif et obligations',8,'e-58-effectif.html'],'E-59':['Élections',8,'e-59-elections.html'],'E-60':['Espace CSE',8,'e-60-espace-cse.html'],'E-96':['Conformité',8,'e-96-conformite.html'],'E-97':['Export contrôle',8,'e-97-export-controle.html'],'E-99':['Registres obligatoires',8,'e-99-registres.html'],
  'E-90':['Réglages',9,'e-90-parametres.html'],'E-91':['Utilisateurs et rôles',9,'e-91-utilisateurs.html'],'E-92':['Connecteurs',9,'e-92-connecteurs.html'],'E-93':['Tâches automatiques',9,'e-93-taches.html'],'E-94':['Modèles',9,'e-94-modeles.html'],'E-95':['Journal d’audit',9,'e-95-journal-audit.html'],'E-61':['Journal des emails',9,'e-61-journal-emails.html'],'E-102':['Rôles et droits',9,'e-102-roles-droits.html'],
  'E-10C':['Créer une société',2,'e-10c-creer-compte.html'],'E-12C':['Créer un contact',2,'e-12c-creer-contact.html'],'E-14C':['Créer une affaire',2,'e-14c-creer-affaire.html'],
  'E-16C':['Créer un besoin',3,'e-16c-creer-besoin.html'],'E-18C':['Créer un candidat',3,'e-18c-creer-candidat.html'],'E-105C':['Créer un poste',3,'e-105c-creer-poste.html'],
  'E-36C':['Créer une règle de prime',5,'e-36c-creer-regle.html'],'E-46C':['Créer un plan de variable',7,'e-46c-creer-plan.html'],'E-91C':['Créer un utilisateur',9,'e-91c-creer-utilisateur.html'],
};
PULSAR.LOTS = [
  {n:0,t:'Fondations',s:'livré'},{n:1,t:'Espace salarié et onboarding',s:'livré'},{n:2,t:'Commerce et CRM',s:'livré'},{n:3,t:'Sourcing et Delivery',s:'livré'},{n:4,t:'Contrats, missions, ressources',s:'livré'},
  {n:5,t:'Fin de mois ADV et suivi des consultants',s:'livré'},{n:6,t:'Facturation et trésorerie',s:'livré'},{n:7,t:'Variable et pilotage',s:'livré'},{n:8,t:'Conformité',s:'livré'},{n:9,t:'Administration',s:'livré'}
];

/* Rôles (15 rôles avec interface ; le rôle Système n'a pas d'écran) */
PULSAR.ROLES = {
  SA:{nom:'Super administrateur',grp:'Interne',p:{n:'Nicolas ROLLAND',i:'NR',f:'Président',c:'violet'}},
  AD:{nom:'Administrateur (direction)',grp:'Interne',p:{n:'Mathieu DELIN',i:'MD',f:'Directeur général',c:'sky'}},
  DD:{nom:'Directeur du développement',grp:'Interne',p:{n:'Sébastien PARISE',i:'SP',f:'Directeur du développement',c:'amber'}},
  BU:{nom:'Responsable de BU',grp:'Interne',p:{n:'Sophie GIRAUD',i:'SG',f:'Business Unit Manager ESN',c:'teal'}},
  MGR:{nom:'Manager',grp:'Interne',p:{n:'Jessica VASSEUR',i:'JV',f:'Manager opérationnelle',c:'coral'}},
  CO:{nom:'Commercial',grp:'Interne',p:{n:'Selim BOUAILA',i:'SB',f:'Ingénieur d’affaires',c:'amber'}},
  SDR:{nom:'SDR',grp:'Interne',p:{n:'Lucas BERTRAND',i:'LB',f:'SDR',c:'sky'}},
  DL:{nom:'Delivery',grp:'Interne',p:{n:'Camille MAROIS',i:'CM',f:'Delivery',c:'violet'}},
  ADV:{nom:'ADV',grp:'Interne',p:{n:'Isabelle MARCHAL',i:'IM',f:'ADV et RH',c:'green'}},
  AV:{nom:'Avant-vente',grp:'Interne',p:{n:'Thomas LEMAIRE',i:'TL',f:'Expert data',c:'teal'}},
  SAL:{nom:'Salarié',grp:'Interne',p:{n:'Léa MOREAU',i:'LM',f:'Consultante Java',c:'green'}},
  CSE:{nom:'Élu CSE',grp:'Interne',p:{n:'Hugo PERRIN',i:'HP',f:'Consultant DevOps, élu CSE',c:'sky'}},
  FRL:{nom:'Freelance',grp:'Externe',p:{n:'Romain DUVAL',i:'RD',f:'Freelance · régie et Solution',c:'slate'}},
  FRLS:{nom:'Freelance (2ᵉ persona)',grp:'Externe',p:{n:'Mathieu LEFÈVRE',i:'ML',f:'Freelance · régie et Solution',c:'violet'}},
  PSDR:{nom:'Partenaire SDR',grp:'Externe',p:{n:'Pauline ROCHE (Axe Capital)',i:'PR',f:'Partenaire SDR',c:'slate'}},
  CAN:{nom:'Candidat',grp:'Externe',p:{n:'Candidat',i:'CA',f:'Lien sécurisé',c:'slate'}}
};
PULSAR.INTERNES = ['SA','AD','DD','BU','MGR','CO','SDR','DL','ADV','AV','SAL','CSE'];
PULSAR.PORTAILS = {FRL:['E-81','Portail freelance'],FRLS:['E-81','Portail freelance'],PSDR:['E-82','Portail partenaire SDR'],CAN:['E-83','Lien candidat']};

/* Groupes de menu : [clé, libellé, icône, [écrans]] */
PULSAR.MENU_GROUPS = {
  accueil:['Accueil','home',['E-02','E-04']],
  crm:['CRM','briefcase',['E-10','E-13','E-104','E-15','E-16','E-53']],
  sourcing:['Sourcing','users',['E-16','E-18','E-105']],
  missions:['Missions','file',['E-20','E-25','E-24','E-98']],
  ressources:['Ressources','id',['E-26','E-103','E-55','E-106']],
  activite:['Activité','calendar',['E-31','E-32','E-34','E-35','E-36','E-100','E-76']],
  finance:['Finance','euro',['E-40','E-41','E-42']],
  pilotage:['Pilotage','chart',['E-50','E-51','E-52','E-46','E-47','E-101']],
  conformite:['Conformité','shield',['E-56','E-57','E-58','E-59','E-96','E-99']],
  parametres:['Paramètres','settings',['E-90','E-91','E-102','E-101','E-92','E-93','E-94','E-95','E-61','E-97']],
  variable:['Ma variable','coins',['E-45']],
  moi:['Mon espace','user',['E-70','E-30','E-32','E-33','E-72','E-73','E-74','E-75']],
  cse:['Espace CSE','flag',['E-60']]
};
/* Menu par rôle (spécifications section 6) — surcharge éventuelle des écrans d'un groupe */
PULSAR.MENUS = {
  SA:['accueil','crm','sourcing','missions','ressources','activite','finance','pilotage','conformite','parametres','moi'],
  AD:['accueil','crm','missions','ressources','activite','finance','pilotage','conformite','parametres','moi'],
  DD:['accueil',['crm',['E-13','E-104','E-15','E-16','E-10']],['missions',['E-20']],['ressources',['E-26']],['equipe','Équipe','team',['E-101','E-105','E-50','E-34']],'variable',['simu','Simulateur','calc',['E-53']],'moi'],
  BU:['accueil',['crm',['E-13','E-104','E-15','E-16','E-10']],['missions',['E-20']],['ressources',['E-26']],['equipe','Équipe','team',['E-101','E-105','E-50','E-34']],'variable',['simu','Simulateur','calc',['E-53']],'moi'],
  CO:['accueil',['crm',['E-13','E-104','E-15','E-16','E-10']],['missions',['E-20']],['ressources',['E-26']],'variable',['simu','Simulateur','calc',['E-53']],['valid','Validation des frais','check',['E-34']],'moi'],
  DL:['accueil',['crm',['E-10']],'sourcing',['missions',['E-20']],['simu','Simulateur','calc',['E-53']],'moi'],
  ADV:['accueil','missions',['ressources',['E-26','E-103','E-55']],'activite','finance','conformite','moi'],
  MGR:['accueil',['consult','Mes consultants','users',['E-31','E-103','E-106']],['valid','Validation des frais','check',['E-34']],['pilotage',['E-50']],'moi'],
  SDR:['accueil',['crm',['E-15','E-10']],'variable','moi'],
  AV:['accueil',['crm',['E-13','E-10']],['sourcing',['E-18']],'moi'],
  SAL:['moi'],
  CSE:['moi','cse']
};
/* Raccourcis mobile : 4 entrées + Plus */
PULSAR.MOBILE = {
  CO:['E-02','E-13','E-15','E-45'],BU:['E-02','E-13','E-15','E-45'],DD:['E-02','E-13','E-15','E-45'],
  ADV:['E-02','E-31','E-34','E-04'],AD:['E-02','E-50','E-04','E-05'],SA:['E-02','E-04','E-92','E-91'],
  MGR:['E-02','E-31','E-34','E-04'],SDR:['E-02','E-15','E-45','E-04'],DL:['E-02','E-16','E-18','E-04'],
  AV:['E-02','E-13','E-18','E-04'],SAL:['E-70','E-30','E-33','E-72'],CSE:['E-70','E-30','E-33','E-60']
};
/* Rôles autorisés au bouton « Envoyer les documents réglementaires » */
PULSAR.DOCS_REG = ['SA','AD','ADV','CO','BU','DD'];
