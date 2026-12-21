/* Pulsar — jeu de données fictif unique, partagé par tous les écrans de la maquette.
   Personnes internes réelles = personas ; consultants, clients, montants = fictifs. */
window.PULSAR = window.PULSAR || {};
const ALL_INT = ['SA','AD','DD','BU','MGR','CO','SDR','DL','ADV','AV','SAL','CSE'];

PULSAR.DATES = {
  '10':{label:'Aujourd’hui · mardi 10 novembre 2026',court:'mar. 10 nov.',jour:'mardi 10 novembre'},
  '25':{label:'Le 25 · mercredi 25 novembre 2026',court:'mer. 25 nov.',jour:'mercredi 25 novembre'},
  '30':{label:'Dernier jour · lundi 30 novembre 2026',court:'lun. 30 nov.',jour:'lundi 30 novembre'}
};

/* Alertes (E-04) — g : crit | warn | info */
PULSAR.ALERTS = [
  {id:'AL-2611',g:'crit',dom:'Conformité',t:'Vigilance expirée : DUVAL CONSEIL',d:'Attestation URSSAF expirée le 6 novembre. Ne pas faire le virement tant qu’une attestation valide n’est pas déposée.',roles:['SA','AD','ADV'],e:'E-24',a:'Ouvrir le fournisseur',age:'4 j',st:'escaladee',esc:'Escaladée à Mathieu DELIN le 9 novembre (non traitée sous 3 jours)',rg:'RG-CONF-02'},
  {id:'AL-2618',g:'crit',dom:'Contrats',t:'Plafond de jours atteint à 92 % · CM-2026-0042',d:'Léa MOREAU chez Banque Arcadia : 184 jours consommés sur 200. Choisir entre un avenant et des congés à imposer.',roles:['SA','AD','ADV','CO','BU'],e:'E-21',a:'Arbitrer avenant ou congés',age:'2 h',st:'ouverte',rg:'RG-ACT-04'},
  {id:'AL-2609',g:'crit',dom:'Système',t:'Connecteur PayFit : jeton expiré',d:'Dernière synchronisation réussie il y a 27 h. Le contrôle automatique des CRA est suspendu.',roles:['SA','AD','ADV'],e:'E-92',a:'Reconnecter PayFit',age:'27 h',st:'prise',by:'Nicolas ROLLAND',rg:'RG-SEC-08',degrade:true},
  {id:'AL-2615',g:'warn',dom:'Sourcing',t:'Besoin sans CV depuis 52 h',d:'Développeur React senior · Groupe Hélios. Le délai cible de 48 h est dépassé.',roles:['SA','AD','DL','CO','BU','DD'],e:'E-17',a:'Positionner un candidat',age:'52 h',st:'ouverte',rg:'RG-CRM-02'},
  {id:'AL-2616',g:'warn',dom:'CRM',t:'RDV à qualifier depuis 31 h',d:'Assurances Méridien, RDV pris par Lucas BERTRAND le 9 novembre. Fiche de qualification attendue sous 48 h.',roles:['SA','AD','SDR','DD','BU'],e:'E-15',a:'Qualifier le RDV',age:'31 h',st:'ouverte',rg:'JOB-24'},
  {id:'AL-2612',g:'warn',dom:'Facturation',t:'Écart de rapprochement Pennylane',d:'Facture F-2026-0412 (Transports Ligériens) : 19 jours facturés contre 20 sur la pré-facture.',roles:['SA','AD','ADV'],e:'E-40',a:'Voir la pré-facture',age:'1 j',st:'ouverte',rg:'RG-FAC-01'},
  {id:'AL-2613',g:'warn',dom:'RH',t:'Fin de période d’essai le 18 novembre',d:'Émilie FONTAINE, consultante PMO. Décision de confirmation à prendre avant la date.',roles:['SA','AD','ADV','MGR','DL'],e:'E-103',a:'Traiter l’échéance',age:'8 j',st:'ouverte',rg:'RG-CTR-11'},
  {id:'AL-2617',g:'warn',dom:'Activité',t:'2 CRA d’octobre non soumis',d:'Paul GIRARD et Vincent CARON. Rappel J+4 envoyé, copie au manager opérationnel et à l’ADV.',roles:['SA','AD','ADV','MGR'],e:'E-31',a:'Relancer',age:'5 j',st:'ouverte',rg:'RG-CRA-03'},
  {id:'AL-2619',g:'info',dom:'Contrats',t:'Renouvellement à décider',d:'Mission de Hugo PERRIN chez Transports Ligériens, fin le 31 décembre.',roles:['SA','AD','CO','BU'],e:'E-21',a:'Décider le renouvellement',age:'3 j',st:'ouverte',rg:'RG-CTR-10'},
  {id:'AL-2620',g:'info',dom:'Paie',t:'Rectificatif paie à faire',d:'CRA d’octobre de Léa MOREAU corrigé (+2 jours) après la clôture de paie.',roles:['SA','ADV'],e:'E-100',a:'Ouvrir le rectificatif',age:'1 j',st:'ouverte',rg:'RG-RECT-01'},
  {id:'AL-2621',g:'info',dom:'Pilotage',t:'Effet ciseau salaire / TJM',d:'Paul GIRARD : la marge de sa mission est passée de 24 % à 17 % depuis son augmentation.',roles:['SA','AD','CO','BU'],e:'E-27',a:'Ouvrir la fiche ressource',age:'6 j',st:'resolue',rg:'RG-COUT-12'},
  {id:'AL-2622',g:'warn',dom:'Mon espace',t:'Votre CRA de novembre est à soumettre',d:'Date limite : lundi 30 novembre. 11,5 jours restent à saisir.',roles:['SAL','CSE'],e:'E-30',a:'Saisir mon CRA',age:'—',st:'ouverte',rg:'RG-CRA-03'},
  {id:'AL-2623',g:'info',dom:'Mon espace',t:'Votre pièce d’identité expire dans 20 jours',d:'Déposez la nouvelle version dans Mon dossier pour garder un dossier complet.',roles:['SAL','CSE'],e:'E-72',a:'Déposer une pièce',age:'2 j',st:'ouverte',rg:'RG-DOC-02'},
  {id:'AL-2624',g:'warn',dom:'CRM',t:'Contribution attendue : proposition Groupe Hélios',d:'Remise prévue le 14 novembre. Section architecture à compléter.',roles:['AV'],e:'E-14',a:'Ouvrir l’affaire',age:'1 j',st:'ouverte',rg:'RG-SEC-05'}
];
PULSAR.alertsFor = roles => PULSAR.ALERTS.filter(a => roles.includes('SA') ? true : a.roles.some(r => roles.includes(r)));

