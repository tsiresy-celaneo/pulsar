/* Pulsar V2 — cœur : interrupteur Solution | ESN | Consolidé, cloisonnement, rendu des écrans V2.
   Chargé après le script de la page, donc ses rendus passent en dernier. */
(function(){
const P = window.PULSAR, st = P.state;
try { const q = new URLSearchParams(location.search); if (['SOL','ESN','CONS'].includes(q.get('act'))) st.act = q.get('act'); } catch(e){}

/* Activité courante (D3, D4, D50, D78) */
P.actRoles = () => P.roles().map(r => P.ACT_ROLE[r]).filter(Boolean);
P.actChoices = () => {
  const a = P.actRoles(), roles = P.roles();
  if (a.includes('DIR')) return ['SOL','ESN','CONS'];
  if (a.includes('SOL') && a.includes('ESN')) return ['SOL','ESN'];
  return null;
};
P.act = () => {
  const c = P.actChoices(), a = P.actRoles();
  if (c) return c.includes(st.act) ? st.act : (c.includes('CONS') ? 'CONS' : c[0]);
  if (a.includes('SOL')) return 'SOL';
  if (a.includes('ESN')) return 'ESN';
  return 'ALL';
};
P.ACT_LBL = {SOL:'Solution', ESN:'ESN', CONS:'Consolidé', ALL:'Solution et ESN'};
P.ACT_TIP = {SOL:['Mode Solution','Vente de solutions au forfait : affaires, chiffrages, projets, jalons et indicateurs Solution uniquement.'], ESN:['Mode ESN','Régie informatique : besoins, consultants, missions et indicateurs ESN uniquement.'], CONS:['Vue consolidée','Vente de solutions au forfait et régie informatique réunies : chiffres côte à côte, puis le total.']};
P.actBtn = (x, a) => `<button type="button" role="radio" aria-checked="${x===a}" class="act-${x.toLowerCase()} ${x===a?'on':''}" data-tip-t="${P.ACT_TIP[x][0]}" data-tip="${P.ACT_TIP[x][1]}" onclick="PULSAR.setAct('${x}')">${P.ACT_LBL[x]}</button>`;
P.setAct = a => P.set({act:a});
const nav0 = P.nav;
P.nav = (url, extra={}) => nav0(url, Object.assign(P.actChoices() ? {act:P.act()} : {}, extra));

/* Interrupteur dans le header (D3, D76) */
const rs0 = P.renderShell;
P.renderShell = function(){
  rs0.apply(this, arguments);
  const top = document.getElementById('top'); if (!top) return;
  const c = P.actChoices(), a = P.act();
  top.dataset.act = a;
  const noDim = ['E-70','E-71','E-72','E-73','E-74','E-75','E-90','E-91','E-91C','E-92','E-93','E-94','E-95','E-96','E-97','E-99','E-56','E-57','E-58','E-59','E-60','E-126'].includes(PAGE.id);
  if (!c || noDim) return;
  const sp = top.querySelector('.top-sp');
  const html = `<div class="act-sw" role="radiogroup" aria-label="Activité affichée" data-spec="v2-switch">${c.map(x=>P.actBtn(x,a)).join('')}</div>`;
  if (sp) sp.insertAdjacentHTML('beforebegin', html);
};

/* Annotations V2 communes */
window.PAGE && (PAGE.annotations = Object.assign(PAGE.annotations||{}, {
  'v2-switch':{t:'Interrupteur d’activité',d:'Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité.',refs:['D3','D4','D50','D76','D77']},
  'rte':{t:'Descriptif du besoin',d:'Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching.',refs:['CR 20/11']},
  'pj':{t:'Pièces jointes du besoin',d:'Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire.',refs:['CR 20/11']},
  'besoin':{t:'Besoin du client',d:'Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing.',refs:['CR 20/11']},
  'ia-cv':{t:'Analyser un CV',d:'CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs.',refs:['CR 20/11']},
  'ia-res':{t:'Résultat du matching',d:'Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles).',refs:['CR 20/11']},
  'ia-top':{t:'Les 10 meilleurs candidats',d:'Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche.',refs:['CR 20/11']},
  'prop-gen':{t:'Générer la proposition',d:'Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil.',refs:['CR 20/11']},
  'readai':{t:'Compte rendu Read AI',d:'Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher.',refs:['CR 20/11','D24']},
  'gran':{t:'Granularité',d:'Mois ou trimestre, identique pour Solution et ESN.',refs:['CR 20/11']},
  'g-pers':{t:'CA signé par personne',d:'Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu).',refs:['CR 20/11']},
  'next':{t:'Prochaines étapes clés',d:'Affaires à plus fort enjeu des deux activités, par échéance.',refs:['CR 20/11']},
  'v2-cloison':{t:'Cloisonnement',d:'Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés.',refs:['D7']},
  'v2-new':{t:'Évolution V2',d:'Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026.',refs:['Analyse d’impact V2']}
}));

/* Rendu : un écran V2 ou un état V2 remplace le contenu de la page */
P.V2 = P.V2 || {};
P.renderers.push(function(etat){
  const f = P.V2[PAGE.id]; if (!f) return;
  const html = f(etat); if (html == null) return;
  const page = document.getElementById('page'); if (page) page.innerHTML = html;
  if (P.V2after && P.V2after[PAGE.id]) P.V2after[PAGE.id](etat);
});
})();
