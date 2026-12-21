#!/usr/bin/env python3
"""Pulsar — aperçu en une seule page (artifact claude.ai).
Assemble toutes les pages construites (*.html) et les assets dans preview/index.html.
Chaque écran est rendu dans un iframe srcdoc ; la navigation passe par parent.__go(url).
Usage : python3 _build.py && python3 _bundle.py"""
import base64, glob, json, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'preview')
os.makedirs(OUT, exist_ok=True)

def rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()

logos = {f'assets/{n}': 'data:image/png;base64,' + base64.b64encode(open(os.path.join(ROOT, 'assets', n), 'rb').read()).decode()
         for n in ('logo-64.png', 'logo-256.png')}

def patch(src):
    """Adapte le code au rendu en srcdoc : pas de location.search ni de navigation réelle."""
    for k, v in logos.items():
        src = src.replace(k, v)
    src = src.replace('location.search', "(window.__Q||'')")
    src = src.replace('location.pathname', "(window.__F||'')")
    src = re.sub(r"location\.hash(?!\s*=)", "(window.__H||'')", src)
    src = re.sub(r"location\.href\s*=\s*([^;\n]+);", r"parent.__go(\1);", src)
    return src

assets = {}
for p in sorted(glob.glob(os.path.join(ROOT, 'assets', '*.js')) + glob.glob(os.path.join(ROOT, 'assets', '*.css'))):
    rel = 'assets/' + os.path.basename(p)
    assets[rel] = patch(rd(rel))

pages = {}
for p in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
    name = os.path.basename(p)
    if name.startswith('_'):
        continue
    pages[name] = patch(rd(name))

data = json.dumps({'assets': assets, 'pages': pages}, ensure_ascii=False).replace('</', '<\\/')

html = '''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pulsar · maquette V2 (aperçu)</title>
<style>html,body{margin:0;height:100%;background:#F4F7F6}iframe{border:0;width:100%;height:100%;display:block}</style>
</head><body>
<iframe id="v" title="Maquette Pulsar"></iframe>
<script type="application/json" id="d">''' + data + '''</script>
<script>
(function(){
const D = JSON.parse(document.getElementById('d').textContent);
const fr = document.getElementById('v');
const inline = html => html
  .replace(/<link[^>]+href="(assets\\/[^"]+\\.css)"[^>]*>/g, (m, p) => D.assets[p] ? '<style>' + D.assets[p] + '</style>' : '')
  .replace(/<link[^>]+rel="icon"[^>]*>/g, '')
  .replace(/<script src="(assets\\/[^"]+\\.js)"><\\/script>/g, (m, p) => D.assets[p] ? '<script>' + D.assets[p].replace(/<\\/script/gi, '<\\\\/script') + '<\\/script>' : '');
let cur = '';
window.__open = function(url){ const f = String(url).split('?')[0].split('#')[0].replace(/\\.html$/, ''); try { const w = window.open(location.href.split('#')[0] + '#' + f, '_blank'); if (!w) __go(url); } catch(e) { __go(url); } };
window.__go = function(url){
  url = String(url || '');
  if (/^(https?:|mailto:|tel:)/.test(url)) { window.open(url, '_blank'); return; }
  const h = url.split('#'), q = h[0].split('?');
  let file = q[0].split('/').pop() || 'accueil.html';
  if (!D.pages[file]) file = 'accueil.html';
  const pre = '<script>window.__Q=' + JSON.stringify(q[1] ? '?' + q[1] : '') + ';window.__H=' + JSON.stringify(h[1] ? '#' + h[1] : '') + ';window.__F=' + JSON.stringify(file) + ';' +
    'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||e.defaultPrevented)return;var u=a.getAttribute("href");if(!u||u[0]==="#"||/^(javascript:)/.test(u))return;if(/^(https?:|mailto:|tel:)/.test(u)){if(!a.target){e.preventDefault();parent.__go(u);}return;}if(/\\\\.html/.test(u)){e.preventDefault();if(a.target==="_blank"){parent.__open(u);return;}if(a.closest(".side a.nav-item, .crumbs a, .bottom-nav a")&&!/[?&]etat=/.test(u))u+=(u.indexOf("?")<0?"?":"&")+"reset=1";if(window.PULSAR&&PULSAR.nav&&!a.closest(".crumbs-x"))PULSAR.nav(u);else parent.__go(u);}},true);<\\/script>';
  let page = inline(D.pages[file]);
  page = page.replace(/<head>/i, '<head>' + pre);
  cur = file;
  fr.srcdoc = page;
  try { const tag = file.replace(/\\.html$/, ''); if (location.hash.slice(1) !== tag) history.replaceState(null, '', '#' + tag); } catch(e) {}
  document.title = 'Pulsar · ' + file.replace(/\\.html$/, '');
};
const start = () => { const t = location.hash.slice(1); __go(t && D.pages[t + '.html'] ? t + '.html' : 'accueil.html'); };
window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t + '.html' !== cur && D.pages[t + '.html']) __go(t + '.html'); });
start();
})();
</script>
</body></html>'''
with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(html)
print('preview/index.html', round(len(html.encode()) / 1024), 'Ko,', len(pages), 'pages,', len(assets), 'assets')