/* Recherche globale (E-03) — chaque objet porte les rôles qui peuvent le lire (RG-SEC-02) */
const R_CRM=['SA','AD','DD','BU','CO','SDR','DL','AV'], R_RES=['SA','AD','DD','BU','CO','DL','ADV','MGR'], R_FIN=['SA','AD','ADV','CO','BU','DD'], R_CTR=['SA','AD','DD','BU','CO','DL','ADV'];
PULSAR.INDEX = [
  {ty:'Ressources',t:'Léa MOREAU',s:'Consultante Java · en mission chez Banque Arcadia',e:'E-27',roles:R_RES.concat(['SAL'])},
  {ty:'Ressources',t:'Hugo PERRIN',s:'Consultant DevOps · Transports Ligériens',e:'E-27',roles:R_RES},
  {ty:'Ressources',t:'Paul GIRARD',s:'Consultant data · Groupe Hélios',e:'E-27',roles:R_RES},
  {ty:'Ressources',t:'Émilie FONTAINE',s:'Consultante PMO · période d’essai jusqu’au 18/11',e:'E-27',roles:R_RES},
  {ty:'Ressources',t:'Vincent CARON',s:'Consultant SAP · intercontrat depuis le 3 novembre',e:'E-27',roles:R_RES},
  {ty:'Ressources',t:'Romain DUVAL',s:'Freelance · DUVAL CONSEIL',e:'E-27',roles:R_RES},
  {ty:'Sociétés',t:'Banque Arcadia',s:'Client · 3 missions actives · CA 12 mois 486 k€',e:'E-11',roles:R_CRM},
  {ty:'Sociétés',t:'Groupe Hélios',s:'Client · 2 missions actives · CA 12 mois 312 k€',e:'E-11',roles:R_CRM},
  {ty:'Sociétés',t:'Transports Ligériens',s:'Client · 1 mission active',e:'E-11',roles:R_CRM},
  {ty:'Sociétés',t:'Assurances Méridien',s:'Prospect · RDV le 9 novembre',e:'E-11',roles:R_CRM.concat(['PSDR'])},
  {ty:'Sociétés',t:'Mutuelle des Hauts-de-Seine',s:'Prospect · aucune affaire',e:'E-11',roles:R_CRM},
  {ty:'Contacts',t:'Claire MORVAN',s:'DSI adjointe · Banque Arcadia',e:'E-12',roles:R_CRM},
  {ty:'Contacts',t:'Olivier MOREL',s:'Responsable achats IT · Groupe Hélios',e:'E-12',roles:R_CRM},
  {ty:'Contacts',t:'Sandrine MOREAU-LEROY',s:'Directrice de projets · Assurances Méridien',e:'E-12',roles:R_CRM},
  {ty:'Candidats',t:'Antoine MORIN',s:'Développeur React senior · disponible sous 1 mois',e:'E-19',roles:['SA','AD','DL','DD','BU','CO','AV']},
  {ty:'Candidats',t:'Juliette MOREAU',s:'Data engineer · consentement RGPD valide',e:'E-19',roles:['SA','AD','DL','DD','BU','CO','AV']},
  {ty:'Candidats',t:'Maxime BELLANGER',s:'Architecte cloud · à vérifier',e:'E-19',roles:['SA','AD','DL','DD','BU','CO','AV']},
  {ty:'Contrats',t:'CM-2026-0042',s:'Léa MOREAU · Banque Arcadia · Actif · plafond 92 %',e:'E-21',roles:R_CTR},
  {ty:'Contrats',t:'CM-2026-0038',s:'Hugo PERRIN · Transports Ligériens · Actif',e:'E-21',roles:R_CTR},
  {ty:'Contrats',t:'CM-2026-0051',s:'Paul GIRARD · Groupe Hélios · Actif',e:'E-21',roles:R_CTR},
  {ty:'Contrats',t:'CF-2026-0007',s:'Contrat fournisseur · DUVAL CONSEIL · vigilance expirée',e:'E-21',roles:['SA','AD','ADV']},
  {ty:'Factures',t:'F-2026-0412',s:'Transports Ligériens · 12 160 € HT · écart',e:'E-41',roles:R_FIN},
  {ty:'Factures',t:'F-2026-0409',s:'Banque Arcadia · 13 020 € HT · réglée',e:'E-41',roles:R_FIN},
  {ty:'Factures',t:'F-2026-0398',s:'Groupe Hélios · 14 960 € HT · relance niveau 2',e:'E-41',roles:R_FIN},
  {ty:'Documents',t:'Attestation URSSAF — CELANEO TECH',s:'Valide jusqu’au 31 janvier 2027 · v07',e:'E-56',roles:['SA','AD','ADV','CO','BU','DD']},
  {ty:'Documents',t:'Ordre de mission — CM-2026-0042',s:'Léa MOREAU · 2 janvier 2026 · v01',e:'E-21',roles:R_CTR.concat(['SAL'])},
  {ty:'Documents',t:'Règlement intérieur',s:'Version en vigueur du 1er septembre 2026',e:'E-74',roles:ALL_INT},
  {ty:'Documents',t:'Bulletin de paie — octobre 2026',s:'Léa MOREAU',e:'E-73',roles:['SA','AD','ADV','SAL']}
];

