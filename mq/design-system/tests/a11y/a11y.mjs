// Accessibilité : axe-core (WCAG 2.0/2.1/2.2 A et AA) sur le catalogue et sur l'état par défaut de chaque écran.
// Bloquant : toute violation « critical » sur le catalogue. Les violations des écrans sont consignées (référence d'audit).
import fs from 'fs'; import path from 'path'; import url from 'url'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const DS = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..'); const APP = path.resolve(DS, '..');
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const only = process.argv.includes('--catalogue');
const pages = [['ds-catalogue.html', 'SA']];
if (!only) for (const f of fs.readdirSync(APP).filter(f => /^e-\d+[a-z]?-.*\.html$/.test(f)).sort()) {
  const t = fs.readFileSync(path.join(APP, f), 'utf8'); const r = (t.match(/roles:\[([^\]]*)\]/) || [, "'SA'"])[1].replace(/'/g, '').split(',');
  pages.push([f, r.includes('SA') ? 'SA' : r[0]]);
}
const b = await chromium.launch(); const out = [];
for (const [f, role] of pages) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route(/fonts\./, r => r.abort());
  const pg = await ctx.newPage(); await pg.goto('file://' + path.join(APP, f) + '?role=' + role); await pg.waitForTimeout(400);
  await pg.addScriptTag({ content: axe });
  const v = await pg.evaluate(async () => (await axe.run({ include: [['body']], exclude: [['#mqbar'], ['#rec'], ['.dc-ex.bad']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, ex: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
  out.push({ file: f, role, v }); await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DS, 'tests/results'), { recursive: true });
fs.writeFileSync(path.join(DS, 'tests/results/a11y.json'), JSON.stringify({ date: new Date().toISOString(), pages: out }, null, 1));
const cat = out[0]; const crit = cat.v.filter(v => v.impact === 'critical');
const agg = {}; out.forEach(p => p.v.forEach(v => { agg[v.id] = agg[v.id] || { impact: v.impact, pages: 0, nodes: 0 }; agg[v.id].pages++; agg[v.id].nodes += v.n; }));
console.log('Pages auditées :', out.length); console.table(agg);
console.log('Catalogue — violations :', cat.v.map(v => `${v.id} (${v.impact}, ${v.n})`).join(', ') || 'aucune');
process.exit(crit.length ? 1 : 0);
