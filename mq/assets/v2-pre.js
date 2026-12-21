/* Pulsar V2 — rôles Solution / ESN, nouveaux écrans, menus, états ajoutés aux écrans existants.
   Chargé juste après roles.js : tout ce qui doit exister avant la barre de maquette. */
(function(){
const P = window.PULSAR;
const R = P.ROLES;
/* Renommages V2 (codes conservés) */
R.BU.nom = 'Responsable BU ESN'; R.MGR.nom = 'Manager ESN'; R.CO.nom = 'Commercial ESN'; R.DL.nom = 'Delivery ESN'; R.AV.nom = 'Avant-vente ESN';
/* Nouveaux rôles Solution (forfait) */
R.COS = {nom:'Commercial Solution', grp:'Interne', p:{n:'Julie LEROY', i:'JL', f:'Ingénieur d’affaires Solution', c:'violet'}};
R.DLS = {nom:'Delivery Solution', grp:'Interne', p:{n:'Marion CHEVALIER', i:'MC', f:'Delivery Solution', c:'violet'}};
R.AVS = {nom:'Avant-vente Solution', grp:'Interne', p:{n:'Nathalie GARNIER', i:'NG', f:'Architecte solution', c:'violet'}};
/* Ordre d'affichage dans la barre de maquette */
const order = ['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS','SAL','CSE','FRL','FRLS','PSDR','CAN'];
const R2 = {}; order.forEach(k => { if (R[k]) R2[k] = R[k]; }); Object.keys(R).forEach(k => { if (!R2[k]) R2[k] = R[k]; });
Object.keys(R).forEach(k => delete R[k]); Object.assign(R, R2);
P.INTERNES = P.INTERNES.concat(['COS','DLS','AVS']);

/* Activité de chaque rôle (D3, D4) */
P.ACT_ROLE = {FRL:'ESN', FRLS:'SOL', BU:'ESN', MGR:'ESN', CO:'ESN', DL:'ESN', AV:'ESN', COS:'SOL', DLS:'SOL', AVS:'SOL', SA:'DIR', AD:'DIR', DD:'DIR'};

/* Écrans V2 (lot 10) */
Object.assign(P.SCREENS, {
  'E-110':['Catalogue d’offres',10,'e-110-catalogue-offres.html'],
  'E-111':['Chiffrage et proposition Solution',10,'e-111-chiffrage.html'],
  'E-112':['Appels d’offres',10,'e-112-appels-offres.html'],
  'E-113':['Carnet de commandes',10,'e-113-carnet-commandes.html'],
  'E-114':['Vue macro direction',10,'e-114-vue-macro.html'],
  'E-115':['Contrats Solution',10,'e-115-projets.html'],
  'E-116':['Fiche contrat Solution',10,'e-116-fiche-projet.html'],
  'E-117':['Factures Solution à traiter',10,'e-117-factures-solution.html'],
  'E-118':['Chat',10,'e-118-chat.html'],
  'E-119':['Mode appels',10,'e-119-mode-appels.html'],
  'E-121':['Séquences et modèles d’emails',10,'e-121-sequences.html'],
  'E-122':['Leads entrants',10,'e-122-leads.html'],
  'E-123':['Signaux d’achat',10,'e-123-signaux.html'],
  'E-124':['Calendrier des congés',10,'e-124-calendrier-conges.html'],
  'E-125':['À reporter dans PayFit',10,'e-125-report-payfit.html'],
  'E-126':['Mes congés et absences',10,'e-126-mes-conges.html'],
  'E-127':['Planning',10,'e-127-planning.html'],
  'E-128':['Appels',10,'e-128-appels.html'],
  'E-134':['Appels sourcing',10,'e-134-appels-sourcing.html'],
  'E-135':['Tags candidats',10,'e-135-tags.html'],
  'E-144':['Certifications',10,'e-144-certifications.html'],
  'E-145':['Fiche de poste',10,'e-145-fiche-poste.html'],
  'E-146':['Héberg. & infogérance',10,'e-146-hebergements.html'],
  'E-146C':['Nouvelle prestation d’hébergement',10,'e-146c-creer-hebergement.html'],
  'E-147':['Prestation d’hébergement',10,'e-147-fiche-hebergement.html'],
  'E-148':['Référentiels',9,'e-148-referentiels.html'],
  'E-149':['TVA des frais',9,'e-149-tva-frais.html'],
  'E-150':['Sociétés',9,'e-150-societes.html'],
  'E-151':['Étapes pipeline ESN',9,'e-151-etapes-esn.html'],
  'E-152':['Étapes pipeline Solution',9,'e-152-etapes-solution.html'],
  'E-153':['Statistiques ESN',10,'e-153-statistiques-esn.html'],
  'E-154':['Statistiques planning',10,'e-154-statistiques-planning.html'],
  'E-155':['Statistiques Read AI',10,'e-155-statistiques-readai.html'],
  'E-156':['Mémo',10,'e-156-memo.html'],
  'E-157':['Incidents qualité',4,'e-157-incidents-solution.html'],
  'E-158':['Statistiques Solution',10,'e-158-statistiques-solution.html'],
  'E-159':['Besoins Solution',10,'e-159-besoins-solution.html'],
  'E-159C':['Créer un besoin Solution',10,'e-159c-creer-besoin-solution.html'],
  'E-160':['Fiche besoin Solution',10,'e-160-fiche-besoin-solution.html'],
  'E-136':['Modèle CV',10,'e-136-modele-cv.html'],
  'E-137':['Mon compte · Connexions',10,'e-137-mon-compte.html'],
  'E-138':['Mes emails',10,'e-138-mes-emails.html'],
  'E-139':['Statistiques appels',10,'e-139-statistiques.html'],
  'E-140':['Statistiques',10,'e-140-statistiques-sourcing.html'],
  'E-141':['ConfCall',10,'e-141-readai-commerciaux.html'],
  'E-142':['Read AI sourcing',10,'e-142-readai-sourcing.html'],
  'E-143':['Read AI SDR',10,'e-143-readai-sdr.html'],
  'E-129':['Listes d’appels',10,'e-129-listes-appels.html'],
  'E-130':['Contacts',10,'e-130-contacts.html'],
  'E-131':['Suivi appels',10,'e-131-suivi-appels.html'],
  'E-132':['Deck complet',10,'e-132-deck.html'],
  'E-133':['Références',10,'e-133-references.html'],
  'EXT':['Extension Chrome (Gmail, LinkedIn)',10,'ext-chrome.html']
});
P.LOTS.push({n:10, t:'V2 · Solution (forfait) et évolutions', s:'livré'});

/* Menus */
const G = P.MENU_GROUPS;
G.solution = ['Solution','briefcase',['E-111','E-112','E-110','E-113']];
G.projets = ['Projets forfait','layers',['E-115','E-117','E-113']];
G.prosp = ['Prospection','send',['E-129','E-119','E-131','E-122','E-123']];
G.crm[2] = G.crm[2].slice(); G.crm[2].splice(G.crm[2].indexOf('E-10')+1, 0, 'E-130');
G.conges = ['Congés','calendar',['E-124','E-125']];
G.chat = ['Chat','mail',['E-118']];
G.planning = ['Planning','calendar',['E-127']];
G.appels = ['Appels Aircall','phone',['E-128']];
G.appelsC = ['Appels Aircall','phone',['E-128']];
G.appelsS = ['Appels Aircall','phone',['E-128']];
G.moi[2] = G.moi[2].concat(['E-126']);
const M = P.MENUS;
const addTo = (role, items) => { M[role] = (M[role]||[]).slice(); const i = M[role].indexOf('moi'); M[role].splice(i < 0 ? M[role].length : i, 0, ...items); };
addTo('SA', ['solution','projets','prosp','conges','chat',['macro','Vue macro','chart',['E-114']]]);
addTo('AD', ['solution','projets','conges','chat',['macro','Vue macro','chart',['E-114']]]);
addTo('DD', ['solution',['projets',['E-115','E-113']],'prosp',['conges',['E-124']],'chat']);
addTo('BU', [['prosp',['E-129','E-119','E-131','E-122','E-123']],['conges',['E-124']],'chat']);
addTo('CO', [['prosp',['E-129','E-119','E-131','E-122','E-123']],['conges',['E-124']],'chat']);
addTo('MGR', [['conges',['E-124']]]);
addTo('DL', [['conges',['E-124']]]);
addTo('SDR', ['prosp','chat']);
addTo('ADV', [['projets',['E-115','E-117']],'conges','chat']);
addTo('SAL', [['conges',['E-124']]]);
M.COS = ['accueil',['crm',['E-13','E-104','E-15','E-10']],'solution',['projets',['E-115']],['prosp',['E-129','E-119','E-131','E-122','E-123']],'variable','chat','moi'];
M.AVS = ['accueil',['crm',['E-13','E-10']],['solution',['E-111','E-112']],'variable','moi'];
M.DLS = ['accueil','projets',['conges',['E-124']],['valid','Validation des frais','check',['E-34']],'chat','moi'];
/* Deck, offres et références (21/11) : DD, Responsables de BU ESN, Administrateur, Super administrateur */
['SA','AD','DD','BU'].forEach(r => { const l = M[r] = M[r].slice(); const i = l.indexOf('chat'); l.splice(i < 0 ? l.length : i, 0, ['deck','Deck','layers',['E-132','E-133']], ['modelecv','Modèle CV','file',['E-136']]); });
/* Contacts CRM après Sociétés dans les menus CRM restreints */
Object.keys(M).forEach(r => M[r] = M[r].map(x => Array.isArray(x) && x[0]==='crm' && Array.isArray(x[1]) && !x[1].includes('E-130') ? ['crm', x[1].concat(['E-130'])] : x));
/* Menu (25/11) : CRM global (sociétés, contacts, RDV), puis Commercial ESN et Commercial Solution ; Prospection inchangée */
P.MENU_ALIAS = {
  'E-13E':{b:'E-13', l:'Pipeline ESN', et:'kanban', on:['kanban','liste','equipe','deplacement','nouveau-besoin']},
  'E-104E':{b:'E-104', l:'Forecast ESN', et:'mois', on:['mois','commercial','bu','categorie']},
  'E-13S':{b:'E-13', l:'Pipeline Solution', et:'sol-kanban', on:['sol-kanban','sol-liste','sol-equipe']},
  'E-104S':{b:'E-104', l:'Forecast Solution', et:'sol-forecast', on:['sol-forecast']}
};
G.crm = ['CRM','briefcase',['E-10','E-130','E-15']];
P.MENU_LBL = {'E-111':'Chiffrage et proposition'};
G.comEsn = ['Commercial ESN','users',['E-13E','E-104E','E-16','E-53']];
G.comSol = ['Commercial Solution','layers',['E-13S','E-104S','E-111','E-112','E-110','E-113']];
delete G.solution;
const SOLONLY = ['COS','AVS'];
Object.keys(M).forEach(r => { const src = M[r]; const ent = k => src.find(x => x === k || (Array.isArray(x) && x[0] === k));
  const c = ent('crm'), so = ent('solution'); if (!c && !so) return;
  const L = !c ? [] : typeof c === 'string' ? ['E-10','E-13','E-104','E-15','E-16','E-53'] : c[1];
  const S = !so ? null : typeof so === 'string' ? ['E-111','E-112','E-110','E-113'] : so[1];
  const solOnly = SOLONLY.includes(r);
  const crm = ['E-10','E-130','E-15'].filter(e => L.includes(e) || (e === 'E-130' && L.includes('E-10')));
  const esn = solOnly ? [] : [L.includes('E-13') && 'E-13E', L.includes('E-104') && 'E-104E', L.includes('E-16') && 'E-16', L.includes('E-53') && 'E-53'].filter(Boolean);
  const sol = (S || solOnly) ? [(L.includes('E-13')) && 'E-13S', (L.includes('E-104')) && 'E-104S'].filter(Boolean).concat(S || []) : [];
  const out = []; let done = false;
  src.forEach(x => { const k = Array.isArray(x) ? x[0] : x; if (k === 'crm' || k === 'solution') { if (!done) { done = true; if (crm.length) out.push(['crm', crm]); if (esn.length) out.push(['comEsn', esn]); if (sol.length) out.push(['comSol', sol]); } return; } out.push(x); });
  M[r] = out; });
/* Sourcing (25/11) : écran Tags candidats ; Commercial ESN et au-dessus accèdent aux candidats et aux tags */
G.sourcing = ['Sourcing','users',['E-16','E-18','E-135','E-144','E-105']];
Object.keys(M).forEach(r => { M[r] = M[r].map(x => { if (x === 'sourcing') return x; if (Array.isArray(x) && x[0] === 'sourcing' && x[1].includes('E-18') && !x[1].includes('E-135') && ['SA','AD','DD','BU','CO','DL'].includes(r)) return ['sourcing', x[1].concat(['E-135'])]; return x; }); });
['AD','DD','BU','CO'].forEach(r => { const l = M[r]; if (l.some(x => x === 'sourcing' || (Array.isArray(x) && x[0] === 'sourcing'))) return; const i = l.findIndex(x => (Array.isArray(x) ? x[0] : x) === 'comSol'), j = l.findIndex(x => (Array.isArray(x) ? x[0] : x) === 'comEsn'); const at = (i >= 0 ? i : j) + 1; l.splice(at > 0 ? at : l.length, 0, ['sourcing', ['E-18','E-135']]); });
/* Certifications (26/11) : juste sous Tags candidats, mêmes profils */
Object.keys(M).forEach(r => { M[r] = M[r].map(x => { if (Array.isArray(x) && x[0] === 'sourcing' && x[1].includes('E-135') && !x[1].includes('E-144')) { const l = x[1].slice(); l.splice(l.indexOf('E-135') + 1, 0, 'E-144'); return ['sourcing', l]; } return x; }); });

/* Planning pour tous, Appels Aircall pour les profils commerciaux et sourcing (20/11) */
Object.keys(M).forEach(r => { const l = M[r] = M[r].slice(); const add = ['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','AV','AVS'].includes(r) ? ['planning','appels'] : ['planning']; const i = l.indexOf('accueil'); l.splice(i<0?0:i+1, 0, ...add); });
Object.assign(P.MOBILE, {COS:['E-02','E-13','E-111','E-45'], DLS:['E-02','E-115','E-117','E-124'], AVS:['E-02','E-13','E-111','E-04']});

/* Accès des nouveaux rôles aux écrans existants */
const ADD = {
  COS:['E-02','E-03','E-04','E-05','E-10','E-10C','E-11','E-12','E-12C','E-13','E-14','E-14C','E-15','E-104','E-45','E-70','E-71','E-72','E-73','E-74','E-75','E-33','E-41'],
  AVS:['E-02','E-03','E-04','E-05','E-10','E-11','E-12','E-13','E-14','E-45','E-70','E-71','E-72','E-73','E-74','E-75','E-33'],
  DLS:['E-02','E-03','E-04','E-05','E-10','E-11','E-12','E-34','E-41','E-24','E-70','E-71','E-72','E-73','E-74','E-75','E-33','E-103'],
  MGR:['E-124'], ADV:['E-115','E-116','E-117'], AV:['E-45'], FRL:['E-75'], FRLS:['E-75'], PSDR:['E-75']
};
const V2ROLES = {
  'E-110':['SA','AD','DD','COS','AVS'], 'E-111':['SA','AD','DD','COS','AVS'], 'E-112':['SA','AD','DD','BU','CO','COS','AVS'], 'E-113':['SA','AD','DD','DLS','ADV'],
  'E-114':['SA','AD'], 'E-115':['SA','AD','DD','DLS','ADV','COS'], 'E-116':['SA','AD','DD','DLS','ADV','COS'], 'E-117':['SA','AD','DLS','ADV'],
  'E-118':['SA','AD','DD','BU','CO','COS','SDR','DLS','ADV','AV','AVS','DL','MGR'], 'E-119':['SA','AD','DD','SDR','CO','COS','BU'],
  'E-121':['SA','AD','DD','BU','CO','COS','SDR'], 'E-122':['SA','AD','DD','SDR','BU','CO','COS'], 'E-123':['SA','AD','DD','BU','CO','COS','SDR'],
  'E-124':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS','SAL','CSE'], 'E-125':['SA','AD','ADV'],
  'E-126':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS','SAL','CSE'], 'EXT':['SA','AD','DD','BU','CO','COS','SDR'],
  'E-153':['SA','AD','DD','BU','MGR','CO'], 'E-154':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS'], 'E-155':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','AV','AVS'], 'E-157':['SA','AD','DD','COS','DLS','ADV'], 'E-158':['SA','AD','DD','COS'], 'E-159':['SA','AD','DD','COS','AVS'], 'E-159C':['SA','AD','DD','COS','AVS','SDR','DLS'], 'E-160':['SA','AD','DD','COS','AVS'], 'E-156':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS'], 'E-128':['SA','AD','DD','BU','MGR','CO','COS','SDR','AV','AVS','DL','DLS'], 'E-134':['SA','AD','DD','BU','MGR','DL','DLS'], 'E-135':['SA','AD','DD','BU','CO','DL'], 'E-144':['SA','AD','DD','BU','CO','DL'], 'E-145':['SA','AD','DD','BU','DL'], 'E-148':['SA','AD','ADV','DD'], 'E-149':['SA','AD','ADV','DD'], 'E-150':['SA'], 'E-151':['SA'], 'E-152':['SA'], 'E-146':['SA','AD','DD','COS','AVS','DLS','ADV'], 'E-146C':['SA','AD','DD','COS','AVS','DLS','ADV'], 'E-147':['SA','AD','DD','COS','AVS','DLS','ADV'], 'E-136':['SA','AD','DD','BU'], 'E-137':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS','SAL','CSE'], 'E-138':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS'], 'E-139':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','AV','AVS'], 'E-140':['SA','AD','DD','BU','MGR','DL'], 'E-141':['SA','AD','DD','BU','MGR','CO','COS','AV','AVS','DL','DLS','SDR'], 'E-142':['SA','AD','DD','BU','MGR','DL','DLS'], 'E-143':['SA','AD','DD','BU','SDR'], 'E-18':['SA','AD','DD','BU','CO','DL','AV'], 'E-18C':['SA','AD','DD','BU','CO','DL','AV'], 'E-127':Object.keys(P.ROLES), 'E-129':['SA','AD','DD','BU','CO','COS','SDR'], 'E-131':['SA','AD','DD','SDR','CO','COS','BU'], 'E-132':['SA','AD','DD','BU'], 'E-133':['SA','AD','DD','BU'], 'E-130':['SA','AD','DD','BU','MGR','CO','COS','SDR','AV','AVS','DL','DLS','ADV'], 'E-128':['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','AV','AVS']
};
P.V2ROLES = V2ROLES;
/* Appels Aircall : commercial et sourcing séparés (22/11) */
Object.keys(M).forEach(r => { M[r] = M[r].map(x => x === 'appels' ? (['DL','DLS'].includes(r) ? 'appelsS' : ['CO','COS','SDR','AV','AVS'].includes(r) ? 'appelsC' : 'appels') : x); });
/* Menu (25/11) : Chat retiré du menu (icône dans l’en-tête) ; Deck et Modèle CV en bas, rubrique « Administration » ; Mes emails sous Ma journée ; Mon compte dans Mon espace */
P.MENU_ADMIN = ['deck','modelecv'];
const GMR = ['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','ADV','AV','AVS'];
G.moi[2] = ['E-70','E-137'].concat(G.moi[2].filter(e => e !== 'E-70'));
Object.keys(M).forEach(r => { const k = x => Array.isArray(x) ? x[0] : x; const L = M[r].filter(x => k(x) !== 'chat');
  const adm = L.filter(x => P.MENU_ADMIN.includes(k(x))), rest = L.filter(x => !P.MENU_ADMIN.includes(k(x)));
  const R2 = rest.map(x => GMR.includes(r) && k(x) === 'accueil' ? ['accueil', ['E-02','E-138','E-04']] : x); if (['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS','AV','AVS'].includes(r)) { const ia = R2.findIndex(x => /^appels/.test(k(x))); if (ia >= 0) { const x = R2[ia], four = Array.isArray(x) && x.length === 4, L = (typeof x === 'string' ? (G[x] ? G[x][2] : []) : four ? x[3] : x[1]).slice(); /* 01/12 : statistiques accessibles par l'icône de la page Appels */ R2[ia] = four ? [x[0], x[1], x[2], L] : [typeof x === 'string' ? x : x[0], L]; }  }
  const RAL = [['E-141',['SA','AD','DD','BU','MGR','CO','COS','AV','AVS','DL','DLS','SDR']]].filter(x => x[1].includes(r)).map(x => x[0]);
  if (RAL.length) { const ia2 = R2.findIndex(x => /^appels/.test(k(x))); R2.splice(ia2 >= 0 ? ia2 + 1 : R2.length, 0, RAL.length > 1 ? ['readai','ConfCall Read AI','users', RAL] : ['readai','ConfCall Read AI','users', RAL]); }
  const SSR = ['SA','AD','DD','BU','MGR','DL']; const R3 = R2.map(x => { if (!SSR.includes(r) || k(x) !== 'sourcing') return x; const l = typeof x === 'string' ? G.sourcing[2].slice() : x[1].slice(); if (l.includes('E-140')) return x; const i = l.indexOf('E-105'); l.splice(i >= 0 ? i + 1 : l.length, 0, 'E-140'); return ['sourcing', l]; });
  /* Menu (25/11) : Projets forfait dans Commercial Solution, Missions dans Commercial ESN, rubrique RH (Ressources + Congés) */
  const gl = x => typeof x === 'string' ? (G[x] ? G[x][2].slice() : []) : (x.length === 4 ? x[3].slice() : x[1].slice());
  let R4 = R3.slice(); const find = key => R4.findIndex(x => k(x) === key), merge = (from, into) => { const i = find(from), j = find(into); if (i < 0 || j < 0) return; const L = gl(R4[j]); gl(R4[i]).forEach(e => { if (!L.includes(e)) L.push(e); }); R4[j] = [into, L]; R4.splice(i, 1); };
  merge('projets', 'comSol'); merge('missions', 'comEsn');
  const iR = find('ressources'), iC = find('conges');
  const DOCR = (P.DOCS_REG || []).includes(r); if (DOCR) R4 = R4.map(x => { if (k(x) !== 'conformite') return x; const L = gl(x).filter(e => e !== 'E-56'); return L.length ? ['conformite', L] : null; }).filter(Boolean);
  if (iR >= 0 || iC >= 0 || DOCR) { const rl = iR >= 0 ? gl(R4[iR]) : [], cl = iC >= 0 ? gl(R4[iC]) : [], at = [iR, iC].some(x => x >= 0) ? Math.min(...[iR, iC].filter(x => x >= 0)) : Math.max(0, R4.findIndex(x => ['activite','finance','pilotage','conformite','parametres'].includes(k(x)))); if (rl.length + cl.length + (DOCR ? 1 : 0) > 1) { const L = rl.concat(cl).concat(DOCR ? ['E-56'] : []); R4 = R4.filter(x => !['ressources','conges'].includes(k(x))); R4.splice(at, 0, ['rh','RH','id', L]); } }
  M[r] = R4.concat(adm); });