/* Ma journée (E-02) : contenu par rôle */
const T = (t,s,due,e,a,ico,tone)=>({t,s,due,e,a,ico,tone});
PULSAR.JOURNEE = {
  ADV:{
    phrase:'6 tâches aujourd’hui, dont 2 en retard. Le récapitulatif des éléments variables est attendu le 25.',
    taches:[
      T('Corriger 3 CRA d’octobre en anomalie','Écarts PayFit sur des jours d’absence','r:En retard','E-31','Traiter','calendar','coral'),
      T('Valider 4 pièces d’onboarding','Émilie FONTAINE · Alexandre DUPUIS','o:Aujourd’hui','E-27','Valider','file','amber'),
      T('Saisir le rectificatif paie de Léa MOREAU','+2 jours en octobre, paie clôturée','r:En retard','E-100','Ouvrir','refresh','coral'),
      T('Préparer l’avenant de renouvellement CM-2026-0038','Décidé « Renouvelé » par Selim BOUAILA','y:Dans 5 jours','E-21','Créer l’avenant','file','sky'),
      T('Répondre à 2 messages salariés','Changement de RIB, attestation employeur','o:Dans 1 jour','E-76','Répondre','mail','sky'),
      T('Vérifier la commande Edenred de décembre','Commande prévisionnelle prête le 25','g:Dans 15 jours','E-35','Vérifier','ticket','green')
    ],
    kpis:[
      ['CRA de novembre soumis','31','/ 45','+4 depuis hier','up','RG-CRA-07','Nombre de CRA au statut Soumis ou plus, sur le nombre de salariés productifs régie du mois.','Pulsar, CRA du mois',[12,14,18,20,22,25,26,27,29,30,31,31]],
      ['Pré-factures prêtes','18','','2 bloquées','flat','RG-FAC-01','Pré-factures générées à chaque CRA verrouillé, en attente de création de la facture dans Pennylane.','Pulsar, rapprochement Pennylane',[4,6,9,10,12,13,15,16,17,17,18,18]],
      ['Rectificatifs à faire','2','','dont 1 paie','down','RG-RECT-01','Corrections de CRA ou de relevés verrouillés qui touchent une paie ou des titres déjà clôturés.','Pulsar, liste E-100',[0,1,1,0,0,2,1,1,3,2,2,2]],
      ['Documents périmés','5','','3 pièces salariés · 2 vigilance','down','RG-DOC-02','Pièces dont la date d’expiration est dépassée (JOB-01, chaque nuit à 2 h).','Pulsar, pièces et vigilance',[2,3,3,4,2,3,4,4,5,6,5,5]]
    ],
    shortcuts:[['Tableau de bord CRA','E-31','calendar'],['Facturation du mois','E-40','euro'],['Éléments variables','E-36','coins'],['Messages salariés','E-76','mail']],
    periment:true
  },
  CO:{
    phrase:'2 RDV aujourd’hui et une décision de renouvellement à prendre. Votre pipeline pondéré progresse de 8 %.',
    taches:[
      T('Arbitrer avenant ou congés sur CM-2026-0042','Plafond atteint à 92 % · Banque Arcadia','r:Aujourd’hui','E-21','Arbitrer','alert','coral'),
      T('Décider le renouvellement de Hugo PERRIN','Fin de mission le 31 décembre','y:Dans 6 jours','E-21','Décider','refresh','amber'),
      T('Mettre à jour l’affaire Groupe Hélios après le RDV','Compte rendu Read AI rattaché','o:Dans 1 jour','E-14','Mettre à jour','briefcase','sky'),
      T('Relancer Olivier MOREL','Proposition envoyée il y a 8 jours','g:Dans 9 jours','E-12','Relancer','mail','green')
    ],
    rdv:[['10:00','Banque Arcadia','Point de mission avec Claire MORVAN','Brief prêt'],['15:30','Assurances Méridien','Découverte · RDV apporté par Lucas BERTRAND','Brief prêt']],
    kpis:[
      ['Pipeline pondéré','412','k€','+8 % sur 30 jours','up','E-13','Somme des montants des affaires ouvertes multipliés par leur probabilité d’étape.','Pulsar, affaires ouvertes',[300,310,320,335,340,352,361,370,380,392,401,412]],
      ['Missions actives','9','','dont 2 finissent sous 90 jours','flat','E-20','Contrats de mission au statut Actif dont vous êtes le commercial en charge à la date.','Pulsar, contrats',[7,7,8,8,8,9,9,9,8,9,9,9]],
      ['Marge moyenne de vos missions','23,4','%','−0,6 pt sur 3 mois','down','RG-COUT-06','Marge = CA − coût − tiers − frais, sur les missions dont vous êtes en charge, coût PayFit définitif.','Pulsar, calcul JOB-05',[25,24.8,24.6,24.5,24.2,24,23.9,23.8,23.7,23.5,23.4,23.4]],
      ['Variable acquise du trimestre','3 840','€','2 primes acquises ce mois-ci','up','RG-VAR-04','Primes acquises : prime à la signature acquise à la signature, commission de mission acquise quand la facture est totalement réglée.','Pulsar, primes commerciales',[600,900,1200,1500,1800,2100,2400,2700,3000,3200,3600,3840]]
    ],
    shortcuts:[['Pipeline','E-13','briefcase'],['Forecast','E-104','chart'],['Simulateur','E-53','calc'],['Ma variable','E-45','coins']]
  },
  AD:{
    phrase:'Le mois avance bien : 96 % des jours produits d’octobre sont facturés. 3 alertes critiques sont ouvertes.',
    taches:[
      T('Valider les primes commerciales d’octobre','4 bénéficiaires · 7 120 €','o:Dans 2 jours','E-47','Valider','coins','amber'),
      T('Statuer sur la vigilance DUVAL CONSEIL','Escaladée : non traitée sous 3 jours','r:En retard','E-24','Ouvrir','shield','coral'),
      T('Relire le reporting mensuel d’octobre','Envoyé le 3e jour ouvré','g:Dans 8 jours','E-50','Relire','chart','green')
    ],
    kpis:[
      ['CA facturé du mois','218','k€','+6 % vs octobre','up','RG-COUT-01','Somme des factures du mois lues dans Pennylane, hors frais refacturés.','Pennylane, synchronisée il y a 8 min',[180,186,190,195,192,201,205,198,210,206,214,218]],
      ['Marge brute','24,1','%','+0,4 pt','up','RG-COUT-06','Marge = CA − coût − tiers − frais, toutes missions de régie, coût PayFit définitif.','Pulsar, calcul JOB-05',[22.5,22.8,23,23.2,23.1,23.4,23.6,23.5,23.8,23.7,23.9,24.1]],
      ['TACE','87','%','−2 pts','down','E-50','Taux d’activité congés exclus : jours facturés sur jours ouvrés des salariés productifs régie, congés exclus.','Pulsar, CRA et PayFit',[90,91,89,90,88,89,90,89,88,89,89,87]],
      ['Argent perdu ce mois-ci','11 460','€','6 actions correctives','down','E-50','Jours produits non facturés + coût de l’intercontrat + jours au-delà des plafonds + hausses de TJM non obtenues + frais refacturables non facturés + primes versées sans règle.','Pulsar, compteur direction',[16,15,14,15,13,12,13,12,11,12,11.8,11.46]]
    ],
    shortcuts:[['Tableaux de bord','E-50','chart'],['Trésorerie','E-51','euro'],['Primes à valider','E-47','coins'],['Conformité','E-96','shield']],
    periment:true
  },
  DD:{
    phrase:'Votre équipe a 3 RDV à valider et 2 consultants deviennent libérables dans les 90 jours.',
    taches:[
      T('Valider 3 RDV qualifiés','Pris par Lucas BERTRAND et Manon PETIT','o:Dans 1 jour','E-15','Valider','check','amber'),
      T('Arbitrer avenant ou congés sur CM-2026-0042','Votre décision prévaut sur celle du commercial','r:Aujourd’hui','E-21','Arbitrer','alert','coral'),
      T('Préparer le comité commercial de jeudi','Pipeline et forecast de l’équipe','g:Dans 2 jours','E-104','Ouvrir le forecast','chart','green')
    ],
    rdv:[['11:00','Groupe Hélios','Comité de pilotage trimestriel','Brief prêt']],
    kpis:[
      ['Pipeline pondéré de l’équipe','1,28','M€','+5 % sur 30 jours','up','E-13','Somme des montants pondérés des affaires ouvertes de toutes les BU.','Pulsar, affaires',[1.0,1.02,1.05,1.07,1.1,1.12,1.15,1.18,1.2,1.22,1.25,1.28]],
      ['TACE de l’équipe','88','%','stable','flat','E-50','Jours facturés sur jours ouvrés des consultants de vos BU, congés exclus.','Pulsar, CRA et PayFit',[88,89,88,88,87,88,89,88,88,88,88,88]],
      ['Intercontrat','3','consultants','coût 1 840 € / jour','down','E-50','Consultants productifs régie sans mission à la date.','Pulsar, planning',[2,2,1,2,3,2,2,3,2,3,3,3]],
      ['RDV qualifiés du mois','14','','objectif 18','flat','E-15','RDV validés « qualifié » par le Directeur du développement ou un Responsable de BU.','Pulsar, RDV',[2,3,5,6,7,8,9,10,11,12,13,14]]
    ],
    shortcuts:[['Pipeline équipe','E-13','briefcase'],['Forecast','E-104','chart'],['Organigramme','E-101','team'],['Plan de recrutement','E-105','users']]
  },
  BU:null, /* = DD sur son périmètre */
  MGR:{
    phrase:'Vous suivez 12 consultants. 2 CRA sont en retard et un entretien de suivi de charge est à planifier.',
    taches:[
      T('Relancer 2 CRA d’octobre non soumis','Paul GIRARD, Vincent CARON','r:En retard','E-31','Relancer','calendar','coral'),
      T('Planifier l’entretien de suivi de charge','Dossier ouvert le 4 novembre · confidentiel','o:Dans 2 jours','E-106','Planifier','alert','amber'),
      T('Fin de période d’essai de Émilie FONTAINE','Avis du manager attendu','y:Dans 8 jours','E-103','Donner mon avis','id','sky'),
      T('Valider 3 notes de frais','Total 412,60 €','g:Dans 9 jours','E-34','Valider','receipt','green')
    ],
    kpis:[
      ['Consultants suivis','12','','2 en intercontrat','flat','RG-SEC-04','Ressources dont vous êtes le manager opérationnel à la date du jour.','Pulsar, fiche ressource',[10,10,11,11,11,12,12,12,12,12,12,12]],
      ['CRA d’octobre soumis','10','/ 12','2 en retard','down','RG-CRA-03','CRA de vos consultants au statut Soumis ou plus.','Pulsar, CRA',[0,2,4,6,7,8,9,9,10,10,10,10]],
      ['Échéances RH à 30 jours','4','','1 période d’essai','flat','RG-RH-01','Fins de période d’essai, entretiens annuels et professionnels, visites médicales de vos consultants.','Pulsar, JOB-27',[2,3,3,4,3,2,3,4,4,5,4,4]],
      ['Dossiers d’alerte de charge','1','ouvert','entretien à planifier','down','RG-ALC-01','Dossiers confidentiels ouverts pour vos consultants.','Pulsar, E-106',[0,0,0,1,1,0,0,0,0,1,1,1]]
    ],
    shortcuts:[['CRA de mes consultants','E-31','calendar'],['Échéances RH','E-103','id'],['Validation des frais','E-34','check'],['Tableaux de bord','E-50','chart']]
  },
  SDR:{
    phrase:'Vous avez pris 9 RDV ce mois-ci. 1 fiche de qualification est à remplir avant demain 14 h.',
    taches:[
      T('Remplir la fiche de qualification · Assurances Méridien','RDV du 9 novembre, 6 critères','o:Dans 17 h','E-15','Qualifier','check','amber'),
      T('Préparer la relance de Mutuelle des Hauts-de-Seine','Séquence Lemlist en pause','g:Dans 3 jours','E-11','Ouvrir','mail','green')
    ],
    kpis:[
      ['RDV pris ce mois-ci','9','','objectif 12','flat','JOB-14','RDV importés de Google Agenda (JOB-14) dont vous êtes l’auteur.','Google Agenda',[1,2,2,3,4,5,5,6,7,8,9,9]],
      ['RDV qualifiés validés','6','','2 en attente de validation','up','RG-VAR-08','RDV validés « qualifié » par le DD ou un Responsable de BU dans les 5 jours ouvrés.','Pulsar, RDV',[0,1,1,2,2,3,4,4,5,5,6,6]],
      ['Affaires issues de vos RDV','3','','origine figée','flat','RG-VAR-08','Affaires créées depuis un de vos RDV ; l’origine ne peut plus être modifiée.','Pulsar, affaires',[1,1,1,1,2,2,2,2,2,3,3,3]],
      ['Variable acquise du trimestre','650','€','1 affaire signée','up','RG-VAR-04','Primes SDR acquises : affaire signée dans les 12 mois et première facture soldée.','Pulsar, primes',[0,0,150,150,300,300,300,450,450,500,650,650]]
    ],
    shortcuts:[['RDV à qualifier','E-15','check'],['Sociétés','E-10','briefcase'],['Ma variable','E-45','coins']]
  },
  DL:{
    phrase:'4 besoins ouverts, dont un sans CV depuis plus de 48 h. 2 consultants deviennent libérables.',
    taches:[
      T('Positionner un candidat sur le besoin Groupe Hélios','Développeur React senior · 52 h sans CV','r:En retard','E-17','Positionner','users','coral'),
      T('Vérifier 3 CV importés','File « à vérifier »','o:Aujourd’hui','E-18','Vérifier','file','amber'),
      T('Fin de période d’essai de Émilie FONTAINE','Suppléance de l’ADV sur les échéances RH','y:Dans 8 jours','E-103','Traiter','id','sky')
    ],
    kpis:[
      ['Besoins ouverts','4','','1 au-delà de 48 h','down','RG-CRM-02','Besoins clients sans positionnement accepté ; rouge au-delà de 48 h sans CV.','Pulsar, besoins',[2,3,3,4,5,4,3,4,4,5,4,4]],
      ['Positionnements en cours','7','','2 entretiens cette semaine','up','E-17','Candidats ou consultants proposés sur un besoin, non clos.','Pulsar, positionnements',[3,4,4,5,5,6,6,6,7,7,7,7]],
      ['Consultants libérables à 90 jours','2','','Hugo PERRIN · Paul GIRARD','flat','E-25','Fins de mission dans les 90 jours croisées avec les besoins ouverts.','Pulsar, planning',[1,1,2,2,1,1,2,3,2,2,2,2]],
      ['CV ajoutés ce mois-ci','23','','5 via la boîte sourcing','up','E-18','Candidats créés dans la CVthèque ce mois-ci.','Pulsar, CVthèque',[2,4,6,8,10,12,14,16,18,20,22,23]]
    ],
    shortcuts:[['Besoins','E-16','briefcase'],['Candidats','E-18','users'],['Simulateur','E-53','calc']]
  },
  AV:{
    phrase:'Vous contribuez à 2 affaires. Une proposition attend votre section architecture.',
    taches:[
      T('Compléter la section architecture','Proposition Groupe Hélios · remise le 14 novembre','o:Dans 4 jours','E-14','Ouvrir l’affaire','file','amber'),
      T('Relire le compte rendu de l’atelier Assurances Méridien','Read AI · 42 minutes','g:Dans 7 jours','E-14','Lire','mail','green')
    ],
    kpis:[
      ['Affaires où vous contribuez','2','','aucun montant affiché','flat','RG-SEC-05','L’Avant-vente lit et modifie les affaires dont il est contributeur, sans aucun montant financier.','Pulsar, affaires',[1,1,1,2,2,2,1,1,2,2,2,2]],
      ['Propositions à rendre','1','','échéance le 13 nov.','flat','E-14','Propositions techniques des affaires dont vous êtes contributeur, non encore remises au client.','Pulsar, affaires',[0,1,1,2,1,1,0,1,1,2,1,1]],
      ['RDV techniques de la semaine','3','','dont 1 aujourd’hui','up','E-15','RDV de votre agenda rattachés à une affaire dont vous êtes contributeur.','Google Agenda',[1,2,2,1,3,2,2,3,2,2,3,3]],
      ['Comptes rendus à relire','2','','issus de Read AI','flat','E-14','Comptes rendus de réunion rattachés automatiquement, à relire et compléter.','Read AI',[0,1,0,1,2,1,1,0,1,2,1,2]]
    ],
    shortcuts:[['Mes affaires','E-13','briefcase'],['Candidats (lecture)','E-18','users']]
  },
  SA:{
    phrase:'Le système fonctionne, à une exception : le connecteur PayFit doit être reconnecté.',
    taches:[
      T('Reconnecter le connecteur PayFit','Jeton expiré · mode dégradé actif depuis 27 h','r:En retard','E-92','Reconnecter','plug','coral'),
      T('Attribuer les rôles du nouveau commercial','Invitation acceptée, TOTP activé','o:Aujourd’hui','E-91','Attribuer','user','amber'),
      T('Relire le rapport de la tâche JOB-30','1 erreur cette nuit','y:Dans 3 jours','E-93','Voir le rapport','settings','sky')
    ],
    kpis:[
      ['Connecteurs en service','7','/ 8','PayFit en erreur','down','RG-SEC-08','PayFit, Pennylane, Google Agenda, Gmail, Read AI, Lemlist, Edenred, signature électronique.','Pulsar, JOB-30',[8,8,8,8,8,8,8,8,8,8,8,7]],
      ['Tâches automatiques OK cette nuit','42','/ 43','JOB-02 en échec','down','E-93','Exécutions des tâches planifiées sans erreur depuis minuit.','Pulsar, journal des tâches',[43,43,43,42,43,43,43,43,43,43,43,42]],
      ['Utilisateurs actifs','58','','2 invitations en attente','up','E-91','Comptes actifs ayant activé la double authentification.','Pulsar, utilisateurs',[44,46,47,49,50,52,53,54,55,56,57,58]],
      ['Actions sensibles cette semaine','6','','toutes journalisées avec motif','flat','RG-SEC-03','Corrections d’objets verrouillés, changements de rôles, exports de paie.','Journal d’audit',[2,4,3,5,6,4,3,5,7,4,5,6]]
    ],
    shortcuts:[['Utilisateurs et rôles','E-91','user'],['Connecteurs','E-92','plug'],['Tâches automatiques','E-93','settings'],['Journal d’audit','E-95','shield']]
  },
  SAL:{
    phrase:'Votre CRA de novembre est en brouillon : 7 jours saisis sur 18,5 à déclarer. Pensez à le compléter avant le lundi 30 novembre.',
    taches:[
      T('Compléter mon CRA de novembre','7 jours saisis sur 18,5','y:Dans 20 jours','E-30','Saisir mon CRA','calendar','amber'),
      T('Déposer ma nouvelle pièce d’identité','L’actuelle expire le 30 novembre','o:Dans 20 jours','E-72','Déposer','id','sky'),
      T('Soumettre ma note de frais d’octobre','2 dépenses · 64,80 €','g:Dans 20 jours','E-33','Soumettre','receipt','green')
    ],
    kpis:[
      ['Mon CRA de novembre','7','/ 18,5 jours','11,5 jours à saisir','flat','RG-ACT-01','Jours saisis sur les jours à déclarer : 20 jours ouvrés (11 novembre férié) moins 1,5 jour d’absence PayFit.','Pulsar, votre CRA ; absences PayFit',[0,1,1,2,3,4,5,5,6,6,7,7]]
    ],
    shortcuts:[['Mon CRA','E-30','calendar'],['Mes frais','E-33','receipt'],['Mon dossier','E-72','id'],['Écrire au service administratif','E-75','mail']],
    mission:{client:'Banque Arcadia',role:'Développeuse Java',fin:'31 mars 2027',manager:'Jessica VASSEUR'}
  }
};
PULSAR.JOURNEE.BU = Object.assign({}, PULSAR.JOURNEE.DD, {phrase:'Votre BU a 2 RDV à valider et un consultant devient libérable dans les 90 jours.'});
PULSAR.JOURNEE.CSE = PULSAR.JOURNEE.SAL;

