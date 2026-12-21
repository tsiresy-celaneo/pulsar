/* Pulsar V2 — couche de navigabilité complète (v05).
   Chargée en dernier. Rend l'application navigable de bout en bout sans toucher aux écrans :
   - calques de confirmation en haut de l'écran (apparition puis disparition) après enregistrement, création, modification, suppression ;
   - liens sans cible (fil d'Ariane, lignes de tableau, codes, noms) reliés à l'écran métier correspondant ;
   - champs de formulaire tous saisissables ; zones de dépôt de fichier actives ; soumission de formulaire simulée ;
   - interrupteur Solution | ESN | Consolidé disponible sur tous les écrans. */
(function(){
const P = window.PULSAR; if (!P) return;
const PEND = 'pulsar-toast-pending';
const ss = { get(){ try { return JSON.parse(sessionStorage.getItem(PEND)||'null'); } catch(e){ return null; } },
             set(v){ try { sessionStorage.setItem(PEND, JSON.stringify(v)); } catch(e){} },
             del(){ try { sessionStorage.removeItem(PEND); } catch(e){} } };

/* ---------- 0. Fil d'Ariane et menu : retour à l'état par défaut de l'écran visé ---------- */
try { const q = new URLSearchParams(location.search); if (window.PAGE && !q.get('etat')) { const cur = P.state.etats[PAGE.id];
  /* Un formulaire ou une fenêtre ne se rouvre jamais tout seul : on revient à l'état d'origine de l'écran */
  if (q.get('reset') === '1' || /^(import|modele|affecter|prosp-|ajouter|imposer|detail|perso|bascule|ia-|prop-gen|attribuer|supprimer|ajout-liste|edit|modifier|v2-lemlist-envoi)/.test(cur || '') || (PAGE.id === 'E-129' && /^(liste|stats)$/.test(cur || '')) || (PAGE.id === 'E-119' && !q.get('ret')) || PAGE.id === 'E-131') delete P.state.etats[PAGE.id]; } } catch(e){}
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('.crumbs a[href], .side a.nav-item[href], .bottom-nav a[href]');
  if (!a || ev.button !== 0 || ev.ctrlKey || ev.metaKey) return;
  const h = a.getAttribute('href') || '';
  if (!/\.html/.test(h) || /[?&]etat=/.test(h)) return;
  ev.preventDefault(); ev.stopPropagation(); P.nav(h + (h.includes('?') ? '&' : '?') + 'reset=1');
}, true);

/* ---------- 1. Calques de confirmation en haut ---------- */
const kindOf = m => { const L = String(m).toLowerCase().replace(/<[^>]+>/g,'');
  if (/supprim|retiré|retirée|archiv|annulé|annulée|désactiv|révoqu/.test(L)) return 'del';
  if (/refus|rejet|erreur|impossible|bloqu|écart|alerte/.test(L)) return 'warn';
  if (/prévu au lot|à venir|aperçu|information|vue .* activée/.test(L)) return 'info';
  return 'ok'; };
const ICO = {ok:'check', del:'x', warn:'alert', info:'info'};
let toasted = 0;
P.toast = (msg, undo, kind) => {
  toasted++;
  let box = document.querySelector('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live','polite'); box.setAttribute('role','status'); document.body.appendChild(box); }
  const k = kind || kindOf(msg);
  const t = document.createElement('div'); t.className = 'toast t-' + k;
  t.innerHTML = `<span class="toast-ic">${P.icon(ICO[k]||'check','s16')}</span><span class="toast-m">${msg}</span>${undo?'<button type="button" class="toast-u">Annuler</button>':''}<button type="button" class="toast-x" aria-label="Fermer">×</button><span class="toast-bar" aria-hidden="true"></span>`;
  const close = () => { if (t.classList.contains('out')) return; t.classList.add('out'); setTimeout(() => t.remove(), 260); };
  if (undo) t.querySelector('.toast-u').onclick = () => { try { undo(); } catch(e){} close(); };
  t.querySelector('.toast-x').onclick = close;
  box.appendChild(t);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(close, 4200);
  return t;
};

