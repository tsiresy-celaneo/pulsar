/* Pulsar — coque applicative commune : menu par rôle, barre du haut, recherche globale (E-03), assistant IA (E-05),
   panneau Documentation, info-bulles i, notifications éphémères, visite guidée, navigation mobile. */
(function(){
const P = window.PULSAR;

/* ---------- Icônes SVG au trait 1,8 px ---------- */
const I = {
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.3 2.5 3.6 5.2"/>',
 team:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.3 2.5 3.6 5.2"/>',
 file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 id:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 16.5c.6-1.6 1.9-2.5 3.5-2.5s2.9.9 3.5 2.5M15 10h3M15 13.5h3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 euro:'<path d="M18 6.5A7 7 0 1 0 18 17.5M4 10h10M4 14h10"/>',
 chart:'<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
 shield:'<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 settings:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 coins:'<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.6-2.4-2.9-5.5-3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5"/>',
 flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/>',
 send:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5h.01"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>',
 refresh:'<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 ticket:'<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 8v8"/>',
 receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
 lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3z"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 'chevron-down':'<path d="m6 9 6 6 6-6"/>','chevron-right':'<path d="m9 6 6 6-6 6"/>','chevron-left':'<path d="m15 6-6 6 6 6"/>',
 'arrow-right':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 more:'<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
 filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
 cake:'<path d="M4 21v-9h16v9M4 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M12 12V8M12 5.5v-.01"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 logout:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',
 zap:'<path d="M13 3 4 14h7l-1 7 9-11h-7z"/>',
 'user-check':'<circle cx="9" cy="8" r="4"/><path d="M2 21c.7-3.6 3.5-6 7-6 1.5 0 2.8.4 3.9 1.2M16 18l2 2 4-4"/>',
 inbox:'<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14.5h4"/>',
 clip:'<path d="M21 11.5l-8.5 8.5a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
 send2:'<path d="M4 12h16M14 6l6 6-6 6"/>',
 'thumb':'<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 19H7"/>',
  grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  trash:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  grip:'<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  'chevron-up':'<path d="m6 15 6-6 6 6"/>',
  bookmark:'<path d="M7 4h10v16l-5-3.5L7 20z"/>',
  save:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  tag:'<path d="M4 4h7.5L20 12.5 12.5 20 4 11.5z"/><circle cx="8.5" cy="8.5" r="1.4"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  building:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
  truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  'arrow-down':'<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>'
};
P.icon = (n, cls='') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||I.info}</svg>`;

/* Icône par écran (dérivée des groupes de menu) */
const SICON = {'E-158':'chart','E-159':'layers','E-155':'chart','E-154':'chart','E-153':'chart','E-150':'briefcase','E-151':'layers','E-152':'layers','E-148':'layers','E-149':'receipt','E-90':'settings','E-146':'globe','E-135':'tag','E-144':'check','E-141':'users','E-142':'users','E-143':'users','E-139':'chart','E-140':'chart','E-137':'plug','E-138':'mail',};
Object.values(P.MENU_GROUPS).forEach(([,ic,list]) => list.forEach(e => { if (!SICON[e]) SICON[e] = ic; }));
Object.assign(SICON,{'E-30':'calendar','E-33':'receipt','E-72':'id','E-73':'file','E-74':'book','E-75':'mail','E-31':'calendar','E-13':'briefcase','E-16':'briefcase','E-18':'users','E-50':'chart','E-02':'home','E-04':'bell','E-05':'sparkle','E-34':'check','E-53':'calc','E-45':'coins','E-101':'team','E-105':'users','E-92':'plug','E-91':'user','E-70':'home','E-60':'flag','E-15':'check','E-17':'briefcase','E-21':'file','E-14':'briefcase','E-12':'user','E-11':'briefcase','E-27':'id'});
P.sicon = e => SICON[e] || 'file';

/* Lien vers un écran : construit ou « prévu au lot N » */
P.home = () => P.roles().every(r => r==='SAL'||r==='CSE') ? 'e-70-mon-espace.html' : 'e-02-ma-journee.html';
P.href = e => (P.SCREENS[e] && P.SCREENS[e][2]) || '#';
document.addEventListener('click', ev => {
  if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  if (ev.target.closest('.info-i')) return;
  if (ev.target.closest('input,select,textarea,label')) return;
  const a = ev.target.closest('[data-e]');
  if (a) {
    const e = a.dataset.e;
    if (e.includes('(')) { ev.preventDefault(); try { new Function(e)(); } catch(x){ console.error(x); } return; }
    const s = P.SCREENS[e]; ev.preventDefault();
    if (s && s[2]) { P.nav(s[2]); return; }
    P.toast(s ? `${e} · ${s[0]} : écran prévu au lot ${s[1]} de la maquette` : `${e} : écran à venir`); return;
  }
  const l = ev.target.closest('a[href]');
  if (l) { const h = l.getAttribute('href'); if (/^[^:#?]+\.html([?#].*)?$/.test(h) && !l.target) { ev.preventDefault(); P.nav(h); } return; }
  /* Bouton sans action propre : réponse explicite plutôt qu'un clic muet */
  const btn = ev.target.closest('button, .btn, [role="button"]');
  if (!btn || btn.disabled || btn.onclick || btn.hasAttribute('onclick') || btn.dataset.grp || btn.classList.contains('info-i')) return;
  if (btn.closest('#mqbar, #spec-layer, .spec-pop, .tour, [data-tour], .mp, .mp-card, .gm-grid, .crt-form, .crt-list, .cvq-cell, .crt-oth, .cl-crt, #prep, .ai-btn, .aclk-multi, #iddup, #ctpos, #radel, .pos-tools, .pos-acts, .pos-com, #posia, #poslk, #posrm, #poscom, .sv-cr, .imp-pk, .rdv, .rdv-add, .rowm, .pla-seg, .acb, .bes-pick, .bes-ai, #besai, .ac-chev, .ref-r') || btn.getAttribute('aria-controls')) return;
  if (btn.type === 'submit' && btn.form) return;
  if (btn.parentElement && btn.parentElement.closest('[onclick],[data-e]')) return;
  if (btn.classList.contains('chip')) { btn.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === btn)); return; }
  P.toast(P.fakeAct((btn.innerText || btn.getAttribute('aria-label') || 'Action').trim().replace(/\s+/g,' ')));
});
/* Réponse d'un bouton dont l'effet n'est pas simulé écran par écran : message métier selon le verbe */
P.fakeAct = l => {
  const L = l.toLowerCase();
  if (/export|télécharg|pdf|zip|excel/.test(L)) return `${l} : fichier généré (dans l’application, le téléchargement démarre)`;
  if (/envoyer|relancer|renvoyer|envoi|test/.test(L)) return `${l} : envoi effectué et tracé dans le journal des emails`;
  if (/refuser|rejeter|non qualifié|^non$|ignorer/.test(L)) return `${l} : refus enregistré, motif demandé et notification envoyée`;
  if (/valider|accepter|qualifié|^oui$|résoudre|activer|traité|attribuer|renouvelé|remplacé|discussion/.test(L)) return `${l} : décision enregistrée et journalisée`;
  if (/déposer|remplacer|joindre|déclarer|importer/.test(L)) return `${l} : fenêtre de dépôt ouverte (fichier et dates)`;
  if (/enregistrer|créer|ajouter|nouveau|nouvelle|copier|modifier/.test(L)) return `${l} : enregistré`;
  if (/annuler|effacer/.test(L)) return `${l} : action annulée`;
  if (/ouvrir|voir|historique|prévisualiser|brief|comprendre|comparer/.test(L)) return `${l} : ouverture du détail`;
  return `${l} : action enregistrée`;
};

/* ---------- Notifications éphémères ---------- */
P.toast = (msg, undo) => {
  let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live','polite'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `${P.icon('check','s16')}<span style="flex:1">${msg}</span>${undo?'<button>Annuler</button>':''}`;
  if (undo) t.querySelector('button').onclick = () => { undo(); t.remove(); };
  box.appendChild(t); setTimeout(() => t.remove(), 5000);
};

/* ---------- Mini-courbe 12 mois ---------- */
P.spark = (v, tone='var(--green)') => {
  const w=120,h=30,mn=Math.min(...v),mx=Math.max(...v),rg=(mx-mn)||1;
  const pts = v.map((x,i)=>[i*(w/(v.length-1)), h-3-((x-mn)/rg)*(h-8)]);
  const d = pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const last = pts[pts.length-1];
  const fm = x => (Math.round(x*10)/10).toLocaleString('fr-FR'); const first = v[0], lv = v[v.length-1], ev = lv - first;
  const info = encodeURIComponent(JSON.stringify({t:`Tendance · ${v.length} derniers mois`, c:`Aujourd’hui : ${fm(lv)}`, rows:[{n:'Plus haut', v:fm(mx), c:tone},{n:'Plus bas', v:fm(mn), c:'#9AA6B2'},{n:'Évolution', v:(ev>0?'+':'')+fm(ev), c:ev>=0?'#30CB88':'#E05A47'}]}));
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><g class="ct-g" data-ct="${info}"><rect class="ct-hit" x="0" y="0" width="${w}" height="${h}"/><path d="${d} L${w} ${h} L0 ${h}Z" fill="${tone}" opacity=".12"/><path d="${d}" fill="none" stroke="${tone}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle class="sp-last" cx="${last[0]}" cy="${last[1]}" r="2.6" fill="${tone}"/></g></svg>`;
};
P.countUp = root => (root||document).querySelectorAll('[data-count]').forEach(el => {
  const to = el.dataset.count, n = parseFloat(to.replace(/\s/g,'').replace(',','.')); if (isNaN(n) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = to; return; }
  const dec = (to.split(',')[1]||'').length, t0 = performance.now();
  const fmt = x => x.toLocaleString('fr-FR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
  const step = t => { const k = Math.min(1,(t-t0)/700), e = 1-Math.pow(1-k,3); el.textContent = fmt(n*e); if (k<1) requestAnimationFrame(step); else el.textContent = to; };
  requestAnimationFrame(step);
});

/* ---------- Info-bulles des icônes i ---------- */
let tip;
function showTip(el){
  hideTip(); tip = document.createElement('div'); tip.className = 'tip' + (el.dataset.tipCls ? ' ' + el.dataset.tipCls : ''); tip.setAttribute('role','tooltip');
  tip.innerHTML = `${el.dataset.tipT?`<b>${el.dataset.tipT}</b>`:''}${el.dataset.tip}${el.dataset.src?`<span class="src">Source : ${el.dataset.src}</span>`:''}`;
  document.body.appendChild(tip);
  const r = el.getBoundingClientRect();
  let x = r.left + r.width/2 - tip.offsetWidth/2; x = Math.max(12, Math.min(x, innerWidth - tip.offsetWidth - 12));
  if (tip.offsetHeight > innerHeight - 24) { tip.style.maxHeight = (innerHeight - 24) + 'px'; tip.style.overflow = 'auto'; } const h = tip.offsetHeight;
  let y = r.bottom + 8 + scrollY; if (r.bottom + h + 16 > innerHeight) y = (r.top - h - 8 >= 8 ? r.top - h - 8 : Math.max(12, innerHeight - h - 12)) + scrollY;
  tip.style.left = x + scrollX + 'px'; tip.style.top = y + 'px';
}
function hideTip(){ if (tip) { tip.remove(); tip = null; } }
document.addEventListener('mouseover', e => { const el = e.target.closest('[data-tip]'); if (el) showTip(el); });
document.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]')) hideTip(); });
document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); if (el) showTip(el); });
document.addEventListener('focusout', hideTip);
P.i = (titre, txt, src) => `<button type="button" class="info-i" aria-label="Explication : ${titre}" data-tip-t="${titre}" data-tip="${txt.replace(/"/g,'&quot;')}"${src?` data-src="${src}"`:''}>i</button>`;