/* 01/12 : plus de rubrique « Accueil » : Ma journée puis Mes emails en entrées de premier niveau */
Object.keys(M).forEach(r => { const out = []; M[r].forEach(x => { const key = Array.isArray(x) ? x[0] : x; if (key !== 'accueil') { out.push(x); return; } const L = (typeof x === 'string' ? (G.accueil ? G.accueil[2] : []) : x.length === 4 ? x[3] : x[1]).filter(e => e !== 'E-04'); if (L.includes('E-02')) out.push(['mjour', 'Ma journée', 'home', ['E-02']]); if (L.includes('E-138')) out.push(['mmails', 'Mes emails', 'mail', ['E-138']]); if (L.includes('E-138')) out.push(['mmemo', 'Mémo', 'bookmark', ['E-156']]); L.filter(e => !['E-02','E-138'].includes(e)).forEach(e => out.push([e + '-k', (P.SCREENS[e] || [e])[0], 'home', [e]])); }); M[r] = out; });
/* 01/12 : le Centre d'alertes n'est plus dans le menu (accès par la cloche de l'en-tête) */
Object.keys(M).forEach(r => { M[r] = M[r].map(x => { if (x === 'E-04') return null; if (typeof x === 'string') { const g = G[x]; return g && g[2].includes('E-04') ? [x, g[2].filter(e => e !== 'E-04')] : x; } const four = x.length === 4, L = four ? x[3] : x[1]; if (!Array.isArray(L) || !L.includes('E-04')) return x; const L2 = L.filter(e => e !== 'E-04'); return L2.length ? (four ? [x[0], x[1], x[2], L2] : [x[0], L2]) : null; }).filter(Boolean); });
/* Menu (26/11, D288) : Fournisseurs (E-24) passe dans la rubrique RH */
Object.keys(M).forEach(r => { let at = -1; const L0 = M[r]; M[r] = L0.map((x, i) => { const key = typeof x === 'string' ? x : x[0]; if (key === 'rh') return x; const four = Array.isArray(x) && x.length === 4, L = (typeof x === 'string' ? (G[x] ? G[x][2] : []) : four ? x[3] : x[1]); if (!L || !L.includes('E-24')) return x; at = i; const L2 = L.filter(e => e !== 'E-24'); if (!L2.length) return null; return four ? [x[0], x[1], x[2], L2] : typeof x === 'string' ? [x, L2] : [x[0], L2]; });
  if (at < 0) { M[r] = M[r].filter(Boolean); return; } const ir = M[r].findIndex(x => x && (typeof x === 'string' ? x : x[0]) === 'rh');
  if (ir >= 0) { const x = M[r][ir]; M[r][ir] = ['rh', x[1] || 'RH', x[2] || 'id', (x.length === 4 ? x[3] : x[1]).concat(['E-24'])]; } else M[r].splice(at + 1, 0, ['rh', 'RH', 'id', ['E-24']]); M[r] = M[r].filter(Boolean); });
