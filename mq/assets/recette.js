/* Pulsar — RECETTE GUIDÉE (outil de maquette, n'existe pas dans l'application développée).
   Déroule un cas d'usage écran par écran : chaque étape ouvre le vrai écran, dans le bon rôle et le bon état.
   Paramètres d'URL : uc=SA-01&us=2 (index d'étape). Résultats du testeur gardés dans ce navigateur. */
(function(){
const P = window.PULSAR;
const RKEY = 'pulsar-recette-v1';
const q = new URLSearchParams(location.search);
const ucId = q.get('uc'), step = Math.max(0, parseInt(q.get('us')||'0', 10) || 0);
P.recRes = () => { try { return JSON.parse(localStorage.getItem(RKEY)||'{}'); } catch(e){ return {}; } };
P.recSave = r => { try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch(e){} };
const uc = ucId && (P.RECETTE||[]).find(u => u.id === ucId);
const file = e => (P.SCREENS[e] && P.SCREENS[e][2]) || (e==='E-01'?'e-01-connexion.html':'#');
const scrName = e => (P.SCREENS[e] && P.SCREENS[e][0]) || e;
const roleName = r => r.split('+').map(x => P.ROLES[x] ? P.ROLES[x].nom : x).join(' + ');
const pers = r => P.ROLES[r.split('+')[0]] ? P.ROLES[r.split('+')[0]].p : {n:'—',i:'?',c:'slate'};
const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* Aller à une étape : le rôle, l'état et la page sont posés avant d'ouvrir l'écran */
P.recGo = (id, k) => {
  const u = (P.RECETTE||[]).find(x => x.id === id); if (!u) return;
  if (k >= u.s.length) { location.href = 'recette.html?role=SA&fin=' + id; return; }
  const [r0, e, et] = u.s[Math.max(0,k)]; const [r, r2] = r0.split('+');
  P.state.role = r; P.state.role2 = r2 || ''; P.state.etats = P.state.etats || {}; P.state.etats[e] = et; P.state.bar = 'closed'; P.state.seen = P.state.seen || {}; P.state.seen[e+':'+r] = 1;
  try { localStorage.setItem('pulsar-maquette-v1', JSON.stringify(P.state)); } catch(x){}
  P.nav(file(e), {role:r, role2:r2||'', etat:et, uc:id, us:String(Math.max(0,k))});
};
if (!uc) return;

/* Les liens cliqués pendant la recette gardent le cas d'usage en cours */
const nav0 = P.nav;
P.nav = (url, extra={}) => nav0(url, Object.assign({uc:ucId, us:String(step)}, extra));

const S = uc.s[step] || uc.s[0], N = uc.s.length;
const prev = step > 0 ? uc.s[step-1] : null;
const changed = prev && prev[0] !== S[0];
const onPlan = window.PAGE && PAGE.id === S[1];
const sys = uc.id.startsWith('SYS');
const res = P.recRes(); const key = uc.id + '#' + step; const mine = res[key] || {};

function render(){
  let el = document.getElementById('rec'); if (!el) { el = document.createElement('aside'); el.id = 'rec'; el.setAttribute('aria-label','Recette guidée'); document.body.appendChild(el); }
  const min = sessionStorage && (()=>{ try { return sessionStorage.getItem('rec-min')==='1'; } catch(e){ return false; } })();
  el.className = 'rec' + (min ? ' min' : '');
  const p = pers(S[0]), pp = prev ? pers(prev[0]) : null;
  const last = step === N-1;
  el.innerHTML = `
  <div class="rec-h"><span class="rec-tag">RECETTE</span><b class="rec-id">${uc.id}</b><span class="rec-t" title="${esc(uc.t)}">${esc(uc.t)}</span>
    <button type="button" class="rec-ic" data-a="min" aria-label="${min?'Déplier':'Réduire'} le guide">${min?'▴':'▾'}</button><button type="button" class="rec-ic" data-a="quit" aria-label="Quitter la recette">✕</button></div>
  <div class="rec-b">
    <div class="rec-prog"><span style="width:${Math.round((step+1)/N*100)}%"></span></div>
    <div class="rec-steps">${uc.s.map((x,i)=>`<button type="button" class="rec-dot ${i===step?'on':''} ${i<step?'done':''} ${(res[uc.id+'#'+i]||{}).v==='ko'?'ko':''} ${i>0&&uc.s[i-1][0]!==x[0]?'sw':''}" data-k="${i}" title="Étape ${i+1} · ${roleName(x[0])} · ${scrName(x[1])}">${i+1}</button>`).join('')}</div>
    ${changed ? `<div class="rec-sw"><b>Changement de rôle</b><span><i class="av ${pp.c}">${pp.i}</i>${roleName(prev[0])} → <i class="av ${p.c}">${p.i}</i>${roleName(S[0])}</span></div>` : ''}
    <div class="rec-who"><span class="av ${p.c}">${p.i}</span><div><small>${step===0?'On commence en tant que':'Vous êtes'}</small><b>${p.n}</b><small>${roleName(S[0])}${sys?' · observe le résultat d’une tâche automatique':''}</small></div><span class="rec-n">Étape ${step+1} / ${N}</span></div>
    <div class="rec-do"><small>Action du scénario</small><p>${esc(S[3])}</p></div>
    <div class="rec-where">${P.icon?P.icon('layers','s14'):''} <span>Écran <b>${S[1]}</b> · ${esc(scrName(S[1]))} · état « ${esc(((window.PAGE&&PAGE.id===S[1]&&(PAGE.etats||[]).find(e=>e[0]===S[2]))||[0,S[2]])[1])} »</span></div>
    ${!onPlan ? `<div class="rec-off">Vous avez quitté l’écran prévu pour cette étape. <button type="button" data-a="back">Revenir à l’étape</button></div>` : ''}
    ${last ? `<div class="rec-res"><small>Résultat attendu</small><p>${esc(uc.res)}</p>${uc.ex&&uc.ex.length?`<details><summary>Exceptions et variantes (${uc.ex.length})</summary><ul>${uc.ex.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}</div>` : ''}
    <div class="rec-chk"><span>Cette étape est-elle conforme ?</span><button type="button" class="${mine.v==='ok'?'on ok':''}" data-v="ok">✓ Conforme</button><button type="button" class="${mine.v==='ko'?'on ko':''}" data-v="ko">✗ À corriger</button></div>
    ${mine.v==='ko' ? `<textarea class="rec-note" rows="2" placeholder="Ce qui ne va pas (gardé dans ce navigateur, exportable depuis la page Recette)">${esc(mine.n||'')}</textarea>` : ''}
    <div class="rec-f"><button type="button" class="btn sm ghost" data-a="prev" ${step===0?'disabled':''}>‹ Précédent</button><a class="rec-list" href="recette.html?role=SA#${uc.id}">Tous les cas</a><button type="button" class="btn sm pri" data-a="next">${last?'Terminer le cas ✓':'Étape suivante ›'}</button></div>
  </div>`;
  el.onclick = ev => {
    const b = ev.target.closest('button,[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (b.dataset.k) return P.recGo(uc.id, +b.dataset.k);
    if (b.dataset.v) { const r = P.recRes(); r[key] = Object.assign({}, r[key], {v: r[key]&&r[key].v===b.dataset.v ? '' : b.dataset.v, d: new Date().toISOString()}); P.recSave(r); Object.assign(mine, r[key]); return render(); }
    if (a === 'min') { try { sessionStorage.setItem('rec-min', min?'0':'1'); } catch(e){} return render(); }
    if (a === 'quit') { location.href = 'recette.html?role=SA#' + uc.id; return; }
    if (a === 'back') return P.recGo(uc.id, step);
    if (a === 'prev') return P.recGo(uc.id, step-1);
    if (a === 'next') { const r = P.recRes(); if (!r[key] || !r[key].v) { r[key] = {v:'vu', d:new Date().toISOString()}; P.recSave(r); } return P.recGo(uc.id, step+1); }
  };
  const ta = el.querySelector('.rec-note'); if (ta) ta.oninput = () => { const r = P.recRes(); r[key] = Object.assign({}, r[key], {n: ta.value}); P.recSave(r); };
  document.documentElement.classList.add('rec-on');
}
/* Bandeau de changement de rôle au centre de l'écran, quelques secondes */
function flash(){
  if (!changed) return;
  const p = pers(S[0]); const f = document.createElement('div'); f.className = 'rec-flash';
  f.innerHTML = `<small>Changement de rôle</small><b><span class="av ${p.c}">${p.i}</span>${p.n}</b><span>${roleName(S[0])}</span>`;
  document.body.appendChild(f); setTimeout(() => f.classList.add('out'), 2200); setTimeout(() => f.remove(), 2700);
}
const start = () => { render(); flash();
  /* Un panneau latéral (drawer) occupe la droite : le guide passe à gauche */
  setInterval(() => { const el = document.getElementById('rec'); if (el) el.classList.toggle('left', !!document.querySelector('aside.drawer:not(#rec)')); }, 400); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 60)); else setTimeout(start, 60);
})();