/* ---------- Annotations de la coque ---------- */
P.SHELL_ANNOT = {
  'shell-nav':{t:'Menu par rôle',d:'Entrées visibles selon le rôle, sans nombre maximal ; un utilisateur multi-rôles voit l’union ; le Super administrateur voit tout. Repliable ; en icônes sur tablette ; barre du bas sur téléphone (4 raccourcis + Plus).',refs:['RG-SEC-02','RG-SEC-03'],src:'Spécifications section 6 « Menu par rôle »'},
  'shell-search':{t:'Recherche globale (E-03)',d:'Ctrl+K depuis n’importe quel écran. Résultats groupés par type, 5 par type, navigation clavier. Ne renvoie que les objets du périmètre de l’utilisateur.',refs:['F-005','RG-SEC-02'],roles:'Internes'},
  'shell-docreg':{t:'Envoyer les documents réglementaires',d:'Ouvre la fenêtre d’envoi (Kbis, attestation URSSAF, attestation d’assurance…) en version en vigueur. Expéditeur contact-pulsar@celaneo.com, initiateur en copie.',refs:['RG-MAIL-02','E-56'],roles:'SA, AD, ADV, CO, BU, DD'},
  'shell-theme':{t:'Mode clair / sombre',d:'Bascule entre mode clair et mode sombre (lune en clair, soleil en sombre) ; choix mémorisé ; par défaut, le réglage du système.',refs:['D252']},
  'shell-bell':{t:'Cloche d’alertes (E-04)',d:'Pastille = alertes non résolues du périmètre. Clic = centre d’alertes. Les canaux (in-app, email, digest) sont choisis par l’utilisateur ; pas de notification mobile push.',refs:['F-006','JOB-20']},
  'shell-ia':{t:'Assistant IA (E-05)',d:'Panneau latéral disponible partout. Applique exactement les droits de l’utilisateur ; prépare des actions mais ne les exécute jamais sans validation dans le formulaire.',refs:['F-011','RG-SEC-02','CA-004'],roles:'Internes'},
  'shell-doc':{t:'Panneau Documentation',d:'Chaque page a sa documentation à droite : à quoi sert la page, logique métier, glossaire. Règle d’ergonomie n° 9.',refs:[]},
  'shell-user':{t:'Menu utilisateur',d:'Mon dossier, préférences de notification, déconnexion. Affiche le ou les rôles actifs du compte.',refs:['RG-SEC-06']},
  'sr-recent':{t:'Recherches récentes',d:'Avant toute saisie : les dernières recherches de l’utilisateur, pour y revenir en un clic.',refs:['F-005']},
  'sr-groups':{t:'Résultats groupés par type',d:'Ressources, comptes, contacts, candidats, contrats, factures, documents. 5 résultats par type maximum, avec le total. Recherche instantanée dès le premier caractère, sans accent ni casse.',refs:['F-005']},
  'sr-perim':{t:'Périmètre de l’utilisateur',d:'Seuls les objets que l’utilisateur a le droit de lire sont renvoyés par l’API (pas seulement masqués à l’écran). Comparez Commercial, Avant-vente et Salarié.',refs:['RG-SEC-02','RG-SEC-05']},
  'sr-empty':{t:'Aucun résultat',d:'Message pédagogique : vérifier l’orthographe, chercher par numéro, rappel du périmètre.',refs:[]},
  'sr-kbd':{t:'Navigation au clavier',d:'Flèches pour parcourir, Entrée pour ouvrir, Échap pour fermer. Accessibilité WCAG 2.1 AA.',refs:[]},
  'ai-answer':{t:'Réponse sourcée',d:'Texte clair, tableaux et liens vers les objets ; sources citées sous la réponse. L’assistant applique exactement les droits de l’utilisateur et refuse explicitement une donnée hors périmètre. Une action est seulement préparée : l’utilisateur la valide dans le formulaire.',refs:['F-011','RG-SEC-02','CA-004']},
  'shell-bnav':{t:'Navigation mobile',d:'Les 4 entrées les plus utilisées du rôle + « Plus », qui ouvre toutes les autres : aucune entrée inaccessible sur mobile.',refs:[],src:'Spécifications section 7 « Responsive »'}
};