/* Paramètres (26/11, D292) : Réglages (ex-Paramètres et référentiels), puis Référentiels, TVA des frais, Sociétés (super administrateur) */
Object.keys(M).forEach(r => { const ip = M[r].findIndex(x => (typeof x === 'string' ? x : x[0]) === 'parametres'); if (ip < 0) return; const x = M[r][ip], L = (typeof x === 'string' ? G.parametres[2] : x.length === 4 ? x[3] : x[1]).slice(), i = L.indexOf('E-90'); if (i < 0) return; const add = ['E-148','E-149'].concat(r === 'SA' ? ['E-150','E-151','E-152'] : []).filter(e => !L.includes(e)); L.splice(i + 1, 0, ...add); M[r][ip] = ['parametres', L]; });
/* Statistiques ESN (27/11, D352) : entrée « Statistiques » sous « Incidents qualité » dans Commercial ESN */
Object.keys(M).forEach(r => { if (!['SA','AD','DD','BU','MGR','CO'].includes(r)) return; M[r] = M[r].map(x => { const key = typeof x === 'string' ? x : x[0]; if (key !== 'comEsn') return x; const four = Array.isArray(x) && x.length === 4, L = (typeof x === 'string' ? G.comEsn[2] : four ? x[3] : x[1]).slice(); if (L.includes('E-153')) return x; const i = L.indexOf('E-98'); L.splice(i >= 0 ? i + 1 : L.length, 0, 'E-153'); return four ? [x[0], x[1], x[2], L] : [key, L]; }); });
/* Statistiques planning (30/11) : la rubrique Planning devient Planning + Statistiques planning */
Object.keys(M).forEach(r => { if (!['SA','AD','DD','BU','MGR','CO','COS','SDR','DL','DLS'].includes(r)) return; M[r] = M[r].map(x => { const key = typeof x === 'string' ? x : x[0]; if (key !== 'planning') return x; const four = Array.isArray(x) && x.length === 4, L = (typeof x === 'string' ? G.planning[2] : four ? x[3] : x[1]).slice(); if (!L.includes('E-154')) L.push('E-154'); return ['planning', 'Planning', 'calendar', L]; }); });
/* Hébergement et infogérance (26/11, D282) : entrée de menu après Commercial Solution */
G.heb = ['Héberg. & infogérance','globe',['E-146']];
['SA','AD','DD','COS','AVS','DLS','ADV'].forEach(r => { const l = M[r]; if (!l || l.some(x => (Array.isArray(x) ? x[0] : x) === 'heb')) return; const ks = l.map(x => Array.isArray(x) ? x[0] : x); let at = ks.indexOf('comSol'); if (at < 0) at = ks.indexOf('solution'); if (at < 0) at = ks.indexOf('projets'); if (at < 0) at = Math.max(0, ks.findIndex(k => ['activite','finance','pilotage','variable','moi'].includes(k)) - 1); l.splice(at + 1, 0, 'heb'); });
/* Menu (26/11, D287) : Tags candidats et Certifications sortent de Sourcing et rejoignent la rubrique Paramètres (créée si besoin, ex. Delivery ESN) */
Object.keys(M).forEach(r => { const has = (P.V2ROLES || {})['E-135'] ? null : null; let moved = [];
  M[r] = M[r].map(x => { const key = typeof x === 'string' ? x : x[0]; if (key !== 'sourcing') return x; const four = Array.isArray(x) && x.length === 4, L = (typeof x === 'string' ? G.sourcing[2] : four ? x[3] : x[1]).slice(); moved = ['E-135','E-144'].filter(e => L.includes(e)); if (!moved.length) return x; const L2 = L.filter(e => !moved.includes(e) && e !== '#~'); return four ? [x[0], x[1], x[2], L2] : ['sourcing', L2]; });
  if (!moved.length) return; const ip = M[r].findIndex(x => (typeof x === 'string' ? x : x[0]) === 'parametres');
  if (ip >= 0) { const x = M[r][ip], L = (typeof x === 'string' ? G.parametres[2] : x.length === 4 ? x[3] : x[1]).slice(); moved.forEach(e => { if (!L.includes(e)) L.push(e); }); M[r][ip] = ['parametres', L]; }
  else { const im = M[r].findIndex(x => ['moi'].includes(typeof x === 'string' ? x : x[0])); M[r].splice(im >= 0 ? im : M[r].length, 0, ['parametres', moved]); } });
