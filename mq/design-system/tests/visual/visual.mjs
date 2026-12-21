// Non-régression visuelle : capture chaque exemple du catalogue (ds-catalogue.html) et compare à la référence.
// Seuil : 0,5 % de pixels différents par exemple (tolérance anticrénelage pixelmatch 0,1). --update régénère la référence.
import fs from 'fs'; import path from 'path'; import url from 'url'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); const { PNG } = require('pngjs'); const pixelmatch = require('pixelmatch');
const DS = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..'); const APP = path.resolve(DS, '..');
const BASE = path.join(DS, 'tests/visual/baseline'), CUR = path.join(DS, 'tests/results/visual'); fs.mkdirSync(BASE, { recursive: true }); fs.mkdirSync(CUR, { recursive: true });
const update = process.argv.includes('--update'); const THRESH = 0.005;
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await ctx.route(/fonts\./, r => r.abort());
const pg = await ctx.newPage(); await pg.goto('file://' + path.join(APP, 'ds-catalogue.html') + '?role=SA&specs=0'); await pg.waitForTimeout(900);
await pg.addStyleTag({ content: '#mqbar{display:none!important} *{animation:none!important;transition:none!important;caret-color:transparent!important}' });
const items = await pg.$$('.dc-ex'); const res = [];
for (const el of items) {
  const sec = await el.evaluate(e => e.closest('.dc-sec').id + '__' + e.dataset.ex.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase());
  const buf = await el.screenshot(); const f = sec + '.png';
  if (update || !fs.existsSync(path.join(BASE, f))) { fs.writeFileSync(path.join(BASE, f), buf); res.push({ f, status: 'référence créée' }); continue; }
  const a = PNG.sync.read(fs.readFileSync(path.join(BASE, f))), c = PNG.sync.read(buf);
  if (a.width !== c.width || a.height !== c.height) { fs.writeFileSync(path.join(CUR, f), buf); res.push({ f, status: 'ÉCHEC dimensions', diff: 1 }); continue; }
  const d = new PNG({ width: a.width, height: a.height }); const n = pixelmatch(a.data, c.data, d.data, a.width, a.height, { threshold: 0.1 });
  const ratio = n / (a.width * a.height); if (ratio > THRESH) { fs.writeFileSync(path.join(CUR, 'diff-' + f), PNG.sync.write(d)); }
  res.push({ f, status: ratio > THRESH ? 'ÉCHEC' : 'OK', diff: +ratio.toFixed(5) });
}
await b.close();
const fail = res.filter(r => r.status.startsWith('ÉCHEC'));
fs.writeFileSync(path.join(DS, 'tests/results/visual.json'), JSON.stringify({ date: new Date().toISOString(), seuil: THRESH, total: res.length, echecs: fail.length, res }, null, 1));
console.log(`Captures : ${res.length} · échecs : ${fail.length} · références créées : ${res.filter(r => r.status === 'référence créée').length}`);
process.exit(fail.length ? 1 : 0);
