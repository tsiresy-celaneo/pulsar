/* Pulsar — TABLEAU PERSONNALISABLE (Ma journée)
   Grille de 4 colonnes et d'autant de lignes que nécessaire. En mode « Personnaliser » :
   glisser un bloc pour le déplacer, étirer son bord droit pour l'afficher sur 1 à 4 colonnes,
   le masquer, puis le remettre depuis « Ajouter un bloc ». Les blocs remontent d'eux-mêmes
   pour ne pas laisser de trous. La disposition est enregistrée dans le profil de l'utilisateur. */
(function(){
const P = window.PULSAR;
const U = 8, GAP = 16, COLS = 4;            // hauteur d'une ligne de grille (px), espacement, colonnes
P.dash = function(host, blocks, opt){
  const KEY = 'pulsar-dash-' + opt.key;
  const def = () => ({v:2, items: blocks.map((b,i) => ({id:b.id, x:b.x||1, y:(b.order!=null?b.order:i)*10+1, w:b.w||COLS})), hidden: []});
  let S; try { S = JSON.parse(localStorage.getItem(KEY)||'null'); } catch(e){ S = null; }
  if (!S && P._dashMem && P._dashMem[KEY]) S = P._dashMem[KEY];
  if (!S || S.v !== 2) S = def();
  // blocs apparus depuis (nouveau rôle) : ajoutés en bas ; blocs disparus : retirés
  const ids = blocks.map(b=>b.id);
  S.items = S.items.filter(i => ids.includes(i.id));
  S.hidden = S.hidden.filter(h => ids.includes(h));
  blocks.forEach(b => { if (!S.items.find(i=>i.id===b.id) && !S.hidden.includes(b.id)) S.items.push({id:b.id, x:b.x||1, y:9999, w:b.w||COLS}); });
  let edit = !!P._dashEdit, saveT = null;
  const byId = id => blocks.find(b=>b.id===id);

  const save = (msg) => {
    P._dashMem = P._dashMem || {}; P._dashMem[KEY] = S;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){}
    const st = host.querySelector('.dash-saved'); if (st) { st.textContent = 'Enregistrement…'; clearTimeout(saveT); saveT = setTimeout(() => { st.textContent = msg || 'Enregistré dans votre profil'; }, 450); }
  };
  const overlap = (a,b) => a.x < b.x+b.w && b.x < a.x+a.w && a.y < b.y+b.h && b.y < a.y+a.h;
  function layout(){                         // gravité vers le haut, dans l'ordre de lecture
    const placed = [];
    S.items.slice().sort((a,b) => a.y-b.y || a.x-b.x).forEach(it => {
      it.x = Math.max(1, Math.min(COLS-it.w+1, it.x)); let y = 1;
      while (placed.some(p => overlap({...it, y}, p))) y++;
      it.y = y; placed.push(it);
    });
  }
  function measure(){
    S.items.forEach(it => { const box = grid.querySelector(`[data-b="${it.id}"]`); if (!box) { it.h = 10; return; } const tl = box.querySelector('.dash-tools'); const c = box.querySelector('.dash-c'); it.h = Math.max(4, Math.ceil(((tl ? tl.offsetHeight + 6 : 0) + c.offsetHeight + GAP) / U)); });
  }
  function apply(){
    S.items.slice().sort((a,b)=>a.y-b.y||a.x-b.x).forEach((it,k) => { const el = grid.querySelector(`[data-b="${it.id}"]`); if (el) el.style.order = k; });
    S.items.forEach(it => { const el = grid.querySelector(`[data-b="${it.id}"]`); if (!el) return; el.style.gridColumn = `${it.x} / span ${it.w}`; el.style.gridRow = `${it.y} / span ${it.h}`; el.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === it.w)); });
  }
  function reflow(){ apply(); measure(); layout(); apply(); }

  let grid;
  function render(){
    if (!host) return;
    const hidden = S.hidden.map(byId).filter(Boolean);
    host.innerHTML = `<div class="dash-bar ${edit?'on':''}" data-spec="${opt.spec||''}">
      ${edit ? `<span class="dash-hint">${P.icon('layers','s16')}<b>Personnalisation</b><span>Glissez un bloc par sa poignée : au centre d’un autre bloc pour les <b>échanger</b>, ailleurs pour l’<b>insérer</b> · étirez son bord droit (1 à 4 colonnes) · masquez-le avec ×</span></span><span style="flex:1"></span>
        <div class="dash-add-w"><button type="button" class="btn sm" id="dash-add" ${hidden.length?'':'disabled'}>${P.icon('plus','s14')}Ajouter un bloc${hidden.length?` <b class="cnt">${hidden.length}</b>`:''}</button></div>
        <button type="button" class="btn sm ghost" id="dash-reset">Disposition par défaut</button>
        <span class="dash-saved" aria-live="polite">Enregistré dans votre profil</span>
        <button type="button" class="btn sm pri" id="dash-done">${P.icon('check','s14')}Terminer</button>`
      : `<span class="dash-tip">${P.icon('layers','s14')}Organisez votre page : déplacez, élargissez ou masquez chaque bloc</span><span style="flex:1"></span><button type="button" class="btn sm pri dash-edit" id="dash-edit">${P.icon('layers','s14')}Personnaliser ma journée</button>`}
    </div>
    <div class="dash ${edit?'edit':''}" role="list">${S.items.map(it => { const b = byId(it.id); return `<div class="dash-it" role="listitem" data-b="${it.id}" aria-label="${b.t}">
      ${edit ? `<div class="dash-tools"><button type="button" class="dash-h" aria-label="Déplacer le bloc ${b.t}" data-tip="Glisser pour déplacer">${P.icon('more','s16')}<span>${b.t}</span></button><span style="flex:1"></span><span class="dash-ud"><button type="button" data-mv="-1" aria-label="Monter le bloc" data-tip="Monter">${P.icon('chevron-down','s14')}</button><button type="button" data-mv="1" aria-label="Descendre le bloc" data-tip="Descendre">${P.icon('chevron-down','s14')}</button></span><span class="dash-ws" role="group" aria-label="Largeur">${[1,2,3,4].map(n=>`<button type="button" data-w="${n}" aria-label="${n} colonne${n>1?'s':''}">${n}</button>`).join('')}</span><button type="button" class="dash-x" aria-label="Masquer le bloc ${b.t}" data-tip="Masquer ce bloc">${P.icon('x','s14')}</button></div><span class="dash-rs" aria-hidden="true" data-tip="Étirer pour changer la largeur"></span>` : ''}
      ${!edit ? `<div class="dash-hover"><button type="button" class="dash-hb" data-act="move" aria-label="Déplacer le bloc ${b.t}" data-tip="Déplacer ou élargir">${P.icon('more','s14')}</button><button type="button" class="dash-hb" data-act="hide" aria-label="Masquer le bloc ${b.t}" data-tip="Masquer ce bloc">${P.icon('x','s14')}</button></div>` : ''}
      <div class="dash-c">${b.html}</div></div>`; }).join('')}</div>`;
    grid = host.querySelector('.dash');
    reflow(); requestAnimationFrame(reflow);
    if (opt.after) opt.after();
    bind();
  }

  function colAt(px){ const r = grid.getBoundingClientRect(); const cw = (r.width + GAP) / COLS; return Math.floor((px - r.left) / cw) + 1; }
  function bind(){
    const q = s => host.querySelector(s);
    if (q('#dash-edit')) q('#dash-edit').onclick = () => { edit = P._dashEdit = true; render(); };
    if (!edit) {
      grid.querySelectorAll('.dash-hb').forEach(bt => bt.onclick = ev => { ev.stopPropagation(); const id = bt.closest('.dash-it').dataset.b;
        if (bt.dataset.act === 'hide') { const it = S.items.find(i=>i.id===id); S.items = S.items.filter(i=>i!==it); S.hidden.push(id); render(); save(); P.toast(`Bloc « ${byId(id).t} » masqué : remettez-le via « Personnaliser ma journée » › « Ajouter un bloc »`, () => { S.hidden = S.hidden.filter(h=>h!==id); S.items.push(it); render(); save(); }); return; }
        edit = P._dashEdit = true; render(); const el = grid.querySelector(`[data-b="${id}"]`); if (el) { el.classList.add('dash-new'); el.querySelector('.dash-h').focus(); } });
      return;
    }
    q('#dash-done').onclick = () => { edit = P._dashEdit = false; render(); P.toast('Votre journée est enregistrée : vous la retrouverez à chaque connexion'); };
    q('#dash-reset').onclick = () => { const old = JSON.stringify(S); S = def(); render(); save(); P.toast('Disposition par défaut rétablie', () => { S = JSON.parse(old); render(); save(); }); };
    q('#dash-add').onclick = ev => {
      ev.stopPropagation(); document.querySelectorAll('.dash-menu').forEach(m=>m.remove());
      const m = document.createElement('div'); m.className = 'dash-menu ux-pop';
      m.innerHTML = `<b>Blocs masqués</b>` + S.hidden.map(id => `<button type="button" data-id="${id}">${P.icon('plus','s14')}${byId(id).t}</button>`).join('');
      document.body.appendChild(m); const r = ev.currentTarget.getBoundingClientRect(); m.style.top = (r.bottom+6)+'px'; m.style.left = Math.max(12, r.right-240)+'px';
      m.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { const id = b.dataset.id; S.hidden = S.hidden.filter(h=>h!==id); const d = byId(id); S.items.push({id, x:1, y:0.5, w:d.w||COLS}); m.remove(); render(); save(); const el = grid.querySelector(`[data-b="${id}"]`); el.classList.add('dash-new'); el.scrollIntoView({block:'center', behavior:'smooth'}); });
      setTimeout(() => document.addEventListener('click', function h(e){ if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', h); } }), 0);
    };
    grid.querySelectorAll('.dash-it').forEach(el => {
      const it = S.items.find(i => i.id === el.dataset.b);
      el.querySelector('.dash-x').onclick = () => { S.items = S.items.filter(i=>i!==it); S.hidden.push(it.id); render(); save(); P.toast(`Bloc « ${byId(it.id).t} » masqué : remettez-le avec « Ajouter un bloc »`, () => { S.hidden = S.hidden.filter(h=>h!==it.id); S.items.push(it); render(); save(); }); };
      el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { it.w = +b.dataset.w; it.x = Math.min(it.x, COLS-it.w+1); reflow(); save(); });
      /* Déplacement. Deux gestes, une seule poignée :
         - lâcher au CENTRE d'un autre bloc  → les deux blocs s'échangent (place et largeur) ;
         - lâcher ailleurs dans la grille     → le bloc s'insère là, les autres se décalent. */
      el.querySelector('.dash-h').onpointerdown = ev => {
        ev.preventDefault(); const r = el.getBoundingClientRect();
        const snap = S.items.map(i => ({id:i.id, x:i.x, y:i.y, w:i.w}));
        const restore = () => snap.forEach(s0 => { const o = S.items.find(i=>i.id===s0.id); Object.assign(o, {x:s0.x, y:s0.y, w:s0.w}); });
        const offC = colAt(ev.clientX) - it.x, offY = ev.clientY - r.top; el.classList.add('dragging'); grid.classList.add('dragging');
        const ghost = document.createElement('div'); ghost.className = 'dash-ghost'; ghost.innerHTML = `${P.icon('more','s14')}<span>${byId(it.id).t}</span><em></em>`; document.body.appendChild(ghost);
        let target = null, drop = null;
        const ph = document.createElement('div'); ph.className = 'dash-ph'; grid.appendChild(ph);
        const setTarget = tg => { if (tg === target) return; if (target) target.classList.remove('swap-target'); target = tg; if (target) target.classList.add('swap-target');
          ghost.querySelector('em').textContent = target ? `⇄ échanger avec « ${byId(target.dataset.b).t} »` : '↳ insérer ici'; ghost.classList.toggle('swap', !!target); };
        const mv = e => {
          ghost.style.left = (e.clientX + 14) + 'px'; ghost.style.top = (e.clientY + 14) + 'px';
          const over = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.dash-it')).find(n => n && n !== el && grid.contains(n));
          let swap = null;
          if (over) { const b = over.getBoundingClientRect(); const cx = (e.clientX - b.left) / b.width, cy = (e.clientY - b.top) / b.height; if (cx > .15 && cx < .85 && cy > .12 && cy < .88) swap = over; }
          setTarget(swap);
          if (swap) { ph.style.display = 'none'; drop = null; }
          else {
            const x = Math.max(1, Math.min(COLS-it.w+1, colAt(e.clientX) - offC)); const y = Math.max(1, Math.round((e.clientY - offY - grid.getBoundingClientRect().top) / U) + 1);
            drop = {x, y}; ph.style.display = 'block'; ph.style.gridColumn = `${x} / span ${it.w}`; ph.style.gridRow = `${y} / span ${it.h}`;
          }
          if (e.clientY < 90) scrollBy(0, -12); else if (e.clientY > innerHeight - 60) scrollBy(0, 12);
        };
        const up = () => {
          removeEventListener('pointermove', mv); removeEventListener('pointerup', up); ghost.remove(); ph.remove();
          el.classList.remove('dragging'); grid.classList.remove('dragging');
          if (target) {
            const o = S.items.find(i => i.id === target.dataset.b); target.classList.remove('swap-target');
            const a = {x:it.x, y:it.y, w:it.w}; it.x = o.x; it.y = o.y; it.w = o.w; o.x = a.x; o.y = a.y; o.w = a.w;
            reflow(); save(); [el, grid.querySelector(`[data-b="${o.id}"]`)].forEach(n => { n.classList.remove('dash-new'); void n.offsetWidth; n.classList.add('dash-new'); });
            P.toast(`« ${byId(it.id).t} » et « ${byId(o.id).t} » échangés`, () => { restore(); reflow(); save(); });
          } else if (drop && (drop.x !== it.x || Math.abs(drop.y - it.y) >= 2)) {
            it.x = drop.x; it.y = drop.y - 0.5; reflow(); save();
            P.toast(`« ${byId(it.id).t} » déplacé`, () => { restore(); reflow(); save(); });
          } else reflow();
        };
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      };
      /* Étirement du bord droit : 1 à 4 colonnes */
      el.querySelector('.dash-rs').onpointerdown = ev => {
        ev.preventDefault(); el.classList.add('resizing');
        const mv = e => { const w = Math.max(1, Math.min(COLS - it.x + 1, colAt(e.clientX) - it.x + 1)); if (w !== it.w) { it.w = w; reflow(); } };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); el.classList.remove('resizing'); reflow(); save(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      };
      /* Monter / descendre dans l'ordre de lecture (utile aussi en affichage étroit) */
      el.querySelectorAll('[data-mv]').forEach(bt => bt.onclick = () => {
        const order = S.items.slice().sort((a,b)=>a.y-b.y||a.x-b.x); const k = order.indexOf(it), j = k + (+bt.dataset.mv);
        if (j < 0 || j >= order.length) return; const o = order[j];
        const a = {x:it.x, y:it.y}; it.x = o.x; it.y = o.y + (+bt.dataset.mv > 0 ? 0.5 : -0.5); o.x = a.x; o.y = a.y;
        layout(); apply(); save(); bt.focus(); });
      /* Clavier : flèches pour déplacer quand la poignée a le focus */
      el.querySelector('.dash-h').onkeydown = e => { const k = e.key; if (!/Arrow/.test(k)) return; e.preventDefault();
        if (k==='ArrowLeft') it.x = Math.max(1, it.x-1); if (k==='ArrowRight') it.x = Math.min(COLS-it.w+1, it.x+1);
        if (k==='ArrowUp') { const prev = S.items.filter(o=>o!==it && o.y < it.y).sort((a,b)=>b.y-a.y)[0]; if (prev) it.y = prev.y - 0.5; }
        if (k==='ArrowDown') { const next = S.items.filter(o=>o!==it && o.y > it.y).sort((a,b)=>a.y-b.y)[0]; if (next) it.y = next.y + next.h + 0.5; }
        layout(); apply(); save(); el.querySelector('.dash-h').focus(); };
    });
  }
  render();
  addEventListener('resize', () => { if (grid && grid.isConnected) reflow(); });
};
})();