if (window.PAGE) {
  if (PAGE.roles) Object.entries(ADD).forEach(([r, list]) => { if (list.includes(PAGE.id) && !PAGE.roles.includes(r)) PAGE.roles.push(r); });
  /* États V2 ajoutés aux écrans existants (le rendu est dans v2.js) */
  const ET = {
    'E-02':[['v2-brief','V2 · Brief IA et propositions Read AI'],['v2-completer','V2 · Fiches à compléter et points trimestriels']],
    'E-04':[['v2-validations','V2 · Validations : remise, marge plancher, congés'],['v2-ext','V2 · Signal d’achat et affaire dormante']],
    'E-10':[['v2-activite','V2 · Sociétés par activité'],['v2-cibles','V2 · Sociétés cibles (DD)']],
    'E-10C':[['v2-categorie','V2 · Catégorie Solution / ESN'],['v2-doublon','V2 · Client existant dans l’autre activité']],
    'E-11':[['v2-onglets','V2 · Onglets Solution et ESN'],['v2-sol','V2 · Vue Commercial Solution (cloisonnée)']],
    'E-12':[['v2-enrichir','V2 · Enrichir (Lusha) et Lemlist'],['v2-email','V2 · Écrire depuis un modèle'],['v2-lemlist-sortie','V2 · Sortie automatique de Lemlist'],['v2-lemlist-envoi','V2 · Envoyer dans une campagne Lemlist (API)'],['v2-lemlist-trace','V2 · Envoi Lemlist tracé'],['v2-aircall','V2 · Appels Aircall du contact'],['v2-360','V2 · Vue complète : appels, notes, affaires']],
    'E-13':[['sol-kanban','Pipeline Solution · kanban (frise)'],['sol-liste','Pipeline Solution · liste'],['sol-equipe','Pipeline Solution · vue équipe']],
    'E-14':[['sol-affaire','V2 · Affaire Solution'],['sol-bloque','V2 · Passage à Proposition bloqué'],['sol-jalons','V2 · Jalons de facturation'],['sol-signee','V2 · Signée : passation et projet'],['sol-readai','V2 · Compte rendu Read AI'],['esn-plancher','V2 · ESN : marge sous le plancher'],['esn-type','V2 · Changer le type (DD)'],['sol-perdue','V2 · Affaire Solution perdue']],
    'E-14C':[['v2-type','V2 · Type de l’affaire selon l’activité']],
    'E-15':[['v2-type','V2 · RDV typé Solution / ESN et écrit dans l’agenda'],['v2-valider-sol','V2 · Validation d’un RDV Solution (DD)']],
    'E-20':[['v2-revalo','V2 · Campagne de revalorisation des TJM']],
    'E-30':[['v2-conges','V2 · Congés validés (infobulle)']],
    'E-35':[['v2-attribuer','V2 · Titres à attribuer (PayFit)'],['v2-fige','V2 · Liste figée (Edenred)'],['v2-controle','V2 · Contrôle après clôture de paie']],
    'E-41':[['v2-solution','V2 · Factures Solution (Pennylane)']],
    'E-45':[['sol-variable','V2 · Variable Solution'],['v2-dd','V2 · Variable DD en deux parts'],['v2-sdr','V2 · Prime SDR par activité']],
    'E-46':[['v2-briques','V2 · Briques Solution et prime SDR par activité']],
    'E-50':[['v2-conso','V2 · Consolidé Solution / ESN'],['sol-tableau','V2 · Tableau Solution']],
    'E-70':[['v2-conges','V2 · Congés et absences']],
    'E-75':[['v2-fil','V2 · Fil « pris en compte »'],['v2-annulation','V2 · Demande d’annulation de congé']],
    'E-76':[['v2-tous','V2 · Messagerie de tous les comptes'],['v2-supprimer','V2 · Supprimer un message (DD et au-dessus)']],
    'E-81':[['sol-factures','V2 · Solution : déposer une facture'],['sol-affectation','V2 · Solution : demander une affectation']],
    'E-82':[['v2-type','V2 · RDV typé Solution / ESN']],
    'E-90':[['v2-auto','V2 · Automatisations'],['v2-seuils','V2 · Pipelines et seuils']],
    'E-91C':[['v2-activite','V2 · Rôles V2 et cases Solution / ESN']],
    'E-92':[['v2-connecteurs','V2 · Connecteurs V2']],
    'E-102':[['v2-matrice','V2 · Matrice avec périmètre d’activité']],
    'E-104':[['sol-forecast','V2 · Forecast Solution']]
  };
  if (ET[PAGE.id]) PAGE.etats = (PAGE.etats||[]).concat(ET[PAGE.id]);
}
})();

