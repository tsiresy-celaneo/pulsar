/* Pulsar V2 · Mise à jour du profil par le candidat via le lien sécurisé : indicateur 8 jours glissants, filtre CVthèque (D271, 26/11) */
(function(){
const P = window.PULSAR;
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const D = s => new Date(s + 'T12:00:00'), iso = d => d.toISOString().slice(0, 10), add = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const fr = s => D(s).toLocaleDateString('fr-FR', {day:'numeric', month:'long', year:'numeric'});
P.MAJ_J = 8;
P.MAJ = () => { if (!P.state.maj) { const C = (P.CANDIDATS || []).filter(c => c.st !== 'À vérifier'), m = {}; [0, 1, 3, 6, 9, 15, 24].forEach((ago, i) => { const c = C[[1, 4, 7, 2, 11, 13, 16][i]]; if (c) m[c.id] = add(P.TODAY, -ago); }); P.state.maj = m; } return P.state.maj; };
P.majOf = cid => P.MAJ()[cid] || null;
P.majAgo = s => Math.round((D(P.TODAY) - D(s)) / 864e5);
P.majRecent = cid => { const s = P.majOf(cid); return !!s && P.majAgo(s) < P.MAJ_J; };
P.majDone = cid => { P.MAJ()[cid] = P.TODAY; P.saveState && P.saveState(); };
const agoTxt = n => n === 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`;
P.majBadge = c => { if (!P.majRecent(c.id)) return ''; const s = P.majOf(c.id), n = P.majAgo(s), left = P.MAJ_J - n;
  return `<span class="maj-b nofmt" tabindex="0" data-spec="maj-indicateur" aria-label="Profil mis à jour par le candidat ${agoTxt(n)}" data-tip-cls="tip-etr" data-tip="${esc(`<span class="etr-tip"><span class="etr-tip-h maj-tip-h">${P.icon('refresh','s16')}<b>Profil mis à jour par le candidat</b></span><span class="etr-tip-p">Le <b>${fr(s)}</b>, via le lien sécurisé.</span><span class="etr-tip-s">Indicateur affiché ${P.MAJ_J} jours glissants : encore ${left} jour${left > 1 ? 's' : ''}.</span></span>`)}">${P.icon('refresh','s14')}Mis à jour ${agoTxt(n)}</span>`; };
/* CVthèque : critère « Mise à jour par le candidat » */
const st = () => P.state.cvMaj || (P.state.cvMaj = {m:'all', d0:'', d1:''});
P.majOk = c => { const f = st(); if (f.m === 'all') return true; const s = P.majOf(c.id); if (!s) return false; if (f.m === '8j') return P.majAgo(s) < P.MAJ_J; return (!f.d0 || s >= f.d0) && (!f.d1 || s <= f.d1); };
P.majSet = (k, v) => { st()[k] = v; P.saveState && P.saveState(); P.apply(); };
P.majCrit = () => { const f = st(), n8 = (P.CANDIDATS || []).filter(c => P.majRecent(c.id)).length;
  return `<div class="crt-crit" data-spec="maj-filtre"><span class="lbl" style="margin:0">Mise à jour par le candidat</span><span class="tf-mode" role="radiogroup" aria-label="Mise à jour par le candidat">${[['all','Indifférent'],['8j',`${P.MAJ_J} derniers jours (${n8})`],['per','Période']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${f.m === k}" class="${f.m === k ? 'on' : ''}" onclick="PULSAR.majSet('m','${k}')">${l}</button>`).join('')}</span>${f.m === 'per' ? `<span class="cvr-by"><span>du</span><input type="date" class="ctl" value="${esc(f.d0)}" max="${P.TODAY}" aria-label="Mise à jour depuis le" onchange="PULSAR.majSet('d0',this.value)"><span>au</span><input type="date" class="ctl" value="${esc(f.d1)}" max="${P.TODAY}" aria-label="Mise à jour jusqu’au" onchange="PULSAR.majSet('d1',this.value)"></span>` : ''}<span class="help" style="margin:0">Via le lien sécurisé envoyé au candidat.</span></div>`; };
/* « Tout effacer » vide aussi ce critère et la localisation */
const f0 = P.tfClear; if (f0) P.tfClear = c => { if (!c) { P.state.cvMaj = {m:'all', d0:'', d1:''}; P.state.cvEtr = 'fr'; } f0(c); };
})();