/* Anniversaires (RG-ANN-01) : jour et mois seulement */
PULSAR.ANNIV = [
  {n:'Vincent CARON',ent:'CELANEO TECH',j:'10 novembre',today:true},
  {n:'Jessica VASSEUR',ent:'GROUPE CELANEO',j:'12 novembre'},
  {n:'Alexandre DUPUIS',ent:'CELANEO TECH',j:'15 novembre'}
];

/* Documents périmés (fenêtre ADV, AD) */
PULSAR.PERIMES = [
  ['Attestation URSSAF','DUVAL CONSEIL (fournisseur)','Expirée le 6 novembre','r'],
  ['Kbis','Portage Horizon (fournisseur)','Expire le 14 novembre','o'],
  ['Pièce d’identité','Léa MOREAU','Expire le 30 novembre','y'],
  ['Visite médicale','Hugo PERRIN','Échéance le 12 décembre','g'],
  ['Titre de séjour','Marc BLANCHARD','Expire le 5 décembre','y']
];

/* Badges de statut : couleur et libellé fixes par statut (spécifications section 4), identiques partout */
PULSAR.STATUTS = {
  'Affaire':[['Nouvelle','slate'],['Qualifiée','sky'],['Profil proposé','sky'],['Entretien client','violet'],['Accord oral','teal'],['Signée','green'],['Perdue','coral'],['Réouverte','amber']],
  'Positionnement':[['Proposé','slate'],['Candidat présenté','sky'],['Entretien client','violet'],['Retenu','teal'],['Contrat signé','green'],['Perdu','coral']],
  'Contrat':[['Brouillon','slate'],['Envoyé','sky'],['Signé','teal'],['Actif','green'],['Suspendu','amber'],['Terminé','slate'],['Résilié','coral']],
  'Avenant':[['Prévu','slate'],['Envoyé','sky'],['Signé','green'],['Abandonné','coral']],
  'CRA':[['Non commencé','slate'],['Brouillon','slate'],['Soumis','sky'],['Contrôlé ADV','teal'],['Verrouillé','green'],['Correction demandée','amber']],
  'Note de frais':[['Brouillon','slate'],['Soumise','sky'],['Validée','teal'],['Remboursée','green'],['Refusée','coral']],
  'Pièce':[['Reçue','sky'],['Validée','green'],['Expirée','coral'],['Refusée','coral']],
  'Onboarding':[['Invité','slate'],['En cours','sky'],['Pièces à valider','amber'],['Signé','teal'],['Terminé','green']],
  'Prime commerciale':[['Potentielle','slate'],['Théorique','sky'],['Acquise','teal'],['Validée','green'],['Saisie PayFit','violet'],['Versée','green'],['Perdue','coral'],['Régularisée','amber']],
  'Pré-facture':[['Prête','sky'],['Bloquée','coral'],['Facture créée dans Pennylane','green'],['Écart','amber']],
  'Alerte':[['Ouverte','sky'],['Escaladée','red'],['Prise en charge','violet'],['Résolue','green']],
  'Rectificatif':[['À faire','coral'],['Fait','green']],
  'Échéance RH':[['À venir','slate'],['À traiter','amber'],['Traitée','green']],
  'Renouvellement':[['À décider','amber'],['Renouvelé','green'],['Non renouvelé','coral'],['Remplacé','teal'],['En discussion','sky']]
};
PULSAR.badge = (obj, lbl) => { const s = (PULSAR.STATUTS[obj]||[]).find(x => x[0] === lbl); const t = s ? s[1] : 'slate'; return `<span class="pill t-${t} c-${t}">${lbl}</span>`; };