/* 02/12 : Incidents qualité Solution (E-157) dans Commercial Solution */
(function () { const P = window.PULSAR, M = P.MENU || P.MENUS; if (!M) return; Object.keys(M).forEach(r => { if (!(P.ROLES_OF && P.ROLES_OF['E-157'] ? P.ROLES_OF['E-157'] : ['SA','AD','DD','COS','DLS','ADV']).includes(r)) return; M[r] = M[r].map(x => { const key = Array.isArray(x) ? x[0] : x; if (key !== 'comSol') return x; const L = (typeof x === 'string' ? (P.MENU_GROUPS && P.MENU_GROUPS.comSol ? P.MENU_GROUPS.comSol[2] : []) : x.length === 4 ? x[3] : x[1]).slice(); if (!L.includes('E-157')) L.push('E-157'); if (['SA','AD','DD','COS'].includes(r) && !L.includes('E-158')) L.push('E-158'); if (['SA','AD','DD','COS','AVS'].includes(r) && !L.includes('E-159')) { const i = L.indexOf('E-104S'); L.splice(i >= 0 ? i + 1 : 0, 0, 'E-159'); } return x.length === 4 ? [x[0], x[1], x[2], L] : ['comSol', L]; }); }); })();
/* Contrats cadres ESN (06/12) : entrée de menu sous « Contrats ESN » */
(function () { const P = window.PULSAR; P.SCREENS['E-161'] = ['Contrats cadres ESN',4,'e-161-contrats-cadres.html']; P.SCREENS['E-162'] = ['Fiche contrat cadre',4,'e-162-fiche-contrat-cadre.html'];
  const RO = ['SA','AD','DD','BU','CO','DL','ADV']; if (P.V2ROLES) { P.V2ROLES['E-161'] = RO; P.V2ROLES['E-162'] = RO; }
  const ins = a => { if (!Array.isArray(a)) return; const i = a.indexOf('E-20'); if (i >= 0 && !a.includes('E-161')) a.splice(i + 1, 0, 'E-161'); a.forEach(ins); };
  const M = P.MENU || P.MENUS; if (M) Object.keys(M).forEach(r => { if (RO.includes(r)) ins(M[r]); });
  ['MENU_GROUPS'].forEach(k => P[k] && Object.values(P[k]).forEach(ins)); })();
