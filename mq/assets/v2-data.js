/* Pulsar V2 — données fictives de l'activité Solution et des évolutions V2 */
(function(){
const P = window.PULSAR;
P.SOL_ETAPES = [['RDV obtenu',5],['Découverte',10],['Atelier / cadrage',25],['Proposition',40],['Négociation',60],['Accord verbal',80],['Signé',100],['Perdu',0]];
/* Cloisonnement V2 : les affaires au forfait quittent le pipeline ESN pour le pipeline Solution */
for (let i = (P.AFFAIRES||[]).length - 1; i >= 0; i--) if (P.AFFAIRES[i].type === 'Forfait') P.AFFAIRES.splice(i, 1);
P.SOL_AFF = [
  {id:'AF-2026-041',n:'Hub IA service client',acc:'Assurances Méridien',offre:'Hub IA',etape:'Proposition',mt:186000,rec:24000,co:'Julie LEROY',av:'Nathalie GARNIER',douleur:'Délais de réponse aux sinistres de 9 jours',fc:'Probable',mois:'Janv.',next:'Relance proposition le 18 nov.'},
  {id:'AF-2026-043',n:'Agents IA métiers — achats',acc:'Groupe Hélios',offre:'Agents IA métiers',etape:'Atelier / cadrage',mt:95000,rec:0,co:'Selim BOUAILA',av:'Nathalie GARNIER',douleur:'Traitement manuel de 4 000 commandes / mois',fc:'Possible',mois:'Févr.',next:'Atelier n° 2 le 20 nov.'},
  {id:'AF-2026-044',n:'One Crew — pilotage projets',acc:'Banque Arcadia',offre:'One Crew',etape:'Négociation',mt:142000,rec:36000,co:'Julie LEROY',av:'—',douleur:'Aucune vision consolidée des 60 projets IT',fc:'Engagé',mois:'Déc.',next:'Réunion achats le 19 nov.'},
  {id:'AF-2026-046',n:'Commande B2B en ligne',acc:'Coopérative Agrinova',offre:'Commande B2B',etape:'Découverte',mt:68000,rec:12000,co:'Julie LEROY',av:'—',douleur:'',fc:'Possible',mois:'Mars',next:'Documenter la douleur après le RDV du 17 nov.'},
  {id:'AF-2026-047',n:'Gouvernance data',acc:'Transports Ligériens',offre:'Data et gouvernance',etape:'RDV obtenu',mt:55000,rec:0,co:'Sébastien PARISE',av:'—',douleur:'',fc:'Possible',mois:'Mars',next:'RDV le 24 nov. (pris par Lucas BERTRAND)'},
  {id:'AF-2026-033',n:'Refonte du portail patients',acc:'Groupe Pharmavie',offre:'SaaS sur mesure',etape:'Atelier / cadrage',mt:180000,rec:0,co:'Guillaume PICARD',av:'Nathalie GARNIER',douleur:'Portail patients obsolète, 30 % d’appels évitables',fc:'Possible',mois:'Mars',next:'Atelier de cadrage le 18 nov.'},
  {id:'AF-2026-036',n:'Agent IA RH',acc:'Groupe Pharmavie',offre:'Agents IA métiers',etape:'Perdu',mt:60000,rec:0,co:'Julie LEROY',av:'—',douleur:'Tri manuel des candidatures',fc:'Exclu',mois:'—',next:'Perdue le 6 nov. · motif : concurrent (éditeur SaaS)',motif:'Concurrent'},
  {id:'AF-2026-039',n:'Tableau de bord RSE — phase 1',acc:'Mutuelle des Hauts-de-Seine',offre:'Tableau de bord et data',etape:'Signé',mt:120000,rec:0,co:'Julie LEROY',av:'Nathalie GARNIER',douleur:'Mesure d’impact RSE manuelle',fc:'Signé',mois:'Oct.',next:'Projet SOL-2026-0012 en cours'}
];
P.OFFRES = [
  {n:'Hub IA',briques:'Socle, connecteurs, 3 agents',pl:102000,ci:120000},
  {n:'One Crew',briques:'Licence, paramétrage, formation',pl:41000,ci:48000},
  {n:'Agents IA métiers',briques:'Cadrage, agent, intégration',pl:38000,ci:45000},
  {n:'Commande B2B',briques:'Catalogue, tarifs clients, ERP',pl:47000,ci:55000},
  {n:'Tableau de bord et data',briques:'Modèle de données, connecteurs, tableaux de bord Power BI',pl:30000,ci:35000},
  {n:'Outil de digitalisation',briques:'Formulaires, workflows de validation, archivage',pl:26000,ci:30000},
  {n:'Outil de process',briques:'Cartographie, automatisation, tableaux de suivi',pl:34000,ci:40000},
  {n:'Site internet',briques:'UX, design, CMS, SEO de base',pl:13000,ci:15000},
  {n:'Site e-commerce',briques:'Catalogue, paiement, livraison, back-office',pl:30000,ci:35000},
  {n:'Application mobile',briques:'iOS et Android, back-office, notifications',pl:51000,ci:60000},
  {n:'Application web métier',briques:'Cadrage, développement sur mesure, recette',pl:42000,ci:50000},
  {n:'Portail client et extranet',briques:'Espace client, documents, suivi des demandes',pl:34000,ci:40000},
  {n:'Intranet collaboratif',briques:'Actualités, annuaire, gestion documentaire',pl:21000,ci:25000},
  {n:'Refonte UX/UI',briques:'Audit, parcours, maquettes, design system',pl:15000,ci:18000},
  {n:'Intégration ERP et CRM',briques:'Connecteurs API, synchronisation, supervision',pl:17000,ci:20000},
  {n:'Audit GEO et SEO',briques:'Audit technique, contenus, visibilité IA',pl:5100,ci:6000},
  {n:'Maintenance et TMA',briques:'Corrections, évolutions, hébergement',pl:1300,ci:1500}
];
P.PROJETS = [
  {code:'SOL-2026-0012',n:'Tableau de bord RSE — phase 1',acc:'Mutuelle des Hauts-de-Seine',vendu:120000,fact:48000,regle:24000,dls:'Marion CHEVALIER',st:'En cours',
   jalons:[['Cadrage validé',24000,'15 oct.','Réglé'],['Référentiel livré',24000,'5 nov.','Facturé'],['Tableau de bord livré',36000,'12 nov.','Livré · à facturer'],['Recette finale',36000,'31 janv.','Prévu']],
   frl:[['DUVAL CONSEIL (Romain DUVAL)','DC-2026-024','6 400 €','Payée'],['DUVAL CONSEIL (Romain DUVAL)','DC-2026-029','5 600 €','À valider']]},
  {code:'SOL-2026-0009',n:'Agent IA facturation',acc:'Banque Arcadia',vendu:90000,fact:90000,regle:67500,dls:'Marion CHEVALIER',st:'En cours',
   jalons:[['Cadrage',18000,'1er sept.','Réglé'],['Agent en recette',36000,'1er oct.','Réglé'],['Mise en production',36000,'5 nov.','Facturé']],frl:[]},
  {code:'SOL-2026-0013',n:'One Crew — pilotage projets',acc:'Banque Arcadia',vendu:142000,fact:0,regle:0,dls:'Marion CHEVALIER',st:'Passation',passation:true,
   jalons:[['Cadrage',28400,'15 déc.','Prévu'],['Déploiement',71000,'15 févr.','Prévu'],['Formation et recette',42600,'31 mars','Prévu']],frl:[]},
  {code:'SOL-2026-0004',n:'Commande B2B — lot 1',acc:'Coopérative Agrinova',vendu:64000,fact:64000,regle:64000,dls:'Marion CHEVALIER',st:'À clôturer',
   jalons:[['Lot 1 livré',32000,'1er juil.','Réglé'],['Recette',32000,'1er sept.','Réglé']],frl:[['Horizon Portage (Lucie BARBIER)','HP-2026-077','9 800 €','Payée']]}
];
P.FACT_SOL = [
  {n:'F-2026-0402',acc:'Mutuelle des Hauts-de-Seine',mt:'24 000 €',code:'SOL-2026-0012',st:'Émise',regle:'Réglée 24 000 €'},
  {n:'F-2026-0431',acc:'Mutuelle des Hauts-de-Seine',mt:'24 000 €',code:'SOL-2026-0012',st:'Émise',regle:'—'},
  {n:'F-2026-0426',acc:'Banque Arcadia',mt:'36 000 €',code:'SOL-2026-0009',st:'Émise',regle:'Partiel 13 500 €'},
  {n:'F-2026-0433',acc:'Mutuelle des Hauts-de-Seine',mt:'3 000 €',code:'',st:'À affecter',regle:'—'}
];
P.AO = [
  {n:'Plateforme IA relation adhérents',acc:'Mutuelle des Hauts-de-Seine',lots:'Lot 2',rem:'4 déc.',score:72,dec:'Go',act:'Solution'},
  {n:'Référencement prestations data',acc:'Région Pays de la Loire',lots:'Lots 1 et 3',rem:'28 nov.',score:41,dec:'No-go',act:'ESN'},
  {n:'TMA applicative 2027',acc:'Transports Ligériens',lots:'Lot unique',rem:'12 déc.',score:0,dec:'À décider',act:'ESN'}
];
P.CONGES = [
  {n:'Léa MOREAU',pop:'ESN',ty:'Congés payés',du:'23 déc.',au:'2 janv.',st:'Validé',val:'Jessica VASSEUR · 4 nov. 10 h 12',eq:'BU ESN'},
  {n:'Hugo PERRIN',pop:'ESN',ty:'RTT',du:'13 nov.',au:'13 nov.',st:'En attente',val:'',eq:'BU ESN',mis:'CM-2026-0038 · Banque Arcadia · plafond 74 %'},
  {n:'Camille MAROIS',pop:'Non productif',ty:'Congés payés',du:'18 nov.',au:'20 nov.',st:'Validé',val:'Isabelle MARCHAL · 2 nov. 16 h 40',eq:'Delivery'},
  {n:'Thomas LEMAIRE',pop:'ESN',ty:'Maladie',du:'9 nov.',au:'12 nov.',st:'Enregistrée',val:'Sans validation (maladie)',eq:'BU ESN'},
  {n:'Inès FONTAINE',pop:'Solution',ty:'Congés payés',du:'24 nov.',au:'28 nov.',st:'En attente',val:'',eq:'BU Solution',mis:'Projet SOL-2026-0012 (pas de plafond)'},
  {n:'Selim BOUAILA',pop:'Non productif',ty:'Repos compensateur',du:'21 nov.',au:'21 nov.',st:'Validé',val:'Isabelle MARCHAL · 12 nov. 9 h 05',eq:'BU ESN'},
  {n:'Antoine MORIN',pop:'ESN',ty:'Sans solde',du:'16 nov.',au:'17 nov.',st:'Validé',val:'Selim BOUAILA · 6 nov. 11 h 20',eq:'BU ESN',mis:'CM-2026-0042 · Groupe Hélios · plafond 82 %'},
  {n:'Nathalie GARNIER',pop:'Solution',ty:'RTT',du:'27 nov.',au:'27 nov.',st:'Validé',val:'Julie LEROY · 13 nov. 14 h 02',eq:'BU Solution'},
  {n:'Mathieu ROUSSEL',pop:'ESN',ty:'Congés payés',du:'4 nov.',au:'6 nov.',st:'Refusé',val:'Selim BOUAILA · 28 oct. · fin de sprint client',eq:'BU ESN',mis:'CM-2026-0035 · Mutuelle Atlantique · plafond 91 %'},
  {n:'Claire DUBOIS',pop:'Non productif',ty:'Autre',du:'26 nov.',au:'26 nov.',st:'En attente',val:'',eq:'Direction'},
  {n:'Paul GIRARD',pop:'Solution',ty:'Maladie',du:'2 nov.',au:'3 nov.',st:'Enregistrée',val:'Sans validation (maladie)',eq:'BU Solution'}
];
P.TR_BULLETIN = {'Paul GIRARD':19};
P.TR = [['Léa MOREAU','ESN',20,20,''],['Hugo PERRIN','ESN',19,19,''],['Inès FONTAINE','Solution',16,16,''],['Paul GIRARD','ESN',20,18,'Forcé : 2 jours de formation, repas fourni'],['Camille MAROIS','Non productif',17,17,'']];
P.CHAT = {SOL:[['JL','Julie LEROY','La Mutuelle des Hauts-de-Seine accepte l’atelier n° 2 sur Tableau de bord RSE phase 2.','9 h 12'],['SYS','Pulsar','Affaire signée : Tableau de bord RSE — phase 1 · 120 000 € · Julie LEROY','hier'],['NG','Nathalie GARNIER','@Julie LEROY chiffrage Hub IA prêt : AF-2026-041','hier']],
  ESN:[['SB','Selim BOUAILA','Banque Arcadia : renouvellement de Léa MOREAU confirmé oralement.','10 h 02'],['SYS','Pulsar','Alerte rouge : besoin BE-2026-019 sans CV depuis 48 h','9 h 00'],['SG','Sophie GIRAUD','@Selim BOUAILA pense à l’avenant de TJM pour janvier.','hier']]};
P.CAMPAGNES = [['Assurances — Hub IA','Solution',420,38,11,4,'186 000 €'],['DSI ETI — régie data','ESN',610,52,14,6,'240 000 €'],['Industrie — agents IA','Solution',280,19,5,1,'—']];
P.LEAD_SOURCES = ['Site internet','Contact direct','Salon','Soirée networking','Groupe Humind Digital'];
P.LEADS = [
  {src:'Site internet',det:'Formulaire « Être rappelé » · page Régie et expertise',ct:'Claire MORVAN',fn:'DSI adjointe',soc:'Banque Arcadia',tel:'01 53 40 18 92',em:'c.morvan@banque-arcadia.example',msg:'Bonjour, nous refondons le parcours de paiement mobile de la banque et nous cherchons un product owner expérimenté (paiement, DSP2, équipe agile de 8 personnes) pour un démarrage début janvier, sur 9 mois environ. Pouvez-vous me rappeler pour en discuter ? Je suis disponible le mardi ou le jeudi après-midi.',rec:'13 nov. · 18 h 22',recD:'2026-11-13',recH:'18 h 22',page:'celaneo-tech.fr/regie-et-expertise',camp:'Google Ads · campagne « Régie data et produit · Île-de-France »',creneau:'Mardi ou jeudi, 14 h – 17 h',rgpd:'Consentement au rappel recueilli (case cochée le 13 nov. 2026 à 18 h 22)',st:'Traité',act:'ESN',to:'Lucas BERTRAND · liste d’appels LST-2026-018 · 14 nov.',ajoutPar:'Sébastien PARISE',ajoutLe:'14 nov. 2026 à 8 h 05'},
  {src:'Site internet',det:'Formulaire contact',ct:'Philippe ROUX',fn:'Directeur qualité',tel:'06 12 48 73 20',em:'p.roux@pharmavie.example',msg:'Bonjour, nous lançons un projet d’agent IA pour le service qualité : préparation des audits, suivi des écarts et rédaction des plans d’actions. Nous avons environ 400 procédures et une certification à renouveler en juin 2027. Je souhaiterais échanger avec vous sur votre approche, vos références dans l’industrie pharmaceutique, les délais de mise en œuvre d’un pilote sur un premier site et un ordre de grandeur budgétaire. Je suis disponible les mardis et jeudis après-midi.',rec:'10 nov. · 9 h 57',st:'À traiter',act:'SOL',to:''},
  {src:'Salon',det:'Salon Big Data & IA Paris · stand C12',ct:'Hélène DUMAS',fn:'Directrice des opérations',tel:'01 46 08 22 71',em:'h.dumas@mhds.example',msg:'Suite à notre échange sur votre stand, je souhaiterais une démonstration de One Crew en janvier avec mon équipe projet (cinq personnes), pour évaluer la gestion de portefeuille de projets et les agents de suivi.',rec:'10 nov. · 8 h 40',st:'À traiter',act:'SOL',to:''},
  {src:'Groupe Humind Digital',det:'Recommandation de l’agence E-VOLUTIV',ct:'Paul RENAUD',fn:'DSI',tel:'02 41 77 30 12',em:'—',msg:'Nous cherchons deux développeurs Java confirmés pour février, en régie, sur une durée de six mois renouvelable. Contexte : refonte du back-office de facturation, Spring Boot, PostgreSQL, Kafka. Télétravail deux jours par semaine, site à Angers. Merci de nous transmettre des profils avant le 15 décembre si possible, avec TJM et disponibilité.',rec:'10 nov. · 8 h 05',st:'À traiter',act:'ESN',to:''},
  {src:'Site internet',det:'Formulaire contact',ct:'Kevin LAMBERT',fn:'—',tel:'—',em:'seo-offer@promo-mail.example',msg:'Boostez votre référencement en 30 jours !!!',rec:'9 nov. · 23 h 12',st:'À traiter',act:'—',to:''},
  {src:'Soirée networking',det:'Club DSI Lyon · 7 nov.',ct:'Marc LAURENT',fn:'Directeur des systèmes d’information',tel:'02 40 63 18 44',em:'m.laurent@tligeriens.example',msg:'Besoin DevOps à qualifier',rec:'8 nov. · 10 h 20',st:'Traité',act:'ESN',to:'Sophie GIRAUD · liste d’appels · 9 nov.'},
  {src:'Contact direct',det:'Appel entrant au standard',ct:'Bruno TESSIER',fn:'Directeur qualité',tel:'04 72 66 30 12',em:'b.tessier@vianor.example',msg:'Rappel demandé sur l’offre agents IA',rec:'8 nov. · 15 h 02',st:'Traité',act:'SOL',to:'Julie LEROY · liste d’appels · 8 nov.'},
  {src:'Site internet',det:'Page One Crew · demande de démo',ct:'Claire MORVAN',fn:'DSI adjointe',tel:'01 53 40 18 92',em:'c.morvan@banque-arcadia.example',msg:'Démo One Crew',rec:'4 nov. · 11 h 30',st:'Traité',act:'SOL',to:'Julie LEROY · liste d’appels · 4 nov.'},
  {src:'Salon',det:'Salon SITL · stand B4',ct:'Laure VIDAL',fn:'Responsable études',tel:'06 45 10 88 23',em:'l.vidal@geodis-like.example',msg:'Renfort data analyst 6 mois',rec:'22 oct. · 16 h 45',st:'Traité',act:'ESN',to:'Lucas BERTRAND · liste d’appels · 23 oct.'}
];
P.SIGNAUX = [
  ['Assurances Méridien','Nomination','Nomination de Karine VALETTE au poste de directrice des systèmes d’information, en remplacement de Pierre AUBRY. Elle arrive de Mutuelle Atlantique Santé où elle a piloté la migration du SI vers le cloud et annonce une revue complète des partenaires informatiques au premier trimestre 2027.','BODACC · annonce n° 2026-1124','https://www.bodacc.fr/','25 nov. 2026 · 7 h 12'],
  ['Transports Ligériens','Appel d’offres','Appel d’offres publié pour la tierce maintenance applicative de l’ensemble des applications métier (planification, facturation, suivi de flotte) à partir de mars 2027, pour une durée de trois ans reconductible. Réponse attendue avant le 18 décembre 2026.','BOAMP · avis n° 26-148732','https://www.boamp.fr/','24 nov. 2026 · 6 h 40'],
  ['Groupe Pharmavie','Offres d’emploi','Douze offres d’emploi data publiées en une semaine (data engineers, data analysts, un responsable de la gouvernance des données) : signe d’un programme data d’envergure et d’un besoin probable de renfort externe à court terme.','Welcome to the Jungle · page carrières','https://www.welcometothejungle.com/','22 nov. 2026 · 9 h 05'],
  ['Énergies du Rhône','Levée de fonds','Levée de 18 M€ auprès d’un fonds régional pour accélérer la digitalisation de la maintenance des réseaux ; le communiqué mentionne le recrutement de quinze profils techniques et le recours à des partenaires pour la plateforme IoT.','Pappers · actualité de la société','https://www.pappers.fr/','21 nov. 2026 · 18 h 30'],
  ['Banque Lutèce','Nomination','Arrivée d’un nouveau directeur de la transformation, ancien de Crédit Parisien, chargé d’un plan de modernisation des outils des conseillers sur deux ans.','BODACC · annonce n° 2026-1118','https://www.bodacc.fr/','20 nov. 2026 · 7 h 02'],
  ['Clinique du Parc Lyon','Appel d’offres','Consultation pour la mise en place d’un agent IA d’aide à la préparation des audits qualité et de certification HAS, avec un pilote prévu au deuxième trimestre 2027.','BOAMP · avis n° 26-146915','https://www.boamp.fr/','19 nov. 2026 · 6 h 35'],
  ['Galenix','Offres d’emploi','Cinq postes de chefs de projet SI ouverts en CDD de 12 mois pour un projet de refonte de l’ERP : besoin temporaire qui peut se traiter en régie.','Indeed · offres de la société','https://fr.indeed.com/','18 nov. 2026 · 10 h 20'],
  ['Mutualis Auvergne','Fusion','Projet de rapprochement avec une mutuelle voisine annoncé en assemblée générale : fusion des systèmes d’information prévue en 2027, avec un appel à des intégrateurs pour la reprise de données.','Pappers · actes déposés','https://www.pappers.fr/','17 nov. 2026 · 16 h 45']
];

/* Ma journée des nouveaux rôles */
const T = (t,s,due,e,a,ico,tone)=>({t,s,due,e,a,ico,tone});
const base = k => JSON.parse(JSON.stringify(P.JOURNEE[k]));
if (P.JOURNEE) {
  const cos = base('CO');
  cos.phrase = 'Une proposition Hub IA à relancer, un atelier mercredi et une remise à faire valider. Votre pipe Solution pondéré atteint 172 k€.';
  cos.taches = [T('Relancer la proposition Hub IA','Assurances Méridien · envoyée le 11 nov. (J+7)','o:Demain','E-14','Relancer','send','amber'),
    T('Faire valider la remise de 11,25 %','One Crew · Banque Arcadia · seuil 10 %','r:Aujourd’hui','E-111','Voir','alert','coral'),
    T('Documenter la douleur et l’enjeu client','Commande B2B · Coopérative Agrinova : passage à Proposition bloqué','o:17 nov.','E-14','Compléter','alert','amber')];
  P.JOURNEE.COS = cos;
  const dls = base('DL');
  dls.phrase = '2 factures à traiter, un congé à valider et un projet à clôturer.';
  dls.taches = [T('Valider la facture de DUVAL CONSEIL','SOL-2026-0012 · 5 600 €','o:Aujourd’hui','E-117','Valider','check','amber'),
    T('Affecter une facture sans code affaire','F-2026-0433 · Mutuelle des Hauts-de-Seine','o:Aujourd’hui','E-117','Affecter','alert','amber'),
    T('Valider le congé d’Inès FONTAINE','24 au 28 nov. · salariée Solution','o:Demain','E-124','Valider','calendar','sky')];
  P.JOURNEE.DLS = dls;
  const avs = base('AV');
  avs.phrase = 'Un chiffrage à finaliser et un atelier de cadrage mercredi.';
  avs.taches = [T('Finaliser le chiffrage Agents IA','Groupe Hélios · lots 1 à 3','o:19 nov.','E-111','Chiffrer','calc','violet'),
    T('Préparer l’atelier n° 2','Groupe Hélios · 20 nov. 10 h','o:20 nov.','E-14','Ouvrir','calendar','sky')];
  P.JOURNEE.AVS = avs;
}
})();

