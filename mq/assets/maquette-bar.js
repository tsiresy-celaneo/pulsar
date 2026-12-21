/* Pulsar — BARRE DE MAQUETTE (temporaire : n'existe pas dans l'application développée).
   Rôle, état de la page, contexte (date simulée, société), thème, interrupteur « Spécifications développeur ».
   Pilote l'affichage via les attributs data-roles, data-etats, data-date et data-spec. */
(function(){
const P = window.PULSAR;
const KEY = 'pulsar-maquette-v1';
const GENERIC = [['chargement','Chargement (squelettes)'],['erreur','Erreur technique'],['refuse','Accès refusé'],['lecture','Lecture seule · voir en tant que']];
let st = {menu:'full',role:'ADV',role2:'',date:'10',soc:'CELANEO TECH',specs:false,theme:'system',etats:{},bar:'closed',seen:{}};
try { const s = JSON.parse(localStorage.getItem(KEY)||'null'); if (s) st = Object.assign(st,s); } catch(e){}
try {
  const q = new URLSearchParams(location.search);
  if (q.get('role') && P.ROLES[q.get('role').toUpperCase()]) st.role = q.get('role').toUpperCase();
  if (q.has('role2')) st.role2 = (q.get('role2')||'').toUpperCase();
  if (q.get('specs')) st.specs = q.get('specs')==='1';
  if (q.get('menu')) st.menu = q.get('menu')==='mini' ? 'mini' : 'full';
  if (q.get('date') && P.DATES[q.get('date')]) st.date = q.get('date');
  if (q.get('etat') && window.PAGE) st.etats[PAGE.id] = q.get('etat');
} catch(e){}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} };
P.saveState = save;

P.state = st;
P.renderers = P.renderers || [];
P.roles = () => [st.role, st.role2].filter((r,i,a)=>r && a.indexOf(r)===i);
P.has = (...r) => { const mine = P.roles(); return mine.includes('SA') || r.some(x => mine.includes(x)); };
P.hasStrict = (...r) => P.roles().some(x => r.includes(x));
P.isInterne = () => P.roles().some(r => P.INTERNES.includes(r));
P.etat = () => { const e = st.etats[PAGE.id]; const all = allEtats().map(x=>x[0]); return all.includes(e) ? e : (PAGE.etats && PAGE.etats[0] ? PAGE.etats[0][0] : 'nominal'); };
P.date = () => st.date;
P.persona = () => P.ROLES[st.role].p;
P.set = patch => { Object.assign(st, patch); save(); P.apply(); };
/* Navigation qui transporte le contexte de maquette dans l'URL (rôle, date, spécifications) :
   indispensable quand le stockage du navigateur est bloqué (page intégrée, navigation privée). */
P.nav = (url, extra={}) => {
  if (!url || url==='#') return;
  const [base, hash] = url.split('#'); const [path, q] = base.split('?'); const p = new URLSearchParams(q||'');
  if (!p.has('role')) p.set('role', st.role);
  if (st.role2 && !p.has('role2')) p.set('role2', st.role2);
  if (!p.has('date')) p.set('date', st.date);
  if (!p.has('specs')) p.set('specs', st.specs?'1':'0');
  if (st.menu === 'mini' && !p.has('menu')) p.set('menu', 'mini');
  Object.entries(extra).forEach(([k,v]) => p.set(k, v));
  location.href = path + '?' + p.toString() + (hash ? '#' + hash : '');
};
P.goto = (file, id, e) => { st.etats[id] = e; save(); P.nav(file, e ? {etat:e} : {}); };
P.setEtat = e => { st.etats[PAGE.id] = e; save(); P.apply(); };

function allEtats(){ return (PAGE.etats||[['nominal','Nominal']]).concat(PAGE.generic===false?[]:GENERIC); }
function inList(attr, val){ return attr.split(',').map(s=>s.trim()).includes(val); }

function canAccess(){
  if (!PAGE.roles) return true;
  /* Portail freelance : réservé aux freelances ; les rôles internes y accèdent uniquement via « Se connecter en tant que » */
  if (PAGE.id === 'E-81') return P.roles().some(r => ['FRL','FRLS'].includes(r));
  if (P.roles().includes('SA')) return true;
  return P.roles().some(r => PAGE.roles.includes(r));
}