/* Message de confirmation déduit du libellé de l'action */
const VERBS = [
  [/supprim/, 'élément supprimé', 'del'], [/retir/, 'élément retiré', 'del'], [/archiv/, 'élément archivé', 'del'],
  [/désactiv/, 'accès désactivé', 'del'],
  [/enregistr|sauvegard/, 'données enregistrées'], [/mettre à jour|mise à jour|^modifier|modifi/, 'modification enregistrée'],
  [/^créer|^ajouter|^nouveau|^nouvelle|ajout/, 'création enregistrée'],
  [/valider|approuv|accepter|confirmer|prendre en compte|pris en compte/, 'validation enregistrée'],
  [/refuser|rejeter/, 'refus enregistré, motif tracé', 'warn'],
  [/envoyer|transmettre|soumettre|déposer|publier|répondre|relancer/, 'envoi effectué et tracé'],
  [/clôtur|terminer/, 'clôture enregistrée'], [/sign/, 'envoyé en signature Zoho Sign'],
  [/déclar/, 'déclaration enregistrée'], [/affect|assigner|rattach/, 'affectation enregistrée'],
  [/import/, 'import effectué'], [/appliquer|forcer|figer|reporter|marquer/, 'mise à jour enregistrée'],
  [/inscri|associer|lier|connecter/, 'liaison enregistrée'], [/planifier|programmer|réserver/, 'planification enregistrée']
];
const COMMIT = /enregistr|sauvegard|supprim|retir|archiv|désactiv|mettre à jour|valider|approuv|accepter|confirmer|refuser|rejeter|envoyer|transmettre|soumettre|déposer|publier|clôtur|sign|déclar|affect|importer|appliquer|forcer|figer|marquer|créer|ajouter|inscrire|associer|planifier|prendre en compte|répondre|relancer/;
const labelOf = el => (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g,' ');
const commitMsg = label => {
  const L = label.toLowerCase();
  for (const [re, txt, k] of VERBS) if (re.test(L)) return [`<b>${label}</b> · ${txt}`, k];
  return [`<b>${label}</b> · action enregistrée`];
};
/* Un bouton qui ouvre un formulaire (lien vers un écran de création, onglet, étape) n'est pas un enregistrement */
const opensForm = el => {
  const de = el.dataset && el.dataset.e; const h = el.getAttribute && el.getAttribute('href');
  if (de && /^E-\d+C$/.test(de)) return true;
  if (h && /-c(reer|reation)?[-.]|creer-|formulaire/.test(h)) return true;
  const oc = el.getAttribute && (el.getAttribute('onclick')||'');
  if (/setEtat\('(saisie|creer|nouveau|nouvelle|form|modifier|edition|ajout|edit|import|modele|ajouter|imposer|affecter|attribuer)/.test(oc) && !/toast/.test(oc)) return true;
  if (el.getAttribute && (el.getAttribute('role')==='tab' || el.getAttribute('aria-controls'))) return true;
  return false;
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('button, a.btn, [role="button"], input[type=submit]');
  if (!el || el.disabled || el.closest('#mqbar, #spec-layer, .spec-pop, .tour, .toasts, .act-sw, .crumbs, .mp, .mp-card, .gm-grid, .crt-form, .crt-list, .cvq-cell, .crt-oth, .cl-crt, #prep, .ai-btn, .aclk-multi, #iddup, #ctpos, #radel, .pos-tools, .pos-acts, .pos-com, #posia, #poslk, #posrm, #poscom, .sv-cr, .imp-pk, .rdv, .rdv-add, .rowm, .pla-seg, .acb, .bes-pick, .bes-ai, #besai, .ac-chev, .ref-r')) return;
  const label = labelOf(el); if (!label || label.length > 60) return;
  if (!COMMIT.test(label.toLowerCase()) || opensForm(el)) return;
  if (/PULSAR\.(step[12]|sirOk|socLk|socSir|sirSearch|premT|svTkShow|mselOpen|impDupAll|impCreate|crmFind|crmPick|crmUnlink|sgAskDel|sgDel|leadAdd|leadArch|leadArchAsk|leadRestore|lemT|tp[A-Z]\w*|tf[A-Z]\w*|tg[A-Z]\w*|cv[A-Z]\w*)\(/.test(el.getAttribute('onclick')||'')) return;
  const [msg, k] = commitMsg(label); const t0 = toasted, inOv = !!el.closest('.scrim, .drawer'), nScrim = document.querySelectorAll('.scrim').length;
  ss.set({m: msg, k, at: Date.now(), from: location.pathname});
  setTimeout(() => { if ((!inOv && document.querySelector('.scrim, aside.drawer')) || document.querySelectorAll('.scrim').length > nScrim) { ss.del(); return; } if (toasted === t0) P.toast(msg, k==='del' ? () => P.toast('Suppression annulée : élément restauré','', 'info') : null, k); ss.del(); }, 30);
}, true);

/* Soumission de formulaire : jamais de rechargement muet */
document.addEventListener('submit', ev => {
  const f = ev.target; if (f.getAttribute('onsubmit')) return;
  ev.preventDefault();
  const b = f.querySelector('[type=submit]'); const label = b ? labelOf(b) : 'Formulaire';
  P.toast(commitMsg(label)[0]);
}, false);

/* Calque laissé par l'écran précédent (enregistrement suivi d'une navigation) */
const showPending = () => { const p = ss.get(); if (p && Date.now() - p.at < 6000 && p.from !== location.pathname) { ss.del(); P.toast(p.m, null, p.k); } else if (p && Date.now() - p.at >= 6000) ss.del(); };

/* ---------- 2. Interrupteur d'activité sur tous les écrans ---------- */
const setAct0 = P.setAct;
P.setAct = a => { if (a === P.act()) return; setAct0(a); P.toast(`Vue <b>${P.ACT_LBL[a]}</b> activée${a==='CONS'?' : chiffres Solution et ESN additionnés':''}`, null, 'info'); };
const rs1 = P.renderShell;
P.renderShell = function(){
  rs1.apply(this, arguments);
  /* Leads entrants à traiter : pastille bien visible dans le menu (20/11) */
  const nl = (P.LEADS||[]).filter(l => l.st==='À traiter').length;
  if (nl) document.querySelectorAll('.nav-item[data-e="E-122"]').forEach(a => { if (!a.querySelector('.cnt-lead')) a.insertAdjacentHTML('beforeend', `<span class="cnt cnt-lead" title="${nl} leads entrants à traiter">${P.icon('zap','s14')}${nl}</span>`);
    const g = a.closest('.nav-group'); const gb = g && g.querySelector(':scope > .nav-item'); if (gb && !gb.querySelector('.cnt-lead')) gb.querySelector('.soon') ? gb.querySelector('.soon').insertAdjacentHTML('beforebegin', `<span class="cnt cnt-lead" title="Leads entrants à traiter">${nl}</span>`) : 0; });
  const uc = document.querySelector('.user-chip'); if (uc && !uc.dataset.tip) { const n = uc.querySelector('b'), r = uc.querySelector('small'); uc.dataset.tipT = n ? n.textContent : ''; uc.dataset.tip = r ? r.textContent : ''; uc.setAttribute('aria-label', (n ? n.textContent : '') + ' · ' + (r ? r.textContent : '') + ' · menu utilisateur'); }
  const top = document.getElementById('top'); if (!top) return;
  const c = P.actChoices(), a = P.act(), sp = top.querySelector('.top-sp');
  if (c && !top.querySelector('.act-sw') && sp) {
    sp.insertAdjacentHTML('beforebegin', `<div class="act-sw" role="radiogroup" aria-label="Activité affichée" data-spec="v2-switch">${c.map(x=>P.actBtn(x,a)).join('')}</div>`);
  }
  if (!c && sp && !top.querySelector('.act-fix') && a !== 'ALL') {
    sp.insertAdjacentHTML('beforebegin', `<span class="act-fix act-${a.toLowerCase()}" data-spec="v2-switch" data-tip-t="${P.ACT_TIP[a]?P.ACT_TIP[a][0]:''}" data-tip="${P.ACT_TIP[a]?P.ACT_TIP[a][1]+' Votre profil est rattaché à cette seule activité.':''}">${P.ACT_LBL[a]}</span>`);
  }
};

/* ---------- 3. Liens métier : du texte vers l'écran ---------- */
const norm2 = s => (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let IDX = null;
const buildIdx = () => {
  IDX = new Map();
  const put = (n, e) => { if (n && !IDX.has(n)) IDX.set(n, e); };
  (P.INDEX||[]).forEach(x => put(x.t, x.e));
  (P.COMPTES||[]).forEach(x => put(x.n, 'E-11'));
  (P.CONTACTS||[]).forEach(x => put(x.n, 'E-12'));
  (P.CANDIDATS||[]).forEach(x => put(x.n, 'E-19'));
  (P.RESSOURCES||[]).forEach(x => put(x.n, 'E-27'));
  (P.FOURNISSEURS||[]).forEach(x => put(x.n, 'E-24'));
  (P.SOL_AFF||[]).forEach(x => put(x.n, 'E-14'));
  (P.PROJETS||[]).forEach(x => put(x.n, 'E-116'));
  (P.OFFRES||[]).forEach(x => put(x.n, 'E-110'));
  (P.AO||[]).forEach(x => put(x.n, 'E-112'));
};
const CODES = [[/\bAF-\d{4}-\d{3}\b/, 'E-14'], [/\bSOL-\d{4}-\d{4}\b/, 'E-116'], [/\bBES-\d{3,4}\b/, 'E-17'], [/\bCAN-\d{3,4}\b/, 'E-19'],
  [/\bC[MC]-\d{4}-\d{3,4}\b/, 'E-21'], [/\bRES-\d{3}\b/, 'E-27'], [/\bF-\d{4}-\d{3,4}\b/, 'E-41'], [/\bCF-\d{4}-\d{3,4}\b/, 'E-24'], [/\bAO-\d{4}-\d{2,4}\b/, 'E-112']];
const resolve = txt => {
  if (!txt) return null; if (!IDX) buildIdx();
  for (const [re, e] of CODES) { const m = txt.match(re); if (m) return [e, m[0]]; }
  for (const [n, e] of IDX) if (n.length > 4 && txt.includes(n)) return [e, n];
  return null;
};
const canOpen = e => { const s = P.SCREENS[e]; if (!s || !s[2]) return false; return !window.PAGE || PAGE.id !== e || true; };
const crumbTarget = label => {
  const L = label.trim().toLowerCase();
  for (const [, g] of Object.entries(P.MENU_GROUPS||{})) if (g[0].toLowerCase() === L) return g[2][0];
  const map = {accueil:'E-02', crm:'E-10', 'mon espace':'E-70', 'équipe':'E-101', 'projets forfait':'E-115', solution:'E-115', prospection:'E-129', 'congés':'E-124', 'paramètres':'E-90'};
  return map[L] || null;
};

const EMRX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
const mailify = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => (!n.nodeValue.includes('@') || n.parentElement.closest('a,button,select,option,textarea,input,script,style,code,pre,#mqbar,.cbx-list,[contenteditable]')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT}); const ns = []; while (w.nextNode()) ns.push(w.currentNode);
  ns.forEach(n => { const t = n.nodeValue; EMRX.lastIndex = 0; if (!EMRX.test(t)) return; const f = document.createDocumentFragment(); let last = 0; t.replace(EMRX, (m, i) => { f.append(t.slice(last, i)); const a = document.createElement('a'); a.href = 'mailto:' + m; a.textContent = m; a.className = 'mailto'; a.addEventListener('click', e => e.stopPropagation()); f.append(a); last = i + m.length; return m; }); f.append(t.slice(last)); n.replaceWith(f); }); };
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (a) e.stopPropagation(); }, true);
/* Icônes en bout de ligne (tableaux) et boutons icônes : calque riche au lieu de l'infobulle native (title) */
const tipify = root => root.querySelectorAll('table [title], .btn.icon[title], .ma-lc [title]').forEach(el => {
  if (el.closest('#mqbar,.mq-bar')) return; const t = el.getAttribute('title'); if (!t) return;
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', t);
  if (!el.dataset.tip) { const tr = el.closest('tr'); const nm = tr ? (tr.querySelector('td b, td strong') || {}).textContent : ''; el.dataset.tipT = t; el.dataset.tip = nm && nm.trim() && nm.trim() !== t ? nm.trim() : ' '; }
  el.removeAttribute('title'); });