(function(){ const P = window.PULSAR; const T = [
  ['Crédit Parisien','Nomination','Nomination d’une nouvelle directrice des opérations, chargée de rationaliser les applications de back-office et de réduire le nombre de prestataires.','BODACC · annonce n° 2026-1102','https://www.bodacc.fr/'],
  ['Logistique Vidal & Fils','Appel d’offres','Consultation pour la refonte du portail clients (suivi des expéditions, facturation en ligne) avec un lancement souhaité au printemps 2027.','BOAMP · avis n° 26-141208','https://www.boamp.fr/'],
  ['Biolys','Offres d’emploi','Quatre postes d’ingénieurs validation informatique ouverts : préparation d’une inspection réglementaire en 2027.','Welcome to the Jungle · page carrières','https://www.welcometothejungle.com/'],
  ['Prévoyance Nationale','Levée de fonds','Augmentation de capital de 30 M€ souscrite par les sociétaires, destinée en partie à la modernisation du système de gestion des contrats.','Pappers · actes déposés','https://www.pappers.fr/'],
  ['Annecy Mécanique','Fusion','Rachat d’un concurrent savoyard : intégration des deux ERP prévue sur dix-huit mois, appel à un intégrateur en cours de sélection.','Pappers · actualité de la société','https://www.pappers.fr/'],
  ['Néobanque Rivoli','Offres d’emploi','Huit offres de développeurs mobiles et backend publiées en deux semaines, avec la mention « missions possibles en freelance ».','Indeed · offres de la société','https://fr.indeed.com/'],
  ['Dauphiné Numérique','Nomination','Nouveau directeur général issu d’un grand groupe de services numériques, avec l’ambition annoncée de doubler l’activité cloud en trois ans.','BODACC · annonce n° 2026-1097','https://www.bodacc.fr/'],
  ['Mutuelle Alpes Santé','Appel d’offres','Marché public de maintenance et d’évolution de l’espace adhérents, lot unique, durée quatre ans.','BOAMP · avis n° 26-139877','https://www.boamp.fr/'],
  ['Chimie Vallée','Levée de fonds','Financement de 12 M€ obtenu pour un programme d’usine connectée : capteurs, jumeau numérique et plateforme de données.','Pappers · actualité de la société','https://www.pappers.fr/'],
  ['Groupe Translog','Offres d’emploi','Recrutement d’un responsable data et de deux data engineers : création d’une équipe data interne, besoin d’accompagnement au démarrage.','Welcome to the Jungle · page carrières','https://www.welcometothejungle.com/'],
  ['Banque des Territoires Est','Nomination','Arrivée d’un responsable de l’innovation chargé d’expérimenter des agents IA pour les conseillers.','BODACC · annonce n° 2026-1089','https://www.bodacc.fr/'],
  ['Imprimerie Rhodanienne','Appel d’offres','Consultation pour la dématérialisation de la chaîne de devis et commandes, avec une option de maintenance sur trois ans.','BOAMP · avis n° 26-137420','https://www.boamp.fr/'],
  ['Laboratoires Cévennes','Fusion','Rapprochement annoncé avec un laboratoire belge : convergence des systèmes qualité et des outils documentaires dès 2027.','Pappers · actes déposés','https://www.pappers.fr/'],
  ['Fret Atlantique','Levée de fonds','Levée de 9 M€ pour digitaliser la gestion des quais et la traçabilité des conteneurs.','Pappers · actualité de la société','https://www.pappers.fr/'],
  ['Isère Composites','Offres d’emploi','Trois postes de chefs de projet industrialisation et un poste de responsable MES ouverts.','Indeed · offres de la société','https://fr.indeed.com/'],
  ['Assurances Seine','Nomination','Nomination d’un nouveau directeur des systèmes d’information, ancien de Banque Arcadia, qui connaît déjà CELANEO.','BODACC · annonce n° 2026-1081','https://www.bodacc.fr/'],
  ['Clinique Lyon Santé','Appel d’offres','Appel d’offres pour l’informatisation du circuit du médicament, avec intégration au dossier patient existant.','BOAMP · avis n° 26-135116','https://www.boamp.fr/'],
  ['Messageries Rhodaniennes','Offres d’emploi','Six offres de développeurs Java et un architecte publiées : refonte du système de suivi des colis.','Welcome to the Jungle · page carrières','https://www.welcometothejungle.com/'],
  ['Volcans Agro','Levée de fonds','Levée de 6 M€ pour un projet de traçabilité des filières, appuyé sur une plateforme de données partagée.','Pappers · actualité de la société','https://www.pappers.fr/'],
  ['Banque Étoile','Fusion','Projet de fusion avec une banque régionale annoncé : migration des systèmes d’information prévue sur deux ans.','Pappers · actes déposés','https://www.pappers.fr/'],
  ['Grenoble Semiconducteurs','Nomination','Nouvelle directrice industrielle chargée du déploiement d’outils d’IA pour la maintenance prédictive.','BODACC · annonce n° 2026-1074','https://www.bodacc.fr/'],
  ['Prévoyance Ouest','Appel d’offres','Consultation pour un programme de reprise de données et de décommissionnement de l’ancien système de gestion.','BOAMP · avis n° 26-133002','https://www.boamp.fr/']];
  T.forEach((t, i) => { const d = 16 - Math.floor(i / 2), h = 6 + (i * 5) % 12, m = (i * 17) % 60; P.SIGNAUX.push(t.concat([`${d} nov. 2026 · ${h} h ${String(m).padStart(2,'0')}`])); }); const k = s => { const x = s[5].match(/(\d+) nov\. 2026 · (\d+) h (\d+)/); return x ? (+x[1]) * 1440 + (+x[2]) * 60 + (+x[3]) : 0; }; P.SIGNAUX.sort((a, b) => k(b) - k(a)); })();