/* ---------- Application de l'état ---------- */
P.apply = function(){
  const root = document.documentElement;
  if (st.theme === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', st.theme);
  root.classList.toggle('spec-on', !!st.specs);
  const etat = P.etat();
  root.dataset.etat = etat;
  if (P.renderShell) P.renderShell();
  const page = document.getElementById('page');
  const access = canAccess() && etat !== 'refuse';
  P.renderers.forEach(fn => { try { fn(etat); } catch(e){ console.error(e); } });
  const sp = v => v.split(',').map(x=>x.trim());
  document.querySelectorAll('[data-roles],[data-roles-strict],[data-roles-not],[data-etats],[data-etats-not],[data-date]').forEach(el => {
    const d = el.dataset; let ok = true;
    if (d.roles) ok = ok && P.has(...sp(d.roles));
    if (d.rolesStrict) ok = ok && P.hasStrict(...sp(d.rolesStrict));
    if (d.rolesNot) ok = ok && !P.hasStrict(...sp(d.rolesNot));
    if (d.etats) ok = ok && inList(d.etats, etat);
    if (d.etatsNot) ok = ok && !inList(d.etatsNot, etat);
    if (d.date) ok = ok && inList(d.date, st.date);
    el.hidden = !ok;
  });
  genericState(page, etat, access);
  if (P.enhance) { try { P.enhance(); } catch(e){ console.error(e); } }
  renderBar();
  P.refreshPins && P.refreshPins();
};

/* États génériques : chargement, erreur, accès refusé, lecture seule */
function genericState(page, etat, access){
  if (!page) return;
  let g = document.getElementById('generic-state');
  if (!g) { g = document.createElement('div'); g.id = 'generic-state'; page.parentNode.insertBefore(g, page); }
  let ro = document.getElementById('ro-banner'); if (ro) ro.remove();
  page.classList.remove('readonly');
  page.hidden = false; g.innerHTML = ''; g.hidden = true;
  if (!access) {
    page.hidden = true; g.hidden = false;
    const ext = P.roles().find(r => P.PORTAILS[r]);
    g.innerHTML = ext
      ? `<div class="denied"><div class="ill">${P.icon('globe','s22')}</div><h2>${ext === 'CAN' ? 'Votre espace pour mettre à jour votre profil candidat' : 'Votre espace : ' + P.PORTAILS[ext][1].toLowerCase()}</h2><p>${ext === 'CAN' ? 'Cette page est réservée aux équipes de CELANEO TECH. Votre lien personnel vous donne accès uniquement à la mise à jour de votre profil.' : 'Les comptes externes n’accèdent qu’à leur portail dédié. Cette page est réservée aux équipes internes de CELANEO TECH.'}</p><a class="btn pri" data-e="${P.PORTAILS[ext][0]}" href="#">${ext === 'CAN' ? 'Mettre à jour mon profil' : 'Ouvrir mon portail'}</a></div>`
      : PAGE.id === 'E-81' ? `<div class="denied"><div class="ill">${P.icon('lock','s22')}</div><h2>Portail réservé aux freelances</h2><p>Les équipes internes n’ouvrent pas le portail freelance directement. Pour voir ce que voit un freelance, un super administrateur se connecte en tant que lui depuis sa fiche fournisseur (motif obligatoire, session journalisée).</p><a class="btn pri" href="e-24-fournisseurs.html">Voir les fournisseurs</a></div>`
      : `<div class="denied"><div class="ill">${P.icon('lock','s22')}</div><h2>Cette page n’est pas dans votre périmètre</h2><p>Votre rôle (${P.roles().map(r=>P.ROLES[r].nom).join(' + ')}) ne donne pas accès à « ${PAGE.titre} ». Si vous en avez besoin, demandez l’ajout d’un rôle à un administrateur.</p><a class="btn pri" href="e-02-ma-journee.html">Revenir à Ma journée</a></div>`;
  } else if (etat === 'chargement') {
    page.hidden = true; g.hidden = false;
    g.innerHTML = `<div class="sk" style="height:14px;width:220px;margin-bottom:14px"></div><div class="sk" style="height:30px;width:380px;max-width:100%;margin-bottom:24px"></div>
      <div class="grid g4" style="margin-bottom:16px">${'<div class="card" style="padding:18px"><div class="sk" style="height:12px;width:60%;margin-bottom:14px"></div><div class="sk" style="height:30px;width:45%;margin-bottom:12px"></div><div class="sk" style="height:26px"></div></div>'.repeat(4)}</div>
      <div class="grid g2">${'<div class="card" style="padding:20px"><div class="sk" style="height:14px;width:40%;margin-bottom:18px"></div>'+'<div class="sk" style="height:40px;margin-bottom:10px"></div>'.repeat(4)+'</div>'.repeat(1)}<div class="card" style="padding:20px"><div class="sk" style="height:14px;width:40%;margin-bottom:18px"></div>${'<div class="sk" style="height:40px;margin-bottom:10px"></div>'.repeat(4)}</div></div>
      <p class="muted" style="margin-top:16px;font-size:12.5px">Au-delà de 2 secondes, ce message s’affiche : « Nous rassemblons vos données… »</p>`;
  } else if (etat === 'erreur') {
    page.hidden = true; g.hidden = false;
    g.innerHTML = `<div class="errbox" style="max-width:640px;margin:40px auto"><div class="pi t-coral c-coral" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none">${P.icon('alert')}</div><div><h2 style="font-size:19px;font-weight:800;margin-bottom:6px">La page n’a pas pu se charger</h2><p class="muted" style="margin-bottom:12px">Le serveur n’a pas répondu à temps. Aucune donnée que vous avez saisie n’est perdue : vos brouillons sont enregistrés toutes les 5 secondes.</p><p style="font-size:12.5px;margin-bottom:16px">Code de référence pour le support : <span class="mono">PUL-5031-7F2A</span></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" onclick="PULSAR.setEtat('${(PAGE.etats||[['nominal']])[0][0]}')">Réessayer</button><a class="btn ghost" href="e-02-ma-journee.html">Revenir à Ma journée</a></div></div></div>`;
  } else if (etat === 'lecture') {
    const b = document.createElement('div'); b.id = 'ro-banner'; b.className = 'banner crit';
    b.innerHTML = `${P.icon('eye')}<div class="bt"><b>Vous voyez Pulsar en tant que ${P.persona().n}, en lecture seule</b>Mode « voir en tant que » ouvert par un Super administrateur. Aucune action n’est possible et la consultation est journalisée.</div><div class="ba"><button class="btn sm dark" onclick="PULSAR.setEtat('${(PAGE.etats||[['nominal']])[0][0]}')">Quitter ce mode</button></div>`;
    page.parentNode.insertBefore(b, page);
    page.classList.add('readonly');
  }
}

/* ---------- Barre ---------- */
const css = `
#mqbar{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:200;font-family:var(--font);color:var(--mq-fg)}
#mqbar .mq-pill{max-width:calc(100vw - 32px);white-space:nowrap;overflow:hidden;display:flex;align-items:center;gap:8px;background:var(--mq-bg);border:1px solid #2A3846;border-radius:999px;padding:6px 12px 6px 6px;cursor:pointer;box-shadow:0 10px 30px -10px rgba(0,0,0,.6);font-size:12px;font-weight:700;color:var(--mq-fg)}
#mqbar .mq-tag{background:var(--mq-accent);color:#1A1400;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:800;letter-spacing:.09em}
#mqbar .mq-pill .sp{color:#7D8B99}
#mqbar .mq-pill .on{color:#F0ABFC}
#mqbar .mq-panel{width:340px;max-width:calc(100vw - 32px);max-height:calc(100vh - 40px);overflow-y:auto;background:var(--mq-bg);border:1px solid #2A3846;border-radius:18px;box-shadow:0 20px 50px -12px rgba(0,0,0,.7);padding:14px}
#mqbar .mq-h{display:flex;align-items:center;gap:8px;margin-bottom:4px}
#mqbar .mq-h b{font-size:13px;flex:1}
#mqbar .mq-note{font-size:11.5px;color:#7D8B99;margin-bottom:12px}
#mqbar label{display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#7D8B99;margin:10px 0 5px}
#mqbar select{width:100%;background:#131C26;color:var(--mq-fg);border:1px solid #2A3846;border-radius:10px;padding:7px 9px;font-size:12.5px;font-weight:600}
#mqbar .mq-persona{display:flex;align-items:center;gap:8px;font-size:12px;color:#A9B7C4;margin-top:6px}
#mqbar .mq-seg{display:flex;background:#131C26;border:1px solid #2A3846;border-radius:10px;padding:2px}
#mqbar .mq-seg button{flex:1;border:0;background:none;color:#A9B7C4;font-size:12px;font-weight:700;padding:5px;border-radius:8px;cursor:pointer}
#mqbar .mq-seg button.on{background:#2A3846;color:#fff}
#mqbar .mq-spec{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px;border-radius:12px;background:#1A0F1D;border:1px solid #4A1D52}
#mqbar .mq-spec div{flex:1;font-size:12px;color:#E9D5EC}
#mqbar .mq-spec div b{display:block;font-size:12.5px;color:#F5D0FE}
#mqbar .mq-spec .switch[aria-checked="true"]{background:var(--spec)}
#mqbar .mq-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
#mqbar .mq-actions button,#mqbar .mq-actions a{flex:1;min-width:120px;background:#131C26;border:1px solid #2A3846;color:var(--mq-fg);border-radius:999px;font-size:11.5px;font-weight:700;padding:7px 10px;cursor:pointer;text-align:center;text-decoration:none;white-space:nowrap}
#mqbar .mq-actions button:hover,#mqbar .mq-actions a:hover{border-color:#5D6B79}
#mqbar .mq-foot{font-size:11px;color:#5D6B79;margin-top:10px}
#mqbar kbd{background:#131C26;border-color:#2A3846;color:#A9B7C4}
#mqbar .mq-x{background:none;border:0;color:#7D8B99;cursor:pointer;padding:4px;border-radius:8px}
@media (max-width:767px){#mqbar{bottom:calc(76px + env(safe-area-inset-bottom,0px))}}
/* Annotations développeur (hors charte) */
.spec-on [data-spec]{outline:1.5px dashed var(--spec)!important;outline-offset:3px}
#spec-layer{position:absolute;left:0;top:0;width:0;height:0;z-index:150}
.spec-pin{position:absolute;width:22px;height:22px;border-radius:999px;background:var(--spec);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(134,25,143,.5);cursor:pointer;font-family:var(--font);padding:0;transform:translate(-50%,-50%)}
.spec-pin:hover,.spec-pin.on{transform:translate(-50%,-50%) scale(1.15)}
.spec-pop{position:fixed;z-index:210;width:380px;max-width:calc(100vw - 24px);max-height:70vh;overflow-y:auto;background:var(--surface);border:1.5px solid var(--spec);border-radius:14px;box-shadow:var(--shadow-float);font-size:12.5px;color:var(--ink)}
.spec-pop .sp-h{background:var(--spec);color:#fff;padding:9px 12px;display:flex;align-items:center;gap:8px;font-weight:800;font-size:12.5px}
.spec-pop .sp-h span{flex:1}
.spec-pop .sp-h button{background:none;border:0;color:#fff;cursor:pointer;font-size:16px;line-height:1}
.spec-pop .sp-b{padding:12px}
.spec-pop .sp-b p{margin-bottom:8px;color:var(--ink-2)}
.spec-pop .ref{border-left:3px solid var(--spec);background:var(--spec-bg);padding:7px 9px;border-radius:0 8px 8px 0;margin-top:7px}
.spec-pop .ref b{font-family:var(--mono);font-size:11.5px;color:var(--spec-ink);display:block;margin-bottom:2px}
.spec-pop .meta{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:8px 0;font-size:12px}
.spec-pop .meta dt{font-weight:800;color:var(--muted)}
.spec-pop .meta dd{margin:0}
.spec-flash{animation:specflash 1.2s}
@keyframes specflash{0%,100%{box-shadow:none}30%{box-shadow:0 0 0 6px rgba(192,38,211,.35)}}
#spec-sheet .drawer-h{background:var(--spec);color:#fff;border:0}
#spec-sheet .drawer-h button{color:#fff}
.readonly .btn,.readonly button,.readonly input,.readonly select{pointer-events:none;opacity:.55}
`;
const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

function opt(v,l,cur){ return `<option value="${v}"${v===cur?' selected':''}>${l}</option>`; }
function renderBar(){
  let bar = document.getElementById('mqbar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'mqbar'; bar.setAttribute('role','region'); bar.setAttribute('aria-label','Barre de maquette'); document.body.appendChild(bar); }
  const etat = P.etat();
  const etLabel = (allEtats().find(x=>x[0]===etat)||[,etat])[1];
  if (st.bar !== 'open') {
    bar.innerHTML = `<button class="mq-pill" id="mq-open" aria-expanded="false" title="Ouvrir la barre de maquette (Alt+M)"><span class="mq-tag">MAQUETTE</span>${P.roles().join(' + ')}<span class="sp">·</span>${etLabel}<span class="sp">·</span><span class="${st.specs?'on':''}">Specs ${st.specs?'ON':'OFF'}</span></button>`;
    bar.querySelector('#mq-open').onclick = () => P.set({bar:'open'});
    return;
  }
  const groups = {Interne:[],Externe:[]};
  Object.entries(P.ROLES).forEach(([k,r]) => groups[r.grp].push([k,r]));
  const roleOpts = (cur, withNone) => (withNone?opt('','Aucun',cur):'') + Object.entries(groups).map(([g,list]) => `<optgroup label="${g}">${list.map(([k,r])=>opt(k,`${k} · ${r.nom}`,cur)).join('')}</optgroup>`).join('');
  const p = P.persona();
  const met = (PAGE.etats||[]), gen = PAGE.generic===false?[]:GENERIC;
  bar.innerHTML = `<div class="mq-panel">
    <div class="mq-h"><span class="mq-tag">MAQUETTE</span><b>${PAGE.id} · ${PAGE.titre}</b><button class="mq-x" id="mq-close" aria-label="Replier la barre">${P.icon('chevron-down','s16')}</button></div>
    <div class="mq-note">Outil de revue temporaire. Il n’existe pas dans l’application développée.</div>
    <label for="mq-role">Type d’utilisateur</label><select id="mq-role">${roleOpts(st.role)}</select>
    <div class="mq-persona"><span class="av ${p.c}" style="width:24px;height:24px;font-size:10px">${p.i}</span>${p.n} · ${p.f}</div>
    <label for="mq-role2">Cumuler avec un 2e rôle</label><select id="mq-role2">${roleOpts(st.role2,true)}</select>
    <label for="mq-etat">État de la page</label><select id="mq-etat">${met.length?`<optgroup label="États métier">${met.map(e=>opt(e[0],e[1],etat)).join('')}</optgroup>`:''}${gen.length?`<optgroup label="États génériques">${gen.map(e=>opt(e[0],e[1],etat)).join('')}</optgroup>`:''}</select>
    <label for="mq-date">Date simulée</label><select id="mq-date">${Object.entries(P.DATES).map(([k,d])=>opt(k,d.label,st.date)).join('')}</select>
    <label for="mq-soc">Société</label><select id="mq-soc">${['CELANEO TECH','GROUPE CELANEO'].map(s=>opt(s,s,st.soc)).join('')}</select>
    <label>Thème</label><div class="mq-seg" role="group">${[['system','Système'],['light','Clair'],['dark','Sombre']].map(([k,l])=>`<button data-th="${k}" class="${st.theme===k?'on':''}">${l}</button>`).join('')}</div>
    <div class="mq-spec"><div><b>Spécifications développeur</b>Règles, calculs, droits, tâches et critères sur chaque élément.</div><button class="switch" role="switch" id="mq-specs" aria-checked="${st.specs}" aria-label="Afficher les spécifications"></button></div>
    <div class="mq-actions"><button id="mq-sheet">Fiche de l’écran</button><button id="mq-link">Copier le lien de cette vue</button><a href="accueil.html">Carte des parcours</a></div>
    <div class="mq-foot"><kbd>Alt</kbd> + <kbd>M</kbd> replier · <kbd>Alt</kbd> + <kbd>S</kbd> spécifications · <kbd>Ctrl</kbd> + <kbd>K</kbd> recherche</div>
  </div>`;
  bar.querySelector('#mq-close').onclick = () => P.set({bar:'closed'});
  bar.querySelector('#mq-role').onchange = e => P.set({role:e.target.value});
  bar.querySelector('#mq-role2').onchange = e => P.set({role2:e.target.value});
  bar.querySelector('#mq-etat').onchange = e => P.setEtat(e.target.value);
  bar.querySelector('#mq-date').onchange = e => P.set({date:e.target.value});
  bar.querySelector('#mq-soc').onchange = e => P.set({soc:e.target.value});
  bar.querySelectorAll('[data-th]').forEach(b => b.onclick = () => P.set({theme:b.dataset.th}));
  bar.querySelector('#mq-specs').onclick = () => P.set({specs:!st.specs});
  bar.querySelector('#mq-sheet').onclick = openSheet;
  bar.querySelector('#mq-link').onclick = () => {
    const u = location.href.split('?')[0].split('#')[0] + `?role=${st.role}${st.role2?'&role2='+st.role2:''}&etat=${P.etat()}&date=${st.date}&specs=${st.specs?1:0}`;
    const done = () => P.toast && P.toast('Lien de cette vue copié');
    const fail = () => P.toast && P.toast('Copie impossible ici. Lien : ' + u);
    try { navigator.clipboard.writeText(u).then(done, fail); } catch(e){ fail(); }
  };
  const t = bar.querySelector('#mq-tour'); if (t) t.onclick = () => P.startTour && P.startTour(true);
}

document.addEventListener('keydown', e => {
  if (e.altKey && (e.key==='m'||e.key==='M'||e.code==='KeyM')) { e.preventDefault(); P.set({bar: st.bar==='open'?'closed':'open'}); }
  if (e.altKey && (e.key==='s'||e.key==='S'||e.code==='KeyS')) { e.preventDefault(); P.set({specs:!st.specs}); }
});

/* ---------- Annotations « Spécifications développeur » ---------- */
let layer, pop;
function visible(el){ if (!el.isConnected) return false; if (el.closest('[hidden]')) return false; const r = el.getBoundingClientRect(); return r.width>0 || r.height>0; }
function specEls(){ return [...document.querySelectorAll('[data-spec]')].filter(visible); }
P.refreshPins = function(){
  if (!layer) { layer = document.createElement('div'); layer.id = 'spec-layer'; document.body.appendChild(layer); }
  layer.innerHTML = '';
  if (!st.specs) { closePop(); return; }
  specEls().forEach((el,i) => {
    const r = el.getBoundingClientRect();
    const fixed = getComputedStyle(el).position==='fixed' || el.closest('.drawer,.scrim,.top');
    const b = document.createElement('button');
    b.className = 'spec-pin'; b.textContent = i+1; b.title = annot(el.dataset.spec).t;
    b.style.left = (r.right - 4 + (fixed?0:scrollX)) + 'px';
    b.style.top = (r.top + 4 + (fixed?0:scrollY)) + 'px';
    if (fixed) b.style.position = 'fixed';
    b.onclick = ev => { ev.stopPropagation(); openPop(el, i+1, b); };
    layer.appendChild(b);
  });
};
function annot(k){ return (PAGE.annotations && PAGE.annotations[k]) || (P.SHELL_ANNOT && P.SHELL_ANNOT[k]) || {t:k,d:'',refs:[k]}; }
function refHtml(r){ const txt = P.SPECS[r] || (P.SCREENS[r] ? 'Écran '+r+' · '+P.SCREENS[r][0]+' (lot de maquette '+P.SCREENS[r][1]+')' : ''); return `<div class="ref"><b>${r}</b>${txt||'<i>Référence des spécifications détaillées.</i>'}</div>`; }
function openPop(el, n, pin){
  closePop();
  const a = annot(el.dataset.spec);
  pop = document.createElement('div'); pop.className = 'spec-pop'; pop.setAttribute('role','dialog');
  pop.innerHTML = `<div class="sp-h"><span>${n}. ${a.t}</span><button aria-label="Fermer">×</button></div><div class="sp-b">${a.d?`<p>${a.d}</p>`:''}<dl class="meta">${a.roles?`<dt>Rôles</dt><dd>${a.roles}</dd>`:''}${a.src?`<dt>Source</dt><dd>${a.src}</dd>`:''}${a.calc?`<dt>Calcul</dt><dd>${a.calc}</dd>`:''}${a.trig?`<dt>Déclenche</dt><dd>${a.trig}</dd>`:''}</dl>${(a.refs||[]).map(refHtml).join('')}</div>`;
  document.body.appendChild(pop);
  const r = pin.getBoundingClientRect();
  let x = Math.min(r.left + 14, innerWidth - pop.offsetWidth - 12), y = r.top + 14;
  if (y + pop.offsetHeight > innerHeight - 12) y = Math.max(12, innerHeight - pop.offsetHeight - 12);
  pop.style.left = Math.max(12,x) + 'px'; pop.style.top = y + 'px';
  pop.querySelector('button').onclick = closePop;
  pin.classList.add('on');
}
function closePop(){ if (pop) { pop.remove(); pop = null; } document.querySelectorAll('.spec-pin.on').forEach(p=>p.classList.remove('on')); }
document.addEventListener('click', e => { if (pop && !pop.contains(e.target)) closePop(); });
document.addEventListener('keydown', e => { if (e.key==='Escape') closePop(); });
let raf; const re = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => P.refreshPins()); };
addEventListener('resize', re); addEventListener('scroll', re, {passive:true});

