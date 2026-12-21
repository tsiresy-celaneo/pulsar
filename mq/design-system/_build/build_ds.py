#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Génère le Design System Pulsar v2.0 (documentation, tokens, matrices) à partir :
- du code de la maquette (assets/tokens.css, components.css, kit.js, ux.js…),
- du registre des composants (_data/registry.json) et des fiches (_build/comps.py),
- de l'inventaire automatique (tests/results/inventory/*.jsonl) et de l'audit axe (tests/results/a11y/*.jsonl).
Relancer : python3 design-system/_build/build_ds.py (après tests/inventory/run.sh)."""
import json, re, glob, os, csv, collections, datetime, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # design-system/
APP = os.path.dirname(ROOT)                                          # maquette/
sys.path.insert(0, os.path.join(ROOT, '_build'))
from comps import C
TODAY = '12/11/2026'
W = lambda p, s: (os.makedirs(os.path.dirname(os.path.join(ROOT, p)), exist_ok=True), open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s))
REG = json.load(open(os.path.join(ROOT, '_data/registry.json')))['components']
REGI = {c['id']: c for c in REG}
CI = {c['id']: c for c in C}

# ------------------------------------------------------------------ données d'inventaire
INV = [json.loads(l) for f in sorted(glob.glob(os.path.join(ROOT, 'tests/results/inventory/*.jsonl'))) for l in open(f)]
AXE = [json.loads(l) for f in sorted(glob.glob(os.path.join(ROOT, 'tests/results/a11y/*.jsonl'))) for l in open(f)]
SCR = {}
for f in glob.glob(os.path.join(APP, '_src/*.html')):
    t = open(f, encoding='utf-8').read(); m = re.search(r"id:'([^']+)'", t)
    if not m or m.group(1) in ('INDEX', 'DS', 'RECETTE'): continue
    i = m.group(1); e = re.search(r"etats:\[(.*?)\]\],", t, re.S); r = re.search(r"roles:\[([^\]]*)\]", t)
    SCR[i] = {'file': os.path.basename(f), 'titre': re.search(r"titre:'([^']+)'", t).group(1), 'url': (re.search(r"url:'([^']*)'", t) or [None, ''])[1],
              'roles': r.group(1).replace("'", "") if r else 'tous', 'etats': re.findall(r"\['([a-z0-9-]+)','([^']*)'\]", e.group(1) + ']]') if e else [],
              'local_css': bool(re.search(r'<style>', t)), 'parent': (re.search(r"parent:'([^']+)'", t) or [None, ''])[1]}

# ------------------------------------------------------------------ tokens
tok = open(os.path.join(APP, 'assets/tokens.css'), encoding='utf-8').read()
light_block = tok.split('@media')[0]
dark_block = re.search(r':root\[data-theme="dark"\]\s*\{(.*?)\}', tok, re.S).group(1)
ext_block = tok.split('Compléments Design System Pulsar v2.0')[1] if 'v2.0' in tok else ''
LIGHT = dict(re.findall(r'(--[a-z0-9-]+):\s*([^;]+);', light_block))
DARK = dict(re.findall(r'(--[a-z0-9-]+):\s*([^;]+);', dark_block))
EXT = dict(re.findall(r'(--[a-z0-9-]+):\s*([^;]+);', ext_block))

def hex2rgb(h):
    h = h.strip().lstrip('#'); h = ''.join(c * 2 for c in h) if len(h) == 3 else h[:6]
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def lum(h):
    f = lambda c: c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4
    r, g, b = [f(c) for c in hex2rgb(h)]; return .2126 * r + .7152 * g + .0722 * b
def cr(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb) + .05) / (min(la, lb) + .05)
def val(name, theme=LIGHT):
    v = theme.get(name) or LIGHT.get(name) or EXT.get(name)
    if v and v.startswith('var('): return val(v[4:-1], theme)
    return v

PRIM = {}
for k, v in {**LIGHT}.items():
    if re.match(r'#[0-9A-Fa-f]{3,8}$', v.strip()): PRIM.setdefault(v.strip().upper(), []).append(k)
prim_json = {'color': {}}
for i, (h, names) in enumerate(sorted(PRIM.items())):
    prim_json['color'][names[0].strip('-')] = {'$value': h, '$type': 'color', 'usedBy': names}
dark_prim = {k: v.strip() for k, v in DARK.items() if v.strip().startswith('#')}
prim_json['color-dark'] = {k.strip('-'): {'$value': v, '$type': 'color'} for k, v in dark_prim.items()}
prim_json['dimension'] = {k.strip('-'): {'$value': v.strip(), '$type': 'dimension'} for k, v in EXT.items() if re.match(r'--(sp|r|fs|ctl|btn|target|gap)-?', k)}
prim_json['radius'] = {k.strip('-'): {'$value': v.strip(), '$type': 'dimension'} for k, v in LIGHT.items() if k.startswith('--r-')}
prim_json['zIndex'] = {k.strip('-'): {'$value': int(v), '$type': 'number'} for k, v in EXT.items() if k.startswith('--z-')}
prim_json['duration'] = {k.strip('-'): {'$value': v.strip(), '$type': 'duration'} for k, v in EXT.items() if k.startswith('--dur-')}
prim_json['fontFamily'] = {'font': {'$value': LIGHT['--font'], '$type': 'fontFamily'}, 'mono': {'$value': LIGHT['--mono'], '$type': 'fontFamily'}}
prim_json['fontWeight'] = {k.strip('-'): {'$value': int(v), '$type': 'fontWeight'} for k, v in EXT.items() if k.startswith('--fw-')}
prim_json['shadow'] = {k.strip('-'): {'$value': v.strip(), '$type': 'shadow'} for k, v in LIGHT.items() if k.startswith('--shadow')}
W('tokens/primitives/primitives.json', json.dumps(prim_json, ensure_ascii=False, indent=1))

SEM_GROUPS = [
 ('Marque et actions', ['--green', '--green-ink', '--green-deep', '--on-green', '--green-hover', '--mint', '--mint-2']),
 ('Surfaces et fonds', ['--ground', '--surface', '--surface-2', '--surface-3', '--scrim']),
 ('Texte', ['--ink', '--ink-2', '--ink-3', '--muted']),
 ('Bordures et séparateurs', ['--line', '--line-2']),
 ('Menu latéral', ['--side', '--side-2', '--side-text']),
 ('Tons sémantiques (fond / encre)', [f'--{t}{s}' for t in ['sky', 'amber', 'violet', 'coral', 'teal', 'slate', 'yellow', 'red', 'orange'] for s in ['', '-ink']]),
 ('Données (graphiques)', ['--ch1', '--ch2', '--ch3', '--ch4', '--ch5', '--ch6', '--pv1', '--pv2', '--pv3', '--cv1', '--cv2', '--cv3']),
 ('Focus', ['--focus-ring', '--focus-offset']),
 ('Outils de maquette (hors produit)', ['--mq-bg', '--mq-fg', '--mq-accent', '--spec', '--spec-bg', '--spec-ink'])]
ROLE_OF = {'--green': 'action principale, état actif, accent, focus', '--green-ink': 'liens, texte sur menthe, eyebrow', '--green-deep': 'texte d’accent foncé', '--on-green': 'texte sur bouton primaire',
 '--green-hover': 'survol du bouton primaire', '--mint': 'fond doux (bouton soft, illustration, sélection)', '--mint-2': 'fond du ton vert, sélection forte',
 '--ground': 'fond d’application', '--surface': 'cartes, champs, modales', '--surface-2': 'en-têtes de tableau, survols', '--surface-3': 'étiquettes, rails de progression', '--scrim': 'voile des modales',
 '--ink': 'texte principal, fonds sombres (bouton dark, toast, infobulle)', '--ink-2': 'texte secondaire fort', '--ink-3': 'texte tertiaire (alias de --muted)', '--muted': 'texte atténué, libellés',
 '--line': 'bordures de cartes et séparateurs', '--line-2': 'bordures de contrôles et de boutons ghost', '--side': 'fond du menu', '--side-2': 'survol du menu', '--side-text': 'texte du menu',
 '--focus-ring': 'anneau de focus', '--focus-offset': 'décalage du focus'}
sem = {'light': {}, 'dark': {}}
for g, names in SEM_GROUPS:
    for n in names:
        sem['light'][n.strip('-')] = {'$value': val(n) or '', 'group': g, 'role': ROLE_OF.get(n, '')}
        if n in DARK: sem['dark'][n.strip('-')] = {'$value': DARK[n].strip(), 'group': g}
W('tokens/semantic/semantic.json', json.dumps(sem, ensure_ascii=False, indent=1))

COMP_TOK = {
 'button': {'radius': 'var(--r-pill)', 'padding': '9px 16px', 'padding-sm': '6px 11px', 'font-size': '13px', 'font-size-sm': '12px', 'font-weight': '700', 'gap': '7px', 'icon-size': '16px', 'icon-only-size': 'var(--btn-icon)', 'icon-only-radius': 'var(--r-sm)', 'disabled-opacity': '.45',
            'pri-bg': 'var(--green)', 'pri-fg': 'var(--on-green)', 'pri-bg-hover': 'var(--green-hover)', 'pri-shadow': 'var(--shadow-pri)', 'dark-bg': 'var(--ink)', 'dark-fg': 'var(--surface)', 'ghost-bg': 'var(--surface)', 'ghost-border': 'var(--line-2)', 'ghost-bg-hover': 'var(--surface-2)',
            'soft-bg': 'var(--mint)', 'soft-fg': 'var(--green-ink)', 'soft-bg-hover': 'var(--mint-2)', 'danger-bg': 'var(--coral)', 'danger-fg': 'var(--coral-ink)', 'link-fg': 'var(--green-ink)', 'transition': 'background var(--dur-base), box-shadow var(--dur-base), transform var(--dur-base)'},
 'control': {'min-height': 'var(--ctl-h)', 'radius': 'var(--r-ctl)', 'border': '1px solid var(--line-2)', 'padding': '9px 12px', 'font-size': 'var(--fs-md2)', 'focus-outline': '2px solid var(--green)', 'focus-offset': '1px', 'error-border': 'var(--coral-ink)', 'error-bg': 'var(--coral)'},
 'field': {'gap': '6px', 'margin-bottom': 'var(--gap-form)', 'label-size': 'var(--fs-xs)', 'label-weight': '800', 'label-spacing': 'var(--ls-caps)', 'label-color': 'var(--muted)', 'required-color': 'var(--coral-ink)', 'help-size': 'var(--fs-sm)', 'error-size': 'var(--fs-sm)', 'error-weight': '600'},
 'card': {'bg': 'var(--surface)', 'border': '1px solid var(--line)', 'radius': 'var(--r-lg)', 'shadow': 'var(--shadow)', 'header-padding': '18px 20px 12px', 'body-padding': '4px 20px 20px', 'title-size': 'var(--fs-lg)', 'icon-tile': '36px', 'icon-tile-radius': 'var(--r-tile)'},
 'kpi': {'padding': '12px 16px', 'padding-compact': '10px 14px', 'label-size': 'var(--fs-xs)', 'value-size': 'var(--fs-kpi)', 'value-size-compact': 'var(--fs-kpi-compact)', 'min-width': '170px', 'hover-lift': '-2px'},
 'table': {'container-radius': 'var(--r-ctl)', 'head-bg': 'var(--surface-2)', 'head-size': 'var(--fs-xs)', 'cell-padding': '10px 12px', 'row-hover': 'var(--surface-2)', 'cell-valign': 'top', 'page-sizes': '10 | 25 | 50'},
 'pill': {'radius': 'var(--r-pill)', 'padding': '3px 10px 3px 8px', 'font-size': 'var(--fs-sm)', 'dot': '6px'},
 'tag': {'radius': 'var(--r-tag)', 'padding': '2px 8px', 'font-size': 'var(--fs-xs2)', 'bg': 'var(--surface-3)', 'fg': 'var(--ink-2)'},
 'chip': {'radius': 'var(--r-pill)', 'padding': '6px 12px', 'font-size': 'var(--fs-sm2)', 'on-bg': 'var(--ink)', 'on-fg': 'var(--surface)', 'count-on': 'var(--green)'},
 'banner': {'radius': 'var(--r-md)', 'padding': '12px 14px 12px 16px', 'margin-after-card': '16px'},
 'modal': {'width': '680px', 'max-height': '80vh', 'radius': 'var(--r-lg)', 'scrim': 'var(--scrim)', 'z': 'var(--z-modal)'},
 'drawer': {'width': '440px', 'z': 'var(--z-drawer)'},
 'toast': {'radius': 'var(--r-md)', 'bg': 'var(--ink)', 'max-width': '420px', 'z': 'var(--z-toast)'},
 'tooltip': {'radius': 'var(--r-ctl)', 'bg': 'var(--ink)', 'max-width': '320px', 'z': 'var(--z-tooltip)'},
 'combobox': {'list-max-height': '280px', 'list-min-width': '200px', 'list-max-width': '360px', 'filter-min-chars': '3', 'z': 'var(--z-listbox)'},
 'dashboard': {'columns': '4', 'grid-unit': '8px', 'block-gap': 'var(--gap-blocks)'},
 'avatar': {'size': '30px', 'size-lg': '40px', 'font-size': '12px'},
 'due': {'r': 'var(--red) / var(--red-ink)', 'o': 'var(--orange) / var(--orange-ink)', 'y': 'var(--yellow) / var(--yellow-ink)', 'g': 'var(--mint-2) / var(--green-ink)', 'n': 'var(--slate) / var(--muted)'},
}
W('tokens/components/components.json', json.dumps(COMP_TOK, ensure_ascii=False, indent=1))

# Contrastes des couples utilisés
PAIRS = [('--ink', '--surface'), ('--ink-2', '--surface'), ('--muted', '--surface'), ('--muted', '--ground'), ('--muted', '--surface-2'), ('--on-green', '--green'), ('--surface', '--ink'),
         ('--green-ink', '--mint'), ('--green-ink', '--mint-2'), ('--green-ink', '--surface'), ('--side-text', '--side')] + [(f'--{t}-ink', f'--{t}') for t in ['sky', 'amber', 'violet', 'coral', 'teal', 'slate', 'yellow', 'red', 'orange']] + [('--coral-ink', '--surface')]
def contrast_table(theme, tname):
    rows = []
    for a, b in PAIRS:
        fa, fb = val(a, theme), val(b, theme)
        if not fa or not fb or not fa.startswith('#') or not fb.startswith('#'): continue
        c = cr(fa, fb); rows.append(f"| `{a}` sur `{b}` | {fa} / {fb} | {c:.2f}:1 | {'✅ AA' if c >= 4.5 else ('⚠️ AA grand texte seulement' if c >= 3 else '❌')} |")
    return f"\n### Thème {tname}\n\n| Couple | Valeurs | Contraste | WCAG 2.2 AA texte |\n|---|---|---|---|\n" + '\n'.join(rows) + '\n'
side_foot = cr('#5D6B79', '#0A1017')

# ------------------------------------------------------------------ inventaire : agrégats
rows = INV
use = collections.Counter(); scr_by = collections.defaultdict(set); mods = collections.defaultdict(collections.Counter)
cls = collections.Counter(); inline = 0; inline_props = collections.Counter(); inline_hex = 0
comp_vals = collections.defaultdict(collections.Counter)
by_screen = collections.defaultdict(lambda: {'comps': collections.Counter(), 'mods': collections.defaultdict(collections.Counter), 'etats': set(), 'roles': set(), 'mob_ov': None, 'inline': 0, 'renders': 0})
for r in rows:
    j = r['job']; s = by_screen[j['id']]; s['renders'] += 1; s['inline'] += r['inline']
    if j['mob']: s['mob_ov'] = r['ov']
    else: s['etats'].add(j['etat']); s['roles'].add(j['role'])
    for k, v in r['comps'].items():
        use[k] += v['n']; scr_by[k].add(j['id']); s['comps'][k] += v['n']
        for m, n in v['m'].items(): mods[k][m] += n; s['mods'][k][m] += n
    cls.update(r['classes']); inline += r['inline']; inline_props.update(r['inlineProps']); inline_hex += r['inlineHex']
    for k, d in r['comp'].items(): comp_vals[k].update(d)
known = set(); [known.update(c['classes']) for c in REG]
UTIL = {'muted', 'mono', 'num', 'nw', 'grid', 'g2', 'g3', 'g4', 'span2', 'span-all', 'sr', 'sr-only', 'hide-mob', 'mob-only', 'mob-block', 'block', 'lg', 'r', 'ico', 'violet', 'sky', 'amber', 'teal', 'coral', 'green', 'slate', 'g', 'o', 'y', 'n', 'l', 'on', 'done', 'cur', 'arrow', 'act', 'sel', 'out', 'off', 'ok', 'ko', 'vam', 'ux-sort', 'ux-save', 'tsel', 'ct-x', 'ct-area', 'ct-line', 'sp-last', 'can-l', 'can-r', 'legend', 'v1', 'ph3', 'al-act', 'al-sep', 'ok-msg', 'msg', 'bubble', 'me', 'sr-item', 'sr-group', 'ai', 'ai-mark', 'why', 'suggest', 'src-list', 'empty-d', 'readonly', 'ux-none', 'has', 'gt-a', 'gt-t', 'gt-y', 'today', 'abs', 'prog'}
LOCAL = {'TPL-AUTH': ['auth', 'auth-art', 'auth-card', 'auth-facts', 'auth-form', 'codes', 'pulse-line', 'pw-rules'], 'TPL-ONBOARDING': ['onb', 'onb-top', 'onb-body', 'onb-card', 'onb-foot', 'vsteps', 'mob-prog', 'reader', 'toc', 'confetti', 'drop', 'f2'],
         'TPL-PORTAL': ['pt-top', 'pt-body', 'fd', 'cn'], 'MT-CRA-CALENDAR': ['cal', 'day', 'dv', 'dn', 'ro', 'wk-nav', 'attest', 'ast-tag', 'cond', 'yn', 'q', 'todo', 'h', 'w', 'x', 'dl', 'oper'], 'MT-ORGCHART': ['org', 'ocard', 'top-node']}
for k, v in LOCAL.items(): known.update(v)
unclassified = [(c, n) for c, n in cls.most_common() if c not in known and c not in UTIL]

# ------------------------------------------------------------------ axe
axe_rule = collections.Counter(); axe_pages = collections.defaultdict(set); axe_nodes = collections.Counter(); axe_help = {}; axe_imp = {}; axe_ex = {}
for a in AXE:
    for v in a['v']:
        axe_rule[v['id']] += 1; axe_pages[v['id']].add(a['id']); axe_nodes[v['id']] += v['n']; axe_help[v['id']] = v['help']; axe_imp[v['id']] = v['impact']; axe_ex[v['id']] = v['ex']

# ------------------------------------------------------------------ DÉCISIONS, EXCEPTIONS, NORMALISATIONS
DEC = [
 ('DEC-01', 'Contraste insuffisant de --muted et du pied de menu', 'critique',
  'Mesures : --muted #6B7A8B sur --surface 4,39:1, sur --ground 3,76:1, sur --surface-2 4,10:1 ; #5D6B79 sur --side ' + f'{side_foot:.2f}:1 ; --orange-ink sur --orange 4,26:1. Le Design System v1.0 annonce « contraste ≥ 4,5 » : la promesse n’est pas tenue. axe-core signale color-contrast sur les 83 écrans audités.',
  'components (libellés, sous-titres, en-têtes de tableau, fil d’Ariane, pied de menu, badge d’échéance orange)', 'tokens.css, axe-core, DS v1.0 (PDF)',
  ['A. Assombrir --muted à #5E6D7D (calculé : 5,30:1 sur blanc, 4,55:1 sur --ground, 4,96:1 sur --surface-2, 4,95:1 sur --mint) et le pied de menu à #7B8A98 ou plus clair', 'B. Garder --muted et réserver son usage aux textes ≥ 18,66 px gras (grand texte)', 'C. Statu quo documenté comme exception'],
  'A (plus petit écart visuel, conforme RGAA)', 'À arbitrer'),
 ('DEC-02', 'Taille de la valeur KPI', 'moyenne', 'DS v1.0 : 36 px. Code : 32 px (`.kpi .kv`), 28 px (densification globale), 24 px (version compacte), 36 px dans design-system.html.', 'DS-KPI', 'components.css, design-system.html, PDF v1.0',
  ['A. 28 px standard / 24 px compact (rendu actuel des écrans, validé par la demande de densification)', 'B. Revenir à 36 px'], 'A', 'À arbitrer'),
 ('DEC-03', 'État « chargement » des boutons', 'moyenne', 'Aucune action asynchrone n’est simulée ; aucun état loading n’existe.', 'DS-BUTTON', 'components.css, kit.js',
  ['A. Spinner 16 px à la place de l’icône + libellé conservé + disabled + aria-busy', 'B. Pas d’état bouton, chargement porté par la page'], 'A (rendu proposé, non approuvé)', 'À arbitrer'),
 ('DEC-04', 'États de sauvegarde au niveau du champ', 'faible', 'Les formulaires annoncent « brouillon enregistré automatiquement » sans état par champ (saving / saved / erreur serveur).', 'DS-FIELD, PT-FORM-PAGE', 'kit.js',
  ['A. Indicateur global uniquement (actuel)', 'B. Indicateur par champ (icône discrète)'], 'A', 'À arbitrer'),
 ('DEC-05', 'Combobox asynchrone, multiple et création de valeur', 'moyenne', 'Listes 100 % locales ; pas de debounce, pas de chargement, pas de multi-sélection en tags, pas de « créer une valeur ».', 'DS-COMBOBOX', 'ux.js',
  ['A. Spécifier : debounce 250 ms, 20 résultats paginés, indicateur « Recherche… », message « Erreur de recherche — réessayer », multi-sélection en puces DS-CHIP', 'B. Hors périmètre v1'], 'A pour les recherches serveur (comptes, ressources)', 'À arbitrer'),
 ('DEC-06', 'Apparence unique des cases à cocher et boutons radio', 'faible', 'Deux rendus coexistent : `.check` personnalisé et cases natives (tableaux, K.checks, K.radios).', 'DS-CHECKBOX, DS-RADIO', 'components.css, kit.js',
  ['A. Étendre le style `.check` à toutes les cases et créer `.radio` équivalent', 'B. Garder le natif'], 'A', 'À arbitrer'),
 ('DEC-07', 'Tableau éditable (cellules modifiables)', 'faible', 'Seul le barème E-46C place des champs dans des cellules, sans libellés.', 'DS-TABLE', 'E-46C',
  ['A. Créer la variante « tableau de saisie » (label masqué par cellule, ajout/suppression de ligne)', 'B. Remplacer par une liste de sections'], 'A', 'À arbitrer'),
 ('DEC-08', 'Durée d’affichage et file des notifications', 'faible', 'Durée non documentée ; pile sans limite.', 'DS-TOAST', 'shell.js', ['A. 4 s, 6 s avec Annuler, 3 au maximum', 'B. Autre'], 'A', 'À arbitrer'),
 ('DEC-09', 'Erreurs d’enregistrement du tableau de bord', 'moyenne', 'Persistance locale dans la maquette ; échec, conflit (deux onglets) et perte de connexion non représentés.', 'PT-DASHBOARD', 'dash.js',
  ['A. Toast d’erreur + retour à la dernière disposition enregistrée ; dernière écriture gagne', 'B. Verrou optimiste avec message de conflit'], 'A', 'À arbitrer'),
 ('DEC-10', 'Confirmation de sortie d’un formulaire modifié', 'moyenne', 'Annuler quitte sans confirmation alors que la saisie est perdue.', 'PT-FORM-PAGE', 'kit.js',
  ['A. DS-CONFIRM « Quitter sans enregistrer ? » si le formulaire est modifié', 'B. Brouillon réellement conservé, pas de confirmation'], 'A', 'À arbitrer'),
 ('DEC-11', 'Point de rupture mobile 760 ou 767 px', 'faible', 'Deux valeurs coexistent dans components.css (760 et 767 px).', 'responsive', 'components.css', ['A. 767 px partout', 'B. 760 px partout'], 'A (aligné sur la convention 768)', 'À arbitrer'),
 ('DEC-12', 'Styles en ligne générés par le kit et les écrans', 'élevée', f'{inline} éléments avec attribut style mesurés sur {len(rows)} rendus (moyenne {inline / max(1, len(rows)):.1f} par rendu), dont {inline_hex} avec une couleur codée en dur.', 'tous', 'inventaire',
  ['A. Migrer progressivement vers des classes utilitaires tokenisées (règle bloquante pour le nouveau code, avertissement pour l’existant)', 'B. Tolérer'], 'A', 'À arbitrer'),
]
EXC = [
 ('EX-01', 'Styles locaux d’écran', 'TPL-AUTH, TPL-ONBOARDING, TPL-PORTAL, MT-CRA-CALENDAR, MT-ORGCHART', 'Blocs `<style>` dans E-01, E-30, E-71, E-81, E-82, E-83, E-101 (antérieurs au DS v2)', 'temporaire', 'migration dans components.css avant développement'),
 ('EX-02', 'Composants du kit rendus en styles en ligne', 'DS-PROGRESS (K.bar), DS-TIMELINE (K.frise), K.grid, K.kpis (grilles)', 'Génération rapide de maquette', 'temporaire', 'création de classes dédiées'),
 ('EX-03', 'Couleurs de marques tierces', 'MT-CONNECTOR (logos PayFit, Edenred, Pennylane, Qonto, Gmail, Google Agenda, Lemlist, Read AI)', 'Identité des services tiers', 'permanente', 'contraste du texte blanc à vérifier (Gmail 3,92:1)'),
 ('EX-04', 'Outils de maquette', 'OUT-MAQUETTE, OUT-RECETTE, OUT-SPEC, design-system.html', 'N’existent pas dans le produit ; palette --mq-*, --spec-* hors charte', 'permanente', 'exclus des contrôles de conformité produit'),
 ('EX-05', 'Valeurs de couleur en dur dans components.css', '87 littéraux hexadécimaux, 25 rgba', 'Antérieurs à la formalisation des tokens', 'temporaire', 'remplacement par tokens (lint en avertissement)'),
]
NORM = [
 ('N-01', '`--ink-3` utilisé par 14 règles mais jamais défini : la couleur retombait sur la couleur héritée.', 'Ajout du token `--ink-3: var(--muted)` dans tokens.css.'),
 ('N-02', 'Couleur de survol du bouton primaire codée en dur (#28B077).', 'Token `--green-hover` ; components.css utilise `var(--green-hover)`.'),
 ('N-03', 'Échelles implicites (espacements, rayons, tailles de police, z-index, durées).', 'Tokens `--sp-*`, `--r-xs/tag/ico/tile/pill`, `--fs-*`, `--fw-*`, `--z-*`, `--dur-*`, `--ctl-h`, `--btn-*`, `--target-min`, `--focus-ring` ajoutés (valeurs identiques à l’existant).'),
 ('N-04', '`--cf` (tuiles de conformité) sans valeur par défaut déclarée.', 'Défaut `--cf: var(--green)` déclaré.'),
 ('N-05', 'Registre unique des composants et de leurs classes.', '`design-system/_data/registry.json` (63 composants) : sert au contrôle « élément non classé ».'),
 ('N-06', 'Un tableau sans aucune donnée affichait à la fois l’état vide et « Aucun résultat » (révélé par le catalogue).', 'ux.js : la ligne « Aucun résultat » n’apparaît plus que si des lignes existent mais sont toutes filtrées.'),
]
LAC = [('L-02', 'DS-FIELD', 'Message d’erreur non relié par aria-describedby'), ('L-03', 'DS-CONTROL / DS-CHECKBOX', 'État disabled non stylé'), ('L-04', 'DS-COMBOBOX', 'aria-activedescendant absent'),
 ('L-05', 'DS-CARD', 'Certaines cartes cliquables sont des div'), ('L-06', 'DS-TABLE', 'aria-sort absent'), ('L-07', 'DS-STEPS', 'aria-current=step absent'), ('L-08', 'DS-TIMELINE', 'Structure de liste absente'),
 ('L-09', 'DS-CHART', 'Alternative textuelle absente'), ('L-10', 'DS-PROGRESS', 'role=progressbar absent'), ('L-11', 'DS-BANNER', 'role=alert absent sur crit'), ('L-12', 'DS-TOAST', 'aria-live à vérifier'),
 ('L-13', 'DS-TOOLTIP', 'aria-describedby absent'), ('L-14', 'DS-MODAL / DS-DRAWER', 'Piège de focus et retour du focus absents'), ('L-15', 'PT-DASHBOARD', 'Annonce des déplacements absente')]

# ------------------------------------------------------------------ fiches composants
def md_table(head, rows_):
    return '| ' + ' | '.join(head) + ' |\n|' + '---|' * len(head) + '\n' + '\n'.join('| ' + ' | '.join(str(c).replace('|', '\\|') for c in r) + ' |' for r in rows_) + '\n'
FAMDIR = {'buttons': 'buttons', 'inputs': 'inputs', 'autocomplete': 'autocomplete', 'selects': 'selects', 'data': 'data-display', 'tables': 'tables', 'feedback': 'feedback', 'navigation': 'navigation', 'layout': 'layout',
          'editable-blocks': 'editable-blocks', 'patterns': '../patterns', 'metier': '../patterns/metier', 'templates': '../templates'}
def path_of(c):
    d = FAMDIR.get(c['fam'], c['fam'])
    return ('components/' + d if not d.startswith('..') else d[3:]) + '/' + c['id'].lower() + '.md'
for c in C:
    rg = REGI.get(c['id'], {}); u = use.get(c['id'], 0); sc = sorted(scr_by.get(c['id'], []))
    md = f"# {c['id']} — {c['name']}\n\n> Statut : **{c['status']}** · Famille : {c['fam']} · Portée : {c.get('scope', rg.get('scope', 'ds'))} · Version DS 2.0 du {TODAY}\n\n"
    md += f"## Identification\n\n- **Description** : {c['desc']}\n- **Responsabilité** : {c['resp']}\n- **Composants parents** : {c['parents']}\n- **Sous-composants** : {c['children']}\n- **Dépendances (tokens)** : {c['deps']}\n- **Implémentation de référence** : {c['impl']}\n"
    md += f"- **Sélecteur canonique** : `{rg.get('sel', '—')}` · classes : {', '.join('`' + x + '`' for x in rg.get('classes', [])) or '—'}\n"
    md += f"- **Usage mesuré** : {u} occurrences sur {len(sc)} écrans ({', '.join(sc[:30])}{' …' if len(sc) > 30 else ''})\n- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html\n\n"
    if c['props']: md += "## API et propriétés\n\n" + md_table(['Propriété', 'Type', 'Valeurs autorisées', 'Défaut', 'Obligatoire', 'Effet'], c['props']) + '\n'
    if c['variants']:
        vm = mods.get(c['id'], {})
        md += "## Variantes\n\n" + md_table(['Variante', 'Cas d’utilisation', 'Dimensions et tokens', 'Occurrences mesurées'], [v + (vm.get(v[0].split(' ')[0].strip('.'), '—'),) for v in c['variants']]) + '\n'
    if c['states']: md += "## États\n\n" + md_table(['État', 'Condition d’entrée', 'Condition de sortie', 'Rendu visuel'], c['states']) + '\n'
    md += "## Transitions\n\n" + (md_table(['État initial', 'Événement', 'Condition', 'État cible', 'Effet'], c['transitions']) if c['transitions'] else "Aucune transition propre : composant statique.\n") + '\n'
    md += f"## Responsive\n\n{c['responsive']}\n\n## Accessibilité\n\n" + '\n'.join('- ' + a for a in c['a11y']) + '\n\n'
    md += "## Exemples\n\nRendus réels dans `examples/catalogue.html#" + c['id'] + "` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/" + c['id'] + ".png`.\n\n"
    md += "### Utilisations interdites\n\n" + '\n'.join('- ' + b for b in c['bad']) + '\n\n'
    md += "## Critères d’acceptation\n\n" + '\n'.join('- [ ] ' + a for a in c['accept']) + '\n- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)\n- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)\n- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue\n'
    if c['dec']: md += "\n## Décisions ouvertes\n\n" + '\n'.join(f"- {d} (voir DECISIONS.md)" for d in c['dec']) + '\n'
    W(path_of(c), md)

# index des composants
fam_rows = sorted(C, key=lambda c: (c['fam'], c['id']))
W('components/README.md', "# Catalogue des composants\n\n" + md_table(['Identifiant', 'Nom', 'Famille', 'Portée', 'Statut', 'Écrans', 'Occurrences', 'Fiche'],
  [(c['id'], c['name'], c['fam'], c.get('scope', REGI.get(c['id'], {}).get('scope', 'ds')), c['status'], len(scr_by.get(c['id'], [])), use.get(c['id'], 0), f"[fiche]({os.path.relpath(path_of(c), 'components')})") for c in fam_rows]))

# ------------------------------------------------------------------ fondations
W('foundations/colors.md', "# Couleurs\n\nSource unique : `assets/tokens.css` (copie normative : `tokens/`). Aucune couleur ne doit être écrite en dur dans un écran.\n\n## Principes\n\n- Un seul vert d’action (#30CB88) ; jamais en fond de page.\n- Tons sémantiques en paires fond (`--{ton}`) / encre (`--{ton}-ink`), classes `.t-{ton}` et `.c-{ton}`.\n- Thème sombre natif (prefers-color-scheme, forcé par `data-theme`).\n- La couleur n’est jamais la seule porteuse d’information.\n\n## Tokens sémantiques\n\n" +
  ''.join(f"\n### {g}\n\n" + md_table(['Token', 'Clair', 'Sombre', 'Rôle'], [(f'`{n}`', val(n) or '', DARK.get(n, '—').strip(), ROLE_OF.get(n, '')) for n in names]) for g, names in SEM_GROUPS) +
  "\n## Correspondance statut → ton\n\nVoir `states/statuts.md`.\n\n## Contrastes mesurés\n" + contrast_table(LIGHT, 'clair') + contrast_table({**LIGHT, **DARK}, 'sombre') + f"\nPied de menu (#5D6B79 sur --side) : {side_foot:.2f}:1 ❌. Voir DEC-01.\n")
fs_rows = sorted(((k, v) for k, v in comp_vals['font-size'].items()), key=lambda x: float(x[0][:-2]))
W('foundations/typography.md', "# Typographie\n\nPolices : `--font` (Manrope, repli Inter, système) ; `--mono` (JetBrains Mono) pour identifiants et codes. Chiffres tabulaires sur `.num`, tableaux et KPI.\n\n## Échelle normative\n\n" +
  md_table(['Rôle', 'Token', 'Taille', 'Graisse', 'Interlettrage / casse', 'Usage'], [
   ('Titre de page h1', '--fs-3xl', '28 px', '800', '-0,02em, interligne 1,15', '.ph h1'), ('Valeur KPI', '--fs-kpi / --fs-kpi-compact', '32 / 24 px (DEC-02)', '800', '-0,03em', '.kpi .kv'),
   ('Titre de modale / bloc', '--fs-2xl', '22 px', '800', '—', '.denied h2'), ('Marque', '--fs-xl', '17 px', '800', '-0,01em', '.brand b'), ('Titre de carte h3', '--fs-lg', '15,5 px', '800', '-0,01em', '.ch h3, .drawer-h h3'),
   ('Texte courant', '--fs-base', '14 px', '400–500', 'interligne 1,5', 'body'), ('Texte de champ, menu', '--fs-md2', '13,5 px', '400–600', '—', '.ctl, .nav-item, .row b'), ('Bouton, cellule', '--fs-md', '13 px', '700 / 400', '—', '.btn, .tbl td'),
   ('Secondaire', '--fs-sm2', '12,5 px', '500', '—', '.cs, .sub, chip'), ('Aide, erreur, pill', '--fs-sm', '12 px', '500–700', '—', '.help, .err-msg, .pill'), ('Étiquette', '--fs-xs2', '11,5 px', '700', '—', '.tag'),
   ('Libellé de champ, en-tête de tableau, KPI', '--fs-xs', '11 px', '800', 'MAJUSCULES, 0,07em', '.field label, .tbl th, .kpi .kl'), ('Sur-titre', '--fs-xs', '11 px', '800', 'MAJUSCULES, 0,09em, --green-ink', '.eyebrow'),
   ('Micro (compteurs, menu)', '--fs-2xs', '10,5 px', '800', 'MAJUSCULES 0,09em', '.nav-label'), ('Identifiant', 'mono', '12 px', '500', '—', '.mono')]) +
  "\n## Valeurs mesurées dans les écrans (texte rendu)\n\n" + md_table(['Taille', 'Occurrences'], fs_rows) +
  f"\n{len(fs_rows)} tailles distinctes mesurées contre 15 dans l’échelle : les tailles hors échelle (9 px, 9,18 px, 10,92 px, 11,34 px, 19 px, 26 px, 34 px, 38 px, 40 px, 48 px) proviennent des styles en ligne et des graphiques SVG (EX-02, DEC-12).\n\n## Textes tronqués\n\nTitres de ligne (`.row .rt b`) et libellés de combobox : ellipse sur une ligne. Les libellés de bouton ne sont jamais tronqués.\n")
sp = sorted(comp_vals['gap'].items(), key=lambda x: -x[1])[:20]
W('foundations/spacing.md', "# Espacements\n\nÉchelle `--sp-1` à `--sp-14` : 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 48 px.\n\n## Règles\n\n- Entre blocs et entre rangées de cartes : `--gap-blocks` (18 px).\n- Gouttière de grille : `--gap-grid` (16 px) ; formulaires : `--gap-form` (14 px).\n- Carte : en-tête 18/20/12 px, corps 4/20/20 px ; padding de contenu de page 24/32/48 px.\n- Un bandeau qui suit une carte : 16 px d’écart.\n- Densité : pas de blanc inutile dans les cartes et indicateurs (voir DS-KPI).\n\n## Écarts (gap) mesurés\n\n" + md_table(['Valeur', 'Occurrences'], sp))
W('foundations/dimensions.md', "# Dimensions, rayons, bordures, grilles\n\n" + md_table(['Token', 'Valeur', 'Usage'], [
  ('--r-lg', '22 px', 'cartes, modales'), ('--r-md', '14 px', 'bandeaux, blocs, toasts'), ('--r-ctl', '12 px', 'champs, conteneur de tableau, infobulles'), ('--r-sm', '10 px', 'bouton icône, petits blocs'),
  ('--r-tile', '11 px', 'pastille d’icône de carte'), ('--r-ico', '9 px', 'pastille d’icône de menu, options de liste'), ('--r-tag', '8 px', 'étiquettes, squelettes'), ('--r-xs', '4 px', 'détails'), ('--r-pill', '999 px', 'boutons, pills, chips'),
  ('--ctl-h', '40 px', 'hauteur min des champs'), ('--btn-icon', '34 px', 'bouton icône'), ('--target-min', '24 px', 'cible tactile minimale (WCAG 2.5.8)'), ('Menu latéral', '256 px (replié : icônes)', '.app'), ('Panneau doc', '340 px', '.with-doc'),
  ('Contenu', 'max 1 440 px', '.content'), ('Panneau latéral', '440 px', '.drawer'), ('Modale', '680 px, 80vh', '.modal')]) +
  "\nBordures : 1 px `--line` (cartes, séparateurs), 1 px `--line-2` (contrôles), 1,5 px pointillé `--line-2` (état vide), 2 px vert (focus), 2,5 px vert (onglet actif).\n\n## Rayons mesurés\n\n" + md_table(['Valeur', 'Occurrences'], comp_vals['radius'].most_common()))
W('foundations/elevations.md', "# Ombres, élévations, superpositions\n\n" + md_table(['Token', 'Valeur', 'Usage'], [(f'`{k}`', v.strip(), {'--shadow': 'cartes', '--shadow-pri': 'bouton primaire', '--shadow-float': 'menus, modales, panneaux, toasts, infobulles'}[k]) for k, v in LIGHT.items() if k.startswith('--shadow')]) +
  "\n## Échelle de superposition (z-index)\n\n" + md_table(['Token', 'Valeur'], [(f'`{k}`', v) for k, v in EXT.items() if k.startswith('--z-')]) +
  "\nToute nouvelle superposition doit utiliser un token `--z-*`. Les outils de maquette (300, 310) sont hors échelle produit.\n\n## Ombres mesurées\n\n" + md_table(['Valeur', 'Occurrences'], comp_vals['shadow'].most_common()))
W('foundations/icons.md', "# Icônes\n\n- Jeu unique : SVG au trait, `stroke-width:1.8`, bouts et jointures arrondis, `currentColor` (`P.icon(nom, taille)`, shell.js).\n- Tailles : 18 px (défaut), `s16` (boutons), `s14` (compact), `s22` (illustrations d’état vide).\n- Icône décorative : `aria-hidden=true` ; icône seule interactive : bouton avec aria-label + infobulle.\n- Interdit : icônes d’une autre bibliothèque, emoji d’interface, PNG.\n\nOccurrences mesurées : " + ', '.join(f'{k} : {v}' for k, v in mods.get('DS-ICON', {}).items()) + '.\n')
W('foundations/motion.md', 
  "# Mouvement\n\n" + md_table(['Token', 'Valeur', 'Usage'], [('--dur-fast', '.12 s', 'opacité d’infobulles'), ('--dur-base', '.15 s', 'survols, boutons, interrupteurs, cartes'), ('--dur-slow', '.2 s', 'panneaux, menu'), ('--dur-emph', '.3 s', 'progression'), ('--ease-out', 'cubic-bezier(.2,.7,.3,1)', 'apparitions')]) +
  "\nAnimations autorisées : apparition du toast (`tin`, .15 s), squelette (`sk`, 1,2 s en boucle), compte progressif des KPI, élévation au survol (-1 à -2 px), translation d’1 px au clic.\n\nAucune autre animation n’est autorisée. Sous `prefers-reduced-motion: reduce`, transitions et animations sont neutralisées.\n\n## Durées mesurées\n\n" + md_table(['Durée', 'Occurrences'], comp_vals['dur'].most_common()))
mob = [(i, 'débordement horizontal' if s['mob_ov'] else 'OK') for i, s in sorted(by_screen.items()) if s['mob_ov'] is not None]
W('foundations/responsive.md', "# Responsive\n\n" + md_table(['Point de rupture', 'Effet'], [('≥ 1 280 px', 'menu déplié'), ('< 1 280 px', 'menu replié par défaut (icônes)'), ('< 1 100 px', 'pages de création : aside sous le formulaire'),
  ('≤ 767 / 760 px (DEC-11)', 'barre de navigation basse, tableaux empilés, boutons pleine largeur, libellés au-dessus des champs'), ('container `bloc`', 'chaque bloc du tableau de bord s’adapte à sa largeur'), ('container `jb` ≤ 700 px', 'contrôles de personnalisation toujours visibles')]) +
  f"\n## Contrôle à 390 px de large ({len(mob)} écrans, état par défaut)\n\n" + md_table(['Écran', 'Résultat'], mob) + "\nLes écrans en débordement sont listés dans AUDIT.md (R-01).\n")

# ------------------------------------------------------------------ états
STAT = json.load(open(os.path.join(ROOT, '_data/statuts.json')))
W('states/statuts.md', "# Statuts métier → ton\n\nSource : `PULSAR.STATUTS` (data.js), rendu par `PULSAR.badge(objet, statut)` en DS-PILL. Un statut absent de la table tombe sur `slate` : tout nouveau statut doit être ajouté ici.\n\n" +
  ''.join(f"\n## {o}\n\n" + md_table(['Statut', 'Ton'], [(s[0], s[1]) for s in L]) for o, L in STAT.items()))
W('states/combinaisons.md', """# Matrices d’états et combinaisons

Règles de priorité générales : **disabled > loading > error > focus > hover > default**. Un composant désactivé n’affiche ni survol ni focus. Une erreur reste visible au focus.

## Bouton (DS-BUTTON)

| Dimension | Valeurs |
|---|---|
| Variante | pri, dark, ghost, soft, danger, link |
| Taille | standard, sm, icon |
| Interaction | default, hover, focus-visible, active |
| Disponibilité | enabled, disabled |

Combinaisons impossibles : disabled + hover/active ; icon sans aria-label. Combinaison à arbitrer : loading (DEC-03).

## Champ (DS-FIELD + DS-CONTROL)

| Dimension | Valeurs |
|---|---|
| Contenu | vide, rempli, hérité |
| Disponibilité | enabled, disabled, readonly |
| Validation | neutre, invalide |
| Focus | non, oui |
| Exigence | obligatoire, facultatif |

Table de décision :

| Contenu | Disponibilité | Validation | Rendu |
|---|---|---|---|
| vide | enabled | neutre | placeholder --muted |
| vide | enabled | invalide (obligatoire) | fond --coral, message « Champ obligatoire » |
| rempli | enabled | invalide | fond --coral, message de la règle |
| rempli | readonly / hérité | — | fond --surface-2, aide d’origine |
| * | disabled | — | non focalisable, pas de message |

Impossible : disabled + invalide (la validation ne s’exécute pas sur un champ désactivé).

## Liste déroulante avec autocomplétion (DS-COMBOBOX)

Machine à états : `closed → open (focus|clic|↓|Entrée) → hint (1–2 car.) → filtering (≥3 car.) → empty-result | results → closed (choix|Échap|blur|défilement)`.

| Saisie | Résultats | Rendu |
|---|---|---|
| 0 caractère | liste complète | options triées, valeur courante en gras |
| 1–2 caractères | liste complète | aide « Encore N caractères pour filtrer » |
| ≥ 3 | ≥ 1 | correspondances surlignées |
| ≥ 3 | 0 | « Aucun résultat » |
| — | disabled | non ouvrable |

Non couvert (DEC-05) : recherche en cours, erreur réseau, résultat devenu indisponible, multi-sélection, suppression interdite.

## Tableau (DS-TABLE)

Dimensions : données (vide, 1, n, > page), tri (aucun, asc, desc), filtre (aucun, actif), recherche (vide, saisie), sélection (aucune, partielle, totale), densité (normale, compacte), colonnes (toutes, masquées).

| Données | Filtre/recherche | Rendu |
|---|---|---|
| 0 | — | DS-EMPTY avec action |
| n | actif, 0 résultat | ligne « Aucun résultat » + Réinitialiser |
| > 10 | — | pagination 10/25/50 |
| n | sélection ≥ 1 | barre d’actions groupées flottante |

## Bloc du tableau de bord (PT-DASHBOARD)

Machine : `consultation ⇄ édition` ; en édition : `repos → survol → glissement → (dépôt sur bloc = échange | dépôt sur emplacement = insertion | Échap = annulation) → enregistré`. Masqué ⇄ visible via « Ajouter un bloc ». Largeur 1–4 indépendante de la position. Non couvert : échec, conflit, perte de connexion (DEC-09).

## Page de création (PT-FORM-PAGE)

`saisie → (invalide ⇄ saisie) → enregistrée (toast + retour)` ; `saisie → bloquée (doublon, chevauchement : bandeau crit, pas d’action)` ; `saisie → annulée` (confirmation de sortie : DEC-10).
""")

# ------------------------------------------------------------------ patterns / templates index
W('patterns/README.md', "# Patterns réutilisables et blocs métier\n\n" + md_table(['Identifiant', 'Nom', 'Portée', 'Écrans', 'Fiche'], [(c['id'], c['name'], c.get('scope'), ', '.join(sorted(scr_by.get(c['id'], []))) or (c['parents']), path_of(c).replace('patterns/', '')) for c in C if c['id'].startswith(('PT-', 'MT-'))]) +
  "\nRègle : un composant métier spécifique (MT-) n’est pas généralisé artificiellement ; un pattern (PT-) est réutilisable tel quel.\n")
W('templates/README.md', "# Gabarits de page\n\n" + md_table(['Gabarit', 'Structure', 'Écrans'], [
  ('Coque applicative (DS-SHELL)', 'menu latéral + barre supérieure + contenu (max 1 440 px) + panneau documentation 340 px', 'tous les écrans internes'),
  ('Liste', 'fil d’Ariane, en-tête, KPI, puces de vues, carte tableau', 'E-10, E-13 (liste), E-16, E-18, E-20, E-26, E-41…'),
  ('Fiche objet', 'K.fiche (en-tête objet + mini-KPI), onglets, cartes', 'E-11, E-12, E-14, E-17, E-19, E-21, E-27'),
  ('Tableau de bord', 'PT-DASHBOARD', 'E-02'), ('Création', 'PT-FORM-PAGE', 'E-10C, E-12C, E-14C, E-16C, E-18C, E-36C, E-46C, E-91C, E-105C, E-23'),
  ('Authentification (TPL-AUTH)', 'deux colonnes visuel / formulaire', 'E-01'), ('Parcours d’accueil (TPL-ONBOARDING)', 'étapes verticales + carte', 'E-71'), ('Portail externe (TPL-PORTAL)', 'sans menu, en-tête simple', 'E-81, E-82, E-83'),
  ('États génériques', 'chargement (squelettes), erreur (DS-ERRBOX), accès refusé, lecture seule (bandeau)', 'tous')]))

# ------------------------------------------------------------------ traçabilité
os.makedirs(os.path.join(ROOT, 'traceability'), exist_ok=True)
with open(os.path.join(ROOT, 'traceability/ecrans.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';'); w.writerow(['Identifiant', 'Nom', 'Route', 'Rôles autorisés', 'Écran parent', 'Maquette source', 'États métier', 'États audités', 'Rôles audités', 'Composants utilisés', 'Variantes', 'Responsive 390 px', 'Styles locaux', 'Styles en ligne (moyenne)', 'Complétude', 'Points ambigus'])
    for i, s in sorted(SCR.items()):
        b = by_screen.get(i)
        comps = ', '.join(f"{k}×{v}" for k, v in sorted(b['comps'].items())) if b else ''
        varis = ', '.join(f"{k}:{'/'.join(sorted(m))}" for k, m in sorted(b['mods'].items()) if m) if b else ''
        ov = '' if not b or b['mob_ov'] is None else ('débordement' if b['mob_ov'] else 'OK')
        amb = []
        if b and b['mob_ov']: amb.append('R-01 débordement mobile')
        if s['local_css']: amb.append('EX-01 styles locaux')
        if i in axe_pages.get('label', set()) | axe_pages.get('select-name', set()): amb.append('A11Y-04 champs sans nom')
        compl = 'audité (tous états)' if b and len(b['etats']) >= len(s['etats']) else ('partiel' if b else 'non audité')
        w.writerow([i, s['titre'], s['url'], s['roles'], s['parent'], 'maquette/' + s['file'].replace('_src/', ''), ' | '.join(e[0] for e in s['etats']), ' | '.join(sorted(b['etats'])) if b else '', ' '.join(sorted(b['roles'])) if b else '', comps, varis, ov, 'oui' if s['local_css'] else 'non', f"{b['inline'] / b['renders']:.0f}" if b else '', compl, ' ; '.join(amb)])
with open(os.path.join(ROOT, 'traceability/usages.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';'); w.writerow(['Écran', 'Élément UI (composant DS)', 'Nom', 'Variante', 'Occurrences', 'Fiche', 'Tokens (component)', 'Couverture'])
    for i, b in sorted(by_screen.items()):
        for k, n in sorted(b['comps'].items()):
            c = CI.get(k); fiche = path_of(c) if c else '—'
            vs = b['mods'].get(k) or {'(base)': n}
            for vname, vn in vs.items():
                w.writerow([i, k, (c or REGI.get(k, {})).get('name', k), vname, vn, fiche, 'tokens/components/components.json', c['status'] if c else ('OUTIL' if k.startswith('OUT') else 'registre seul')])
W('traceability/README.md', "# Traçabilité maquettes ↔ Design System\n\n- `ecrans.csv` : matrice des écrans (identifiant, route, rôles, états, composants, variantes, responsive, complétude, points ambigus).\n- `usages.csv` : pour chaque écran, chaque composant DS et chaque variante observée (sens écran → composant).\n- Sens composant → écrans : section « Usage mesuré » de chaque fiche et `components/README.md`.\n- `elements-non-classes.md` : classes CSS rencontrées dans les écrans sans composant de rattachement.\n\nActualisation : `bash design-system/tests/inventory/run.sh && python3 design-system/_build/build_ds.py`.\n\nUne correspondance de nom ne prouve pas la conformité : la conformité est établie par les tests (lint, captures, axe).\n")
W('traceability/elements-non-classes.md', "# Éléments non classés\n\nClasses présentes dans le DOM rendu, absentes du registre, des utilitaires et des gabarits locaux.\n\n" + (md_table(['Classe', 'Occurrences'], unclassified) if unclassified else "Aucune : 100 % des classes rencontrées sont rattachées à un composant, un utilitaire documenté ou un gabarit local (EX-01).\n") +
  "\n## Utilitaires documentés\n\n" + ', '.join('`' + u + '`' for u in sorted(UTIL)) + "\n\n## Classes de gabarits locaux (EX-01)\n\n" + '\n'.join(f"- {k} : " + ', '.join('`' + x + '`' for x in v) for k, v in LOCAL.items()) + '\n')

# ------------------------------------------------------------------ accessibilité
W('accessibility/README.md', "# Accessibilité\n\nRéférentiel : WCAG 2.2 niveau AA et RGAA 4.1.\n\n## Exigences transversales\n\n- Contraste texte ≥ 4,5:1 (3:1 pour le grand texte et les composants d’interface).\n- Focus visible sur tout élément interactif : `outline: 2px solid var(--green)`, décalage 2 px.\n- Cible minimale 24×24 px (2.5.8).\n- Couleur jamais seule porteuse d’information (icône + libellé).\n- Navigation clavier complète, ordre logique, Échap ferme les surcouches.\n- `prefers-reduced-motion` respecté.\n\n## Audit automatique axe-core 4.10\n\n" +
  f"{len(AXE)} écrans audités (état par défaut, 1 440 px), règles wcag2a/aa, wcag21a/aa, wcag22aa. Écrans sans violation : {sum(1 for a in AXE if not a['v'])}.\n\n" +
  md_table(['Réf.', 'Règle', 'Impact', 'Écrans', 'Nœuds', 'Description', 'Exemples'], [(f"A11Y-0{n + 1}", k, axe_imp[k], len(axe_pages[k]), axe_nodes[k], axe_help[k], '<br>'.join('`' + e + '`' for e in axe_ex[k][:2])) for n, (k, _) in enumerate(axe_rule.most_common())]) +
  "\n## Lacunes de composants\n\n" + md_table(['Réf.', 'Composant', 'Lacune'], LAC) + "\nLes contrôles manuels (lecteur d’écran, zoom 200 %, navigation clavier complète) n’ont pas été réalisés : ils restent à faire avant mise en production.\n")

# ------------------------------------------------------------------ DECISIONS / EXCEPTIONS
W('DECISIONS.md', "# Registre des décisions à arbitrer\n\nAucune recommandation n’est appliquée tant que sa décision n’est pas validée. Statut initial : « À arbitrer ».\n\n" + ''.join(
  f"## {d[0]} — {d[1]}\n\n- **Criticité** : {d[2]}\n- **Constat** : {d[3]}\n- **Éléments concernés** : {d[4]}\n- **Sources consultées** : {d[5]}\n- **Options** :\n" + ''.join(f"  - {o}\n" for o in d[6]) + f"- **Recommandation** : {d[7]}\n- **Statut** : {d[8]}\n\n" for d in DEC))
W('EXCEPTIONS.md', "# Registre des exceptions\n\nToute dérogation au Design System doit être inscrite ici avant d’être utilisée.\n\n" + md_table(['Identifiant', 'Objet', 'Composants / écrans', 'Justification', 'Caractère', 'Réexamen / action'], EXC) + "\nResponsable de validation et dates : à renseigner par le Président (non définis dans les sources).\n")

# ------------------------------------------------------------------ TOKENS.md
W('TOKENS.md', "# Design tokens\n\nArchitecture à trois niveaux :\n\n1. **Primitives** (`tokens/primitives/primitives.json`) : valeurs brutes (couleurs hexadécimales, dimensions, durées, z-index, graisses, ombres).\n2. **Sémantiques** (`tokens/semantic/semantic.json`, thèmes clair et sombre) : rôles (`--surface`, `--ink`, `--muted`, tons…).\n3. **Composants** (`tokens/components/components.json`) : valeurs par composant, exprimées en références aux sémantiques.\n\nImplémentation CSS normative : `assets/tokens.css` (variables CSS consommées par `assets/components.css`). Format JSON compatible W3C Design Tokens (`$value`, `$type`).\n\n" +
  f"- Couleurs primitives (clair) : {len(prim_json['color'])} ; surcharges sombres : {len(prim_json['color-dark'])}\n- Tokens sémantiques : {len(sem['light'])} (clair), {len(sem['dark'])} (sombre)\n- Familles de tokens composants : {len(COMP_TOK)}\n- Tokens ajoutés en v2.0 (sans changement de rendu) : {len(EXT)}\n\n## Tokens ajoutés en v2.0\n\n" + md_table(['Token', 'Valeur'], [(f'`{k}`', v.strip()) for k, v in EXT.items()]) +
  "\n## Règle\n\nUn écran n’utilise que des tokens sémantiques ou composants ; les primitives ne sont référencées que dans `tokens.css`. Toute valeur absente → proposition d’extension (governance/contribution-rules.md).\n")

# ------------------------------------------------------------------ AUDIT + COVERAGE
status_count = collections.Counter(c['status'] for c in C)
n_var = sum(len(c['variants']) for c in C); n_states = sum(len(c['states']) for c in C); n_tr = sum(len(c['transitions']) for c in C)
n_scr = len(SCR); audited = len(by_screen); all_states = sum(len(s['etats']) for s in SCR.values())
renders_desktop = sum(1 for r in rows if not r['job']['mob'])
W('AUDIT.md', f"""# Audit du Design System existant

## État initial

Deux références coexistaient :

1. **Design System OneCrew v1.0** (PDF du 10/11/2026) : 13 sections — principes, couleurs de marque, neutres clair/sombre, tons sémantiques, typographie, rayons/ombres/espacements, boutons, badges/pastilles/puces, échelle d’urgence, cartes/KPI/formulaires, navigation, tableaux/icônes/états.
2. **design-system.html** (page de la maquette Pulsar) : couleurs, typographie, boutons, statuts, urgence, cartes et indicateurs, formulaires, tableaux, retours et états, navigation, composants métier, règles d’affichage des données, icônes, outils de maquette.

Aucune fiche composant détaillée (API, états, transitions, accessibilité, critères d’acceptation), aucun token d’espacement, de typographie, de z-index ou de mouvement, aucune règle pour agents IA, aucun contrôle automatisé.

## Périmètre analysé

- {n_scr} écrans de la maquette (sources `_src/*.html`), {all_states} états métier déclarés.
- {len(rows)} rendus réels dans Chromium ({renders_desktop} à 1 440 px : chaque écran × chaque état en Super administrateur + les 505 étapes de la recette guidée dans le rôle de l’étape ; {len(rows) - renders_desktop} à 390 px).
- {len(AXE)} écrans audités avec axe-core.
- Code : tokens.css, components.css (838 lignes), kit.js, ux.js, shell.js, dash.js, maquette-bar.js, styles locaux de 7 écrans.
- Non accessibles ou non analysés : maquette OneCrew « Refonte UI » source du PDF (seul le PDF est disponible), éventuel code de production (inexistant), thème sombre en rendu réel (tokens analysés, rendus non capturés), interactions tactiles réelles.

## Couverture par composant (avant → après v2.0)

| Statut | Nombre |
|---|---|
""" + '\n'.join(f"| {k} | {v} |" for k, v in sorted(status_count.items())) + f"""

Détail : `components/README.md`.

## Constats

| Réf. | Constat | Traitement |
|---|---|---|
| C-01 | `--ink-3` utilisé sans être défini | corrigé (N-01) |
| C-02 | Couleurs en dur dans components.css : 87 hexadécimales, 25 rgba | EX-05, lint en avertissement |
| C-03 | {inline} styles en ligne mesurés, dont {inline_hex} avec couleur | DEC-12 |
| C-04 | {len(fs_rows)} tailles de police rendues pour une échelle de 15 | échelle `--fs-*`, DEC-12 |
| C-05 | 21 rayons rendus distincts | échelle `--r-*` |
| C-06 | 22 valeurs de z-index sans échelle | échelle `--z-*` |
| C-07 | Contraste de `--muted` < 4,5:1 sur 3 fonds | DEC-01 |
| C-08 | Taille de valeur KPI divergente (36 / 32 / 28 / 24) | DEC-02 |
| C-09 | Deux apparences de cases à cocher | DEC-06 |
| C-10 | Styles locaux sur 7 écrans (auth, onboarding, portails, CRA, organigramme) | EX-01 |
| C-11 | Points de rupture 760 / 767 px | DEC-11 |
| C-12 | {len(axe_rule)} règles axe en violation (voir accessibility/README.md) | lacunes L-xx |
| R-01 | Débordement horizontal à 390 px : {', '.join(i for i, s in sorted(by_screen.items()) if s['mob_ov'])} | à corriger |
| C-13 | États non représentés : bouton loading, combobox asynchrone, erreurs d’enregistrement | DEC-03, DEC-05, DEC-09 |

Aucune refonte n’a été faite : seules les corrections N-01 à N-05 (sans changement visuel hors N-01) ont été appliquées.
""")
cov_struct = 100 if not unclassified else round(100 * (1 - len(unclassified) / max(1, len(cls))), 1)
W('COVERAGE.md', f"""# Rapport de couverture

Méthode : inventaire automatique (classes et composants du DOM rendu), comparaison au registre et aux fiches. Périmètre : maquette Pulsar v18 ; l’exhaustivité réelle d’une future application n’est pas mesurable ici.

| Indicateur | Valeur | Méthode |
|---|---|---|
| Écrans analysés | {audited} / {n_scr} | rendus Chromium |
| États métier rendus (desktop) | {renders_desktop} rendus | écran × état × rôle |
| Classes CSS distinctes rencontrées | {len(cls)} | DOM rendu |
| Éléments non classés | {len(unclassified)} | registre + utilitaires + gabarits |
| Couverture structurelle | {cov_struct} % | classes rattachées / classes rencontrées |
| Composants distincts (fiches) | {len(C)} | comps.py |
| Variantes documentées | {n_var} | fiches |
| États documentés | {n_states} | fiches |
| Transitions documentées | {n_tr} | fiches |
| Composants COMPLET | {status_count.get('COMPLET', 0)} | — |
| Composants PARTIEL / INCOHÉRENT / ABSENT | {status_count.get('PARTIEL', 0)} / {status_count.get('INCOHÉRENT', 0)} / {status_count.get('ABSENT', 0)} | — |
| Décisions à arbitrer | {len(DEC)} | DECISIONS.md |
| Exceptions | {len(EXC)} | EXCEPTIONS.md |
| Couverture documentaire | 100 % des composants du registre produit ont une fiche | — |
| Couverture des tests | lint DS, captures de référence du catalogue, axe (écrans + catalogue) | tests/ |
| Violations axe (règles / écrans touchés) | {len(axe_rule)} / {len(set().union(*axe_pages.values())) if axe_pages else 0} | accessibility/ |

La couverture n’est pas de 100 % : états absents (DEC-03, 05, 09), composants ABSENT (gabarits locaux), contrastes (DEC-01) et contrôles manuels d’accessibilité restent ouverts.
""")
print('OK', len(C), 'fiches;', len(rows), 'rendus;', len(unclassified), 'non classés')

# ------------------------------------------------------------------ README + RAPPORT FINAL
def jl(p):
    try: return json.load(open(os.path.join(ROOT, p)))
    except Exception: return None
LINT, VIS, A11 = jl('tests/results/lint.json'), jl('tests/results/visual.json'), jl('tests/results/a11y.json')
fiches = sorted(glob.glob(os.path.join(ROOT, '**/*.md'), recursive=True))
W('README.md', f"""# Design System Pulsar v2.0

Source de vérité unique et contraignante de l’interface de Pulsar (CELANEO TECH). Il formalise fidèlement la maquette Pulsar et le Design System OneCrew v1.0, sans nouveau langage graphique.

## Par où commencer

| Besoin | Fichier |
|---|---|
| Règles pour un agent IA | `governance/agent-rules.md` (et `../CLAUDE.md`) |
| Trouver un composant | `components/README.md` |
| Tokens | `TOKENS.md`, `tokens/`, `../assets/tokens.css` |
| Fondations | `foundations/` (couleurs, typographie, espacements, dimensions, élévations, icônes, mouvement, responsive) |
| États et combinaisons | `states/` |
| Patterns, blocs métier, gabarits | `patterns/`, `templates/` |
| Catalogue rendu | `../ds-catalogue.html` (copie : `examples/catalogue.html`) |
| Accessibilité | `accessibility/README.md` |
| Traçabilité écrans ↔ composants | `traceability/` |
| Audit, couverture, décisions, exceptions | `AUDIT.md`, `COVERAGE.md`, `DECISIONS.md`, `EXCEPTIONS.md` |
| Contrôles | `tests/`, `governance/validation-rules.md` |
| Rapport de l’intervention | `RAPPORT-FINAL.md` |

## Commandes

```bash
cd design-system && npm install
npm run ds:check        # lint + captures + accessibilité
npm run ds:inventory    # inventaire des écrans (Chromium)
npm run ds:build        # régénère la documentation et les matrices
```

Les fichiers Markdown de `components/`, `foundations/`, `states/`, `traceability/`, `TOKENS.md`, `AUDIT.md`, `COVERAGE.md`, `DECISIONS.md`, `EXCEPTIONS.md` sont générés par `_build/build_ds.py` à partir de `_build/comps.py` et `_data/registry.json` : modifier les sources, pas les fichiers générés.
""")
lt = LINT['totals'] if LINT else {}
vis_line = f"{VIS['total']} captures, {VIS['echecs']} échec (seuil {VIS['seuil'] * 100:.1f} %)" if VIS else 'non exécuté'
a11_pages = len(A11['pages']) if A11 else 0
a11_agg = collections.Counter(); a11_crit = 0
if A11:
    for p_ in A11['pages']:
        for v in p_['v']: a11_agg[v['id']] += 1
    a11_crit = sum(1 for v in A11['pages'][0]['v'] if v['impact'] == 'critical')
W('RAPPORT-FINAL.md', f"""# Rapport final — Design System Pulsar v2.0

Date : {TODAY}. Intervention : audit, enrichissement et verrouillage du Design System existant, sans refonte des écrans.

## A. État initial

Design System OneCrew v1.0 (PDF de 13 sections) et page `design-system.html` de la maquette : couleurs, typographie, rayons, ombres, boutons, badges, échelle d’urgence, cartes, formulaires, navigation, tableaux. Pas de fiche composant (API, états, transitions, accessibilité, critères), pas de tokens d’espacement, typographie, z-index, mouvement ; pas de règles pour agents IA ; pas de contrôle automatisé. Couverture initiale estimée : couleurs et boutons complets, autres familles partielles (voir AUDIT.md).

## B. Inventaire

| Mesure | Valeur |
|---|---|
| Écrans | {n_scr} (+ accueil, recette, catalogue, page design system) |
| États métier déclarés | {all_states} |
| Rendus analysés (exécution Chromium) | {len(rows)} ({renders_desktop} à 1 440 px, {len(rows) - renders_desktop} à 390 px) |
| Classes CSS distinctes rencontrées | {len(cls)} |
| Composants documentés | {len(C)} (dont patterns, blocs métier, gabarits) |
| Variantes / états / transitions documentés | {n_var} / {n_states} / {n_tr} |
| Éléments non classés | {len(unclassified)} |

## C. Fichiers créés ou modifiés

Modifiés dans la maquette :
- `assets/tokens.css` : bloc « Compléments Design System Pulsar v2.0 » ({len(EXT)} tokens, valeurs identiques à l’existant) ;
- `assets/components.css` : survol du bouton primaire en `var(--green-hover)` (N-02) ;
- `assets/ux.js` : correction du double état vide des tableaux (N-06) ;
- `_src/ds-catalogue.html` → `ds-catalogue.html` : catalogue rendu ;
- `CLAUDE.md` (racine) : règles persistantes.

Créés dans `design-system/` : {len(fiches)} fichiers Markdown, tokens JSON (3 niveaux), registre, matrices CSV, scripts de contrôle (`tests/lint`, `tests/visual`, `tests/a11y`, `tests/inventory`), {VIS['total'] if VIS else 0} captures de référence, `package.json`, générateur `_build/`.

## D. Composants enrichis

Toutes les familles présentes ont désormais une fiche complète : actions (bouton, bouton icône), saisie (champ, contrôle, case, radio, interrupteur, code), sélection (liste avec autocomplétion, puces), affichage (carte, KPI, fiche, tableau, liste, valeurs formatées, avatar, graphiques, frise, progression), retours (bandeau, toast, infobulle, modale, panneau, confirmation, vide, squelette, erreur, visite guidée), navigation (coque, menu, barre, fil d’Ariane, en-tête, onglets, onglets de contenu, étapes), blocs éditables (tableau de bord personnalisable avec machine à états complète), patterns (page de création, filtres combinés, planning) et blocs métier. Nouveaux états documentés : hint et résultats vides de l’autocomplétion, sélection partielle/totale des tableaux, glissement/échange/insertion des blocs, page de création bloquée.

## E. Normalisations

""" + '\n'.join(f"- **{n[0]}** — {n[1]} → {n[2]}" for n in NORM) + f"""

## F. Contrôles exécutés

| Contrôle | Méthode | Résultat |
|---|---|---|
| Inventaire des écrans | exécution dans Chromium (Playwright), {len(rows)} rendus | 0 erreur JavaScript, {len(unclassified)} élément non classé |
| Responsive 390 px | exécution | débordement horizontal sur {', '.join(i for i, s in sorted(by_screen.items()) if s['mob_ov'])} (R-01) |
| Lint Design System | analyse statique | {', '.join(f'{k} : {v}' for k, v in sorted(lt.items()))} ; régressions : {len(LINT['regressions']) if LINT else '—'} ; test de détection d’une violation volontaire : échec attendu obtenu |
| Non-régression visuelle | exécution, pixelmatch | {vis_line} ; seconde exécution identique |
| Accessibilité | axe-core 4.10, exécution | {a11_pages} pages ; règles en violation : {', '.join(f'{k} ({v} pages)' for k, v in a11_agg.most_common())} ; catalogue : {a11_crit} violation critique |
| Contrastes des tokens | calcul (formule WCAG) | voir foundations/colors.md ; --muted < 4,5:1 (DEC-01) |
| Contrôles manuels (lecteur d’écran, clavier complet, zoom 200 %, tactile) | — | **non réalisés** |
| Thème sombre | analyse des tokens | rendus non capturés |

## G. Gouvernance

`CLAUDE.md` (racine) et `governance/agent-rules.md` imposent les 10 règles et la procédure en 6 étapes ; `contribution-rules.md` encadre les extensions ; `validation-rules.md` définit règles bloquantes / avertissements et le workflow d’intégration continue ; `change-management.md` le versionnement ; `EXCEPTIONS.md` le registre des dérogations.

## H. Couverture finale

Voir COVERAGE.md : couverture structurelle {cov_struct} % (classes rattachées / classes rencontrées, périmètre : maquette Pulsar v18) ; {status_count.get('COMPLET', 0)} composants COMPLET, {status_count.get('PARTIEL', 0)} PARTIEL, {status_count.get('INCOHÉRENT', 0)} INCOHÉRENT, {status_count.get('ABSENT', 0)} ABSENT (gabarits à styles locaux). La couverture n’est pas de 100 % : états non représentés et décisions ouvertes ci-dessous.

## I. Points restant à arbitrer (par criticité)

""" + '\n'.join(f"{k + 1}. **{d[0]}** ({d[2]}) — {d[1]} · recommandation : {d[7]}" for k, d in enumerate(sorted(DEC, key=lambda d: ['critique', 'élevée', 'moyenne', 'faible'].index(d[2])))) + f"""

Autres écarts : R-01 (débordement mobile), lacunes d’accessibilité L-02 à L-15, exceptions EX-01 à EX-05.

## J. Procédure pour les futurs développements

1. Lire `CLAUDE.md` et `design-system/governance/agent-rules.md`.
2. Lister les éléments d’interface de l’écran et, pour chacun, trouver composant, variante, tokens, propriétés, états, transitions, responsive, accessibilité dans les fiches.
3. Si une réponse manque : proposition dans `DECISIONS.md`, jamais d’invention.
4. Implémenter avec les composants et tokens existants uniquement.
5. `cd design-system && npm run ds:check` doit être vert ; mettre à jour la spec de l’écran.
6. Si un composant partagé change : mettre à jour sa fiche, vérifier ses usages (`traceability/usages.csv`), régénérer les captures après validation.

## Limites

Vérifié par **exécution** : rendus, débordements, captures, axe. Par **analyse** : code CSS/JS, tokens, contrastes calculés, cohérence documentaire. Par **simulation** : aucun (pas de backend). Non vérifié : lecteur d’écran, clavier exhaustif, tactile réel, thème sombre rendu, performances.
""")
print('README + RAPPORT OK')