/* Contrats cadres Solution (06/12) : entrée de menu sous « Contrats Solution » */
(function () { const P = window.PULSAR; P.SCREENS['E-163'] = ['Contrats cadres Solution',10,'e-163-contrats-cadres-solution.html']; P.SCREENS['E-164'] = ['Fiche contrat cadre Solution',10,'e-164-fiche-contrat-cadre-solution.html'];
  const RO = ['SA','AD','DD','DLS','ADV','COS']; if (P.V2ROLES) { P.V2ROLES['E-163'] = RO; P.V2ROLES['E-164'] = RO; }
  const ins = a => { if (!Array.isArray(a)) return; const i = a.indexOf('E-115'); if (i >= 0 && !a.includes('E-163')) a.splice(i + 1, 0, 'E-163'); a.forEach(ins); };
  const M = P.MENU || P.MENUS; if (M) Object.keys(M).forEach(r => { if (RO.includes(r)) ins(M[r]); });
  P.MENU_GROUPS && Object.values(P.MENU_GROUPS).forEach(ins); })();
/* Rubrique « Fournisseurs » (06/12) : Fournisseurs (E-24, sorti de RH) et Contrats fournisseurs (E-165) */
(function () { const P = window.PULSAR; P.SCREENS['E-165'] = ['Contrats fournisseurs',4,'e-165-contrats-fournisseurs.html']; P.SCREENS['E-166'] = ['Fiche contrat fournisseur',4,'e-166-fiche-contrat-fournisseur.html']; P.SCREENS['E-167'] = ['Fiche fournisseur',4,'e-167-fiche-fournisseur.html']; if (P.SCREENS['E-24']) P.SCREENS['E-24'][0] = 'Fournisseurs';
  const RO = ['SA','AD','DD','ADV','DLS']; if (P.V2ROLES) ['E-165','E-166','E-167'].forEach(e => P.V2ROLES[e] = RO);
  const M = P.MENU || P.MENUS; if (!M) return; const key = x => typeof x === 'string' ? x : x[0], lst = x => typeof x === 'string' ? ((P.MENU_GROUPS || {})[x] || [])[2] || [] : x.length === 4 ? x[3] : x[1];
  Object.keys(M).forEach(r => { const L = M[r]; if (!Array.isArray(L) || L.some(x => key(x) === 'fourn')) return; let at = -1;
    M[r] = L.map((x, i) => { const l = lst(x); if (!Array.isArray(l) || !l.includes('E-24')) return x; at = i; const l2 = l.filter(e => e !== 'E-24'); if (!l2.length) return null; return typeof x === 'string' ? [x, l2] : x.length === 4 ? [x[0], x[1], x[2], l2] : [x[0], l2]; });
    if (at < 0) { if (!RO.includes(r)) { M[r] = M[r].filter(Boolean); return; } at = M[r].findIndex(x => x && ['activite','finance','pilotage'].includes(key(x))); if (at < 0) at = M[r].length - 1; at--; }
    M[r] = M[r].filter(Boolean); const ic = M[r].findIndex(x => key(x) === 'crm'); M[r].splice(ic >= 0 ? ic + 1 : Math.max(0, at + 1), 0, ['fourn', 'Fournisseurs', 'truck', ['E-24','E-165']]); }); })();