P.UPZ_MAX = 15;
const UPZ_EYE = '<svg class="ico s14" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>', UPZ_DL = '<svg class="ico s14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12"/><path d="m6 10 6 6 6-6"/><path d="M4 20h16"/></svg>';
P.upzActs = name => `<button type="button" class="upz-a" data-act="view" title="Visualiser ${name}" aria-label="Visualiser ${name}">${UPZ_EYE}</button><button type="button" class="upz-a" data-act="dl" title="Télécharger ${name}" aria-label="Télécharger ${name}">${UPZ_DL}</button>`;
P.upzInner = o => `<div class="upz-in"><span class="upz-ic"><svg class="ico s22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg></span><div class="upz-t"><b>${o.title}</b><span>Glissez-déposez ${o.multi ? 'vos fichiers' : 'votre fichier'} ici ou</span></div><button type="button" class="btn sm upz-b">Parcourir…</button><input type="file" hidden ${o.multi ? 'multiple' : ''} accept="${o.ext.map(e => '.' + e.toLowerCase()).join(',')}"></div><div class="upz-h"><span>Formats : <b>${o.ext.join(', ')}</b></span><span>Taille max. : <b>${P.UPZ_MAX} Mo</b> par fichier</span><span>${o.multi ? 'Plusieurs fichiers possibles' : 'Un seul fichier'}</span></div><div class="upz-l">${o.file ? `<span class="upz-f ok"><span class="upz-fi">${(o.file.split('.').pop().split(' ')[0]||'').toUpperCase().slice(0,4)}</span><span>${o.file}<small>Fichier déjà déposé</small></span>${P.upzActs(o.file)}<button type="button" class="upz-x" aria-label="Retirer ${o.file}">×</button></span>` : ''}</div>`;
P.upzBind = el => { if (el.dataset.bound) return; el.dataset.bound = 1; const inp = el.querySelector('input[type=file]'), list = el.querySelector('.upz-l'), multi = inp.multiple, ok = inp.accept.split(',').filter(Boolean);
  const fmt = n => n >= 1048576 ? (n/1048576).toFixed(1).replace('.',',') + ' Mo' : Math.max(1, Math.round(n/1024)) + ' Ko';
  const add = files => { if (!files.length) return; if (!multi) list.innerHTML = ''; let good = 0; [...files].forEach(f => { const e = '.' + (f.name.split('.').pop() || '').toLowerCase(), big = f.size > P.UPZ_MAX * 1048576, bad = ok.length && !ok.includes(e);
      const ch = document.createElement('span'); ch.className = 'upz-f ' + (big || bad ? 'err' : 'ok'); ch.innerHTML = `<span class="upz-fi">${e.slice(1,5).toUpperCase()}</span><span>${f.name}<small>${bad ? 'format non autorisé' : big ? `trop volumineux (${fmt(f.size)}, ${P.UPZ_MAX} Mo max.)` : fmt(f.size)}</small></span>${big || bad ? '' : P.upzActs(f.name)}<button type="button" class="upz-x" aria-label="Retirer ${f.name}">×</button>`; if (!big && !bad) ch._file = f; list.appendChild(ch); if (!big && !bad) { good++; el.dataset.name = f.name; } });
    if (good) { P.toast(`${good} fichier${good > 1 ? 's' : ''} ajouté${good > 1 ? 's' : ''}`); if (el.dataset.after) { try { new Function(el.dataset.after).call(el); } catch(x){} } } };
  el.querySelector('.upz-b').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); inp.click(); });
  el.querySelector('.upz-in').addEventListener('click', e => { if (!e.target.closest('button')) inp.click(); });
  inp.addEventListener('change', () => { add(inp.files); inp.value = ''; });
  ['dragenter','dragover'].forEach(t => el.addEventListener(t, e => { e.preventDefault(); el.classList.add('drag'); }));
  ['dragleave','drop'].forEach(t => el.addEventListener(t, e => { e.preventDefault(); if (t === 'dragleave' && el.contains(e.relatedTarget)) return; el.classList.remove('drag'); }));
  el.addEventListener('drop', e => add(e.dataTransfer.files));
  list.addEventListener('click', e => { const a = e.target.closest('.upz-a'); if (a) { e.stopPropagation(); const ch = a.closest('.upz-f'), nm = ch.querySelector('span:nth-child(2)').firstChild.textContent.trim();
      if (ch._file) { const u = URL.createObjectURL(ch._file); if (a.dataset.act === 'view') window.open(u, '_blank'); else { const l = document.createElement('a'); l.href = u; l.download = ch._file.name; document.body.appendChild(l); l.click(); l.remove(); } setTimeout(() => URL.revokeObjectURL(u), 60000); }
      else P.toast(a.dataset.act === 'view' ? `Aperçu de <b>${nm}</b> (ouvert dans un nouvel onglet dans l’application)` : `Téléchargement de <b>${nm}</b>`, null, 'info'); return; }
    const x = e.target.closest('.upz-x'); if (x) { e.stopPropagation(); x.closest('.upz-f').remove(); if (!list.querySelector('.upz-f.ok')) delete el.dataset.name; } }); };
