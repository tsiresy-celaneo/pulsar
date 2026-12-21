/* Pulsar — interrupteur « Dév » : spécification de développement complète de l'écran (panneau latéral).
   Assemble : fiche dédiée (devspec-data.js), références du cahier des charges (F, RG, CA, JOB, EM dans specs-full.js),
   décisions V2, annotations des éléments, états, règles transverses. Exclu de la recette guidée et des pages de maquette. */
(function(){
const P = window.PULSAR; if (!P || !window.PAGE) return;
const st = P.state;
try { const q = new URLSearchParams(location.search); if (q.get('dev')) st.dev = q.get('dev') === '1'; } catch(e){}
const ELIGIBLE = /^(E-\d+C?|EXT)$/.test(PAGE.id);
const S = () => P.SPECS || {};
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* La navigation transporte l'interrupteur */
const nav1 = P.nav;
P.nav = (url, extra={}) => nav1(url, Object.assign(st.dev ? {dev:'1'} : {}, extra));
P.setDev = on => { P.set({dev: on}); P.toast(on ? 'Spécification de développement affichée' : 'Spécification de développement masquée', null, 'info'); };

/* Groupe de menu de l'écran (pour la provenance par défaut) */
const groupOf = id => { for (const [k, g] of Object.entries(P.MENU_GROUPS || {})) if ((g[2]||[]).includes(id)) return k; return null; };
const roleNames = list => (list || []).map(r => (P.ROLES[r] ? P.ROLES[r].nom : r)).join(', ');

/* Références liées à l'écran */
function linked(id){
  const d = S(), re = new RegExp('(^|[^0-9A-Z-])' + id.replace('-', '\\-') + '(?![0-9C])');
  const F = Object.keys(d).filter(k => /^F-\d+$/.test(k) && re.test(d[k]));
  const refs = new Set((PAGE.refs || []).flatMap(r => String(r).split(/[ ,;]+/)));
  Object.values(PAGE.annotations || {}).forEach(a => (a.refs || []).forEach(r => refs.add(r)));
  const ds = P.DEVSPEC && P.DEVSPEC[id]; (ds && ds.refs || []).forEach(r => refs.add(r));
  F.forEach(f => (d[f].match(/RG-[A-Z]+-\d+/g) || []).forEach(r => refs.add(r)));
  [...refs].filter(r => /^F-\d+$/.test(r)).forEach(f => { if (!F.includes(f) && d[f]) F.push(f); });
  const RG = [...new Set([...refs].filter(r => /^RG-[A-Z]+-\d+$/.test(r) && d[r]))].sort();
  const JOB = Object.keys(d).filter(k => /^JOB-\d+$/.test(k) && (re.test(d[k]) || RG.some(r => d[k].includes(r)) || refs.has(k)));
  const EMs = new Set([...refs].filter(r => /^EM-\d+$/.test(r)));
  JOB.concat(F).forEach(k => (d[k].match(/EM-\d+/g) || []).forEach(e => EMs.add(e)));
  const EM = [...EMs].filter(e => d[e]).sort((a,b)=>+a.slice(3)-+b.slice(3));
  const keys = new Set(F.concat(RG));
  const CA = Object.keys(d).filter(k => /^CA-\d+$/.test(k) && ((d[k].match(/^\[([^\]]+)\]/) || [,''])[1].split(/,\s*/).some(x => keys.has(x.trim()))));
  const UC = Object.keys(d).filter(k => /^UC-\d+$/.test(k) && re.test(d[k]));
  const D = [...new Set([...refs].filter(r => /^D\d+$/.test(r)))].sort((a,b)=>+a.slice(1)-+b.slice(1));
  return {F: F.sort(), RG, JOB, EM, CA, UC, D};
}

const TRANSVERSE = [
  ['Droits et périmètre','Un utilisateur ne voit que son périmètre (rôle + organigramme daté) ; tout accès hors périmètre affiche l’état « Accès refusé » (RG-SEC-02).'],
  ['Cloisonnement des activités','Un profil Solution ne voit aucun chiffre ESN et inversement ; contacts, emails et RDV d’un client commun sont partagés (D7). Interrupteur Solution | ESN | Consolidé pour la direction et les cumuls, repère fixe sinon (D3, D4, D90) ; dernière position mémorisée (D50).'],
  ['Retour utilisateur','Calque de confirmation en haut de l’écran après chaque enregistrement, création, modification, validation, envoi ou suppression ; « Annuler » pour une suppression ; disparition après 4 s (D89). Toute suppression passe par une confirmation.'],
  ['États communs','Chaque écran gère : chargement (squelettes), erreur technique (message + réessayer), accès refusé, lecture seule (« voir en tant que »), liste vide (message et action).'],
  ['Formats','Dates en français (« 10 nov. 2026 », heures « 14 h 30 ») ; montants en euros HT avec espace fine (« 132 000 € ») ; pourcentages à une décimale (« 26,0 % ») ; codes en police à chasse fixe.'],
  ['Tableaux','Tri par colonne, recherche, filtres selon le contexte, 50 lignes par page, colonnes affichables, sélection multiple quand une action groupée existe.'],
  ['Traçabilité','Toute création, modification, validation et suppression est inscrite au journal d’audit (auteur, date, avant / après).'],
  ['Accessibilité','Navigation au clavier, focus visible, libellés sur tous les champs, contrastes WCAG AA, pas d’information portée par la couleur seule.'],
  ['Responsive','Desktop d’abord ; tablette et mobile : colonnes empilées, tableaux en cartes, barre de navigation basse.'],
  ['Emails sortants','Tout email envoyé par Pulsar (réclamations fournisseurs, invitations, relances, notifications) part par l’API Resend (resend.com) depuis un domaine CELANEO vérifié : enregistrements SPF, DKIM et DMARC à configurer sur le DNS, adresse d’expédition unique contact-pulsar@celaneo.com pour tous les emails (réponse vers l’utilisateur émetteur), webhooks Resend (délivré, rebond, plainte) remontés sur l’envoi, copie conservée dans l’historique de la fiche concernée (D381).'],
  ['Performance','Affichage initial < 2 s ; listes paginées côté serveur ; recherche instantanée (Ctrl+K).']
];

function build(){
  const id = PAGE.id, d = S(), ds = (P.DEVSPEC || {})[id] || {}, L = linked(id), grp = groupOf(id);
  const sec = (t, body, open) => body ? `<details class="dv-s" ${open?'open':''}><summary>${t}</summary><div class="dv-b">${body}</div></details>` : '';
  const ul = items => items && items.length ? `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const ref = (k, txt) => `<li><b class="dv-k">${k}</b> ${esc(txt)}</li>`;
  const refs = (list, max) => list.length ? `<ul class="dv-refs">${list.slice(0, max||99).map(k => ref(k, d[k] || P.DECISIONS[k] || '')).join('')}</ul>${list.length > (max||99) ? `<p class="dv-more">+ ${list.length-(max||99)} autres dans le cahier des charges</p>` : ''}` : '';
  const tbl = (head, rows) => rows && rows.length ? `<table class="dv-t"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c||'')}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  const sources = ds.donnees || (grp && P.DEV_SOURCES[grp]) || [['Données de l’écran','Base Pulsar','Saisie et calculs internes']];
  const etats = (PAGE.etats || []).map(e => `<li><span class="dv-code">${e[0]}</span> ${esc(e[1])}${e[0]===P.etat()?' <b class="dv-cur">affiché</b>':''}</li>`).join('');
  const ann = Object.entries(PAGE.annotations || {}).map(([k, a]) => [a.t || k, a.d || '', (a.refs||[]).join(', ')]);
  const D = [...new Set(L.D.concat((ds.refs||[]).filter(r=>/^D\d+$/.test(r))))].sort((a,b)=>+a.slice(1)-+b.slice(1));
  return `<div class="dv-h"><div><div class="dv-ey">Spécification de développement</div><h2>${esc(PAGE.titre)}</h2><div class="dv-meta"><span class="dv-code">${id}</span> ${PAGE.url?`<span class="dv-code">${esc(PAGE.url)}</span>`:''} lot ${esc(PAGE.lotDev||PAGE.lot||'—')}</div></div><button type="button" class="dv-x" aria-label="Masquer la spécification" onclick="PULSAR.setDev(false)">×</button></div>
  <div class="dv-act"><button type="button" class="btn sm" onclick="PULSAR.devCopy()">Copier la spécification</button><button type="button" class="btn sm ghost" onclick="document.querySelectorAll('#devspec details').forEach(x=>x.open=true)">Tout déplier</button></div>
  <div id="dv-body">` +
  sec('1. Objet de l’écran', `<p>${esc(ds.but || (PAGE.doc && PAGE.doc.but) || '')}</p>${ul((PAGE.notes||[]).map(n => String(n).replace(/\s*Rendu : assets\/[\w.-]+\.?/g,'')).filter(n => n && !/^Choisissez|maquette/i.test(n)).map(esc))}`, true) +
  sec('2. Accès et droits', `<p><b>Rôles autorisés :</b> ${esc(roleNames(PAGE.roles)) || 'tous'}.</p><p>Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).</p>`, true) +
  sec(`3. États à développer · ${(PAGE.etats||[]).length}`, `<ul class="dv-etats">${etats}</ul><p class="dv-more">Plus les états communs : chargement, erreur, accès refusé, lecture seule.</p>`, true) +
  sec('4. Données affichées et provenance', tbl(['Donnée','Source','Précision'], sources), true) +
  sec('5. Règles métier', ul((ds.regles||[]).map(esc)) + refs(L.RG), true) +
  sec('6. Actions et effets', tbl(['Action','Effet'], ds.actions) + (ann.length ? `<p class="dv-lbl">Éléments de l’écran (annotations)</p>` + tbl(['Élément','Comportement','Réf.'], ann) : ''), true) +
  sec(`7. Fonctionnalités du cahier des charges · ${L.F.length}`, refs(L.F)) +
  sec(`8. Tâches automatiques et emails · ${L.JOB.length + L.EM.length + (ds.routines||[]).length}`, ul((ds.routines||[]).map(esc)) + refs(L.JOB) + refs(L.EM)) +
  sec(`9. Critères d’acceptation · ${(ds.criteres||[]).length + L.CA.length}`, ul((ds.criteres||[]).map(esc)) + refs(L.CA, 25)) +
  sec(`10. Décisions de cadrage · ${D.length}`, refs(D)) +
  sec(`11. Cas d’usage de référence · ${L.UC.length}`, refs(L.UC, 6)) +
  sec('12. Règles transverses (tous les écrans)', `<ul>${TRANSVERSE.map(t=>`<li><b>${t[0]}.</b> ${esc(t[1])}</li>`).join('')}</ul>`) +
  `</div>`;
}
P.devCopy = () => { const b = document.getElementById('devspec'); if (!b) return;
  const txt = [...b.querySelectorAll('h2, summary, .dv-b p, .dv-b li, .dv-b tr')].map(e => e.tagName==='SUMMARY' ? '\n## ' + e.innerText : e.tagName==='TR' ? [...e.children].map(c=>c.innerText).join(' | ') : (e.tagName==='LI' ? '- ' : '') + e.innerText).join('\n');
  try { navigator.clipboard.writeText('# ' + txt).then(() => P.toast('Spécification copiée'), () => P.toast('Copie refusée par le navigateur', null, 'warn')); } catch(e) { P.toast('Copie impossible ici', null, 'warn'); } };