/* RH (06/12) : « Ressources » devient « Salariés » ; freelances, auto-entrepreneurs et portés sont gérés dans la rubrique Fournisseurs */
(function () { const P = window.PULSAR; if (P.SCREENS && P.SCREENS['E-26']) P.SCREENS['E-26'][0] = 'Salariés'; })();
/* Menu (06/12) : Sourcing sous Fournisseurs (ou sous CRM à défaut) ; Appels Aircall et ConfCall Read AI sous RH */
(function () { const P = window.PULSAR, M = P.MENU || P.MENUS; if (!M) return; const key = x => typeof x === 'string' ? x : x[0];
  Object.keys(M).forEach(r => { let L = M[r]; if (!Array.isArray(L)) return;
    const is = L.findIndex(x => key(x) === 'sourcing'); if (is >= 0) { const s = L.splice(is, 1)[0], ia = ['fourn','crm'].map(k => L.findIndex(x => key(x) === k)).find(i => i >= 0); L.splice(ia != null && ia >= 0 ? ia + 1 : is, 0, s); }
    if (L.some(x => key(x) === 'rh')) { const mv = L.filter(x => /^appels|^readai$/.test(key(x))); L = L.filter(x => !mv.includes(x)); L.splice(L.findIndex(x => key(x) === 'rh') + 1, 0, ...mv); }
    M[r] = L; }); })();