const post = () => { try { mailify(document.body); tipify(document.body); } catch(e){} try { if (P.crmFindify) P.crmFindify(); if (P.foreignify) P.foreignify(); if (P.frify) P.frify(); if (P.foldArrows) P.foldArrows(); } catch(e){}
  const root = document.getElementById('page') || document.body;
  /* Fil d'Ariane sans cible */
  root.querySelectorAll('.crumbs a[href="#"]:not([data-ux])').forEach(a => {
    a.dataset.ux = 1; const e = crumbTarget(a.textContent) || 'E-02';
    if (P.SCREENS[e] && P.SCREENS[e][2]) { a.dataset.e = e; a.setAttribute('href', P.SCREENS[e][2]); }
  });
  /* Autres liens « # » */
  root.querySelectorAll('a[href="#"]:not([data-ux]):not([onclick]):not([data-e])').forEach(a => {
    a.dataset.ux = 1; const t = a.innerText || '';
    const e = /espace freelance/i.test(t) ? 'E-81' : /espace partenaire/i.test(t) ? 'E-82' : /accès|rectification|service admin/i.test(t) ? 'E-75' : (resolve(t)||[])[0];
    if (e && P.SCREENS[e] && P.SCREENS[e][2]) { a.dataset.e = e; a.setAttribute('href', P.SCREENS[e][2]); }
  });
  /* data-e portant une URL complète (ex. « e-13-pipeline.html?etat=sol-kanban ») */
  root.querySelectorAll('[data-e*=".html"]:not([data-ux])').forEach(a => { a.dataset.ux = 1; const u = a.dataset.e; a.removeAttribute('data-e'); a.setAttribute('href', u); if (a.tagName !== 'A') a.onclick = () => P.nav(u); });
  /* Lignes de tableau : ouverture de la fiche correspondante, sinon pas de curseur main */
  root.querySelectorAll('.tbl tbody tr:not([data-ux])').forEach(tr => {
    tr.dataset.ux = 1;
    if (tr.dataset.e || tr.getAttribute('onclick') || tr.querySelector('[colspan]') || tr.closest('.no-rowlink')) return;
    const r = resolve(tr.innerText);
    if (r && canOpen(r[0]) && !(window.PAGE && PAGE.id === r[0])) { tr.dataset.e = r[0]; tr.title = 'Ouvrir · ' + r[1]; tr.classList.add('ux-go'); }
    else tr.classList.add('ux-nolink');
  });
  /* Lignes de liste et cartes indicateurs : lien si une entité est reconnue */
  root.querySelectorAll('li.row:not([data-ux])').forEach(li => {
    li.dataset.ux = 1; if (li.closest('[data-e],[onclick]') || li.querySelector('a,button')) return;
    const r = resolve(li.innerText); if (r && !(window.PAGE && PAGE.id === r[0]) && P.SCREENS[r[0]] && P.SCREENS[r[0]][2]) { li.dataset.e = r[0]; li.classList.add('ux-go'); li.setAttribute('role','link'); li.tabIndex = 0; }
  });
  root.querySelectorAll('.kpi:not([data-e]):not([data-ux])').forEach(k => { k.dataset.ux = 1; k.classList.add('ux-nolink'); });
  /* Champs : tous saisissables */
  root.querySelectorAll('input:disabled:not([data-lock]), select:disabled:not([data-lock]), textarea:disabled:not([data-lock])').forEach(i => { i.disabled = false; i.classList.add('ux-unlocked'); });
  root.querySelectorAll('input[readonly], textarea[readonly]').forEach(i => i.removeAttribute('readonly'));
  /* Liste déroulante à une seule valeur : devient un champ libre */
  root.querySelectorAll('select.ctl:not([data-ux])').forEach(s => {
    s.dataset.ux = 1; if (s.options.length > 1) return;
    const i = document.createElement('input'); i.className = s.className; i.id = s.id; i.value = s.options[0] ? s.options[0].text : ''; s.replaceWith(i);
  });
  /* Choix d'activité : étiquettes aux couleurs de l'interrupteur (Solution violet, ESN bleu, les deux) */
  const ACTK = t => { const x = norm2(t); return x==='solution' ? 'sol' : x==='esn' ? 'esn' : /^(solution\s*(\+|et|\/)\s*esn|les deux|consolide|solution et esn)$/.test(x) ? 'cons' : null; };
  root.querySelectorAll('select:not([data-actpick])').forEach(sel => {
    const o = [...sel.options].filter(x => x.text.trim()); if (o.length < 2 || !o.every(x => ACTK(x.text))) return;
    sel.dataset.actpick = 1; const w = document.createElement('div'); w.className = 'act-pick'; w.setAttribute('role','radiogroup');
    const draw = () => { w.innerHTML = o.map(x => `<button type="button" role="radio" aria-checked="${x.selected}" class="act-tag act-${ACTK(x.text)} ${x.selected?'on':''}" data-v="${x.value||x.text}">${x.text}</button>`).join(''); w.querySelectorAll('button').forEach(b => b.onclick = () => { sel.value = b.dataset.v; sel.dispatchEvent(new Event('change',{bubbles:true})); draw(); }); };
    draw(); sel.hidden = true; sel.after(w); const cbx = sel.closest('.cbx'); if (cbx) { cbx.querySelector('.cbx-in').hidden = true; }
  });
  root.querySelectorAll('label:not([data-actlab])').forEach(l => { const r = l.querySelector('input[type=radio],input[type=checkbox]'); if (!r) return; const t = l.textContent.trim(); const k = ACTK(t); if (!k) return; l.dataset.actlab = 1; l.classList.add('act-radio', 'act-' + k); });
  /* Zones de dépôt de fichier : composant uniforme (glisser-déposer, bouton Parcourir, multi-sélection, formats, 15 Mo) */
  document.querySelectorAll('[style*="dashed"]:not([data-upz]), .drop:not([data-upz])').forEach(z => {
    z.dataset.upz = 1; const st = z.getAttribute('style') || '';
    if (!z.classList.contains('drop') && (!/border:\s*[\d.]+px\s*(\$\{[^}]*\}|dashed)|border:[^;]*dashed/.test(st) || /border-top|border-radius:\s*50%/.test(st) || z.closest('.day,.upz,#mqbar'))) return;
    const txt = (z.innerText || '').replace(/\s+/g,' ').trim(); if (!txt || txt.length > 260) return;
    if (!/d[ée]pos|glissez|joindre|pdf|csv|fichier|pi[èe]ce|\bcv\b|facture|parcour|justificatif|preuve|arr[êe]t|pv de recette|photo/i.test(txt)) return;
    const after = (z.querySelector('[onclick]') || {getAttribute:()=>''}).getAttribute('onclick') || '';
    const fm = txt.match(/([\w\-. ]+\.(pdf|csv|docx?|xlsx?|jpe?g|png))(\s*·\s*[\d,]+\s*[KM]o)?/i);
    const csv = /csv/i.test(txt), pdfOnly = !csv && /\bpdf\b/i.test(txt) && !/word|docx|jpg|png|photo/i.test(txt), img = /photo|capture|preuve|justificatif|arr[êe]t|pi[èe]ce/i.test(txt), cv = /\bcv\b|word/i.test(txt);
    const ext = csv ? ['CSV'] : pdfOnly ? ['PDF'] : cv ? ['PDF','DOC','DOCX'] : img ? ['PDF','JPG','PNG'] : ['PDF','DOC','DOCX','XLS','XLSX','JPG','PNG'];
    const title = fm ? (csv ? 'Remplacer le fichier CSV' : 'Remplacer le document') : txt.replace(/\s*\((PDF|Word)[^)]*\)/gi,'').replace(/ou (cliquez pour choisir|choisissez un fichier|parcourez)\.?/i,'').replace(/\s*·\s*visible.*$/i,'').replace(/[\d,]+\s*Mo maximum/i,'').replace(/\s+/g,' ').trim().replace(/[ ,·]+$/,'') || 'Déposer des fichiers';
    const el = document.createElement('div'); el.className = 'upz'; if (z.dataset.spec) el.dataset.spec = z.dataset.spec; el.dataset.upz = 1; if (after) el.dataset.after = after;
    el.innerHTML = P.upzInner({title, ext, multi: !csv, file: fm ? fm[1].trim() + (fm[3] ? fm[3] : '') : ''});
    z.replaceWith(el); P.upzBind(el);
  });
  document.querySelectorAll('.upz:not([data-bound])').forEach(el => P.upzBind(el));
};
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { post(); } catch(e){ console.error(e); } }); };
const start = () => { post(); showPending(); new MutationObserver(schedule).observe(document.body, {childList:true, subtree:true}); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0)); else setTimeout(start, 0);
})();