/* ---------- Coque ---------- */
function menuFor(roles){
  const src = roles.includes('SA') ? ['SA'] : roles, order = [], map = {};
  src.forEach(r => (P.MENUS[r]||[]).forEach(g => {
    const d = groupDef(typeof g === 'string' ? [g] : g);
    if (!map[d.key]) { map[d.key] = Object.assign({}, d, {list:[...d.list]}); order.push(d.key); }
    else d.list.forEach(e => { if (!map[d.key].list.includes(e)) map[d.key].list.push(e); });
  }));
  return order.map(k => map[k]);
}
function groupDef(def){
  const key = def[0];
  if (def.length === 4) return {key, lbl:def[1], ic:def[2], list:def[3]};
  const g = P.MENU_GROUPS[key];
  return {key, lbl:g[0], ic:g[1], list: def.length===2 ? def[1] : g[2]};
}
/* Sous-menu flottant quand le menu est replié */
function closeFly(){ document.querySelectorAll('.side-fly').forEach(f => f.remove()); }
function openFly(g, b){
  const was = document.querySelector('.side-fly[data-g="'+b.dataset.grp+'"]'); closeFly(); if (was) return;
  const f = document.createElement('div'); f.className = 'side-fly'; f.dataset.g = b.dataset.grp; f.setAttribute('role','menu');
  f.innerHTML = `<div class="side-fly-h">${b.querySelector('.nl').textContent}</div>` + g.querySelector('.nav-sub').innerHTML;
  document.body.appendChild(f); const r = b.getBoundingClientRect();
  f.style.left = (r.right + 10) + 'px'; f.style.top = Math.min(r.top - 6, innerHeight - f.offsetHeight - 12) + 'px';
  setTimeout(() => document.addEventListener('click', function h(e){ if (!f.contains(e.target)) { closeFly(); document.removeEventListener('click', h); } }), 0);
}
addEventListener('resize', closeFly);
P.isDark = () => { const t = P.state.theme; return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); };
P.toggleTheme = () => P.set({theme: P.isDark() ? 'light' : 'dark'});
P.renderShell = function(){
  if (PAGE.shell === false) return;
  const roles = P.roles(), side = document.getElementById('side'), top = document.getElementById('top');
  if (!side || !top) return;
  const ext = roles.every(r => P.PORTAILS[r]);
  const alerts = P.alertsFor(roles).filter(a => a.st !== 'resolue');
  const menu = ext ? [] : menuFor(roles);
  side.innerHTML = `<a class="brand" href="${P.home()}" aria-label="Pulsar, Ma journée"><img class="brand-logo" src="assets/logo-64.png" alt="Pulsar" width="34" height="34"><span><b>Pulsar</b><small>${P.state.soc}</small></span></a>
  <nav aria-label="Menu principal" data-spec="shell-nav">${(P.navCtx(menu), '')}${menu.map((g, gi) => { const adm = (P.MENU_ADMIN||[]).includes(g.key) && !(P.MENU_ADMIN||[]).includes((menu[gi-1]||{}).key) ? `<div class="nav-sep" role="presentation"><span>Administration</span></div>` : '';
    const open = (P._navVirt && g.list.includes(P._navVirt)) || g.list.filter(e => e[0] !== '#').some(e => { const A = (P.MENU_ALIAS||{})[e], cur = PAGE.parent||PAGE.id; return A ? cur === A.b && A.on.includes(P.etat ? P.etat() : '') : e === cur; }) || (g.key==='accueil');
    if (g.list.filter(e => e[0] !== '#').length === 1) { const e = g.list.find(e => e[0] !== '#'); return adm + `<div class="nav-group">${item(e, g.lbl, g.ic, alerts)}</div>`; }
    return adm + `<div class="nav-group ${open?'open':''}"><button class="nav-item" aria-expanded="${open}" data-grp="${g.key}"><span class="pi">${P.icon(g.ic,'s16')}</span><span class="nl">${g.lbl}</span><span class="soon">${P.icon(open?'chevron-down':'chevron-right','s14')}</span></button><div class="nav-sub">${g.list.map(e => e === '#~' ? `<div class="nav-subsep" role="separator" aria-label="Administration du sourcing"></div>` : e[0] === '#' ? `<div class="nav-subh">${e.slice(1)}</div>` : item(e, null, null, alerts)).join('')}</div></div>`;
  }).join('')}</nav>
  <div class="side-foot">Maquette complète · ${P.DATES[P.state.date].court}</div>`;
  /* Menu repliable : bouton en haut du menu, mémorisé (et transmis d'une page à l'autre) */
  const app = document.getElementById('app'); const mini = () => app.classList.contains('mini') || innerWidth < 1280;
  app.classList.toggle('mini', P.state.menu === 'mini');
  side.insertAdjacentHTML('afterbegin', `<button type="button" class="side-toggle" aria-label="${P.state.menu==='mini'?'Déplier le menu':'Replier le menu'}" data-tip="${P.state.menu==='mini'?'Déplier le menu':'Replier le menu'}" aria-expanded="${P.state.menu!=='mini'}">${P.icon('chevron-right','s14')}</button>`);
  side.querySelector('.side-toggle').onclick = () => { closeFly(); P.set({menu: P.state.menu==='mini' ? 'full' : 'mini'}); };
  side.querySelectorAll('[data-grp]').forEach(b => b.onclick = ev => {
    const g = b.parentNode;
    if (mini()) { ev.stopPropagation(); openFly(g, b); return; }
    g.classList.toggle('open'); b.setAttribute('aria-expanded', g.classList.contains('open'));
  });

  const p = P.persona();
  const docOn = P.state.doc === true;
  top.innerHTML = `<button class="search-trigger" data-spec="shell-search" onclick="PULSAR.openSearch()" aria-label="Rechercher (Ctrl+K)">${P.icon('search','s16')}<span>Rechercher une société, un consultant, un contrat…</span><kbd>Ctrl K</kbd></button>
  <span class="top-sp"></span>

  ${(P.V2ROLES && P.V2ROLES['E-118'] || []).some(r => roles.includes(r)) ? `<a class="icon-btn ${PAGE.id==='E-118'?'on':''}" href="e-118-chat.html" aria-label="Chat, 3 messages non lus" data-tip="Chat · 3 messages non lus" data-spec="shell-chat">${P.icon('chat')}<span class="dot">3</span></a>` : ''}
  ${(() => { const dk = P.isDark(); return `<button type="button" class="icon-btn" data-spec="shell-theme" aria-label="${dk ? 'Passer en mode clair' : 'Passer en mode sombre'}" data-tip="${dk ? 'Passer en mode clair' : 'Passer en mode sombre'}" onclick="PULSAR.toggleTheme()">${P.icon(dk ? 'sun' : 'moon')}</button>`; })()}
  <a class="icon-btn ${PAGE.id==='E-04'?'on':''}" href="e-04-alertes.html" aria-label="Alertes, ${alerts.length} non résolues" data-tip="Centre d’alertes${alerts.length?' · '+alerts.length+' non résolue'+(alerts.length>1?'s':''):''}" data-spec="shell-bell">${P.icon('bell')}${alerts.length?`<span class="dot">${alerts.length}</span>`:''}</a>
  ${P.isInterne() ? `<button class="icon-btn ${document.getElementById('ai-drawer')?'on':''}" aria-label="Assistant IA" data-tip="Assistant IA : posez une question sur vos données" onclick="PULSAR.openAssistant()" data-spec="shell-ia">${P.icon('sparkle')}</button>` : ''}
  ${PAGE.doc ? `<button class="icon-btn hide-mob ${docOn?'on':''}" aria-label="Documentation de la page" data-tip="${docOn?'Masquer':'Afficher'} l’aide de cette page" aria-pressed="${docOn}" onclick="PULSAR.set({doc:${!docOn}})" data-spec="shell-doc">${P.icon('book')}</button>` : ''}
  <button class="user-chip" data-spec="shell-user" onclick="PULSAR.userMenu(this)" aria-haspopup="menu"><span class="av ${p.c}">${p.i}</span><div><b>${p.n}</b><small>${roles.map(r=>P.ROLES[r].nom).join(' + ')}</small></div></button>`;

  /* Panneau Documentation */
  const layout = document.getElementById('layout'), docp = document.getElementById('docp');
  if (layout && docp && PAGE.doc) {
    layout.classList.toggle('with-doc', docOn); docp.hidden = !docOn;
    const d = PAGE.doc;
    docp.innerHTML = `<div class="card"><div class="ch"><span class="pi t-sky c-sky">${P.icon('book')}</span><div class="ch-txt"><h3>Documentation</h3><div class="cs">${PAGE.titre}</div></div><button class="btn icon ghost" aria-label="Fermer la documentation" onclick="PULSAR.set({doc:false})">${P.icon('x','s16')}</button></div>
    <div class="cb"><p>${d.but}</p>${(d.sections||[]).map(s=>`<h4>${s[0]}</h4>${Array.isArray(s[1])?`<ul>${s[1].map(x=>`<li>${x}</li>`).join('')}</ul>`:`<p>${s[1]}</p>`}`).join('')}${d.gloss?`<h4>Glossaire</h4><dl class="gloss">${d.gloss.map(g=>`<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl>`:''}</div></div>`;
  }

  /* Barre du bas mobile */
  let bn = document.getElementById('bnav');
  if (bn && !ext) {
    const quick = (P.MOBILE[roles[0]] || P.MOBILE.ADV);
    bn.setAttribute('data-spec','shell-bnav');
    bn.innerHTML = quick.map(e => `<a href="${P.href(e)}" data-e="${e}" class="${(PAGE.parent||PAGE.id)===e?'on':''}">${P.icon(P.sicon(e))}<span>${short(P.SCREENS[e][0])}</span></a>`).join('') + `<button onclick="PULSAR.moreMenu()">${P.icon('more')}<span>Plus</span></button>`;
    P._menu = menu;
  }
};
function short(s){ return s.replace('Tableau de bord ','').replace('Validation des frais','Frais').replace('Centre d’alertes','Alertes').replace('RDV à qualifier','RDV').replace('Assistant IA','Assistant'); }
/* D284 · Contexte de menu : une page de détail (affaire, besoin, projet…) garde allumée l'entrée de menu d'où l'on vient */
P.NAV_CTX_DEF = (id, et) => id === 'E-14' ? (/^sol-/.test(et) ? 'E-13S' : 'E-13E') : id === 'E-116' ? 'E-115' : null;
P.navCtx = menu => { const all = menu.flatMap(g => g.list), id = PAGE.id, et = P.etat ? P.etat() : '', AL = P.MENU_ALIAS || {};
  const direct = all.some(e => { const A = AL[e]; return A ? A.b === id && A.on.includes(et) : e === id; });
  const last = P.state.navLast && all.includes(P.state.navLast) ? P.state.navLast : null, def = P.NAV_CTX_DEF(id, et);
  P._navVirt = direct ? null : def && all.includes(def) ? def : last; };
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('nav[data-spec="shell-nav"] a.nav-item[data-k]'); if (a) { P.state.navLast = a.dataset.k; P.saveState && P.saveState(); } }, true);
function item(e, lbl, ic, alerts){
  const A = (P.MENU_ALIAS||{})[e];
  if (A) { const s = P.SCREENS[A.b]; if (!s) return ''; const cur = PAGE.parent||PAGE.id, et = P.etat ? P.etat() : '', on = cur === A.b && (A.on.includes(et) || (!PAGE.parent && false)); const href = s[2] + '?etat=' + A.et;
    const onV = P._navVirt ? P._navVirt === e : on; return `<a class="nav-item ${onV?'on':''}${P._navVirt === e ? ' ctx' : ''}" href="${href}" data-k="${e}" ${onV?'aria-current="page"':''} title="${A.l}"><span class="pi">${P.icon(ic||P.sicon(A.b),'s16')}</span><span class="nl">${lbl||A.l}</span></a>`; }
  const s = P.SCREENS[e]; if (!s) return '';
  const on = P._navVirt ? P._navVirt === e : (PAGE.parent||PAGE.id) === e, built = !!s[2];
  const cnt = e === 'E-04' && alerts.length ? `<span class="cnt">${alerts.length}</span>` : (!built ? `<span class="soon">lot ${s[1]}</span>` : '');
  return `<a class="nav-item ${on?'on':''}${P._navVirt === e ? ' ctx' : ''}" href="${P.href(e)}" data-e="${e}" data-k="${e}" ${on?'aria-current="page"':''} title="${s[0]}"><span class="pi">${P.icon(ic||P.sicon(e),'s16')}</span><span class="nl">${lbl||(P.MENU_LBL||{})[e]||s[0]}</span>${cnt}</a>`;
}
P.moreMenu = () => {
  closeFloat();
  const d = document.createElement('aside'); d.className = 'drawer float-ui'; d.style.top = 'auto'; d.style.height = '80vh'; d.style.borderRadius = '22px 22px 0 0'; d.style.width = '100%';
  d.innerHTML = `<div class="drawer-h"><h3>Toutes les entrées</h3><button class="btn icon ghost" aria-label="Fermer">${P.icon('x')}</button></div><div class="drawer-b">${(P._menu||[]).map(g=>`<div class="lbl" style="margin:12px 0 6px">${g.lbl}</div>${g.list.map(e=>e[0]==='#'?`<div class="muted" style="margin:8px 0 2px;font-size:11px;font-weight:800;text-transform:uppercase">${e.slice(1)}</div>`:(()=>{ const A=(P.MENU_ALIAS||{})[e], id=A?A.b:e, sc=P.SCREENS[id]||['',0,'']; return `<a class="row" href="${P.href(id)}${A?'?etat='+A.et:''}" data-e="${id}" style="color:var(--ink)"><span class="pi t-green c-green">${P.icon(P.sicon(id),'s16')}</span><span class="rt"><b>${A?A.l:((P.MENU_LBL||{})[id]||sc[0])}</b><small>${sc[2]?'Disponible':'Lot '+sc[1]}</small></span></a>`; })()).join('')}`).join('')}</div>`;
  document.body.appendChild(d); d.querySelector('.drawer-h button').onclick = closeFloat;
};
function closeFloat(){ document.querySelectorAll('.float-ui').forEach(x=>x.remove()); }
P.userMenu = btn => {
  if (document.getElementById('umenu')) { closeFloat(); return; }
  closeFloat();
  const m = document.createElement('div'); m.id = 'umenu'; m.className = 'card float-ui'; m.setAttribute('role','menu');
  const r = btn.getBoundingClientRect();
  Object.assign(m.style,{position:'fixed',top:(r.bottom+8)+'px',right:Math.max(12, innerWidth - r.right)+'px',width:'260px',zIndex:95,padding:'8px'});
  const rows = [['user','Mon dossier','E-72'],['plug','Mon compte · Connexions (Gmail)','E-137'],['bell','Préférences de notification','E-04'],['logout','Se déconnecter','E-01']];
  m.innerHTML = `<div style="padding:8px 10px 10px;border-bottom:1px solid var(--line);margin-bottom:6px"><b style="font-size:13.5px">${P.persona().n}</b><div class="muted" style="font-size:12px">${P.roles().map(x=>P.ROLES[x].nom).join(' + ')} · ${P.state.soc}</div></div>` +
    rows.map(x=>`<a role="menuitem" class="nav-item" style="color:var(--ink)" href="${x[2]?P.href(x[2]):'#'}" ${x[2]?`data-e="${x[2]}"`:''} ${x[3]?'data-tour="1"':''}><span class="pi" style="background:var(--surface-2)">${P.icon(x[0],'s16')}</span>${x[1]}</a>`).join('');
  document.body.appendChild(m);
  const t = m.querySelector('[data-tour]'); if (t) t.onclick = ev => { ev.preventDefault(); closeFloat(); P.startTour(true); };
  setTimeout(() => document.addEventListener('click', function h(ev){ if (!m.contains(ev.target)) { closeFloat(); document.removeEventListener('click', h); } }), 0);
};

/* ---------- Recherche globale (E-03) ---------- */
const RECENTS = ['CM-2026-0042','Banque Arcadia','Léa MOREAU'];
P.searchResults = q => {
  const roles = P.roles(), n = (q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const can = it => roles.includes('SA') || it.roles.some(r => roles.includes(r));
  const hit = it => (it.t+' '+it.s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(n);
  const groups = {};
  P.INDEX.filter(it => can(it) && hit(it)).forEach(it => { (groups[it.ty] = groups[it.ty] || []).push(it); });
  return Object.entries(groups).map(([k,v]) => [k, v.slice(0,5), v.length]);
};
const TY_ICON = {Ressources:'id','Sociétés':'briefcase',Contacts:'user',Candidats:'users',Contrats:'file',Factures:'euro',Documents:'book'};
P.searchHtml = (q, opts={}) => {
  if (opts.loading) return `<div style="padding:16px">${'<div class="sk" style="height:38px;margin-bottom:8px"></div>'.repeat(5)}</div>`;
  if (!q) return `<div style="padding:12px 16px 16px" data-spec="sr-recent"><div class="lbl" style="margin-bottom:6px">Recherches récentes</div>${RECENTS.map(r=>`<button class="row sr-item" data-q="${r}" style="width:100%;background:none;border:0;border-top:1px solid var(--line);text-align:left;cursor:pointer;color:var(--ink)"><span class="pi t-slate c-slate">${P.icon('clock','s16')}</span><span class="rt"><b>${r}</b></span></button>`).join('')}<p class="muted" style="font-size:12.5px;margin-top:12px">Astuce : tapez un nom, un numéro de contrat (CM-…), de facture (F-…) ou un client.</p></div>`;
  const res = P.searchResults(q);
  if (!res.length) return `<div class="empty" style="margin:16px" data-spec="sr-empty"><div class="ill">${P.icon('search','s22')}</div><b>Aucun résultat pour « ${q} »</b><span>Vérifiez l’orthographe ou cherchez par numéro. Seuls les objets de votre périmètre apparaissent.</span></div>`;
  let i = 0;
  return `<div class="lbl" style="padding:12px 16px 0" data-spec="sr-perim">${P.icon('shield','s14')} Résultats de votre périmètre</div>` + res.map(([ty, list, tot], gi) => `<div class="sr-group" ${gi===0?'data-spec="sr-groups"':''} style="padding:8px 8px 4px"><div class="lbl" style="padding:4px 8px;display:flex;justify-content:space-between"><span>${ty}</span><span>${tot>5?`5 sur ${tot}`:tot}</span></div>${list.map(it => `<a class="row sr-item" href="${P.href(it.e)}" data-e="${it.e}" data-idx="${i++}" style="padding:8px;border-radius:12px;border-top:0;color:var(--ink)"><span class="pi t-green c-green">${P.icon(TY_ICON[ty],'s16')}</span><span class="rt"><b>${hl(it.t,q)}</b><small>${hl(it.s,q)}</small></span><span class="tag">${it.e}</span></a>`).join('')}</div>`).join('');
};
function hl(s,q){ const i = s.toLowerCase().indexOf((q||'').toLowerCase()); return i<0 ? s : s.slice(0,i)+'<mark style="background:var(--mint-2);color:inherit;border-radius:3px">'+s.slice(i,i+q.length)+'</mark>'+s.slice(i+q.length); }
P.openSearch = (q='', opts={}) => {
  if (!P.isInterne()) return;
  closeSearch();
  const s = document.createElement('div'); s.className = 'scrim'; s.id = 'search-scrim';
  s.innerHTML = `<div class="modal" role="dialog" aria-label="Recherche globale" data-spec="${opts.spec||'shell-search'}"><div style="display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)">${P.icon('search')}<input id="sq" class="ctl" style="border:0;min-height:30px;padding:4px;font-size:16px;outline:0" placeholder="Rechercher dans Pulsar" value="${q}" aria-label="Rechercher" autocomplete="off"><kbd>Échap</kbd></div><div id="sr" style="overflow-y:auto;flex:1">${P.searchHtml(q,opts)}</div><div data-spec="sr-kbd" style="display:flex;flex-wrap:wrap;gap:14px;padding:10px 16px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted)"><span><kbd>↑</kbd> <kbd>↓</kbd> naviguer</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>Échap</kbd> fermer</span><span style="margin-left:auto">5 résultats par type</span></div></div>`;
  (opts.host||document.body).appendChild(s);
  if (opts.inline) { s.style.position='absolute'; }
  const inp = s.querySelector('#sq'), box = s.querySelector('#sr'); let sel = -1;
  const paint = () => box.querySelectorAll('[data-idx]').forEach(a => a.style.background = (+a.dataset.idx===sel)?'var(--mint)':'');
  inp.oninput = () => { sel = -1; box.innerHTML = P.searchHtml(inp.value.trim()); bindRecents(); P.refreshPins(); };
  inp.onkeydown = e => {
    const items = box.querySelectorAll('[data-idx]');
    if (e.key==='ArrowDown'){ e.preventDefault(); sel = Math.min(items.length-1, sel+1); paint(); }
    if (e.key==='ArrowUp'){ e.preventDefault(); sel = Math.max(0, sel-1); paint(); }
    if (e.key==='Enter' && items[sel]) items[sel].click();
    if (e.key==='Escape' && !opts.inline) closeSearch();
  };
  const bindRecents = () => box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { inp.value = b.dataset.q; inp.oninput(); });
  bindRecents();
  if (!opts.inline) s.onclick = e => { if (e.target === s) closeSearch(); };
  if (!opts.noFocus) setTimeout(() => inp.focus(), 10);
  return s;
};
function closeSearch(){ const s = document.getElementById('search-scrim'); if (s && !s.dataset.keep) s.remove(); }
document.addEventListener('keydown', e => { if ((e.ctrlKey||e.metaKey) && (e.key==='k'||e.key==='K')) { e.preventDefault(); P.openSearch(); } });

/* ---------- Assistant IA (E-05) ---------- */
const tbl = (h, rows) => `<div class="tw" style="margin:8px 0;background:var(--surface)"><table class="tbl"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const srcs = list => `<div class="src-list">${list.map(s=>`<span class="tag">${P.icon('book','s14')}${s}</span>`).join('')}</div>`;
P.AI = {
  donnees: r => {
    if (P.hasStrict('ADV')) return ['Quels CRA d’octobre sont encore en anomalie ?', `3 CRA d’octobre restent en anomalie. Le contrôle automatique est suspendu depuis hier (synchronisation PayFit de plus de 24 h), ils attendent donc votre contrôle.${tbl(['Consultant','Anomalie','Action'],[['Paul GIRARD','CRA non soumis (J+4)','<a data-e="E-31" href="#">Saisir pour son compte</a>'],['Vincent CARON','CRA non soumis (J+4)','<a data-e="E-31" href="#">Relancer</a>'],['Alexandre DUPUIS','1 jour saisi sur une absence PayFit','<a data-e="E-31" href="#">Ouvrir le CRA</a>']])}`, ['CRA d’octobre · Pulsar','Absences PayFit du 9 nov. 7 h','RG-CRA-07']];
    if (P.hasStrict('CO','BU','DD','DL')) return ['Quels consultants se libèrent dans les 90 prochains jours ?', `2 consultants de votre périmètre finissent leur mission d’ici le 8 février 2027. J’ai croisé leurs compétences avec les besoins ouverts.${tbl(['Consultant','Fin de mission','Besoin compatible'],[['Hugo PERRIN','31 décembre 2026','<a data-e="E-17" href="#">DevOps · Groupe Hélios</a>'],['Paul GIRARD','15 janvier 2027','Aucun pour l’instant']])}Hugo PERRIN a une décision de renouvellement en attente.`, ['Contrats actifs · Pulsar','Besoins ouverts · Pulsar','Planning E-25']];
    if (P.hasStrict('MGR')) return ['Où en sont les CRA de mes consultants ?', `10 de vos 12 consultants ont soumis leur CRA d’octobre.${tbl(['Consultant','Statut'],[['Paul GIRARD','<span class="pill t-coral c-coral">Non soumis · J+4</span>'],['Vincent CARON','<span class="pill t-coral c-coral">Non soumis · J+4</span>']])}`, ['CRA d’octobre · Pulsar','RG-SEC-04']];
    if (P.hasStrict('SAL','CSE')) return ['Combien de jours me reste-t-il à saisir ce mois-ci ?', `Il vous reste <b>7 jours</b> à saisir sur votre CRA de novembre (7 saisis sur 18,5 jours à déclarer). La date limite est le lundi 30 novembre.<div style="margin-top:8px"><a class="btn sm soft" data-e="E-30" href="#">Ouvrir mon CRA</a></div>`, ['Votre CRA · Pulsar','RG-CRA-03']];
    if (P.hasStrict('AV')) return ['Quelles affaires attendent ma contribution ?', `Vous contribuez à 2 affaires. La proposition Groupe Hélios attend votre section architecture avant le 14 novembre. Les montants ne sont pas affichés pour votre rôle.`, ['Affaires · Pulsar','RG-SEC-05']];
    if (P.hasStrict('SDR')) return ['Combien de mes RDV ont été validés ce mois-ci ?', `6 RDV validés « qualifié » sur 9 pris. 2 attendent la validation de Sébastien PARISE ou d’un Responsable de BU, 1 attend votre fiche de qualification.`, ['RDV · Pulsar','JOB-14']];
    return ['D’où vient l’argent perdu ce mois-ci ?', `Le compteur affiche <b>11 460 €</b> pour novembre. Voici sa décomposition :${tbl(['Cause','Montant'],[['Coût de l’intercontrat (3 consultants)','5 520 €'],['Jours au-delà du plafond CM-2026-0042','2 560 €'],['Hausse de TJM non obtenue (Paul GIRARD)','1 900 €'],['Jours produits non facturés','1 480 €']])}`, ['Compteur direction · E-50','RG-COUT-06','Pennylane, il y a 8 min']];
  },
  action: r => {
    if (P.hasStrict('CO','BU','DD')) return ['Prépare la décision de renouvellement de Hugo PERRIN', `J’ai préparé la décision. <b>Rien n’est enregistré</b> tant que vous ne la validez pas dans le formulaire.<div class="card" style="margin:10px 0;padding:12px 14px;box-shadow:none"><div class="lbl">Décision préparée · CM-2026-0038</div><dl class="gloss" style="margin-top:6px"><dt>Décision</dt><dd>Renouvelé</dd><dt>Nouvelle fin</dt><dd>30 juin 2027</dd><dt>TJM</dt><dd>640 € (inchangé)</dd><dt>Ensuite</dt><dd>Tâche ADV : création de l’avenant</dd></dl></div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm pri" data-e="E-21" href="#">Ouvrir le formulaire préparé</a><button class="btn sm ghost">Modifier la demande</button></div>`, ['CM-2026-0038','RG-CTR-10']];
    if (P.hasStrict('ADV','SA','AD')) return ['Prépare la relance des 2 CRA d’octobre non soumis', `J’ai préparé la relance pour Paul GIRARD et Vincent CARON, avec leur manager Jessica VASSEUR en copie. <b>Aucun email ne part</b> tant que vous ne validez pas.<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><a class="btn sm pri" data-e="E-31" href="#">Ouvrir le formulaire préparé</a><button class="btn sm ghost">Modifier la demande</button></div>`, ['CRA d’octobre','RG-CRA-03','RG-MAIL-02']];
    return ['Prépare ma note de frais du déplacement à Lyon', `J’ai préparé une note avec 2 dépenses (train 112,00 €, repas 18,50 €) sur votre mission Banque Arcadia. Il manque les justificatifs : ajoutez les photos dans le formulaire.<div style="margin-top:10px"><a class="btn sm pri" data-e="E-33" href="#">Ouvrir le formulaire préparé</a></div>`, ['Votre mission · Pulsar']];
  },
  refus: r => {
    if (P.hasStrict('CO','BU','DD')) return ['Quel est le salaire de Sophie LEROUX ?', `<b>Vous n’avez pas accès à cette information.</b> Sophie LEROUX fait partie des salariés improductifs : leur salaire et leur coût ne sont visibles que par l’ADV et la direction. Je peux en revanche vous donner le salaire et le coût des consultants productifs régie de votre périmètre.`, ['RG-SEC-02','CA-004']];
    if (P.hasStrict('AV')) return ['Quel est le TJM de la mission Groupe Hélios ?', `<b>Vous n’avez pas accès à cette information.</b> Le rôle Avant-vente n’affiche aucun montant financier (TJM, marge, salaire, prime).`, ['RG-SEC-05']];
    return ['Montre-moi le bulletin de paie de Hugo PERRIN', `<b>Vous n’avez pas accès à cette information.</b> Les bulletins de paie sont réservés à l’ADV, aux Administrateurs, au Super administrateur et au salarié concerné.`, ['RG-SEC-02']];
  },
  usage: r => ['Comment fonctionne l’arbitrage avenant ou congés ?', `Quand un contrat approche de son plafond de jours, Pulsar calcule l’excédent prévisionnel : jours consommés + jours ouvrés restants − absences posées − plafond.<ol style="margin:8px 0;padding-left:18px"><li>Au-delà de 75 % consommés : information.</li><li>Excédent prévu à plus de 30 jours : attention.</li><li>Excédent prévu à 30 jours ou moins : action requise, le commercial ou le Responsable de BU choisit « avenant » ou « congés » (la décision du BU prime).</li><li>Plafond atteint : les jours suivants sont exclus de la pré-facture et comptés en perte.</li></ol>`, ['RG-ACT-04','RG-ACT-05','F-031']]
};
P.aiThread = (scen, thinking) => {
  const p = P.persona();
  if (scen === 'accueil') return `<div style="text-align:center;padding:18px 6px"><div class="ai-mark" style="width:48px;height:48px;border-radius:16px;margin:0 auto 10px">${P.icon('sparkle','s22')}</div><b style="font-size:15px">Bonjour ${p.n.split(' ')[0]}, que voulez-vous savoir ?</b><p class="muted" style="font-size:12.5px;margin-top:4px">Je réponds sur l’usage de Pulsar et sur les données de votre périmètre, avec mes sources. Je prépare des actions, vous les validez.</p></div>`;
  const [q, a, s] = P.AI[scen]();
  return `<div class="msg me"><div class="bubble">${q}</div></div><div class="msg ai"><span class="ai-mark">${P.icon('sparkle','s16')}</span>${thinking?`<div class="bubble"><span class="muted">Je consulte les données de votre périmètre</span> <span class="sk" style="display:inline-block;width:60px;height:10px;vertical-align:middle"></span></div>`:`<div class="bubble" data-spec="ai-answer">${a}${srcs(s)}<div style="display:flex;gap:6px;margin-top:8px"><button class="btn icon sm ghost" aria-label="Réponse utile" style="width:28px;height:28px">${P.icon('thumb','s14')}</button><button class="btn icon sm ghost" aria-label="Copier" style="width:28px;height:28px">${P.icon('copy','s14')}</button></div></div>`}</div>`;
};
P.aiSuggestions = () => ['donnees','action','usage','refus'].map(k => { const q = P.AI[k]()[0]; return `<button class="chip" data-scen="${k}">${q}</button>`; }).join('');
P.openAssistant = (scen='accueil', opts={}) => {
  const ex = document.getElementById('ai-drawer'); if (ex && !opts.force) { ex.remove(); P.renderShell(); return; } if (ex) ex.remove();
  const d = document.createElement('aside'); d.id = 'ai-drawer'; d.className = 'drawer'; d.setAttribute('aria-label','Assistant IA'); d.setAttribute('data-spec', 'shell-ia');
  d.innerHTML = `<div class="drawer-h"><span class="ai-mark">${P.icon('sparkle','s16')}</span><h3>Assistant Pulsar</h3><span class="pill t-violet c-violet nd" title="Lot de développement 3">Agent IA</span><button class="btn icon ghost" aria-label="Fermer l’assistant">${P.icon('x')}</button></div>
  <div class="drawer-b" id="ai-body">${P.aiThread(scen, opts.thinking)}</div>
  <div style="padding:12px 16px;border-top:1px solid var(--line)"><div class="suggest" style="margin-bottom:10px">${P.aiSuggestions()}</div><form id="ai-form" style="display:flex;gap:8px"><input class="ctl" id="ai-q" placeholder="Posez votre question…" aria-label="Question"><button class="btn pri icon" style="border-radius:12px;width:40px;height:40px" aria-label="Envoyer">${P.icon('send','s16')}</button></form><p class="muted" style="font-size:11.5px;margin-top:6px">L’assistant applique vos droits. Il ne valide ni n’envoie rien à votre place.</p></div>`;
  document.body.appendChild(d);
  d.querySelector('.drawer-h button').onclick = () => { d.remove(); P.renderShell(); P.refreshPins(); };
  const go = k => { const b = d.querySelector('#ai-body'); b.innerHTML = P.aiThread(k, true); setTimeout(() => { b.innerHTML = P.aiThread(k); P.refreshPins(); }, 700); };
  d.querySelectorAll('[data-scen]').forEach(c => c.onclick = () => go(c.dataset.scen));
  d.querySelector('#ai-form').onsubmit = e => { e.preventDefault(); go('usage'); d.querySelector('#ai-q').value=''; };
  P.renderShell(); P.refreshPins();
};
document.addEventListener('keydown', e => { if (e.key==='Escape') { closeSearch(); closeFloat(); } });

/* ---------- Visite guidée (4 à 6 étapes au premier accès du rôle) ---------- */
P.startTour = () => {}; /* 01/12 : visite guidée supprimée */
P._startTourOld = force => {
  const steps = PAGE.tour; if (!steps) return;
  const k = PAGE.id + ':' + P.state.role;
  if (!force && P.state.seen[k]) return;
  if (!force && PAGE.id === 'E-02') return; /* 25/11 : pas de visite guidée automatique sur Ma journée */
  P.state.seen[k] = 1; try { localStorage.setItem('pulsar-maquette-v1', JSON.stringify(P.state)); } catch(e){}
  let i = 0, cur = null; const ring = document.createElement('div'); ring.className = 'tour-ring'; const box = document.createElement('div'); box.className = 'tour'; box.setAttribute('role','dialog');
  document.querySelectorAll('.tour,.tour-ring').forEach(x => x.remove());
  document.body.append(ring, box);
  /* Calque recalé en continu : défilement, redimensionnement, contenu qui bouge (blocs, compteurs) */
  const place = () => {
    if (!cur || !cur.isConnected) return;
    const r = cur.getBoundingClientRect();
    Object.assign(ring.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px'});
    const bh = box.offsetHeight || 190, bw = box.offsetWidth || 320;
    let x = r.left, y = r.bottom + 14;
    if (y + bh > innerHeight - 8) y = r.top - bh - 14;
    if (y < 8) { y = Math.min(innerHeight - bh - 8, Math.max(8, r.top + 14)); x = r.right + 14 + bw < innerWidth ? r.right + 14 : x; }
    x = Math.max(12, Math.min(x, innerWidth - bw - 12));
    Object.assign(box.style,{left:x+'px',top:y+'px'});
  };
  const ro = window.ResizeObserver ? new ResizeObserver(place) : null;
  let raf = 0; const onMove = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
  addEventListener('scroll', onMove, {passive:true}); addEventListener('resize', onMove);
  const tick = setInterval(place, 400);
  const end = () => { ring.remove(); box.remove(); removeEventListener('scroll', onMove); removeEventListener('resize', onMove); clearInterval(tick); if (ro) ro.disconnect(); };
  const show = () => {
    const s = steps[i], el = document.querySelector(s[0]);
    if (!el || el.closest('[hidden]') || el.offsetParent === null) { if (++i < steps.length) return show(); return end(); }
    cur = el; if (ro) { ro.disconnect(); ro.observe(el); ro.observe(document.body); }
    box.innerHTML = `<div class="eyebrow">Visite guidée · ${i+1} sur ${steps.length}</div><h4>${s[1]}</h4><p>${s[2]}</p><div class="tf"><div class="dots">${steps.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><button class="btn sm link" data-a="skip">Passer</button><button class="btn sm pri" data-a="next">${i===steps.length-1?'Terminer':'Suivant'}</button></div>`;
    const r0 = el.getBoundingClientRect(), topH = (document.querySelector('.top')||{offsetHeight:0}).offsetHeight;
    if (r0.top < topH + 12 || r0.bottom > innerHeight - 220) scrollTo({top: Math.max(0, scrollY + r0.top - topH - 40), behavior:'smooth'});
    place(); setTimeout(place, 120); setTimeout(place, 450);
    box.querySelector('[data-a="skip"]').onclick = end;
    box.querySelector('[data-a="next"]').onclick = () => { if (++i < steps.length) show(); else end(); };
    box.querySelector('[data-a="next"]').focus({preventScroll:true});
  };
  setTimeout(show, 450);
};

document.addEventListener('DOMContentLoaded', () => { P.apply(); P.countUp(); P.startTour(false); });
})();
/* D272 · Une pop-in ne se ferme que sur un vrai clic sur le fond : une sélection de texte commencée dans un champ et relâchée hors de la fenêtre ne la ferme plus */
(function(){ let down = null; addEventListener('mousedown', e => { down = e.target; }, true);
  addEventListener('click', e => { const t = e.target; if (t && t.classList && t.classList.contains('scrim') && down && down !== t) { e.stopPropagation(); e.preventDefault(); } down = null; }, true); })();
