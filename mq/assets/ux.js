/* Pulsar — COMPORTEMENTS UX COMMUNS (appliqués à chaque rendu d'écran)
   1. Tableaux : tri par colonne, recherche, filtres automatiques sur les colonnes à valeurs
      répétées (statut, type, BU…), pagination, choix des colonnes, densité, barre d'actions groupées.
   2. Pages longues : barre collante « sur cette page » (titre compact + accès direct aux blocs
      + retour en haut) avec suivi de la section visible.
   3. Raccourcis clavier : « / » filtre le tableau, « ? » affiche l'aide. */
(function(){
const P = window.PULSAR;
const MEM = P._tblMem = P._tblMem || {};           // état des tableaux (tri, filtres, page) gardé pendant la session
const txt = el => (el ? el.innerText : '').replace(/\s+/g,' ').trim();
const stx = el => { if (!el) return ''; let t = el.textContent || ''; el.querySelectorAll('.av, i, .ico, svg').forEach(x => { if (x.textContent) t = t.replace(x.textContent, ''); }); return t.replace(/\s+/g,' ').trim(); };
const lab = th => (th.textContent||'').replace(/[↕↑↓]/g,'').replace(/\s+/g,' ').trim();
const MOIS = {janv:1,févr:2,fevr:2,mars:3,avr:4,mai:5,juin:6,juil:7,août:8,aout:8,sept:9,oct:10,nov:11,déc:12,dec:12};
const key = s => {
  const t = s.toLowerCase();
  const d = t.match(/(\d{1,2})(?:er)?\s+(janv|févr|fevr|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)\.?\s*(\d{4})?/);
  if (d) { const h = t.match(/(\d{1,2})\s?(?:h|:)\s?(\d{2})?/g); let hm = 0; if (h) { const last = h[h.length-1].match(/(\d{1,2})\s?(?:h|:)\s?(\d{2})?/); if (last && t.indexOf(last[0]) > t.indexOf(d[0])) hm = (+last[1])*60 + (+(last[2]||0)); } return {n: (+(d[3]||2026))*10000 + MOIS[d[2]]*100 + (+d[1]) + hm/10000}; }
  const du = t.match(/^(?:(\d+)\s?h\s?)?(\d+)\s?min(?:\s?(\d+)\s?s)?/); if (du) return {n: (+(du[1]||0))*3600 + (+du[2])*60 + (+(du[3]||0))};
  const tm = t.match(/^(\d{1,2})\s?(?:h|:)\s?(\d{2})\b/); if (tm) return {n: (+tm[1])*60 + (+tm[2])};
  const m = t.match(/^[^\d−-]*([−-]?\s?\d[\d\s ]*(?:[.,]\d+)?)/);
  if (m && /\d/.test(m[1]) && !/^[a-z]{1,3}-\d{4}/i.test(t)) { const v = parseFloat(m[1].replace(/[\s ]/g,'').replace('−','-').replace(',','.')); if (!isNaN(v)) return {n:v}; }
  return {s:t};
};
const cmp = (a, b) => (a.n!=null && b.n!=null) ? a.n - b.n : (a.n!=null ? -1 : b.n!=null ? 1 : a.s.localeCompare(b.s, 'fr'));
const facet = td => { const p = td.querySelector('.pill, .tag, .dot-st'); const v = p ? txt(p) : txt(td); return v.length <= 34 ? v : null; };

function enhanceTable(table, idx){
  const card = table.closest('.card'); if (!card || table.dataset.ux) return; table.dataset.ux = '1';
  const tb = table.tBodies[0]; if (!tb) return;
  let rows = [...tb.rows].filter(r => !r.querySelector('.empty'));
  /* Maquette : jeux de données réalistes paginés. Toute liste (tableau avec recherche) de 3 à 29 lignes est complétée
     jusqu'à ~37 lignes (copies renumérotées) pour montrer la pagination ; opt-out data-noaug. */
  if (card.querySelector('.ch input.ctl[placeholder="Rechercher"]') && !table.tFoot && !table.dataset.noaug && !table.closest('.modal,.drawer') && rows.length >= 2 && rows.length < 30) {
    const base = rows.slice(), target = 37 + (idx % 3) * 4; let k = 1;
    while (rows.length < target) { base.forEach(r => { if (rows.length >= target) return; const c = r.cloneNode(true); c.dataset.demo = '1';
      c.innerHTML = c.innerHTML.replace(/\b([A-Z]{2,4})-(20\d\d)-(\d{3,4})\b/g, (m, a, y, n) => `${a}-${y}-${String(+n + 100*k).padStart(n.length,'0')}`);
      tb.appendChild(c); rows.push(c); }); k++; }
    const fac = rows.length / base.length; card.querySelectorAll('.ch .chip b').forEach(b => { if (/archiv/i.test(b.parentElement.textContent)) return; const n = parseInt(b.textContent, 10); if (!isNaN(n)) b.textContent = String(Math.round(n * fac)); });
  }
  /* D346 · Maquette démonstrative : la première page montre toutes les variantes (statuts, pastilles) présentes dans la liste */
  { const size = (P.state && P.state.pgSize) || 10; if (rows.length > size && !table.dataset.keep) {
    const toks = r => [...r.querySelectorAll('.pill, .sgp, .stp, .dot-st, .badge, .due, [class*="t-"][class*="c-"]')].map(e => { const x = (e.textContent || '').trim(); return e.className.replace(/\s+/g,' ') + '|' + (/\d/.test(x) || x.length > 28 ? '' : x); });
    const all = new Set(); rows.forEach(r => toks(r).forEach(t => all.add(t)));
    if (all.size) { const seen = new Set(), first = [], rest = [];
      rows.forEach(r => { const t = toks(r); if (first.length < size && t.some(x => !seen.has(x))) { first.push(r); t.forEach(x => seen.add(x)); } else rest.push(r); });
      while (first.length < size && rest.length) first.push(rest.shift());
      const ord = first.sort((a, b) => rows.indexOf(a) - rows.indexOf(b)).concat(rest); rows = ord; ord.forEach(r => tb.appendChild(r)); } } }

  table.querySelectorAll('td b, td .mono, td a').forEach(b => { if (/^[A-Z]{1,4}-\d{2,4}-\d{2,4}$/.test(b.textContent.trim())) b.classList.add('nw'); });
  const ths = [...table.tHead.rows[0].cells];
  const hasSel = !!table.querySelector('thead .tsel');
  const title = txt(card.querySelector('.ch h3')) || 'tableau';
  const k = PAGE.id + '|' + idx + '|' + title;
  const st = MEM[k] = MEM[k] || {sort:null, dir:1, q:'', f:{}, page:0, size:(P.state && P.state.pgSize) || 10, hide:{}, dense:false};
  const tools = card.querySelector('.ch input.ctl[placeholder="Rechercher"]');
  const foot = card.querySelector('.cb > div:last-child > span:first-child');
  /* Étiquette discrète : nombre d'éléments du tableau (filtres et recherche compris) */
  let cnt = null; { const h = card.querySelector('.ch h3'); const chh = card.querySelector('.ch'); if (h || chh) { cnt = document.createElement('span'); cnt.className = 'ux-count'; cnt.setAttribute('aria-live','polite'); if (h) { const tt = h.textContent.trim(); if (tt) h.setAttribute('aria-label', tt); [...h.childNodes].forEach(n => { if (!(n.nodeType === 1 && n.matches('.tag,.pill,.ux-count'))) n.remove(); }); h.classList.add('ux-h-cnt'); } { const tw = table.closest('.tw') || table, row = document.createElement('div'); row.className = 'ux-cnt-row'; row.appendChild(cnt); tw.parentNode.insertBefore(row, tw); } } }

  /* Filtres automatiques */
  let filters = [];
  if ((rows.length >= 4 || card.querySelector('[data-flt-pos]')) && tools) {
    ths.forEach((th, c) => {
      const lbl = lab(th); if (table.dataset.flt && !table.dataset.flt.split('|').includes(lbl)) return; if (!lbl || (hasSel && c===0) || /e-?mail|téléphone|mobile|^(prospect|contact|nom|interlocuteur)$/i.test(lbl)) return;
      const vals = rows.map(r => r.cells[c] && facet(r.cells[c])).filter(v => v && v !== '—');
      const uniq = [...new Set(vals)];
      const FL = table.dataset.flt && table.dataset.flt !== '-' ? table.dataset.flt.split('|') : null; if (uniq.length >= 2 && (FL ? uniq.length <= 400 : (uniq.length <= 7 && uniq.length < rows.length)) && vals.length >= rows.length*0.6) {
        const pills = {}; rows.forEach(r => { const pe = r.cells[c] && r.cells[c].querySelector('.pill'); if (pe) pills[facet(r.cells[c])] = pe.className; });
        filters.push({c, lbl, uniq, pills, w: /statut|étape|type|catégorie|bu|domaine|nature|modèle|action|rôle|vigilance|collège|client|société/i.test(lbl) ? 0 : 1}); }
    });
    const FL2 = table.dataset.flt && table.dataset.flt !== '-' ? table.dataset.flt.split('|') : null; filters = FL2 ? filters.sort((a,b)=>FL2.indexOf(a.lbl)-FL2.indexOf(b.lbl)) : filters.sort((a,b)=>a.w-b.w).slice(0,3);
    const box = document.createElement('span'); box.className = 'ux-flt';
    box.innerHTML = filters.map(f => `<select class="ctl ux-sel" data-c="${f.c}" ${Object.keys(f.pills).length?'data-pills="1"':''} aria-label="Filtrer par ${f.lbl}"><option value="">${f.lbl} : ${/^(société|activité|qualification|bu|catégorie|étape|nature|offre|source|liste|issue|priorité|ville|région|entité|équipe|agence|fonction|période|date|fin|devise|mission|affaire|prestation|campagne|langue|compétence|ressource|année|personne)/i.test(f.lbl) ? 'toutes' : 'tous'}</option>${f.uniq.sort((a,b)=>a.localeCompare(b,'fr')).map(u=>`<option ${f.pills[u]?`data-pill="${f.pills[u]}"`:''} ${st.f[f.c]===u?'selected':''}>${u}</option>`).join('')}</select>`).join('') + `<button type="button" class="ux-reset ux-ic" hidden aria-label="Réinitialiser les filtres" data-tip-t="Réinitialiser" data-tip="Efface tous les filtres et la recherche pour revenir à la liste complète."><svg class="ico s16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button><button type="button" class="ux-reset ux-save ux-ic" hidden aria-label="Enregistrer la vue" data-tip-t="Enregistrer la vue" data-tip="Mémorise ces filtres et cette recherche comme une vue, à retrouver dans vos raccourcis." onclick="PULSAR.toast('Vue enregistrée : retrouvez-la dans vos raccourcis')"><svg class="ico s16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>`;
    tools.parentNode.insertBefore(box, tools);
    card.querySelectorAll('[data-flt-pos]').forEach(el => { const w = el.closest('.cbx') || el; box.insertBefore(w, box.children[+el.dataset.fltPos] || null); });
    box.querySelectorAll('select').forEach(s => s.onchange = () => { if (s.value) st.f[s.dataset.c] = s.value; else delete st.f[s.dataset.c]; st.page = 0; run(); });
    box.querySelector('.ux-reset:not(.ux-save)').onclick = () => { st.f = {}; st.q = ''; st.page = 0; box.querySelectorAll('select[data-c]').forEach(s=>{ s.value=''; s.dispatchEvent(new Event('change')); }); tools.value=''; run(); };
  }
  if (tools) { tools.value = st.q; tools.oninput = () => { st.q = tools.value; st.page = 0; run(); }; tools.setAttribute('data-ux-search',''); }

  /* Tri */
  ths.forEach((th, c) => {
    const lbl = lab(th); if (!lbl || (hasSel && c===0) || rows.length < 2 || th.querySelector('[data-nosort]')) return;
    const ind = th.querySelector('span[aria-hidden]');
    th.classList.add('ux-sort'); th.tabIndex = 0; th.setAttribute('role','columnheader');
    const go = () => { if (st.sort === c) st.dir = -st.dir; else { st.sort = c; st.dir = 1; } run(); };
    th.onclick = go; th.onkeydown = e => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); go(); } };
    th._ind = ind;
  });

  /* Colonnes et densité */
  const colBtn = [...card.querySelectorAll('.ch button')].find(b => /Colonnes/.test(b.innerText));
  if (colBtn) colBtn.onclick = ev => {
    ev.stopPropagation(); document.querySelectorAll('.ux-pop').forEach(p=>p.remove());
    const pop = document.createElement('div'); pop.className = 'ux-pop';
    pop.innerHTML = `<b>Colonnes affichées</b>${ths.map((th,c)=>{const l=lab(th); return l&&!(hasSel&&c===0)?`<label><input type="checkbox" data-c="${c}" ${st.hide[c]?'':'checked'}> ${l}</label>`:'';}).join('')}<hr><label><input type="checkbox" data-dense ${st.dense?'checked':''}> Affichage compact</label>`;
    document.body.appendChild(pop); const r = colBtn.getBoundingClientRect();
    pop.style.top = (r.bottom + 6) + 'px'; pop.style.left = Math.max(12, Math.min(innerWidth - 260, r.right - 240)) + 'px';
    pop.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { if (i.checked) delete st.hide[i.dataset.c]; else st.hide[i.dataset.c] = 1; run(); });
    pop.querySelector('[data-dense]').onchange = e => { st.dense = e.target.checked; run(); };
    setTimeout(() => document.addEventListener('click', function h(e){ if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('click', h); } }), 0);
  };

  /* Pagination */
  let pager = null;
  if (rows.length > 10) { pager = document.createElement('div'); pager.className = 'ux-pager'; (table.closest('.tw') || table).after(pager); }

  function run(){
    let vis = rows.filter(r => {
      if (st.q && !txt(r).toLowerCase().includes(st.q.toLowerCase())) return false;
      return Object.entries(st.f).every(([c,v]) => r.cells[c] && facet(r.cells[c]) === v);
    });
    if (st.sort != null) vis = vis.slice().sort((a,b) => { const ta = stx(a.cells[st.sort]), tb = stx(b.cells[st.sort]); return st.dir * (cmp(key(ta), key(tb)) || ta.localeCompare(tb, 'fr') || rows.indexOf(a) - rows.indexOf(b)); });
    ths.forEach((th,c) => { if (th._ind) th._ind.textContent = st.sort===c ? (st.dir>0?'↑':'↓') : '↕'; if (th._ind) th._ind.style.opacity = st.sort===c ? 1 : .4; th.setAttribute('aria-sort', st.sort===c ? (st.dir>0?'ascending':'descending') : 'none'); });
    const pages = pager ? Math.max(1, Math.ceil(vis.length / st.size)) : 1; if (st.page >= pages) st.page = pages - 1;
    const shown = pager ? vis.slice(st.page*st.size, (st.page+1)*st.size) : vis;
    rows.forEach(r => { r.hidden = true; });
    shown.forEach(r => { r.hidden = false; tb.appendChild(r); });
    let none = tb.querySelector('.ux-none');
    if (!vis.length && rows.length) { if (!none) { none = tb.insertRow(); none.className='ux-none'; none.innerHTML = `<td colspan="${ths.length}"><div class="empty" style="margin:6px 0"><div class="ill">${P.icon('filter','s22')}</div><b>Aucun résultat</b><span>Aucune ligne ne correspond à la recherche ou aux filtres.</span></div></td>`; } } else if (none) none.remove();
    [...table.rows].forEach(r => [...r.cells].forEach((td,c) => { td.style.display = st.hide[c] ? 'none' : ''; }));
    table.classList.toggle('dense', !!st.dense);
    const active = !!st.q || Object.keys(st.f).length;
    card.querySelectorAll('.ux-reset').forEach(rb => rb.hidden = !active);
    if (foot && pager) foot.hidden = true;
    if (cnt) { const n = vis.length, filt = (!!st.q || Object.keys(st.f).length) && n !== rows.length; cnt.textContent = filt ? `${n} sur ${rows.length}` : `${n} élément${n>1?'s':''}`; cnt.title = ''; cnt.classList.toggle('flt', filt); }
    if (foot) foot.textContent = active ? `${vis.length} sur ${rows.length} résultat${rows.length>1?'s':''}` : `${rows.length} résultat${rows.length>1?'s':''}`;
    if (pager && !vis.length) pager.innerHTML = '';
    else if (pager) { const from = vis.length ? st.page*st.size+1 : 0, to = Math.min(vis.length,(st.page+1)*st.size);
      const nums = []; for (let i = 0; i < pages; i++) { if (i === 0 || i === pages-1 || Math.abs(i - st.page) <= 1) nums.push(i); else if (nums[nums.length-1] !== '…') nums.push('…'); }
      pager.innerHTML = `<span class="pg-info"><b>${from}–${to}</b> sur ${vis.length}</span><span class="pg-nav" role="navigation" aria-label="Pagination"><button type="button" class="pg-b" ${st.page?'':'disabled'} data-go="${st.page-1}" aria-label="Page précédente"><svg class="ico s14" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>${nums.map(i => i==='…' ? '<span class="pg-gap">…</span>' : `<button type="button" class="pg-b ${i===st.page?'on':''}" data-go="${i}" ${i===st.page?'aria-current="page"':''} aria-label="Page ${i+1}">${i+1}</button>`).join('')}<button type="button" class="pg-b" ${st.page<pages-1?'':'disabled'} data-go="${st.page+1}" aria-label="Page suivante"><svg class="ico s14" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></span><label class="pg-size">Afficher <select class="ctl" aria-label="Nombre de lignes par page">${[10,25,50,100].map(n=>`<option value="${n}" ${n===st.size?'selected':''}>${n}</option>`).join('')}</select> par page</label>`;
      pager.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { st.page = +b.dataset.go; run(); const t = table.closest('.card'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({block:'start'}); });
      const s = pager.querySelector('select'); if (s) s.onchange = () => { st.size = +s.value; st.page = 0; try { P.state.pgSize = st.size; } catch(e){} run(); }; }
    bulk();
  }
  run();
}

