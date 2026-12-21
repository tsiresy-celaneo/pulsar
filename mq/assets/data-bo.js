/* Pulsar — jeu de données fictif du back-office (lots 2 à 9), cohérent avec data.js et data-moi.js.
   Montants HT sauf mention. Date de référence : mardi 10 novembre 2026. */
window.PULSAR = window.PULSAR || {};
(function(){
const P = PULSAR;
P.BU = [
  {id:'BU-ESN',nom:'BU ESN',resp:'Sophie GIRAUD',coms:['Sophie GIRAUD','Selim BOUAILA'],ca:1.12,tace:89,inter:1},
  {id:'BU-DATA',nom:'BU Data & IA',resp:'Nathalie GARNIER',coms:['Nathalie GARNIER','Guillaume PICARD'],ca:0.62,tace:84,inter:2}
];
P.COMPTES = [
  {id:'ACC-001',n:'Banque Arcadia',ty:'Client',own:'Selim BOUAILA',bu:'BU ESN',ca:486000,mis:3,enc:38400,echu:0,risk:22,sect:'Banque',ville:'Paris 13e',dso:41},
  {id:'ACC-002',n:'Groupe Hélios',ty:'Client',own:'Selim BOUAILA',bu:'BU ESN',ca:312000,mis:2,enc:44650,echu:17952,risk:48,sect:'Industrie',ville:'Lyon',dso:58},
  {id:'ACC-003',n:'Transports Ligériens',ty:'Client',own:'Sophie GIRAUD',bu:'BU ESN',ca:164000,mis:1,enc:14592,echu:0,risk:30,sect:'Transport',ville:'Nantes',dso:45},
  {id:'ACC-004',n:'Caisse Régionale Atlantique',ty:'Client',own:'Nathalie GARNIER',bu:'BU Data & IA',ca:210000,mis:2,enc:32532,echu:0,risk:18,sect:'Banque',ville:'Nantes',dso:38},
  {id:'ACC-005',n:'Énergies du Rhône',ty:'Client',own:'Guillaume PICARD',bu:'BU Data & IA',ca:98000,mis:1,enc:17280,echu:0,risk:35,sect:'Énergie',ville:'Lyon',dso:44},
  {id:'ACC-006',n:'Mutuelle des Hauts-de-Seine',ty:'Client',own:'Sophie GIRAUD',bu:'BU ESN',ca:0,mis:0,enc:0,echu:0,risk:25,sect:'Assurance',ville:'Nanterre',dso:0},
  {id:'ACC-007',n:'Assurances Méridien',ty:'Prospect',own:'Selim BOUAILA',bu:'BU ESN',ca:0,mis:0,enc:0,echu:0,risk:null,sect:'Assurance',ville:'Paris 8e',dso:0},
  {id:'ACC-008',n:'Groupe Pharmavie',ty:'Prospect',own:'Guillaume PICARD',bu:'BU Data & IA',ca:0,mis:0,enc:0,echu:0,risk:null,sect:'Santé',ville:'Lyon',dso:0}
];
P.CONTACTS = [
  {n:'Claire MORVAN',f:'DSI adjointe',acc:'Banque Arcadia',em:'c.morvan@banque-arcadia.example',lem:'—'},
  {n:'Olivier MOREL',f:'Responsable achats IT',acc:'Groupe Hélios',em:'o.morel@groupe-helios.example',lem:'Répondu'},
  {n:'Sandrine MOREAU-LEROY',f:'Directrice de projets',acc:'Assurances Méridien',em:'s.moreauleroy@meridien.example',lem:'En séquence'},
  {n:'Jean-Marc BESSON',f:'Directeur des systèmes d’information',acc:'Transports Ligériens',em:'jm.besson@ligeriens.example',lem:'—'},
  {n:'Isabelle CARPENTIER',f:'Responsable data',acc:'Caisse Régionale Atlantique',em:'i.carpentier@cra.example',lem:'—'},
  {n:'Philippe ROUX',f:'Directeur technique',acc:'Groupe Pharmavie',em:'p.roux@pharmavie.example',lem:'Ouvert 3 fois'}
];
P.ETAPES = [['Nouvelle',10],['Qualifiée',25],['Profil proposé',40],['Entretien client',60],['Accord oral',80],['Signée',100]];
P.AFFAIRES = [
  {id:'AF-2026-031',n:'Développeur React senior',acc:'Groupe Hélios',type:'Régie',etape:'Profil proposé',mt:132000,marge:26,co:'Selim BOUAILA',bu:'BU ESN',next:'Entretien client le 12 nov.',src:'Besoin client',fc:'Probable',mois:'Déc.'},
  {id:'AF-2026-028',n:'Renfort data engineer',acc:'Banque Arcadia',type:'Régie',etape:'Entretien client',mt:118000,marge:26,co:'Selim BOUAILA',bu:'BU ESN',next:'Retour client attendu le 13 nov.',src:'Société existante',fc:'Engagé',mois:'Déc.'},
  {id:'AF-2026-035',n:'Découverte : programme de modernisation',acc:'Assurances Méridien',type:'Régie',etape:'Nouvelle',mt:240000,marge:25,co:'Selim BOUAILA',bu:'BU ESN',next:'RDV de découverte le 10 nov. 15 h 30',src:'RDV SDR · Lucas BERTRAND',fc:'Possible',mois:'Févr.'},
  {id:'AF-2026-022',n:'Chef de projet PMO',acc:'Mutuelle des Hauts-de-Seine',type:'Régie',etape:'Signée',mt:76600,marge:22,co:'Sophie GIRAUD',bu:'BU ESN',next:'Contrat CM-2026-0057 en signature',src:'Partenaire SDR · Axe Capital',fc:'Engagé',mois:'Déc.'},
  {id:'AF-2026-030',n:'Data scientist confirmé',acc:'Caisse Régionale Atlantique',type:'Régie',etape:'Qualifiée',mt:96000,marge:27,co:'Nathalie GARNIER',bu:'BU Data & IA',next:'Proposer Vincent CARON (intercontrat)',src:'Société existante',fc:'Probable',mois:'Janv.'},
  {id:'AF-2026-033',n:'Refonte du portail patients',acc:'Groupe Pharmavie',type:'Forfait',etape:'Qualifiée',mt:180000,marge:30,co:'Guillaume PICARD',bu:'BU Data & IA',next:'Atelier de cadrage le 18 nov.',src:'Salon',fc:'Possible',mois:'Mars'},
  {id:'AF-2026-034',n:'Architecte cloud',acc:'Énergies du Rhône',type:'Régie',etape:'Accord oral',mt:145000,marge:23,co:'Guillaume PICARD',bu:'BU Data & IA',next:'Bon de commande attendu',src:'Société existante',fc:'Engagé',mois:'Déc.'},
  {id:'AF-2026-029',n:'Testeur automatisation',acc:'Transports Ligériens',type:'Régie',etape:'Perdue',mt:64000,marge:20,co:'Sophie GIRAUD',bu:'BU ESN',next:'Motif : TJM au-dessus du budget',src:'Société existante',fc:'—',mois:'—'}
];
P.proba = e => (P.ETAPES.find(x=>x[0]===e)||[0,0])[1];
P.RDV = [
  {id:'RDV-0418',acc:'Assurances Méridien',ct:'Sandrine MOREAU-LEROY',date:'9 nov. · 11 h 00',par:'Lucas BERTRAND (SDR)',pris:'5 nov. · 16 h 20',fiche:false,h:'31 h',val:'—',tenu:true},
  {id:'RDV-0415',acc:'Groupe Pharmavie',ct:'Philippe ROUX',date:'6 nov. · 14 h 00',par:'Manon PETIT (SDR)',pris:'30 oct.',fiche:true,h:'—',val:'À valider · J+3',tenu:true},
  {id:'RDV-0412',acc:'Mutuelle des Hauts-de-Seine',ct:'Hélène DUMAS',date:'3 nov. · 10 h 00',par:'Pauline ROCHE (Axe Capital)',pris:'28 oct.',fiche:true,h:'—',val:'Qualifié par Sébastien PARISE',tenu:true},
  {id:'RDV-0420',acc:'Caisse Régionale Atlantique',ct:'Isabelle CARPENTIER',date:'17 nov. · 9 h 30',par:'Lucas BERTRAND (SDR)',pris:'9 nov.',fiche:true,h:'—',val:'À venir',tenu:false}
];
P.BESOINS = [
  {id:'BES-0217',t:'Développeur React senior',acc:'Groupe Hélios',recu:'6 nov. · 9 h 10',h:52,pos:0,af:'AF-2026-031',tjm:'650–700 €',dl:'Camille MAROIS',lieu:'Lyon · 2 j de télétravail'},
  {id:'BES-0219',t:'Data scientist confirmé',acc:'Caisse Régionale Atlantique',recu:'9 nov. · 14 h 30',h:12,pos:1,af:'AF-2026-030',tjm:'600–650 €',dl:'Camille MAROIS',lieu:'Nantes'},
  {id:'BES-0220',t:'Architecte cloud AWS',acc:'Énergies du Rhône',recu:'10 nov. · 8 h 45',h:2,pos:2,af:'AF-2026-034',tjm:'700–750 €',dl:'Camille MAROIS',lieu:'Lyon'},
  {id:'BES-0214',t:'Chef de projet PMO',acc:'Mutuelle des Hauts-de-Seine',recu:'21 oct.',h:6,pos:3,af:'AF-2026-022',tjm:'560–600 €',dl:'Camille MAROIS',lieu:'Nanterre',clos:true}
];
P.CANDIDATS = [
  {id:'CAN-1182',n:'Antoine MORIN',t:'Développeur React senior',xp:'9 ans',dispo:'Sous 1 mois',tjm:'680 €',sal:'58 k€',loc:'Lyon',rgpd:'Valide jusqu’au 03/2027',st:'Qualifié',score:92,skills:['React','TypeScript','Node.js','GraphQL']},
  {id:'CAN-1175',n:'Juliette MOREAU',t:'Data engineer',xp:'6 ans',dispo:'Immédiate',tjm:'620 €',sal:'52 k€',loc:'Nantes',rgpd:'Valide jusqu’au 01/2027',st:'Qualifié',score:84,skills:['Python','Spark','Airflow','GCP']},
  {id:'CAN-1190',n:'Maxime BELLANGER',t:'Architecte cloud',xp:'12 ans',dispo:'Sous 3 mois',tjm:'750 €',sal:'72 k€',loc:'Lyon',rgpd:'À recueillir',st:'À vérifier',score:78,skills:['AWS','Terraform','Kubernetes']},
  {id:'CAN-1169',n:'Céline FAURE',t:'Développeuse React',xp:'4 ans',dispo:'Sous 2 mois',tjm:'560 €',sal:'46 k€',loc:'Lyon',rgpd:'Valide jusqu’au 06/2027',st:'Qualifié',score:71,skills:['React','JavaScript','CSS']},
  {id:'CAN-1158',n:'Benoît LACROIX',t:'Chef de projet PMO',xp:'11 ans',dispo:'Immédiate',tjm:'590 €',sal:'55 k€',loc:'Paris',rgpd:'Expiré (24 mois sans contact le 02/12)',st:'Qualifié',score:66,skills:['PMO','Agile','Jira']}
];
P.RESSOURCES = [
  {id:'RES-014',n:'Léa MOREAU',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0042',cl:'Banque Arcadia',fin:'31 mars 2027',finJ:141,bu:'BU ESN',mgr:'Jessica VASSEUR',brut:48000,cout:5480,tjm:620,marge:24.8,dos:'y',ts:null},
  {id:'RES-009',n:'Hugo PERRIN',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0038',cl:'Transports Ligériens',fin:'31 déc. 2026',finJ:51,bu:'BU ESN',mgr:'Jessica VASSEUR',brut:50000,cout:5750,tjm:640,marge:23.1,dos:'g',ts:null},
  {id:'RES-021',n:'Paul GIRARD',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0051',cl:'Groupe Hélios',fin:'15 janv. 2027',finJ:66,bu:'BU ESN',mgr:'Jessica VASSEUR',brut:60000,cout:6900,tjm:680,marge:17.0,dos:'g',ts:null},
  {id:'RES-031',n:'Émilie FONTAINE',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0057',cl:'Mutuelle des Hauts-de-Seine',fin:'31 mai 2027',finJ:202,bu:'BU ESN',mgr:'Jessica VASSEUR',brut:46000,cout:5300,tjm:580,marge:22.0,dos:'o',ts:null,essai:'18 nov. 2026'},
  {id:'RES-017',n:'Vincent CARON',cat:'Productif régie',soc:'CELANEO TECH',mis:null,cl:'Intercontrat depuis le 3 nov.',fin:'—',finJ:null,bu:'BU Data & IA',mgr:'Jessica VASSEUR',brut:47000,cout:5200,tjm:null,marge:null,dos:'g',ts:null},
  {id:'RES-019',n:'Alexandre DUPUIS',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0044',cl:'Caisse Régionale Atlantique',fin:'30 juin 2027',finJ:232,bu:'BU Data & IA',mgr:'Jessica VASSEUR',brut:52000,cout:5900,tjm:650,marge:26.4,dos:'g',ts:null},
  {id:'RES-025',n:'Marc BLANCHARD',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0046',cl:'Caisse Régionale Atlantique',fin:'31 mars 2027',finJ:141,bu:'BU Data & IA',mgr:'Jessica VASSEUR',brut:49000,cout:5560,tjm:610,marge:23.6,dos:'g',ts:'r'},
  {id:'RES-016',n:'Camille BERTIN',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0045',cl:'Banque Arcadia',fin:'30 juin 2027',finJ:232,bu:'BU ESN',mgr:'Jessica VASSEUR',brut:52000,cout:5900,tjm:650,marge:23.4,dos:'g',ts:null},
  {id:'RES-018',n:'Sophie LAMBERT',cat:'Productif régie',soc:'CELANEO TECH',mis:'CM-2026-0058',cl:'Banque Arcadia',fin:'31 déc. 2027',finJ:416,bu:'BU Data & IA',mgr:'Jessica VASSEUR',brut:55000,cout:6250,tjm:690,marge:22.9,dos:'g',ts:null},
  {id:'RES-042',n:'Mathieu LEFÈVRE',cat:'Freelance',soc:'Mathieu LEFÈVRE',mis:'CM-2026-0047',cl:'Banque Arcadia',fin:'31 mai 2027',finJ:202,bu:'BU ESN',mgr:'—',brut:null,cout:null,achat:560,tjm:700,marge:20.0,dos:'g',ts:null},
  {id:'RES-043',n:'Thomas GIRAUD',cat:'Freelance',soc:'GIRAUD DATA',mis:'CM-2026-0055',cl:'Groupe Hélios',fin:'31 mars 2027',finJ:141,bu:'BU Data & IA',mgr:'—',brut:null,cout:null,achat:600,tjm:740,marge:18.9,dos:'g',ts:null},
  {id:'RES-040',n:'Romain DUVAL',cat:'Freelance',soc:'DUVAL CONSEIL',mis:'CM-2026-0049',cl:'Énergies du Rhône',fin:'28 févr. 2027',finJ:110,bu:'BU Data & IA',mgr:'—',brut:null,cout:null,achat:560,tjm:720,marge:22.2,dos:'r',ts:null},
  {id:'RES-041',n:'Lucie BARBIER',cat:'Freelance',soc:'Horizon Portage',mis:'CM-2026-0053',cl:'Groupe Hélios',fin:'31 janv. 2027',finJ:82,bu:'BU ESN',mgr:'—',brut:null,cout:null,achat:590,tjm:700,marge:15.7,dos:'o',ts:null},
  {id:'RES-003',n:'Sophie LEROUX',cat:'Improductif',soc:'GROUPE CELANEO',mis:null,cl:'Assistante de direction',fin:'—',finJ:null,bu:'—',mgr:'Mathieu DELIN',brut:38000,cout:4300,tjm:null,marge:null,dos:'g',ts:null},
  {id:'RES-028',n:'Laura CHEVALIER',cat:'Équipe forfait',soc:'CELANEO TECH',mis:null,cl:'Projet forfait Pharmavie (prévu)',fin:'—',finJ:null,bu:'—',mgr:'Jessica VASSEUR',brut:51000,cout:5800,tjm:null,marge:null,dos:'g',ts:null}
];
P.CONTRATS = [
  {id:'CM-2026-0042',res:'Léa MOREAU',cl:'Banque Arcadia',deb:'2 janv. 2026',fin:'31 mars 2027',tjm:620,st:'Actif',pl:200,cons:184,co:'Selim BOUAILA',bu:'BU ESN',cadre:'CCE-2025-0004',bc:'BC-ARC-2026-117',bcPct:89,av:2,marge:24.8,type:'Salarié'},
  {id:'CM-2026-0038',res:'Hugo PERRIN',cl:'Transports Ligériens',deb:'1er févr. 2026',fin:'31 déc. 2026',tjm:640,st:'Actif',pl:null,cons:198,co:'Sophie GIRAUD',bu:'BU ESN',cadre:null,bc:null,av:1,marge:23.1,type:'Salarié',renouv:'Renouvelé'},
  {id:'CM-2026-0051',res:'Paul GIRARD',cl:'Groupe Hélios',deb:'15 janv. 2026',fin:'15 janv. 2027',tjm:680,st:'Actif',pl:null,cons:195,co:'Selim BOUAILA',bu:'BU ESN',cadre:null,bc:null,av:0,marge:17.0,type:'Salarié',renouv:'À décider'},
  {id:'CM-2026-0057',res:'Émilie FONTAINE',cl:'Mutuelle des Hauts-de-Seine',deb:'1er déc. 2026',fin:'31 mai 2027',tjm:580,st:'Envoyé',pl:null,cons:0,co:'Sophie GIRAUD',bu:'BU ESN',cadre:null,bc:null,av:0,marge:22.0,type:'Salarié'},
  {id:'CM-2026-0049',res:'Romain DUVAL',cl:'Énergies du Rhône',deb:'1er mars 2026',fin:'28 févr. 2027',tjm:720,st:'Actif',pl:null,cons:168,co:'Guillaume PICARD',bu:'BU Data & IA',cadre:null,bc:null,av:0,marge:22.2,type:'Freelance',four:'CF-2026-0007'},
  {id:'CM-2026-0044',res:'Alexandre DUPUIS',cl:'Caisse Régionale Atlantique',deb:'1er juil. 2026',fin:'30 juin 2027',tjm:650,st:'Actif',pl:null,cons:88,co:'Nathalie GARNIER',bu:'BU Data & IA',cadre:null,bc:null,av:0,marge:26.4,type:'Salarié'},
  {id:'CM-2026-0046',res:'Marc BLANCHARD',cl:'Caisse Régionale Atlantique',deb:'1er avr. 2026',fin:'31 mars 2027',tjm:610,st:'Actif',pl:null,cons:150,co:'Nathalie GARNIER',bu:'BU Data & IA',cadre:null,bc:null,av:1,marge:23.6,type:'Salarié',etr:true},
  {id:'CM-2026-0053',res:'Lucie BARBIER',cl:'Groupe Hélios',deb:'1er août 2026',fin:'31 janv. 2027',tjm:700,st:'Actif',pl:null,cons:62,co:'Selim BOUAILA',bu:'BU ESN',cadre:null,bc:'BC-HEL-2026-044',bcPct:100,av:0,marge:15.7,type:'Portage',four:'CP-2026-0002'},
  {id:'CM-2026-0061',res:'Antoine MORIN',cl:'Groupe Hélios',deb:'1er déc. 2026',fin:'31 mai 2027',tjm:660,st:'Brouillon',pl:null,cons:0,co:'Selim BOUAILA',bu:'BU ESN',cadre:null,bc:null,av:0,marge:21.5,type:'Salarié'},
  {id:'CM-2026-0059',res:'Mathieu ROUSSEL',cl:'Assurances Méridien',deb:'7 déc. 2026',fin:'30 juin 2027',tjm:630,st:'Signé',pl:null,cons:0,co:'Sophie GIRAUD',bu:'BU ESN',cadre:null,bc:null,av:0,marge:23.9,type:'Salarié'},
  {id:'CM-2026-0040',res:'Thomas LEMAIRE',cl:'Laboratoires Vianor',deb:'1er mars 2026',fin:'28 févr. 2027',tjm:600,st:'Suspendu',pl:null,cons:121,co:'Nathalie GARNIER',bu:'BU Data & IA',cadre:null,bc:null,av:1,marge:20.4,type:'Salarié'},
  {id:'CM-2025-0031',res:'Vincent CARON',cl:'Logistique Vidal & Fils',deb:'1er nov. 2025',fin:'31 oct. 2026',tjm:590,st:'Terminé',pl:null,cons:221,co:'Sophie GIRAUD',bu:'BU ESN',cadre:null,bc:null,av:1,marge:22.7,type:'Salarié',renouv:'Non renouvelé'},
  {id:'CM-2026-0036',res:'Damien ROY',cl:'Coopérative Agrinova',deb:'1er avr. 2026',fin:'30 sept. 2026',tjm:610,st:'Résilié',pl:null,cons:96,co:'Guillaume PICARD',bu:'BU Data & IA',cadre:null,bc:null,av:0,marge:19.8,type:'Freelance'},
  {id:'CM-2026-0045',res:'Camille BERTIN',cl:'Banque Arcadia',deb:'1er juil. 2026',fin:'30 juin 2027',tjm:650,st:'Actif',pl:220,cons:98,co:'Selim BOUAILA',bu:'BU ESN',cadre:'CCE-2025-0004',bc:null,av:0,marge:23.4,type:'Salarié'},
  {id:'CM-2026-0047',res:'Mathieu LEFÈVRE',cl:'Banque Arcadia',deb:'1er juin 2026',fin:'31 mai 2027',tjm:700,st:'Actif',pl:200,cons:118,co:'Selim BOUAILA',bu:'BU ESN',cadre:'CCE-2026-0002',bc:'BC-ARC-2026-142',bcPct:59,av:1,marge:20.0,type:'Freelance',fournisseur:'Mathieu LEFÈVRE',achat:560},
  {id:'CM-2026-0058',res:'Sophie LAMBERT',cl:'Banque Arcadia',deb:'1er janv. 2026',fin:'31 déc. 2027',tjm:690,st:'Actif',pl:440,cons:205,co:'Selim BOUAILA',bu:'BU Data & IA',cadre:'CCE-2026-0002',bc:null,av:0,marge:22.9,type:'Salarié'},
  {id:'CM-2026-0055',res:'Thomas GIRAUD',cl:'Groupe Hélios',deb:'1er avr. 2026',fin:'31 mars 2027',tjm:740,st:'Actif',pl:null,cons:150,co:'Selim BOUAILA',bu:'BU Data & IA',cadre:'CCE-2026-0007',bc:null,av:0,marge:18.9,type:'Freelance',fournisseur:'GIRAUD DATA',achat:600},
  {id:'CM-2025-0029',res:'Arnaud GARNIER',cl:'Banque Arcadia',deb:'1er févr. 2025',fin:'31 janv. 2026',tjm:610,st:'Terminé',pl:220,cons:214,co:'Selim BOUAILA',bu:'BU ESN',cadre:'CCE-2025-0004',bc:null,av:1,marge:19.5,type:'Freelance',fournisseur:'GARNIER CONSULTING',achat:500,renouv:'Non renouvelé'},
  {id:'CM-2025-0022',res:'Éric MARTIN',cl:'Transports Ligériens',deb:'1er avr. 2024',fin:'31 mars 2025',tjm:580,st:'Terminé',pl:null,cons:219,co:'Sophie GIRAUD',bu:'BU ESN',cadre:'CCE-2024-0011',bc:null,av:0,marge:21.0,type:'Salarié',renouv:'Non renouvelé'},
  {id:'CCE-2025-0004',res:'—',cl:'Banque Arcadia',deb:'1er sept. 2025',fin:'31 août 2028',tjm:null,st:'Actif',pl:null,cons:null,co:'Selim BOUAILA',bu:'BU ESN',cadre:null,bc:null,av:0,marge:null,type:'Contrat cadre'},
  {id:'CF-2026-0007',res:'Romain DUVAL',cl:'DUVAL CONSEIL (fournisseur)',deb:'1er mars 2026',fin:'28 févr. 2027',tjm:560,st:'Actif',pl:null,cons:null,co:'—',bu:'BU Data & IA',cadre:null,bc:null,av:0,marge:null,type:'Fournisseur',vig:'r'},
  {id:'CP-2026-0002',res:'Lucie BARBIER',cl:'Horizon Portage (fournisseur)',deb:'1er août 2026',fin:'31 janv. 2027',tjm:590,st:'Actif',pl:null,cons:null,co:'—',bu:'BU ESN',cadre:null,bc:null,av:0,marge:null,type:'Portage',vig:'o'}
];
P.FOURNISSEURS = [
  {n:'DUVAL CONSEIL',type:'Freelance (société)',ctr:'CF-2026-0007',siren:'812 186 252',urssaf:['v04','6 août 2026','6 nov. 2026','r'],kbis:['v02','12 sept. 2026','12 déc. 2026','g'],das2:'Oui',com:null},
  {n:'Horizon Portage',type:'Société de portage',ctr:'CP-2026-0002',siren:'523 760 189',urssaf:['v02','2 oct. 2026','2 janv. 2027','g'],kbis:['v01','14 août 2026','14 nov. 2026','o'],das2:'Oui',com:null},
  {n:'Axe Capital',type:'Partenaire SDR',ctr:'CA-2026-002',siren:'901 555 979',urssaf:['v01','15 sept. 2026','15 déc. 2026','g'],kbis:['v01','15 sept. 2026','15 déc. 2026','g'],das2:'Oui',com:'Commission d’apport : 8 % de la marge des 12 premiers mois'}
];
P.FACTURES = [
  {id:'F-2026-0412',cl:'Transports Ligériens',date:'3 nov. 2026',ech:'3 déc. 2026',ht:12160,ttc:14592,st:'Non payée',rel:'—',jours:-23,co:'Sophie GIRAUD'},
  {id:'F-2026-0409',cl:'Banque Arcadia',date:'2 nov. 2026',ech:'2 déc. 2026',ht:13020,ttc:15624,st:'Soldée',rel:'—',jours:-22,co:'Selim BOUAILA',paid:'9 nov. 2026'},
  {id:'F-2026-0398',cl:'Groupe Hélios',date:'2 oct. 2026',ech:'16 oct. 2026',ht:14960,ttc:17952,st:'Non payée',rel:'Niveau 2 · 31 oct.',jours:25,co:'Selim BOUAILA',promesse:'Promesse : 20 nov.'},
  {id:'F-2026-0401',cl:'Caisse Régionale Atlantique',date:'2 nov. 2026',ech:'2 déc. 2026',ht:27110,ttc:32532,st:'Non payée',rel:'—',jours:-22,co:'Nathalie GARNIER'},
  {id:'F-2026-0405',cl:'Énergies du Rhône',date:'2 nov. 2026',ech:'17 déc. 2026',ht:14400,ttc:17280,st:'Partiellement payée',rel:'—',jours:-37,co:'Guillaume PICARD',paid:'8 640 € reçus le 6 nov.'},
  {id:'F-2026-0386',cl:'Banque Arcadia',date:'1er oct. 2026',ech:'31 oct. 2026',ht:13640,ttc:16368,st:'Soldée',rel:'—',jours:0,co:'Selim BOUAILA',paid:'29 oct. 2026'},
  {id:'F-2026-0392',cl:'Groupe Hélios',date:'2 oct. 2026',ech:'1er nov. 2026',ht:11160,ttc:13392,st:'Soldée',rel:'—',jours:0,co:'Selim BOUAILA',paid:'5 nov. 2026'}
];
P.PREFACT = [
  {ctr:'CM-2026-0042',res:'Léa MOREAU',cl:'Banque Arcadia',j:21,tjm:620,ht:13020,frais:0,st:'Facture créée dans Pennylane',fac:'F-2026-0409'},
  {ctr:'CM-2026-0038',res:'Hugo PERRIN',cl:'Transports Ligériens',j:20,tjm:640,ht:12800,frais:0,st:'Écart',fac:'F-2026-0412',ecart:'Facture Pennylane : 19 jours (12 160 €) · pré-facture : 20 jours (12 800 €)'},
  {ctr:'CM-2026-0044',res:'Alexandre DUPUIS',cl:'Caisse Régionale Atlantique',j:22,tjm:650,ht:14300,frais:0,st:'Facture créée dans Pennylane',fac:'F-2026-0401'},
  {ctr:'CM-2026-0046',res:'Marc BLANCHARD',cl:'Caisse Régionale Atlantique',j:21,tjm:610,ht:12810,frais:0,st:'Facture créée dans Pennylane',fac:'F-2026-0401',ratt:'Rattrapage septembre : +1 jour (610 €)'},
  {ctr:'CM-2026-0049',res:'Romain DUVAL',cl:'Énergies du Rhône',j:20,tjm:720,ht:14400,frais:186.40,st:'Facture créée dans Pennylane',fac:'F-2026-0405'},
  {ctr:'CM-2026-0053',res:'Lucie BARBIER',cl:'Groupe Hélios',j:18,tjm:700,ht:12600,frais:0,st:'Bloquée',motif:'Bon de commande BC-HEL-2026-044 épuisé (100 %) : un nouveau bon est nécessaire'},
  {ctr:'CM-2026-0051',res:'Paul GIRARD',cl:'Groupe Hélios',j:null,tjm:680,ht:null,frais:0,st:'CRA manquant',motif:'CRA d’octobre non soumis (J+4)'}
];
P.MOIS12 = ['Déc.','Janv.','Févr.','Mars','Avr.','Mai','Juin','Juil.','Août','Sept.','Oct.','Nov.'];
P.fmtK = v => (v/1000).toLocaleString('fr-FR',{maximumFractionDigits:0}) + ' k€';
})();