function openSheet(){
  let d = document.getElementById('spec-sheet'); if (d) { d.remove(); return; }
  d = document.createElement('aside'); d.id = 'spec-sheet'; d.className = 'drawer'; d.style.zIndex = 205;
  const els = specEls();
  d.innerHTML = `<div class="drawer-h"><h3>Fiche de l’écran · ${PAGE.id}</h3><button class="btn icon" style="background:none" aria-label="Fermer">${P.icon('x')}</button></div>
  <div class="drawer-b"><dl class="gloss" style="margin-bottom:14px"><dt>Écran</dt><dd>${PAGE.id} · ${PAGE.titre}</dd><dt>URL</dt><dd class="mono">${PAGE.url||'—'}</dd><dt>Lot</dt><dd>Maquette lot ${PAGE.lot} · développement lot ${PAGE.lotDev||'1'}</dd><dt>Rôles</dt><dd>${(PAGE.roles||['tous']).join(', ')}</dd><dt>États</dt><dd>${allEtats().map(e=>e[1]).join(' · ')}</dd><dt>Réf.</dt><dd>${(PAGE.refs||[]).join(', ')}</dd></dl>
  <div class="lbl" style="margin-bottom:8px">Annotations visibles (${els.length}) pour ${P.roles().join(' + ')} · ${P.etat()}</div>
  ${els.map((el,i)=>{const a=annot(el.dataset.spec);return `<button class="row" data-i="${i}" style="width:100%;background:none;border:0;border-top:1px solid var(--line);text-align:left;cursor:pointer"><span class="spec-pin" style="position:static;transform:none;flex:none">${i+1}</span><span class="rt"><b>${a.t}</b><small>${(a.refs||[]).join(' · ')}</small></span></button>`}).join('')}
  ${(PAGE.notes||[]).length?`<div class="lbl" style="margin:16px 0 6px">Notes pour l’équipe projet</div><ul style="padding-left:18px;margin:0;font-size:13px">${PAGE.notes.map(n=>`<li style="margin-bottom:6px">${n}</li>`).join('')}</ul>`:''}</div>`;
  document.body.appendChild(d);
  d.querySelector('.drawer-h button').onclick = () => d.remove();
  d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const el = els[+b.dataset.i]; if (!st.specs) P.set({specs:true}); el.scrollIntoView({behavior:'smooth',block:'center'}); el.classList.add('spec-flash'); setTimeout(()=>el.classList.remove('spec-flash'),1300); });
}
})();
