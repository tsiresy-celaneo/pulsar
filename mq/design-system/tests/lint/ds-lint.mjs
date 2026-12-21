// Contrôle de conformité au Design System Pulsar (statique).
// Règles bloquantes : toute violation au-delà de la référence enregistrée (baseline.json) fait échouer (code 1).
// Règles en avertissement : signalées sans échec. Mettre à jour la référence : node tests/lint/ds-lint.mjs --baseline
import fs from 'fs'; import path from 'path'; import url from 'url';
const DS = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const APP = path.resolve(DS, '..');
const read = p => fs.readFileSync(p, 'utf8');
const tokens = read(path.join(APP, 'assets/tokens.css'));
const scale = (re) => new Set([...tokens.matchAll(re)].map(m => m[1]));
const FS = scale(/--fs-[a-z0-9]+:\s*([0-9.]+px)/g), RAD = new Set([...scale(/--r-[a-z]+:\s*([0-9.]+px)/g), '999px', '50%', '0']);
const Z = scale(/--z-[a-z-]+:\s*(\d+)/g);
const reg = JSON.parse(read(path.join(DS, '_data/registry.json'))).components;
const RULES = {
  'DS01-couleur-en-dur': { level: 'bloquant', desc: 'Couleur hexadécimale en dur hors tokens.css' },
  'DS02-rgba-en-dur': { level: 'avertissement', desc: 'Couleur rgba en dur hors tokens.css' },
  'DS03-taille-police-hors-echelle': { level: 'bloquant', desc: 'font-size hors échelle --fs-*' },
  'DS04-rayon-hors-echelle': { level: 'avertissement', desc: 'border-radius hors échelle --r-*' },
  'DS05-z-index-hors-echelle': { level: 'bloquant', desc: 'z-index littéral hors échelle --z-*' },
  'DS06-style-en-ligne': { level: 'avertissement', desc: 'attribut style dans un gabarit d’écran (DEC-12)' },
  'DS07-style-local': { level: 'bloquant', desc: 'bloc <style> dans un écran hors exceptions EX-01' },
  'DS08-important': { level: 'avertissement', desc: '!important' },
  'DS09-select-natif-long': { level: 'bloquant', desc: '<select> marqué data-cbx (exclu de l’autocomplétion) hors exemples interdits' },
  'DS10-bouton-div': { level: 'bloquant', desc: '<div onclick> ou <span onclick> (utiliser un bouton ou un lien)' },
};
const EX01 = new Set(['e-01-connexion.html', 'e-30-mon-cra.html', 'e-71-onboarding.html', 'e-81-portail-freelance.html', 'e-82-portail-partenaire.html', 'e-83-lien-candidat.html', 'e-101-organigramme.html', 'accueil.html', 'design-system.html', 'recette.html', 'ds-catalogue.html']);
const OUTIL = /\.(mq|rec|spec|ix|rc|dc|ds)[\w-]*|#mqbar|--mq-|--spec/;
const hits = []; const add = (rule, file, line, ex) => hits.push({ rule, file, line, ex: ex.slice(0, 120) });
// 1. Feuille de composants
const css = read(path.join(APP, 'assets/components.css')).split('\n');
css.forEach((l, i) => {
  if (OUTIL.test(l)) return;
  for (const m of l.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) if (!/url\(/.test(l)) add('DS01-couleur-en-dur', 'assets/components.css', i + 1, l.trim());
  for (const m of l.matchAll(/rgba?\([^)]*\)/g)) add('DS02-rgba-en-dur', 'assets/components.css', i + 1, m[0]);
  for (const m of l.matchAll(/font-size:\s*([0-9.]+px)/g)) if (!FS.has(m[1])) add('DS03-taille-police-hors-echelle', 'assets/components.css', i + 1, m[0]);
  for (const m of l.matchAll(/border-radius:\s*([0-9.]+px)(?=[;}])/g)) if (!RAD.has(m[1])) add('DS04-rayon-hors-echelle', 'assets/components.css', i + 1, m[0]);
  for (const m of l.matchAll(/z-index:\s*(\d+)/g)) if (!Z.has(m[1]) && +m[1] > 9) add('DS05-z-index-hors-echelle', 'assets/components.css', i + 1, m[0]);
  if (l.includes('!important')) add('DS08-important', 'assets/components.css', i + 1, l.trim());
});
// 2. Gabarits d'écran et kit
const srcs = fs.readdirSync(path.join(APP, '_src')).filter(f => f.endsWith('.html')).map(f => ['_src/' + f, read(path.join(APP, '_src', f))]);
srcs.push(['assets/kit.js', read(path.join(APP, 'assets/kit.js'))]);
for (const [f, t] of srcs) {
  const base = path.basename(f);
  if (/<style>/.test(t) && !EX01.has(base)) add('DS07-style-local', f, 0, '<style>');
  const lines = t.split('\n');
  lines.forEach((l, i) => {
    const n = (l.match(/style="/g) || []).length; for (let k = 0; k < n; k++) add('DS06-style-en-ligne', f, i + 1, l.trim());
    if (/<(div|span)[^>]*\sonclick=/.test(l)) add('DS10-bouton-div', f, i + 1, l.trim());
    if (/data-cbx="1"/.test(l) && base !== 'ds-catalogue.html') add('DS09-select-natif-long', f, i + 1, l.trim());
    if (!EX01.has(base)) for (const m of l.matchAll(/style="[^"]*?(#[0-9a-fA-F]{3,6})\b/g)) add('DS01-couleur-en-dur', f, i + 1, m[0]);
  });
}
// 3. Synthèse et comparaison à la référence
const count = {}; hits.forEach(h => { const k = h.rule + '|' + h.file; count[k] = (count[k] || 0) + 1; });
const basePath = path.join(DS, 'tests/lint/baseline.json');
if (process.argv.includes('--baseline')) { fs.writeFileSync(basePath, JSON.stringify(count, null, 1)); console.log('Référence enregistrée :', Object.keys(count).length, 'couples règle/fichier'); process.exit(0); }
const base = fs.existsSync(basePath) ? JSON.parse(read(basePath)) : {};
const regressions = Object.entries(count).filter(([k, n]) => RULES[k.split('|')[0]].level === 'bloquant' && n > (base[k] || 0)).map(([k, n]) => ({ k, n, base: base[k] || 0 }));
const byRule = {}; hits.forEach(h => byRule[h.rule] = (byRule[h.rule] || 0) + 1);
const out = { date: new Date().toISOString(), totals: byRule, regressions, files: count };
fs.mkdirSync(path.join(DS, 'tests/results'), { recursive: true });
fs.writeFileSync(path.join(DS, 'tests/results/lint.json'), JSON.stringify(out, null, 1));
let md = `# Résultat du lint Design System\n\n${new Date().toLocaleString('fr-FR')}\n\n| Règle | Niveau | Description | Occurrences |\n|---|---|---|---|\n`;
for (const [r, d] of Object.entries(RULES)) md += `| ${r} | ${d.level} | ${d.desc} | ${byRule[r] || 0} |\n`;
md += `\n**Régressions bloquantes par rapport à la référence : ${regressions.length}**\n` + regressions.map(r => `- ${r.k} : ${r.n} (référence ${r.base})`).join('\n') + '\n';
fs.writeFileSync(path.join(DS, 'tests/results/lint.md'), md);
console.log(md);
process.exit(regressions.length ? 1 : 0);
