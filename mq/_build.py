#!/usr/bin/env python3
"""Assemble chaque écran : _src/<fichier>.html contient 3 blocs séparés par
<!--@PAGE-->, <!--@BODY-->, <!--@SCRIPT-->. La coque commune est injectée ici."""
import pathlib, re
ROOT = pathlib.Path(__file__).parent
SRC = ROOT / '_src'
HEAD = '''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&display=swap">
<link rel="icon" href="assets/logo-64.png">
<link rel="stylesheet" href="assets/tokens.css">
<link rel="stylesheet" href="assets/components.css">
<script>
{page}
</script>
</head>
<body>
'''
SHELL_OPEN = '''<div class="app" id="app">
<aside class="side" id="side" aria-label="Navigation"></aside>
<div class="main">
<header class="top" id="top"></header>
<div class="content"><div class="layout-doc" id="layout"><div id="page">
'''
SHELL_CLOSE = '''
</div><aside class="docp" id="docp" hidden aria-label="Documentation de la page"></aside></div></div>
</div>
</div>
<nav class="bottom-nav" id="bnav" aria-label="Navigation mobile"></nav>
'''
SCRIPTS = '''<script src="assets/roles.js"></script>
<script src="assets/v2-pre.js"></script>
<script src="assets/data.js"></script>
<script src="assets/data-moi.js"></script>
<script src="assets/data-bo.js"></script>
<script src="assets/specs.js"></script>
<script src="assets/specs-full.js"></script>
<script src="assets/maquette-bar.js"></script>
<script src="assets/shell.js"></script>
<script src="assets/kit.js"></script>
<script src="assets/ux.js"></script>
<script src="assets/dash.js"></script>
<script src="assets/recette-data.js"></script>
<script src="assets/recette.js"></script>
<script>
{script}
</script>
<script src="assets/v2-data.js"></script>
<script src="assets/v2.js"></script>
<script src="assets/v2-screens.js"></script>
<script src="assets/v2-overlays.js"></script>
<script src="assets/v2-aircall.js"></script>
<script src="assets/v2-stats.js"></script>
<script src="assets/v2-readai.js"></script>
<script src="assets/v2-tags.js"></script>
<script src="assets/v2-certs.js"></script>
<script src="assets/v2-etr.js"></script>
<script src="assets/v2-maj.js"></script>
<script src="assets/v2-prep.js"></script>
<script src="assets/v2-postes.js"></script>
<script src="assets/v2-esn.js"></script>
<script src="assets/v2-heb.js"></script>
<script src="assets/v2-besoins.js"></script>
<script src="assets/v2-societes.js"></script>
<script src="assets/v2-stages.js"></script>
<script src="assets/v2-rdv.js"></script>
<script src="assets/v2-statsesn.js"></script>
<script src="assets/v2-agenda.js"></script>
<script src="assets/v2-statsplan.js"></script>
<script src="assets/v2-geo.js"></script>
<script src="assets/v2-gmail.js"></script>
<script src="assets/v2-ux.js"></script>
<script src="assets/v2-finish.js"></script>
<script src="assets/devspec-data.js"></script>
<script src="assets/devspec.js"></script>
</body>
</html>
'''
for f in sorted(SRC.glob('*.html')):
    t = f.read_text(encoding='utf-8')
    page = t.split('<!--@PAGE-->')[1].split('<!--@BODY-->')[0].strip()
    body = t.split('<!--@BODY-->')[1].split('<!--@SCRIPT-->')[0].strip()
    script = t.split('<!--@SCRIPT-->')[1].strip() if '<!--@SCRIPT-->' in t else ''
    title = re.search(r"titre:\s*'([^']+)'", page).group(1) + ' · Pulsar'
    shell = 'shell:false' not in page.replace(' ', '')
    html = HEAD.format(title=title, page=page) + (SHELL_OPEN if shell else '<div id="page">\n') + body + (SHELL_CLOSE if shell else '\n</div>\n') + SCRIPTS.format(script=script)
    (ROOT / f.name).write_text(html, encoding='utf-8')
    print('ok', f.name)