function render(){
  const root = document.documentElement;
  /* Interrupteur dans la barre de maquette */
  const bar = document.getElementById('mqbar');
  if (bar && ELIGIBLE) {
    let sw = document.getElementById('mq-dev');
    if (!sw) { sw = document.createElement('button'); sw.type = 'button'; sw.id = 'mq-dev'; sw.className = 'mq-dev'; sw.setAttribute('role','switch'); sw.title = 'Spécification de développement de l’écran (Alt+D)'; sw.onclick = () => P.setDev(!st.dev); }
    const pill = bar.querySelector('#mq-open');
    if (pill && sw.previousElementSibling !== pill) pill.after(sw); else if (!pill && sw.parentNode !== bar) bar.appendChild(sw);
    sw.setAttribute('aria-checked', !!st.dev); sw.innerHTML = `<span class="mq-dev-k"></span>Dév ${st.dev?'ON':'OFF'}`;
  }
  let panel = document.getElementById('devspec');
  const on = !!st.dev && ELIGIBLE && !root.classList.contains('rec-on');
  root.classList.toggle('dev-on', on);
  if (!on) { if (panel) panel.remove(); return; }
  if (!panel) { panel = document.createElement('aside'); panel.id = 'devspec'; panel.setAttribute('aria-label','Spécification de développement'); document.body.appendChild(panel); }
  const keep = panel.querySelector('#dv-body') ? panel.scrollTop : 0;
  const open = [...panel.querySelectorAll('details')].map(x => x.open);
  panel.innerHTML = build();
  if (open.length) panel.querySelectorAll('details').forEach((x, i) => { if (open[i] !== undefined) x.open = open[i]; });
  panel.scrollTop = keep;
}
const ap0 = P.apply; P.apply = function(){ ap0.apply(this, arguments); try { render(); } catch(e){ console.error(e); } };
document.addEventListener('keydown', e => { if (e.altKey && (e.key === 'd' || e.key === 'D' || e.code === 'KeyD') && ELIGIBLE) { e.preventDefault(); P.setDev(!st.dev); } });
})();