/* Barre d'actions groupées : apparaît dès qu'une ligne est cochée */
function bulk(){
  const checked = [...document.querySelectorAll('#page tbody input[type=checkbox]:checked')].filter(i => !i.closest('tr').hidden);
  let bar = document.getElementById('ux-bulk');
  if (!checked.length) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'ux-bulk'; bar.setAttribute('role','region'); bar.setAttribute('aria-label','Actions groupées'); document.body.appendChild(bar); }
  const tb = checked[0].closest('table'), cust = tb && tb.dataset.bulk && P.BULK && P.BULK[tb.dataset.bulk];
  if (cust) { bar.innerHTML = `<b>${checked.length} sélectionné${checked.length>1?'s':''}</b>${cust(checked.length)}<button type="button" class="btn sm ghost" id="ux-unsel">Tout désélectionner</button>`; bar.querySelector('#ux-unsel').onclick = () => { document.querySelectorAll('#page tbody input[type=checkbox], #page thead .tsel').forEach(i => i.checked = false); bulk(); }; return; }
  bar.innerHTML = `<b>${checked.length} sélectionné${checked.length>1?'s':''}</b><button type="button" class="btn sm" onclick="PULSAR.toast('Export de la sélection généré')">${P.icon('download','s14')}Exporter</button><button type="button" class="btn sm" onclick="PULSAR.toast('Action groupée appliquée à ${checked.length} ligne${checked.length>1?'s':''}')">${P.icon('check','s14')}Traiter</button><button type="button" class="btn sm ghost" id="ux-unsel">Tout désélectionner</button>`;
  bar.querySelector('#ux-unsel').onclick = () => { document.querySelectorAll('#page tbody input[type=checkbox], #page thead .tsel').forEach(i => i.checked = false); bulk(); };
}
document.addEventListener('change', e => {
  if (e.target.matches('#page thead .tsel')) { const t = e.target.closest('table'); [...t.tBodies[0].rows].filter(r=>!r.hidden).forEach(r => { const i = r.querySelector('input[type=checkbox]'); if (i) i.checked = e.target.checked; }); }
  if (e.target.closest('#page tbody') && e.target.type === 'checkbox') bulk();
  if (e.target.matches('#page thead .tsel')) bulk();
});

/* Barre « sur cette page » */
let spy = null;
const SEC_ON = {};
P.secCurrent = () => SEC_ON[PAGE.id] || '';
function sectionNav(){
  document.querySelectorAll('.ux-secnav').forEach(n => n.remove()); if (spy) { spy.disconnect(); spy = null; }
  document.querySelectorAll('#page .ux-hide').forEach(x => x.classList.remove('ux-hide'));
  document.querySelectorAll('#page .ux-tg').forEach(x => x.classList.remove('ux-tg'));
  const page = document.getElementById('page'); const top = document.querySelector('.top'); if (!page || !top) return;
  document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
  const ph = page.querySelector('.ph'); if (!ph) return;
  if (page.querySelector('[data-nosecnav]')) return;
  const secs = [...page.querySelectorAll('.card > .ch h3, .card > .ch .ch-txt h3, h2.sec')].filter(h => !h.closest('.drawer,.scrim,[hidden]') && h.offsetParent !== null).map(h => h.closest('.card') || h).concat([...page.querySelectorAll('.card[data-secn]')].filter(c => c.offsetParent !== null));
  const uniq = [...new Set(secs)].filter((c, i, all) => !all.some(o => o !== c && o.contains(c)));
  const long = document.documentElement.scrollHeight > innerHeight * 1.35 || !!page.querySelector('[data-forcesecnav]');
  if (!long) return;
  const nav = document.createElement('nav'); nav.className = 'ux-secnav'; nav.setAttribute('aria-label','Sur cette page');
  const h1 = txt(ph.querySelector('h1'));
  const hasTabs = !!page.querySelector('[role=tablist]');
  const links = uniq.length >= 3 && !hasTabs ? uniq.slice(0, 8).map((c,i) => { c.id = c.id || 'sec-' + (i+1); const h = c.querySelector('h3'), nE = c.hasAttribute('data-secn') ? c.querySelector('.ux-count') : null, nV = nE ? txt(nE).replace(/\D.*$/, '') : '', l = ((h && h.getAttribute('aria-label')) || txt(h)).replace(nV ? new RegExp('\\s*' + nV + '$') : /$^/, '').trim() || 'Section'; return `<a href="#${c.id}" data-sec="${c.id}">${l.length>34?l.slice(0,32)+'…':l}${nV ? `<span class="sn-n">${nV}</span>` : ''}</a>`; }).join('') : '';
  nav.innerHTML = `<b class="ux-t">${h1}</b>${links?`<span class="ux-links">${links}</span>`:''}<span style="flex:1"></span><button type="button" class="ux-top" aria-label="Revenir en haut" data-tip="Revenir en haut">${P.icon('chevron-down','s16')}</button>`;
  if (P.secnavExtra) { try { const x = P.secnavExtra(); if (x) nav.querySelector('.ux-top').insertAdjacentHTML('beforebegin', x); } catch(e){} }
  ph.after(nav);
  /* Onglets de contenu : un clic remplace le contenu affiché (une seule section visible), au lieu d'une ancre */
  const list = uniq.slice(0, 8);
  const show = id => {
    list.forEach(c => c.classList.toggle('ux-hide', c.id !== id));
    const anc = new Set(); list.forEach(c => { let x = c.parentElement; while (x && x !== page) { anc.add(x); x = x.parentElement; } });
    const depth = el => { let d = 0; while (el && el !== page) { d++; el = el.parentElement; } return d; };
    [...anc].sort((x, y) => depth(y) - depth(x)).forEach(x => { const kids = [...x.children]; x.classList.toggle('ux-hide', kids.length > 0 && kids.every(k => k.classList.contains('ux-hide'))); });
    const act = document.getElementById(id); let x = act && act.parentElement;
    while (x && x !== page) { if ([...x.children].some(k => k.classList.contains('ux-hide'))) x.classList.add('ux-tg'); x = x.parentElement; }
    nav.querySelectorAll('[data-sec]').forEach(a => { const on = a.dataset.sec === id; a.classList.toggle('on', on); a.setAttribute('aria-selected', on); });
    SEC_ON[PAGE.id] = txt(act && act.querySelector('h3'));
  };
  if (links) {
    nav.querySelector('.ux-links').setAttribute('role', 'tablist'); nav.classList.add('ux-tabs');
    nav.querySelectorAll('[data-sec]').forEach(a => { a.setAttribute('role', 'tab'); a.onclick = e => { e.preventDefault(); e.stopPropagation(); show(a.dataset.sec); if (nav.classList.contains('stuck')) { const y = nav.getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight - 8; scrollTo({top: Math.max(0, ph.getBoundingClientRect().bottom + scrollY - document.querySelector('.top').offsetHeight - 20), behavior:'smooth'}); } }; });
    if (P.secRestore && P.secRestore[PAGE.id]) { SEC_ON[PAGE.id] = P.secRestore[PAGE.id]; delete P.secRestore[PAGE.id]; }
    const keep = list.find(c => txt(c.querySelector('h3')) === SEC_ON[PAGE.id]);
    show((keep || list[0]).id);
  }
  nav.querySelector('.ux-top').onclick = () => scrollTo({top:0, behavior:'smooth'});
  const sentinel = ph; const io = new IntersectionObserver(([en]) => nav.classList.toggle('stuck', !en.isIntersecting), {rootMargin:'-80px 0px 0px 0px'}); io.observe(sentinel);
  if (false) { spy = new IntersectionObserver(ens => ens.forEach(en => { if (en.isIntersecting) nav.querySelectorAll('[data-sec]').forEach(a => a.classList.toggle('on', a.dataset.sec === en.target.id)); }), {rootMargin:'-45% 0px -50% 0px'}); uniq.slice(0,8).forEach(c => spy.observe(c)); }
}

/* Aide clavier */
function help(){
  if (document.getElementById('ux-help')) return;
  const s = document.createElement('div'); s.className = 'scrim'; s.id = 'ux-help';
  s.innerHTML = `<div class="modal" role="dialog" aria-label="Raccourcis clavier" style="max-width:440px"><div class="drawer-h"><h3>Raccourcis clavier</h3><button class="btn icon ghost" aria-label="Fermer">${P.icon('x')}</button></div><div class="drawer-b">${[['Ctrl K','Rechercher partout'],['/','Filtrer le tableau de la page'],['?','Afficher cette aide'],['Échap','Fermer une fenêtre'],['Alt S','Afficher les spécifications (maquette)'],['Alt M','Ouvrir la barre de maquette']].map(r=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>${r[1]}</span><kbd>${r[0]}</kbd></div>`).join('')}</div></div>`;
  document.body.appendChild(s); const close = () => s.remove();
  s.onclick = e => { if (e.target === s) close(); }; s.querySelector('button').onclick = close;
}
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
  if (typing || e.ctrlKey || e.metaKey || e.altKey) { if (e.key==='Escape') { const h = document.getElementById('ux-help'); if (h) h.remove(); } return; }
  if (e.key === '/') { const i = document.querySelector('#page [data-ux-search]'); if (i) { e.preventDefault(); i.focus(); i.scrollIntoView({block:'center', behavior:'smooth'}); } }
  if (e.key === '?') { e.preventDefault(); help(); }
});

/* Onglets qui débordent : flèches et molette, pas de barre de défilement */
function tabArrows(){
  document.querySelectorAll('#page [role=tablist]').forEach(tl => {
    if (tl.parentNode.classList.contains('tabs-wrap')) return;
    const w = document.createElement('div'); w.className = 'tabs-wrap'; tl.parentNode.insertBefore(w, tl); w.appendChild(tl);
    w.insertAdjacentHTML('beforeend', `<button type="button" class="tabs-arr l" aria-label="Onglets précédents">${P.icon('chevron-right','s14')}</button><button type="button" class="tabs-arr r" aria-label="Onglets suivants">${P.icon('chevron-right','s14')}</button>`);
    const upd = () => { w.classList.toggle('can-l', tl.scrollLeft > 4); w.classList.toggle('can-r', tl.scrollLeft + tl.clientWidth < tl.scrollWidth - 4); };
    w.querySelector('.l').onclick = () => { tl.scrollLeft -= tl.clientWidth * .7; };
    w.querySelector('.r').onclick = () => { tl.scrollLeft += tl.clientWidth * .7; };
    tl.addEventListener('scroll', upd, {passive:true}); addEventListener('resize', upd);
    tl.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && tl.scrollWidth > tl.clientWidth) { e.preventDefault(); tl.scrollLeft += e.deltaY; } }, {passive:false});
    const cur = tl.querySelector('[aria-selected="true"]'); if (cur) tl.scrollLeft = Math.max(0, cur.offsetLeft - 40);
    upd(); setTimeout(upd, 300);
  });
}
/* ===== Règles d'affichage des données (toute l'application) =====
   Dans les fiches « libellé : valeur » (dl.gloss) :
   - montants (€, k€, M€, HT/TTC) : gras, chiffres alignés ;  - pourcentages : violet ;
   - dates (2 janv. 2026, 1er avril, 10/11/2026) : bleu, insécables ;  - durées (200 jours, 12 mois, 45 j) : ambre ;
   - références (CM-2026-0042, AV01, F-2026-0412) : étiquette mono grise ;
   - personnes (Prénom NOM) : pastille d'initiales ;  - clients et fournisseurs : vert, gras ;
   - mentions « hérité » : grisées en italique.
   Les lignes sont regroupées par famille (identité, période, conditions financières, personnes, statut) :
   un espace et un trait pointillé séparent deux familles. */
const MONTHS = 'janv\\.|janvier|févr\\.|février|mars|avr\\.|avril|mai|juin|juil\\.|juillet|août|sept\\.|septembre|oct\\.|octobre|nov\\.|novembre|déc\\.|décembre';
let FMT = null;
function fmtRe(){
  if (FMT) return FMT;
  const names = [...new Set([...(P.COMPTES||[]).map(c=>c.n), ...(P.FOURNISSEURS||[]).map(f=>f.n), 'CELANEO TECH', 'CELANEO CONSEIL'])].filter(Boolean).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  const parts = [
    ['id', '\\b(?:[A-Z]{1,4}-\\d{2,4}-\\d{2,4}|AV\\d{2}|[A-Z]{2,4}-\\d{3,4})\\b'],
    ['money', '[−-]?\\d{1,3}(?:[\\u00a0\\u202f ]\\d{3})*(?:,\\d+)?\\s?(?:k€|M€|€)(?:\\s?(?:HT|TTC))?'],
    ['pct', '[−+-]?\\d+(?:,\\d+)?\\s?%'],
    ['date', '(?:\\b(?:1er|\\d{1,2})\\s(?:' + MONTHS + ')(?:\\s\\d{4})?)|\\b\\d{2}\\/\\d{2}\\/\\d{4}\\b'],
    ['dur', '\\b\\d+(?:,\\d+)?\\s?(?:jours?|j|mois|ans?|semaines?|h)\\b(?:\\s(?:ouvrés|fin de mois))?'],
    ['person', '\\b[A-ZÉÈÀ][a-zéèëêïîôçà]+(?:-[A-ZÉ][a-zéè]+)?\\s[A-ZÉÈÀ]{2,}(?:-[A-ZÉÈ]{2,})?\\b(?!\\s?[A-Z]{2})'],
    ['inh', '\\bhérité(?:es|e|s)?(?:\\sdu contrat cadre)?']
  ];
  if (names.length) parts.splice(5, 0, ['client', '(?:' + names.join('|') + ')']);
  FMT = {re: new RegExp(parts.map(p => '(' + p[1] + ')').join('|'), 'g'), kinds: parts.map(p => p[0])};
  return FMT;
}
const ini = n => n.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
/* Liens vers les fiches : client → fiche société, consultant → fiche ressource, contrat → fiche contrat,
   affaire → fiche affaire, facture → factures. Seulement si le rôle a accès à la fiche et hors de la fiche elle-même. */
const LINK_ROLES = {'E-11':['SA','AD','DD','BU','CO','ADV','DL','AV','SDR'], 'E-27':['SA','AD','DD','BU','CO','ADV','DL','MGR'], 'E-21':['SA','AD','DD','BU','CO','ADV','DL'], 'E-14':['SA','AD','DD','BU','CO','SDR','AV','DL'], 'E-41':['SA','AD','DD','BU','CO','ADV']};
function linkFor(kind, text, parent){
  if (!parent || parent.closest('a,button,.btn,[data-e]:not(tr)')) return null;
  let e = null;
  if (kind === 'client' && (P.COMPTES||[]).some(c => c.n === text)) e = 'E-11';
  else if (kind === 'person' && (P.RESSOURCES||[]).some(r => r.n === text)) e = 'E-27';
  else if (kind === 'id') e = /^(CM|CC|CF|CP|CA)-/.test(text) ? 'E-21' : /^AF-/.test(text) ? 'E-14' : /^F-\d{4}-/.test(text) ? 'E-41' : null;
  if (!e || e === PAGE.id || !(P.SCREENS[e] && P.SCREENS[e][2])) return null;
  return P.roles().some(r => LINK_ROLES[e].includes(r)) ? e : null;
}
function formatNode(root){
  const {re, kinds} = fmtRe();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('.nofmt,.pill,.tag,.btn,.v,code,.mono,select,input,textarea,kbd,.dot-st,.due') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(tn => {
    const s = tn.nodeValue; re.lastIndex = 0; if (!re.test(s)) return; re.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const k = kinds[m.slice(1).findIndex(x => x !== undefined)];
      const tgt = linkFor(k, m[0], tn.parentElement);
      const sp = document.createElement(tgt ? 'a' : 'span'); sp.className = 'v v-' + k + (tgt ? ' v-link' : '');
      if (tgt) { sp.href = P.href(tgt); sp.dataset.e = tgt; sp.title = 'Ouvrir la fiche'; }
      if (k === 'person') sp.innerHTML = `<i aria-hidden="true">${ini(m[0])}</i>${m[0]}`; else sp.textContent = m[0];
      if (tgt) sp.insertAdjacentHTML('beforeend', '<svg class="v-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>');
      frag.appendChild(sp); last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    tn.parentNode.replaceChild(frag, tn);
  });  /* liens déjà présents vers une fiche (client, ressource, contrat…) : même icône discrète */
  root.querySelectorAll('a[data-e]:not(.v-link):not(.btn):not(.nav-i)').forEach(a => {
    if (a.closest('nav,.side,.tabs,[role=tablist],.crumbs,.bc') || a.querySelector('.v-go,svg,img') || !a.querySelector('.v,.mono')) return;
    a.classList.add('v-link','v-wrap');
    a.insertAdjacentHTML('beforeend', '<svg class="v-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>');
  });
  /* identifiants affichés en .mono : on enveloppe l'élément lui-même */
  root.querySelectorAll('.mono:not(.v-done)').forEach(el => {
    el.classList.add('v-done');
    const tx = el.textContent.trim(); if (!/^(CM|CC|CF|CP|CA|AF|F)-\d{2,4}-\d{2,4}$/.test(tx)) return;
    const tgt = linkFor('id', tx, el); if (!tgt) return;
    const a = document.createElement('a'); a.className = 'v-link v-mono'; a.href = P.href(tgt); a.dataset.e = tgt; a.title = 'Ouvrir la fiche';
    el.parentNode.insertBefore(a, el); a.appendChild(el);
    a.insertAdjacentHTML('beforeend', '<svg class="v-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>');
  });
}
const FAM = [
  ['id', /^(client|compte|contrat|ressource|consultant|salarié|fournisseur|société|référence|contrat cadre|contrat fournisseur|affaire|mission|candidat|titulaire|bénéficiaire|document|pièce|type|objet|ligne|facture|bon de commande|nature|origine|source)/i],
  ['time', /^(période|début|fin|date|échéance|démarrage|embauche|entrée|sortie|ouvert|planifié|validité|valide|expire|établi|depuis|du|au|jusqu|prochaine|dernière|mois|semaine|délai|à planifier|enregistré|envoyé|reçu|fin de période|fin prévue)/i],
  ['money', /^(tjm|prix|montant|plafond|marge|coût|ca\b|total|facturation|règlement|conditions|frais|tarif|commission|prime|budget|solde|encours|jours|bon de commande|consommation|achat|brut|net)/i],
  ['people', /^(commercial|bu\b|manager|responsable|delivery|adv|valideur|décideur|informés|attribution|quote-part|copie|de\b|à\b|répondre à|utilisateur|déposée par|modifié par|demandeur)/i],
  ['state', /^(statut|état|résultat|vigilance|dossier|décision|question|réponse|commentaire|motif|cra|conséquences|mesures)/i]
];
const famOf = l => { const x = FAM.find(f => f[1].test(l.trim())); return x ? x[0] : 'other'; };
function enhanceGloss(){
  document.querySelectorAll('#page dl.gloss, .drawer:not(#spec-sheet) dl.gloss, .scrim dl.gloss').forEach(dl => {
    if (dl.dataset.fmt) return; dl.dataset.fmt = '1'; dl.classList.add('gx');
    let prev = null; const dts = [...dl.children].filter(c => c.tagName === 'DT');
    dts.forEach((dt, i) => {
      const dd = dt.nextElementSibling; if (!dd || dd.tagName !== 'DD') return;
      const f = famOf(dt.textContent);
      if (i && prev && f !== prev && f !== 'other' && dts.length >= 5) { dt.classList.add('g-break'); dd.classList.add('g-break'); }
      if (f !== 'other') prev = f;
      try { formatNode(dd); } catch(x) { console.error(x); }
    });
  });
}
function enhanceCells(){
  document.querySelectorAll('#page table.tbl td:not([data-fmt]), #page .row .rt small:not([data-fmt]), .drawer:not(#spec-sheet) table.tbl td:not([data-fmt])').forEach(td => { td.dataset.fmt = '1'; try { formatNode(td); } catch(x){} });
}
/* ===== Prix : toujours préciser HT ou TTC =====
   Tableaux : la mention s'ajoute en petit dans l'en-tête de chaque colonne de montants.
   Fiches et indicateurs : petite mention après le montant si elle manque. TTC pour les flux réels
   (encaissements, paiements, frais, trésorerie), « brut » pour les salaires, HT pour tout le reste. */
const taxOf = (label, sample) => {
  const s = (label + ' ' + (sample||'')).toLowerCase();
  if (/\bttc\b/.test(s)) return 'TTC'; if (/\bht\b/.test(s)) return 'HT';
  if (/brut|salaire|net souhaité|rémunération/.test(s)) return 'brut';
  if (/frais|dépense|note|rembours|encaiss|payé|paiement|virement|versé|trésor|solde|qonto|tva/.test(s)) return 'TTC';
  return 'HT';
};
function taxHeaders(){
  document.querySelectorAll('#page table.tbl, .drawer table.tbl').forEach(tb => {
    if (tb.dataset.tax || !tb.tHead) return; tb.dataset.tax = '1';
    const rows = [...tb.tBodies[0].rows].filter(r => !r.querySelector('.empty'));
    [...tb.tHead.rows[0].cells].forEach((th, c) => {
      const lbl = (th.textContent||'').replace(/[↕↑↓]/g,'').trim(); if (!lbl || /\b(ht|ttc|brut)\b/i.test(lbl) || /%|jours|qté|taux/i.test(lbl)) return;
      const cells = rows.map(r => r.cells[c]).filter(Boolean); if (!cells.length) return;
      const money = cells.filter(td => /\d\s?(?:k€|M€|€)/.test(td.textContent)).length;
      if (money < Math.max(1, cells.length * .5)) return;
      const sample = cells.map(td => td.textContent).join(' ');
      const tag = document.createElement('small'); tag.className = 'th-tax'; tag.textContent = taxOf(lbl, sample);
      const ind = th.querySelector('span[aria-hidden]'); th.insertBefore(tag, ind || null);
    });
  });
  document.querySelectorAll('#page dl.gx dd .v-money, .drawer dl.gx dd .v-money, #page .kpi .kv').forEach(m => {
    if (m.dataset.tax) return; m.dataset.tax = '1';
    const after = (m.nextSibling && m.nextSibling.textContent || '') + (m.parentElement ? m.parentElement.textContent : '');
    if (/\b(HT|TTC|brut)\b/.test(m.textContent) || /^\s*(HT|TTC)\b/.test(m.nextSibling ? m.nextSibling.textContent : '')) return;
    const isKpi = m.classList.contains('kv'); if (isKpi && !/€/.test(m.textContent)) return;
    const lab = isKpi ? (m.closest('.kpi').querySelector('.kl')||{}).textContent : (m.closest('dd').previousElementSibling||{}).textContent;
    if (/marge|%/.test((lab||'').toLowerCase()) && !/€/.test(m.textContent)) return;
    const tg = document.createElement('small'); tg.className = 'v-tax'; tg.textContent = taxOf(lab||'', after);
    if (isKpi) { const u = m.querySelector('small'); (u||m).insertAdjacentElement('afterend', tg); } else m.insertAdjacentElement('afterend', tg);
  });
}

/* ===== Listes déroulantes : recherche intégrée =====
   Toute liste déroulante de plus de 4 choix devient une liste avec saisie : au clic, tous les choix
   triés (alphabétique ; les personnes « Prénom NOM » triées sur le NOM) ; dès 3 caractères, seuls
   les choix qui contiennent la saisie (sans tenir compte des accents) s'affichent. La liste d'origine
   reste la source de vérité : sa valeur et son événement « change » sont mis à jour. */
const norm = s => (s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const isPerson = s => /^[A-ZÉÈÀ][a-zéèëêïîôç]+(?:-[A-ZÉ][a-zéè]+)?\s[A-ZÉÈÀ]{2,}(?:[\s-][A-ZÉÈ]{2,})*/.test(s.trim());
const sortKey = s => isPerson(s) ? norm(s.trim().split(/\s+/).slice(1).join(' ') + ' ' + s.trim().split(/\s+/)[0]) : norm(s);
const isPlaceholder = s => /:\s*tou(s|tes)|^tous|^toutes|^à choisir|^aucun|^sélectionner|^choisir/i.test(s.trim());
function lists(){
  document.querySelectorAll('input[list]:not([data-ac])').forEach(inp => {
    const dl = document.getElementById(inp.getAttribute('list')); if (!dl) return; inp.dataset.ac = '1'; inp.removeAttribute('list'); inp.autocomplete = 'off';
    inp.setAttribute('role','combobox'); inp.setAttribute('aria-expanded','false'); inp.setAttribute('aria-autocomplete','list'); inp.classList.add('ac-in');
    const w = document.createElement('span'); w.className = 'ac-w'; inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const chev = document.createElement('button'); chev.type = 'button'; chev.className = 'ac-chev'; chev.tabIndex = -1; chev.setAttribute('aria-label','Afficher les choix'); chev.innerHTML = '<svg class="ico s16" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'; w.appendChild(chev);
    let list = null, act = 0, items = [], typed = false;
    const close = () => { if (list) list.remove(); list = null; typed = false; inp.setAttribute('aria-expanded','false'); w.classList.remove('open'); };
    const pick = o => { inp.value = o.value; close(); inp.dispatchEvent(new CustomEvent('ac-pick',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); };
    const render = () => { const qq = typed ? norm(inp.value) : ''; const all = [...dl.options].map(o => ({value:o.value, pill:o.dataset.pill||'', label:o.label && o.label !== o.value ? o.label : (o.textContent && o.textContent !== o.value ? o.textContent : '')}));
      items = qq ? all.filter(o => norm(o.value + ' ' + o.label).includes(qq)) : all; act = Math.min(act, Math.max(0, items.length-1));
      const hl = t => { if (!qq) return t; const i = norm(t).indexOf(qq); return i < 0 ? t : t.slice(0,i) + '<mark>' + t.slice(i, i+qq.length) + '</mark>' + t.slice(i+qq.length); };
      list.innerHTML = items.length ? items.map((o,i) => `<div role="option" class="cbx-o ac-o ${i===act?'act':''} ${o.value===inp.value?'sel':''}" data-i="${i}"><span>${o.pill ? `<span class="ac-pr"><b>${hl(o.value)}</b><span class="${o.pill}">${o.label}</span></span>` : `<b>${hl(o.value)}</b>${o.label?`<small>${hl(o.label)}</small>`:''}`}</span>${o.value===inp.value?'<b>✓</b>':''}</div>`).join('') : `<div class="cbx-hint">Aucun choix ne contient « ${inp.value} »</div>`;
      list.querySelectorAll('.ac-o').forEach(d => d.onmousedown = e => { e.preventDefault(); pick(items[+d.dataset.i]); }); };
    const open = () => { if (list) { render(); return; } list = document.createElement('div'); list.className = 'cbx-list ac-list'; list.setAttribute('role','listbox'); document.body.appendChild(list);
      const r = inp.getBoundingClientRect(); Object.assign(list.style, {left: r.left + 'px', width: r.width + 'px', top: (r.bottom + 4) + 'px', zIndex: 10000}); inp.setAttribute('aria-expanded','true'); w.classList.add('open'); act = 0; render(); };
    inp.addEventListener('focus', open); inp.addEventListener('click', open); inp.addEventListener('input', e => { if (e.isTrusted !== false) typed = true; act = 0; open(); });
    chev.addEventListener('mousedown', e => { e.preventDefault(); if (list) close(); else { inp.focus(); open(); } });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) close(); }, 120));
    inp.addEventListener('keydown', e => { if (!list && /ArrowDown/.test(e.key)) { open(); e.preventDefault(); return; } if (!list) return;
      if (e.key === 'ArrowDown') { act = Math.min(items.length-1, act+1); e.preventDefault(); } else if (e.key === 'ArrowUp') { act = Math.max(0, act-1); e.preventDefault(); } else if (e.key === 'Enter') { if (items[act]) pick(items[act]); e.preventDefault(); return; } else if (e.key === 'Escape') { close(); return; } else return;
      list.querySelectorAll('.ac-o').forEach((d,i) => d.classList.toggle('act', i === act)); });
  });
}
function combos(){ lists();
  document.querySelectorAll('select:not([data-cbx]):not([multiple])').forEach(sel => {
    if (sel.closest('#mqbar,.ux-pager,.cbx')) return;
    const opts = [...sel.options]; if (opts.length <= 4 && !opts.some(o => isPerson(o.text)) && !sel.dataset.pills) return;
    sel.dataset.cbx = '1';
    const ordered = opts.some(o => /\d/.test(o.text) && !isPerson(o.text)) ? opts.slice() : [...opts.filter(o => isPlaceholder(o.text)), ...opts.filter(o => !isPlaceholder(o.text)).sort((a,b) => sortKey(a.text).localeCompare(sortKey(b.text), 'fr'))];
    const w = document.createElement('span'); w.className = 'cbx'; w.style.cssText = sel.getAttribute('style')||''; w.style.display = 'inline-block'; w.style.position = 'relative';
    if (!sel.style.width || sel.style.width === '100%') w.style.width = sel.classList.contains('ux-sel') ? 'auto' : (sel.style.width || '100%');
    const inp = document.createElement('input'); inp.type = 'text'; inp.className = sel.className + ' cbx-in'; inp.setAttribute('role','combobox'); inp.setAttribute('aria-expanded','false'); inp.setAttribute('aria-autocomplete','list');
    inp.setAttribute('aria-label', sel.getAttribute('aria-label') || (sel.id && document.querySelector(`label[for="${sel.id}"]`) || {}).textContent || 'Choisir');
    inp.disabled = sel.disabled; inp.autocomplete = 'off'; inp.style.cssText = sel.getAttribute('style')||''; inp.style.width = '100%';
    if (sel.classList.contains('ux-sel')) inp.style.width = Math.min(220, Math.max(130, (sel.options[sel.selectedIndex]||{text:''}).text.length * 7.6 + 46)) + 'px';
    const show = () => { inp.value = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : ''; };
    sel.parentNode.insertBefore(w, sel); w.appendChild(inp); w.appendChild(sel); sel.hidden = true; sel.tabIndex = -1; show();
    sel.addEventListener('change', () => { if (document.activeElement !== inp) show(); });
    const ph0 = opts.find(o => o.value === '' && isPlaceholder(o.text));
    if (sel.classList.contains('ux-sel') && ph0) { const x = document.createElement('button'); x.type = 'button'; x.className = 'cbx-x'; x.setAttribute('aria-label', 'Annuler ce filtre'); x.dataset.tip = 'Annuler ce filtre'; x.innerHTML = '<svg class="ico s14" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'; w.appendChild(x); w.classList.add('has-x');
      const sync = () => { w.classList.toggle('on', sel.value !== ''); }; sync(); sel.addEventListener('change', sync);
      x.addEventListener('mousedown', e => e.preventDefault()); x.addEventListener('click', e => { e.stopPropagation(); sel.value = ''; ph0.selected = true; if (list) { list.remove(); list = null; } show(); sync(); sel.dispatchEvent(new Event('input', {bubbles:true})); sel.dispatchEvent(new Event('change', {bubbles:true})); }); }
    if (sel.id) { const lb = document.querySelector(`label[for="${sel.id}"]`); if (lb) { inp.id = sel.id + '-cbx'; lb.htmlFor = inp.id; } }
    let list = null, act = -1, items = [];
    const close = () => { if (list) list.remove(); list = null; inp.setAttribute('aria-expanded','false'); show(); };
    const pick = o => { sel.value = o.value; o.selected = true; close(); sel.dispatchEvent(new Event('input', {bubbles:true})); sel.dispatchEvent(new Event('change', {bubbles:true})); };
    const render = q => {
      const qq = norm(q); const PH = ordered.filter(o => o.value === '' && isPlaceholder(o.text)), RST = ordered.filter(o => !PH.includes(o)); const filt = PH.concat(qq.length >= 3 ? RST.filter(o => norm(o.text).includes(qq)) : RST);
      items = filt; act = Math.max(0, filt.indexOf(sel.options[sel.selectedIndex]));
      const hl = s => { if (qq.length < 3) return s; const i = norm(s).indexOf(qq); return i < 0 ? s : s.slice(0,i) + '<mark>' + s.slice(i, i+qq.length) + '</mark>' + s.slice(i+qq.length); };
      list.innerHTML = (qq.length && qq.length < 3 ? `<div class="cbx-hint">Encore ${3-qq.length} caractère${3-qq.length>1?'s':''} pour filtrer</div>` : '') + (filt.length ? filt.map((o,i) => `<div role="option" class="cbx-o ${PH.includes(o)?'cbx-all':''} ${i===act?'act':''} ${o.selected?'sel':''}" data-i="${i}" aria-selected="${o.selected}">${PH.includes(o) ? `<span class="cbx-all-t"><svg class="ico s14" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg><span>${o.text}${sel.value !== '' ? '<small>Annuler le filtre</small>' : ''}</span></span>${o.selected?'<b>✓</b>':''}</div>` : ''}${PH.includes(o) ? '' : `${isPerson(o.text) ? `<i>${o.text.split(/\s+/).map(x=>x[0]).join('').slice(0,2)}</i>` : ''}${o.dataset.pill ? `<span><span class="${o.dataset.pill}">${hl(o.text)}</span></span>` : `<span>${hl(o.text)}</span>`}${o.selected?'<b>✓</b>':''}</div>`}`).join('') : `<div class="cbx-hint">Aucun choix ne contient « ${q} »</div>`);
      list.querySelectorAll('.cbx-o').forEach(d => d.onmousedown = e => { e.preventDefault(); pick(items[+d.dataset.i]); });
      const a = list.querySelector('.act'); if (a) a.scrollIntoView({block:'nearest'});
    };
    const open = () => {
      if (list || inp.disabled) return; list = document.createElement('div'); list.className = 'cbx-list'; list.setAttribute('role','listbox'); document.body.appendChild(list);
      const r = inp.getBoundingClientRect(); const below = innerHeight - r.bottom > 260 || r.top < 260;
      Object.assign(list.style, {left: r.left + 'px', minWidth: Math.max(r.width, 200) + 'px', top: below ? (r.bottom + 4) + 'px' : 'auto', bottom: below ? 'auto' : (innerHeight - r.top + 4) + 'px'});
      inp.setAttribute('aria-expanded','true'); render(''); inp.select();
    };
    inp.addEventListener('focus', open); inp.addEventListener('click', e => { e.stopPropagation(); open(); });
    inp.addEventListener('input', () => { if (!list) open(); render(inp.value); });
    inp.addEventListener('blur', () => setTimeout(close, 120));
    inp.addEventListener('keydown', e => {
      if (!list && /ArrowDown|Enter/.test(e.key)) { open(); e.preventDefault(); return; }
      if (!list) return;
      if (e.key === 'ArrowDown') { act = Math.min(items.length-1, act+1); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { act = Math.max(0, act-1); e.preventDefault(); }
      else if (e.key === 'Enter') { if (items[act]) pick(items[act]); e.preventDefault(); return; }
      else if (e.key === 'Escape') { close(); inp.blur(); return; } else return;
      list.querySelectorAll('.cbx-o').forEach((d,i) => d.classList.toggle('act', i === act)); const a = list.querySelector('.act'); if (a) a.scrollIntoView({block:'nearest'});
    });
    addEventListener('scroll', () => { if (list && !list.matches(':hover')) close(); }, {passive:true});
  });
}

/* ===== Noms de personnes : Prénom (initiale en capitale) et NOM (tout en capitales) =====
   Règle de saisie : les champs « Prénom » et « Nom » se corrigent d'eux-mêmes à la sortie du champ. */
P.prenom = s => (s||'').toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m,a,b) => a + b.toUpperCase());
P.nomFamille = s => (s||'').toLocaleUpperCase('fr-FR');
P.personne = (p, n) => `${P.prenom(p)} ${P.nomFamille(n)}`;
function nameFields(){
  document.querySelectorAll('.field').forEach(f => {
    const l = (f.querySelector('label')||{}).textContent || ''; const i = f.querySelector('input'); if (!i || i.dataset.nm) return;
    if (/^\s*prénoms?\b/i.test(l)) { i.dataset.nm = 'p'; i.addEventListener('blur', () => { i.value = P.prenom(i.value); }); }
    else if (/^\s*nom( de famille| de naissance| d’usage| d'usage)?\s*\*?\s*$/i.test(l)) { i.dataset.nm = 'n'; i.addEventListener('blur', () => { i.value = P.nomFamille(i.value); }); }
  });
}

/* Tri uniforme (07/12) : tout tableau de liste rendu sans l'enrichissement automatique (data-ux) reçoit le tri par colonne, mémorisé par page */
function lightSort(table, idx){
  if (table.dataset.ls || table.dataset.nosort || table.closest('.modal,.tip,.ux-pop')) return; const tb = table.tBodies[0], hr = table.tHead && table.tHead.rows[0]; if (!tb || !hr) return;
  if (hr.querySelector('th.ux-sort,th[aria-sort],th[onclick]') || table.querySelector('td[rowspan],th[colspan]')) return;
  const rows = () => [...tb.rows].filter(r => r.cells.length === hr.cells.length); if (rows().length < 2) return; table.dataset.ls = '1';
  const S = P.state._ls = P.state._ls || {}, k = (window.PAGE ? PAGE.id : '') + '|' + idx;
  const apply = () => { const st = S[k]; [...hr.cells].forEach((th, c) => { const i = th.querySelector('.ls-i'); if (i) i.textContent = st && st.c === c ? (st.d > 0 ? '↑' : '↓') : '↕'; th.setAttribute('aria-sort', st && st.c === c ? (st.d > 0 ? 'ascending' : 'descending') : 'none'); }); if (!st) return; const R = rows(); R.sort((a, b) => { const tx = td => { if (!td) return ''; const m = td.querySelector('b,strong,.mono'); return (m && m.innerText.trim() ? m : td).innerText || ''; }, x = key(tx(a.cells[st.c])), y = key(tx(b.cells[st.c])); return cmp(x, y) * st.d; }); R.forEach(r => tb.appendChild(r)); [...tb.rows].filter(r => r.cells.length !== hr.cells.length).forEach(r => tb.appendChild(r)); };
  [...hr.cells].forEach((th, c) => { const l = lab(th); if (!l || th.querySelector('input,button')) return; th.classList.add('ux-sort'); th.tabIndex = 0; th.insertAdjacentHTML('beforeend', ' <span class="ls-i" aria-hidden="true" style="opacity:.45">↕</span>');
    const go = () => { const st = S[k]; S[k] = st && st.c === c ? {c, d:-st.d} : {c, d:1}; apply(); }; th.addEventListener('click', go); th.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  apply(); }
P.enhance = function(){
  try { enhanceGloss(); enhanceCells(); } catch(x){ console.error(x); }
  try { tabArrows(); } catch(x){ console.error(x); }
  document.querySelectorAll('#page table.tbl').forEach((t,i) => { try { enhanceTable(t, i); } catch(x){ console.error(x); } });
  document.querySelectorAll('#page table.tbl, .drawer table.tbl').forEach((t,i) => { try { lightSort(t, i); } catch(x){ console.error(x); } });
  bulk();
  try { taxHeaders(); } catch(x){ console.error(x); }
  try { combos(); nameFields(); } catch(x){ console.error(x); }
  try { sectionNav(); } catch(x){ console.error(x); }
};
})();

/* ===== Graphiques : survol et calque d'information ===== */
(function(){
const P = window.PULSAR;
let tip = null, curG = null;
const hide = () => { if (tip) tip.classList.remove('on'); if (curG) { curG.classList.remove('on'); const c = curG.closest('.chart'); if (c) c.classList.remove('hov'); } curG = null; };
document.addEventListener('mouseover', e => {
  const leg = e.target.closest && e.target.closest('.ct-leg');
  document.querySelectorAll('.chart.leg-hov').forEach(c => { c.classList.remove('leg-hov'); c.removeAttribute('data-hj'); });
  if (leg) { const c = leg.closest('.chart'); if (c) { c.classList.add('leg-hov'); c.dataset.hj = leg.dataset.j; } }
  const g = e.target.closest && e.target.closest('.ct-g');
  if (!g) { hide(); return; }
  if (g !== curG) { hide(); curG = g; g.classList.add('on'); const ch = g.closest('.chart'); if (ch) ch.classList.add('hov'); }
  let d; try { d = JSON.parse(decodeURIComponent(g.dataset.ct)); } catch(x) { return; }
  const hj = e.target.dataset && e.target.dataset.j != null ? +e.target.dataset.j : -1;
  if (!tip) { tip = document.createElement('div'); tip.className = 'ct-tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip); }
  tip.innerHTML = `${d.t?`<div class="ct-t">${d.t}</div>`:''}<div class="ct-c">${d.c}</div>${d.rows.map((r,j)=>(d.rows.length>1 && r.raw===0 && j!==hj) ? '' : `<div class="ct-r ${j===hj?'hj':''}"><i style="background:${r.c}"></i><span>${r.n}</span><b>${r.v}</b></div>`).join('')}${d.tot?`<div class="ct-r tot"><span>Total</span><b>${d.tot}</b></div>`:''}${d.seuil?`<div class="ct-r seuil"><span>Seuil d’alerte</span><b>${d.seuil}</b></div>`:''}`;
  tip.classList.add('on');
});
document.addEventListener('mousemove', e => {
  if (!tip || !tip.classList.contains('on')) return;
  const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 16, y = e.clientY - h - 14;
  if (x + w > innerWidth - 8) x = e.clientX - w - 16; if (y < 8) y = e.clientY + 18;
  tip.style.transform = `translate(${x}px,${y}px)`;
});
addEventListener('scroll', hide, {passive:true});
})();

/* ===== Exports : chaque bouton d'export produit le vrai fichier =====
   - « Exporter », « Excel », « CSV », « format PayFit », « Edenred », « Télécharger » (hors PDF) :
     fichier CSV (UTF-8, séparateur « ; », lisible par Excel) des tableaux du bloc, ou de la page ;
   - « PDF » : impression de l'écran (« Enregistrer au format PDF ») ;
   - « fichier SEPA » : virement SEPA au format pain.001.001.03 (XML), lignes payables du lot.
   Dans la page publiée, le fichier passe par la confirmation d'enregistrement de Claude. */
(function(){
const P = window.PULSAR;
const clean = s => (s||'').replace(/[↕↑↓]/g,'').replace(/\s+/g,' ').trim();
const slug = s => clean(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60) || 'export';
const stamp = () => '20261110';
P.download = async (filename, data, mime) => {
  try {
    let C = window.claude; try { if (!(C && C.use) && window.parent !== window) C = window.parent.claude; } catch (e) {}
    if (C && C.use) {
      const dl = await Promise.race([C.use('downloads'), new Promise(r => setTimeout(() => r(null), 1500))]);
      if (dl) { try { await dl.save({filename, data: new Blob([data], {type: mime})}); P.toast(`Fichier « ${filename} » proposé à l’enregistrement`); return; } catch(e) { if (e && e.code === 'declined') return; if (e && /extension/.test(e.code)) { P.toast(`Le format de « ${filename} » n’est pas téléchargeable depuis la page publiée : ouvrez la maquette depuis le dossier Dropbox`); return; } } }
    }
  } catch(e){}
  const url = URL.createObjectURL(new Blob([data], {type: mime})); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  P.toast(`Fichier « ${filename} » téléchargé`);
};
const tableCsv = tb => {
  const head = [...tb.tHead.rows[0].cells].map(th => clean(th.textContent)).filter((h,i,a)=>true);
  const keep = head.map((h,i) => !!h && !(i===0 && tb.querySelector('thead .tsel')));
  const rows = [...tb.tBodies[0].rows].filter(r => !r.querySelector('.empty') && !r.classList.contains('ux-none'));
  const cell = td => { const out = []; let cur = '';
    const walk = n => { if (n.nodeType === 3) { cur += n.nodeValue; return; } if (n.nodeType !== 1) return;
      if (n.matches('button,.btn,select,input,svg,.v-person i,[hidden]')) { if (n.matches('select') ) cur += (n.options[n.selectedIndex]||{text:''}).text; return; }
      const blk = /^(block|flex|grid|list-item|table)/.test(getComputedStyle(n).display) && n !== td;
      if (blk && clean(cur)) { out.push(clean(cur)); cur = ''; } n.childNodes.forEach(walk); if (blk && clean(cur)) { out.push(clean(cur)); cur = ''; } };
    td.childNodes.forEach(walk); if (clean(cur)) out.push(clean(cur)); return out.join(' · '); };
  const q = s => /[;"\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
  const lines = [head.filter((h,i)=>keep[i]).map(q).join(';'), ...rows.map(r => [...r.cells].filter((c,i)=>keep[i]).map(td => q(cell(td))).join(';'))];
  if (tb.tFoot) [...tb.tFoot.rows].forEach(r => lines.push([...r.cells].filter((c,i)=>keep[i]).map(td => q(cell(td))).join(';')));
  return lines.join('\r\n');
};
const glossCsv = dl => { const out = ['Libellé;Valeur']; [...dl.querySelectorAll('dt')].forEach(dt => { const dd = dt.nextElementSibling; out.push(`${clean(dt.textContent)};"${clean(dd ? dd.textContent : '').replace(/"/g,'""')}"`); }); return out.join('\r\n'); };
P.exportFrom = (btn) => {
  const scope = btn.closest('.card') && btn.closest('.card').querySelector('table.tbl') ? btn.closest('.card') : (btn.closest('.drawer,.scrim') || document.getElementById('page'));
  const tables = [...scope.querySelectorAll('table.tbl')];
  const title = clean((btn.closest('.card') && btn.closest('.card').querySelector('.ch h3') || {}).textContent) || clean((document.querySelector('#page h1')||{}).textContent) || PAGE.titre;
  let csv;
  if (tables.length) csv = tables.map((tb,i) => (tables.length > 1 ? `${clean((tb.closest('.card')&&tb.closest('.card').querySelector('.ch h3')||{}).textContent) || 'Tableau '+(i+1)}\r\n` : '') + tableCsv(tb)).join('\r\n\r\n');
  else { const gl = [...scope.querySelectorAll('dl.gloss')]; csv = gl.length ? gl.map(glossCsv).join('\r\n\r\n') : `${PAGE.id};${PAGE.titre}\r\nAucun tableau à exporter sur cet écran`; }
  P.download(`${stamp()}_Pulsar_${PAGE.id}_${slug(title)}.csv`, '﻿' + csv, 'text/csv;charset=utf-8');
};
P.exportSepa = () => {
  const lines = [['HP-2026-1188','Horizon Portage','FR7630003000700000000077810','12036.00'],['AXE-2026-014','Axe Capital','FR7610107001000000000009320','2620.80']];
  const tot = lines.reduce((a,l)=>a+ +l[3],0).toFixed(2);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03">
 <CstmrCdtTrfInitn>
  <GrpHdr><MsgId>PULSAR-SEPA-20261110-01</MsgId><CreDtTm>2026-11-10T10:00:00</CreDtTm><NbOfTxs>${lines.length}</NbOfTxs><CtrlSum>${tot}</CtrlSum><InitgPty><Nm>CELANEO TECH</Nm></InitgPty></GrpHdr>
  <PmtInf><PmtInfId>LOT-20261110</PmtInfId><PmtMtd>TRF</PmtMtd><NbOfTxs>${lines.length}</NbOfTxs><CtrlSum>${tot}</CtrlSum><PmtTpInf><SvcLvl><Cd>SEPA</Cd></SvcLvl></PmtTpInf><ReqdExctnDt>2026-11-12</ReqdExctnDt>
   <Dbtr><Nm>CELANEO TECH</Nm><PstlAdr><Ctry>FR</Ctry><AdrLine>9 rue des Halles 75001 Paris</AdrLine></PstlAdr></Dbtr><DbtrAcct><Id><IBAN>FR7616958000010000000000000</IBAN></Id></DbtrAcct><DbtrAgt><FinInstnId><BIC>QNTOFRP1XXX</BIC></FinInstnId></DbtrAgt><ChrgBr>SLEV</ChrgBr>
${lines.map(l => `   <CdtTrfTxInf><PmtId><EndToEndId>${l[0]}</EndToEndId></PmtId><Amt><InstdAmt Ccy="EUR">${l[3]}</InstdAmt></Amt><Cdtr><Nm>${l[1]}</Nm></Cdtr><CdtrAcct><Id><IBAN>${l[2]}</IBAN></Id></CdtrAcct><RmtInf><Ustrd>Facture ${l[0]}</Ustrd></RmtInf></CdtTrfTxInf>`).join('\n')}
  </PmtInf>
 </CstmrCdtTrfInitn>
</Document>
`;
  P.download('20261110_CELANEO-TECH_Lot-SEPA_pain001.xml', xml, 'application/xml');
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('button, .btn'); if (!b || b.disabled) return;
  if (b.closest('#mqbar,.dash-tools,.upz,.pdf-acts,.cva,.cvv,.cvg,#cvview,#cvgen,#cvgenx,#cvrep')) return;
  const l = clean(b.innerText || b.getAttribute('aria-label'));
  const oc = b.getAttribute('onclick')||'';
  if (/générer/i.test(l) && /sepa/i.test(l + ' ' + oc)) { setTimeout(P.exportSepa, 50); return; }
  if (/setEtat|goto|maPick/.test(oc) || b.closest('.ma-lc')) return;
  if (/\bpdf\b/i.test(l) && !/déposer|joindre/i.test(l)) { e.stopImmediatePropagation(); e.preventDefault(); P.toast('Impression : choisissez « Enregistrer au format PDF »'); setTimeout(() => print(), 300); return; }
  if (/export|excel|\bcsv\b|format payfit|edenred|télécharger|zip/i.test(l) && !/pdf|déposer/i.test(l)) { e.stopImmediatePropagation(); e.preventDefault(); P.exportFrom(b); }
}, true);
})();
