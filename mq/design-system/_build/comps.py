# -*- coding: utf-8 -*-
"""Fiches composants du Design System Pulsar v2.0.
Chaque entrée est la source canonique de la fiche components/<famille>/<id>.md.
Les valeurs proviennent du code de la maquette (assets/components.css, kit.js, ux.js, dash.js, shell.js) ;
toute valeur non observée est renvoyée vers une décision DEC-xx (DECISIONS.md)."""

A11Y_FOCUS = "Focus visible : `outline: var(--focus-ring)` décalé de `var(--focus-offset)` (règle globale `:focus-visible`)."
NO_MOTION = "Sous `prefers-reduced-motion: reduce`, transitions et animations sont neutralisées (bloc global en fin de feuille)."

C = []
def comp(**k): C.append(k); return k

# ---------------------------------------------------------------- ACTIONS
comp(id="DS-BUTTON", name="Bouton", fam="buttons", status="PARTIEL",
 desc="Déclenche une action ou une navigation. Capsule à texte, éventuellement précédée d'une icône.",
 resp="Porter une action unique et explicite ; signaler sa hiérarchie (primaire, secondaire, tertiaire, destructive).",
 parents="DS-PAGE-HEADER (.ph-actions), DS-CARD (.ch), DS-BANNER (.ba), DS-MODAL / DS-DRAWER (pied), PT-FORM-PAGE (.fp-bar), DS-TABLE (cellules d'action)",
 children="DS-ICON (16 px, 14 px en .sm)", deps="tokens couleur, --shadow-pri, --r-pill",
 impl="CSS `.btn` + modificateurs ; JS `K.btn(label, {cls, ic, e, on, href, spec, dis})` (kit.js)",
 props=[("label","texte","libellé exact de la spec","—","oui","texte affiché, `white-space:nowrap`"),
  ("cls","enum","pri | dark | ghost | soft | danger | link, combinable avec sm | icon | block","ghost","non","variante visuelle"),
  ("ic","nom d'icône","clé de P.icon (ex. plus, download, check)","aucune","non","icône SVG avant le libellé"),
  ("e","identifiant écran","E-xx","—","non","navigation vers l'écran (attribut data-e)"),
  ("on","code d'action","appel PULSAR.*","—","non","action au clic"),
  ("href","URL","fichier .html","—","non","rend un `<a>` au lieu d'un `<button>`"),
  ("dis","booléen","true/false","false","non","état désactivé (attribut disabled)")],
 variants=[("pri","Action principale de l'écran — une seule par zone d'action","fond --green, texte --on-green, ombre --shadow-pri ; survol --green-hover"),
  ("dark","Validation forte, confirmation, action dans un bandeau","fond --ink, texte --surface"),
  ("ghost","Action secondaire par défaut (variante par défaut de K.btn)","fond --surface, bordure --line-2, texte --ink ; survol --surface-2"),
  ("soft","Action tertiaire, barres d'outils, actions de carte","fond --mint, texte --green-ink ; survol --mint-2"),
  ("danger","Suppression ou action destructive","fond --coral, texte --coral-ink"),
  ("link","Action de faible poids dans un texte ou une barre","sans fond, texte --green-ink, padding horizontal 4 px"),
  ("sm","Taille compacte (tableaux, cartes, bandeaux)","padding 6/11 px, 12 px"),
  ("icon","Bouton icône seule (fermer, menu)","carré 34 px, rayon 10 px, label accessible obligatoire"),
  ("block","Pleine largeur (mobile, pied de panneau)","width:100% ; .pri.mob-block : min-height 48 px sous 760 px")],
 states=[("default","rendu initial","—","variante appliquée"),("hover","pointeur au-dessus","sortie du pointeur","fond de survol de la variante ; aucun soulignement"),
  ("focus-visible","focus clavier","perte du focus","anneau vert 2 px décalé 2 px"),("active","pression","relâchement","translateY(1px)"),
  ("disabled","condition métier non remplie ou droits insuffisants","condition remplie","opacité .45, pointer-events none"),
  ("loading","—","—","ABSENT de la maquette : voir DEC-03 (aucune action asynchrone simulée)"),
  ("success / error","—","—","ABSENT : le retour d'action passe par DS-TOAST ou DS-BANNER, pas par le bouton")],
 transitions=[("default","survol","—","hover","fond .15s"),("default","clic","action synchrone","default","toast de confirmation (DS-TOAST)"),
  ("default","clic","action engageante","default + DS-CONFIRM ouvert","dialogue de confirmation"),("disabled","condition remplie","—","default","—")],
 responsive="Libellé jamais tronqué (`nowrap`) : en cas de manque de place, les groupes passent à la ligne (`flex-wrap`). Sous 760 px, le bouton primaire de pied d'écran passe en `.mob-block` (48 px de haut).",
 a11y=["`<button type=button>` pour une action, `<a>` pour une navigation", "Bouton `.icon` : `aria-label` obligatoire et infobulle `data-tip`", A11Y_FOCUS,
  "Désactivé : attribut `disabled` (et non seulement la classe) ; expliquer la raison à proximité (texte d'aide ou infobulle)", "Cible minimale 24×24 px (`--target-min`)", NO_MOTION],
 bad=["Deux boutons `.pri` dans la même zone d'action", "Couleur de fond codée en dur (`style=\"background:#…\"`)", "Bouton icône sans aria-label", "`<div onclick>` à la place d'un bouton"],
 accept=["Une seule variante `pri` par zone d'action", "Toutes les couleurs proviennent de tokens", "Activation et désactivation décrites dans la spec de l'écran", "Contraste texte/fond ≥ 4,5:1 (variantes pri, dark, ghost, soft, danger)"],
 dec=["DEC-03"])

comp(id="DS-ICON-BUTTON", name="Bouton icône de barre", fam="buttons", status="PARTIEL",
 desc="Bouton carré de la barre supérieure (alertes, assistant, documentation).", resp="Accès rapide à un outil global avec compteur éventuel.",
 parents="DS-TOPBAR", children="DS-ICON, pastille `.dot` (compteur)", deps="--r-ctl, --coral-ink",
 impl="CSS `.icon-btn` (+ `.on`, `.dot`) ; rendu par `P.renderShell` (shell.js)",
 props=[("aria-label","texte","fonction + compteur","—","oui","nom accessible"),("data-tip","texte","fonction en clair","—","oui","infobulle au survol"),("on","booléen","outil ouvert","false","non","fond --mint, icône --green-ink")],
 variants=[("standard","alertes, assistant, aide","38×38 px, rayon 12 px, icône 18 px"),("avec compteur","alertes non résolues","pastille .dot --coral-ink, 16 px, texte blanc 10 px/800")],
 states=[("default","—","—","transparent"),("hover","survol","—","fond --surface-2, bordure --line"),("on","outil ouvert","fermeture","fond --mint"),("focus-visible","clavier","—","anneau vert")],
 transitions=[("default","clic","—","on","ouverture du panneau correspondant")],
 responsive="Le bouton documentation est masqué sous 760 px (`.hide-mob`).",
 a11y=["aria-label incluant le compteur (« Alertes, 3 non résolues »)", "aria-pressed pour le bouton documentation", A11Y_FOCUS],
 bad=["Icône sans infobulle ni aria-label"], accept=["Infobulle présente sur chaque bouton icône (règle 7 de la synthèse UX)"], dec=[])

comp(id="DS-INFO", name="Pastille d'explication (i)", fam="feedback", status="COMPLET",
 desc="Petit « i » en italique qui affiche la règle de calcul ou la définition d'un indicateur.", resp="Expliquer une donnée sans encombrer l'écran.",
 parents="DS-KPI (.kl), DS-CARD (.ch)", children="DS-TOOLTIP (variante riche : titre + texte + source)", deps="--line-2, --muted, --green",
 impl="`P.i(titre, texte, source)` (shell.js) → `<button class=info-i data-tip data-tip-t data-src>`",
 props=[("titre","texte","nom de l'indicateur","—","oui","titre de l'infobulle (MAJUSCULES vertes)"),("texte","texte","règle","—","oui","corps"),("source","texte","référence RG-xx","—","non","ligne source")],
 variants=[("standard","—","18 px, bordure 1,5 px --line-2, police Georgia italique 10,5 px")],
 states=[("default","—","—","gris"),("hover / focus","—","—","bordure --green, texte --green-ink, infobulle affichée")],
 transitions=[("default","survol ou focus","—","infobulle visible","apparition immédiate"),("infobulle visible","sortie ou Échap","—","default","—")],
 responsive="Inchangé.", a11y=["`<button>` avec aria-label « Explication : {titre} »", "Infobulle accessible au clavier (focusin)"],
 bad=["Explication longue mise directement dans la carte"], accept=["Chaque KPI calculé a sa pastille avec la règle et la référence"], dec=[])

# ---------------------------------------------------------------- INPUTS
comp(id="DS-FIELD", name="Champ de formulaire", fam="inputs", status="PARTIEL",
 desc="Conteneur libellé + contrôle + aide ou message d'erreur.", resp="Associer un libellé, une contrainte et un message à un contrôle.",
 parents="PT-FORM-PAGE, DS-DRAWER, DS-MODAL, grilles K.grid", children="label (+ .req), DS-CONTROL ou DS-COMBOBOX, .help | .err-msg", deps="--fs-xs, --ls-caps, --coral-ink",
 impl="CSS `.field` ; JS `K.field(id, libellé, valeur, {req, sel, area, num, dis, err, help, inh, spec})`",
 props=[("id","identifiant","unique dans la page","—","oui","lien label/contrôle"),("libellé","texte","exact de la spec","—","oui","label 11 px/800 MAJUSCULES"),
  ("valeur","texte","—","''","non","valeur initiale"),("req","booléen","—","false","non","astérisque `.req` --coral-ink"),
  ("sel","liste","options","—","non","rend un `<select>` (transformé en DS-COMBOBOX au-delà de 4 options ou si personnes)"),
  ("area","entier","nombre de lignes","—","non","rend un `<textarea>`"),("num","booléen","—","false","non","alignement chiffres (.num)"),
  ("dis","booléen","—","false","non","désactivé"),("err","texte","message","—","non","état invalide + `.err-msg` avec icône alerte"),
  ("help","texte","aide","—","non","texte `.help` 12 px --muted"),("inh","texte","origine de la valeur","—","non","valeur héritée : fond --surface-2, texte --muted, icône calques")],
 variants=[("texte","saisie libre","contrôle .ctl 40 px"),("liste","choix","select puis combobox"),("zone de texte","texte long","textarea, lignes = area"),
  ("valeur héritée","donnée reprise d'un objet parent (contrat cadre)","lecture atténuée + aide d'origine"),("en grille","formulaires multi-colonnes","K.grid(min, …) auto-fit, gouttière 14 px")],
 states=[("empty","—","saisie","placeholder --muted"),("filled","saisie","—","texte --ink"),("focus","focus","blur","outline 2 px vert décalé 1 px, bordure verte"),
  ("required","req","—","astérisque rouge après le libellé"),("invalid","err","correction","bordure --coral-ink, fond --coral, message `.err-msg`"),
  ("disabled","dis","—","attribut disabled"),("readonly / hérité","inh","—","fond --surface-2"),
  ("warning, saving, saved, erreur serveur","—","—","ABSENTS au niveau du champ : enregistrement automatique signalé au niveau du formulaire (« brouillon enregistré ») — DEC-04")],
 transitions=[("empty","saisie","—","filled","—"),("filled","validation","règle non respectée","invalid","message sous le champ"),("invalid","correction","règle respectée","filled","message retiré")],
 responsive="Grilles `K.grid` en auto-fit : les champs passent sur une colonne quand la largeur minimale n'est plus disponible.",
 a11y=["`<label for>` relié au contrôle (y compris après transformation en combobox)", "Message d'erreur relié par aria-describedby — à ajouter (lacune L-02)", "Champ obligatoire : `required` + astérisque", A11Y_FOCUS],
 bad=["Libellé en placeholder seulement", "Message d'erreur en couleur seule sans icône"], accept=["Chaque champ a libellé, contrainte et message d'erreur définis dans la spec écran"], dec=["DEC-04"])

comp(id="DS-CONTROL", name="Contrôle de saisie", fam="inputs", status="PARTIEL",
 desc="Élément natif input, select ou textarea stylé.", resp="Saisie d'une valeur.", parents="DS-FIELD, barres d'outils de tableau, DS-SECTION-TABS",
 children="—", deps="--r-ctl, --line-2, --ctl-h", impl="CSS `.ctl` (+ `.err`, `.num`)",
 props=[("type","enum","text | email | number | date (texte jj/mm/aaaa dans la maquette) | password | search","text","non","clavier et validation"),("placeholder","texte","—","—","non","indication en --muted")],
 variants=[("standard","—","hauteur min 40 px, rayon 12 px, bordure --line-2, 13,5 px"),("recherche de tableau","barre d'outils de carte","placeholder « Rechercher », raccourci « / »"),
  ("sélecteur compact (.ux-sel)","filtres de tableau, pagination","largeur ajustée au texte (130–220 px)")],
 states=[("default","—","—","—"),("focus","—","—","outline vert"),("err","—","—","fond --coral"),("disabled","—","—","natif — à styliser (lacune L-03)")],
 transitions=[], responsive="Largeur 100 % de son conteneur.", a11y=["Nom accessible obligatoire (label ou aria-label)", "Les champs de barème (E-46C) n'ont pas de label : 8 violations axe « label » (A11Y-04)"],
 bad=["Contrôle sans libellé"], accept=["Tout contrôle a un nom accessible (test axe `label` et `select-name` à zéro)"], dec=[])

comp(id="DS-COMBOBOX", name="Liste déroulante avec autocomplétion", fam="autocomplete", status="PARTIEL",
 desc="Remplace automatiquement tout `<select>` de plus de 4 options ou contenant des personnes par un champ avec liste filtrable.",
 resp="Choisir une valeur dans une liste longue, avec tri et filtrage.", parents="DS-FIELD, filtres de tableaux, PT-GANTT, barres d'outils",
 children="input `.cbx-in` (role=combobox), liste `.cbx-list` (role=listbox), options `.cbx-o`", deps="--z-listbox, --shadow-float, --r-md",
 impl="`combos()` dans ux.js, appliqué par `P.enhance()` ; le `<select>` d'origine reste la source de valeur (événements input/change relayés)",
 props=[("options","liste","options du select","—","oui","contenu"),("tri","règle","alphabétique (fr) ; personnes triées sur le NOM ; options contenant des chiffres gardent l'ordre source ; « Tous / Sélectionner » en tête","—","—","ordre affiché"),
  ("seuil de filtrage","entier","3 caractères","3","—","en dessous : liste complète + aide « Encore N caractères pour filtrer »"),("surbrillance","—","<mark> sur la correspondance","—","—","mise en évidence")],
 variants=[("simple","sélection d'une valeur","—"),("personnes","options reconnues comme « Prénom NOM »","pastille d'initiales `i` avant le nom"),("compact (.ux-sel)","filtres de tableau","largeur ajustée")],
 states=[("closed","—","focus/clic/↓/Entrée","flèche à droite (icône chevron gris)"),("open","focus ou clic","blur (120 ms), Échap, choix","liste sous le champ (au-dessus si moins de 260 px disponibles), max 280 px de haut, min 200 px de large"),
  ("filtering","≥ 3 caractères","effacement","options filtrées, correspondance surlignée"),("hint","1–2 caractères","3e caractère","message d'aide en tête de liste"),
  ("empty result","aucune option ne correspond","modification de la saisie","message « Aucun résultat »"),("active option","↑/↓","—","fond --surface-2"),("selected","valeur courante","—","texte gras"),
  ("disabled","select désactivé","—","non ouvrable"),("loading / search failed / async / multiple / création de valeur","—","—","ABSENTS : listes 100 % locales dans la maquette — DEC-05")],
 transitions=[("closed","focus / clic / ↓","non désactivé","open","liste affichée, texte sélectionné"),("open","saisie","—","filtering ou hint","—"),("open","Entrée / clic option","—","closed","valeur reportée, change déclenché"),
  ("open","Échap","—","closed","valeur précédente réaffichée"),("open","défilement de la page","pointeur hors liste","closed","—")],
 responsive="Liste positionnée en `fixed` par rapport au champ ; largeur max 360 px.",
 a11y=["role=combobox, aria-expanded, aria-autocomplete=list ; liste role=listbox, options role=option", "Navigation ↑ ↓ Entrée Échap ; Tab ferme la liste", "aria-activedescendant non renseigné : lacune L-04", A11Y_FOCUS],
 bad=["Liste déroulante native de plus de 4 options", "Tri non alphabétique d'une liste de personnes"], accept=["Toute liste > 4 options filtrable dès 3 caractères", "Personnes triées sur le nom de famille", "Clavier complet"], dec=["DEC-05"])

comp(id="DS-CHECKBOX", name="Case à cocher", fam="inputs", status="PARTIEL",
 desc="Case carrée personnalisée (classe `.check`) ou native dans les tableaux (sélection de lignes) et listes de choix (`K.checks`).", resp="Choix binaire ou multiple.",
 parents="DS-TABLE (colonne de sélection), PT-FORM-PAGE (`.fp-checks`), DS-FIELD", children="—", deps="--green, --on-green, --r-sm",
 impl="CSS `.check input` (18 px, rayon 6 px) ; `K.checks(noms, cochés)` ; sélection de tableau dans ux.js",
 props=[("checked","booléen","—","false","non","coche vert + encre #06231A")],
 variants=[("personnalisée .check","consentements, attestations","18 px, rayon 6 px"),("native","sélection de lignes, listes K.checks","rendu navigateur — divergence V-01")],
 states=[("unchecked","—","—","bordure --line-2"),("checked","clic/Espace","—","fond --green"),("indeterminate","sélection partielle d'un tableau","—","natif"),("disabled","—","—","non stylé — lacune L-03")],
 transitions=[("unchecked","clic/Espace","—","checked","—")], responsive="Inchangé.", a11y=["Libellé cliquable (`<label>`)", A11Y_FOCUS],
 bad=["Case sans libellé"], accept=["Une seule apparence de case dans l'application (résolution V-01)"], dec=["DEC-06"])

comp(id="DS-RADIO", name="Bouton radio", fam="inputs", status="PARTIEL", desc="Choix exclusif (`K.radios`).", resp="Choisir une option parmi peu.",
 parents="PT-FORM-PAGE", children="—", deps="—", impl="`K.radios(name, options, index)` → inputs natifs",
 props=[("name","texte","groupe","—","oui","exclusivité")], variants=[("native","types d'affaire, modes de calcul","rendu navigateur — à styliser (DEC-06)")],
 states=[("selected","—","—","natif"),("disabled","—","—","natif")], transitions=[], responsive="Les options passent à la ligne.", a11y=["role=radiogroup sur le conteneur"], bad=["Plus de 5 options en radio (utiliser DS-COMBOBOX)"], accept=["Groupe nommé"], dec=["DEC-06"])

comp(id="DS-SWITCH", name="Interrupteur", fam="inputs", status="COMPLET", desc="Bascule immédiate d'un paramètre (canaux d'alertes).", resp="Activer/désactiver sans validation.",
 parents="E-04 (canaux)", children="—", deps="--line-2, --green, --dur-base", impl="`<button class=switch role=switch aria-checked>`",
 props=[("aria-checked","booléen","true/false","false","oui","position et couleur")], variants=[("standard","—","36×20 px, curseur 16 px")],
 states=[("off","—","—","fond --line-2"),("on","clic","—","fond --green, curseur décalé 16 px")], transitions=[("off","clic/Espace","—","on","translation .15s")],
 responsive="Inchangé.", a11y=["role=switch + aria-checked", "Libellé visible associé"], bad=["Interrupteur qui nécessite un bouton Enregistrer"], accept=["Effet immédiat et toast de confirmation"], dec=[])

comp(id="DS-OTP", name="Saisie de code à 6 chiffres", fam="inputs", status="COMPLET", desc="Six cases pour le code TOTP.", resp="Double authentification.",
 parents="E-01", children="6 inputs", deps="--mono, --r-ctl", impl="CSS `.otp` (+ `.err`)",
 props=[("err","booléen","—","false","non","cases en erreur")], variants=[("standard","—","46×54 px, 22 px/800 mono")],
 states=[("empty","—","—","—"),("focus","—","—","outline vert"),("err","code faux","nouvelle saisie","bordure et fond corail"),("verrouillé","5 erreurs","15 min","écran E-01 état « verrouillé »")],
 transitions=[("empty","saisie 6 chiffres","—","validation","—")], responsive="Inchangé.", a11y=["inputmode=numeric, autocomplete=one-time-code (à vérifier)"], bad=["—"], accept=["Message d'erreur et compteur d'essais"], dec=[])

# ---------------------------------------------------------------- DATA
comp(id="DS-CARD", name="Carte", fam="data", status="COMPLET",
 desc="Conteneur principal de contenu : en-tête (icône, titre, sous-titre, actions) et corps.", resp="Regrouper un bloc d'information cohérent.",
 parents="pages, grilles", children="`.ch` (`.pi` icône tonale 36 px, `.ch-txt` h3 + `.cs`), `.cb` corps", deps="--surface, --line, --r-lg, --shadow",
 impl="CSS `.card/.ch/.cb` ; JS `K.card(titre, corps, {ic, tone, sub, actions, spec, id, cls, style})`",
 props=[("titre","texte","—","—","non","h3 15,5 px/800"),("ic","icône","—","—","non","pastille tonale"),("tone","ton","green | sky | amber | violet | coral | teal | slate","green","non","couleur de la pastille"),("actions","HTML","boutons","—","non","à droite de l'en-tête")],
 variants=[("standard","—","fond --surface, bordure --line, rayon 22 px, ombre --shadow ; en-tête 18/20/12 px, corps 4/20/20 px"),("cliquable","tuiles, KPI","curseur pointeur + élévation au survol")],
 states=[("default","—","—","—"),("hover (cliquable)","—","—","translateY(-1 à -2 px) + ombre renforcée")], transitions=[],
 responsive="Les grilles de cartes ont un espace vertical de 18 px entre rangées (`--gap-blocks`).", a11y=["Titre de carte en h3", "Carte cliquable : élément `<a>` ou `<button>` entier, pas un `<div onclick>` (lacune L-05 sur certaines tuiles)"],
 bad=["Carte sans blanc tournant", "Carte collée à un bandeau sans espace"], accept=["Rayon, ombre et espacements issus des tokens"], dec=[])

comp(id="DS-KPI", name="Indicateur (KPI)", fam="data", status="INCOHÉRENT",
 desc="Carte chiffrée : libellé, valeur, unité, variation, mini-courbe.", resp="Rendre visible un indicateur clé et ouvrir son détail.",
 parents="grille K.kpis, PT-DASHBOARD", children="`.kl` (pastille + libellé + DS-INFO), `.kv` (valeur + `small` unité), `.kd` (variation), DS-SPARK", deps="--fs-kpi, --fs-kpi-compact",
 impl="`K.kpis(liste, {cols, spec})` ; densification globale (components.css « KPI denses ») ; version compacte si pas de `.kd`",
 props=[("libellé","texte","MAJUSCULES 11 px","—","oui",""),("valeur","nombre","—","—","oui","compte progressif à l'apparition"),("unité","texte","€, k€ HT, %, j","—","non",""),("variation","up | down | flat","—","—","non","flèche colorée"),("règle","texte","—","—","non","DS-INFO"),("ton","ton","—","cycle green/sky/amber/violet","non","pastille")],
 variants=[("standard","avec variation","grille label / valeur + variation / courbe ; padding 12/16 px"),("compacte","sans sous-titre","label et valeur sur une ligne, valeur 24 px, padding 10/14 px"),("bloc de tableau de bord","dans PT-DASHBOARD","s'adapte à la largeur du bloc (container queries)")],
 states=[("default","—","—","—"),("hover","—","—","élévation -2 px"),("chargement","—","—","DS-SKELETON")],
 transitions=[("default","clic","—","écran de détail","navigation")], responsive="Grille auto-fit, largeur min 170 px.",
 a11y=["Carte cliquable : rôle lien et tabindex", "La couleur de variation est doublée d'une flèche"],
 bad=["Indicateur avec beaucoup de blanc", "Valeur à 36 px (spec v1.0) mélangée à 32/28/24 px"], accept=["Taille de valeur conforme à DEC-02"], dec=["DEC-02"])

comp(id="DS-DL", name="Liste de définitions (fiche)", fam="data", status="COMPLET", desc="Paires libellé / valeur d'une fiche, regroupées par familles.", resp="Lire les attributs d'un objet.",
 parents="DS-CARD, DS-DRAWER", children="dt/dd, DS-VALUE", deps="--fs-sm2", impl="`K.dl([[libellé, valeur, spec]])` ; enrichi par `enhanceGloss` (classe `.gx`, séparateurs `.g-break` entre familles : identité, dates, montants…)",
 props=[("lignes","liste","[libellé, valeur, spec?]","—","oui","")], variants=[("standard","—","grille auto / 1fr, 12,5 px"),("enrichie .gx","≥ 5 lignes","groupement par famille avec espace")],
 states=[("valeur manquante","—","—","« — »")], transitions=[], responsive="Sous 760 px, libellé au-dessus de la valeur.", a11y=["Sémantique dl/dt/dd"], bad=["Tableau HTML pour des paires libellé/valeur"], accept=["Familles séparées visuellement"], dec=[])

comp(id="DS-TABLE", name="Tableau de données", fam="tables", status="PARTIEL",
 desc="Tableau enrichi automatiquement : tri, recherche, filtres automatiques, pagination, choix des colonnes, densité, sélection multiple et barre d'actions groupées, export.",
 resp="Consulter, filtrer et agir sur des listes d'objets.", parents="DS-CARD (obligatoire pour l'enrichissement)", children="th (`.ux-sort`, `.th-tax`), DS-VALUE, DS-PILL, DS-BUTTON .sm, `.ux-flt`, `.ux-pager`, `.ux-pop`, `#ux-bulk`",
 deps="--surface-2, --line, --r-ctl, --z-bulk-bar, --z-popover",
 impl="`K.table({title, cols:[{l, f, r}], rows, rowE, select, filters, extra, empty, total, tools, spec})` ; `enhanceTable` (ux.js) ; `taxHeaders` (HT/TTC) ; `P.exportFrom` (CSV ;)",
 props=[("cols","liste","{l: libellé, f: rendu, r: aligné à droite}","—","oui","colonnes"),("rows","liste","objets","—","oui","lignes"),("rowE","E-xx ou code","—","—","non","ligne cliquable vers une fiche"),
  ("select","booléen","—","false","non","colonne de cases + barre d'actions groupées"),("filters","HTML","DS-CHIP","—","non","vues prêtes au-dessus"),("empty","[titre, texte, action]","—","—","non","état vide"),("total","liste","ligne de total","—","non","pied")],
 variants=[("standard","—","en-tête 11 px/800 MAJUSCULES sur --surface-2 ; cellules 10/12 px, alignées en haut"),("empilé mobile (.stack)","sous 767 px","chaque ligne devient une carte, libellés via data-l"),
  ("compact","densité réduite (option)","padding réduit"),("avec total","sommes","ligne de pied")],
 states=[("default","—","—","—"),("hover ligne","—","—","fond --surface-2"),("tri asc/desc","clic ou Entrée sur un en-tête","nouveau clic","indicateur ↑/↓ ; aria-sort"),("filtré","choix d'un filtre","Réinitialiser","compteur de résultats ; bouton réinitialiser"),
  ("aucune correspondance","filtre/recherche sans résultat","—","ligne d'état vide"),("vide","aucune donnée","—","DS-EMPTY avec action"),("pagination","> 10 lignes","—","sélecteur 10/25/50 + pages"),
  ("sélection partielle / totale","cases","—","barre `#ux-bulk` flottante en bas (n sélectionnés + actions)"),("colonnes masquées","menu Colonnes","—","colonnes retirées, choix mémorisé pendant la session"),
  ("chargement","état générique « chargement »","—","DS-SKELETON"),("erreur","état générique « erreur »","—","DS-ERRBOX"),
  ("édition de ligne / cellule, colonnes redimensionnables ou réordonnables, lignes extensibles, groupement","—","—","ABSENTS de l'application — non requis (aucun écran) ; barème E-46C utilise des champs dans les cellules (DEC-07)")],
 transitions=[("default","clic en-tête","colonne triable","tri asc","—"),("tri asc","clic","—","tri desc",""),("default","saisie recherche","—","filtré",""),("filtré","Réinitialiser","—","default",""),("default","case cochée","—","sélection partielle","barre d'actions"),("default","clic ligne","rowE défini","écran fiche","navigation")],
 responsive="Conteneur `.tw` en défilement horizontal ; sous 767 px, rendu empilé `.stack`.",
 a11y=["En-têtes triables : tabindex=0, role=columnheader, activation Entrée/Espace ; aria-sort à ajouter (lacune L-06)", "Cellules multi-lignes alignées en haut", "Liens de cellule : cible ≥ 24 px (violation axe target-size sur 5 écrans, A11Y-02)"],
 bad=["Tableau hors carte (perd tri/filtre/pagination)", "Montant sans HT/TTC", "Couleur seule pour un statut"], accept=["Tri, recherche, filtres, pagination, colonnes présents dès 4 lignes", "HT/TTC dans l'en-tête des colonnes de montant"], dec=["DEC-07"])

comp(id="DS-LIST", name="Liste de lignes", fam="data", status="COMPLET", desc="Liste verticale de lignes avec pastille, titre, sous-titre et actions.", resp="Tâches, alertes, documents.",
 parents="DS-CARD", children="`.row` (`.pi`, `.rt` b + small, actions)", deps="--line", impl="`K.rows([{ic, tone, t, s, a, e}])`",
 props=[("t","texte","titre","—","oui","tronqué avec ellipse"),("s","texte","sous-titre","—","non",""),("a","HTML","actions","—","non","")],
 variants=[("standard","—","11 px de padding vertical, filet --line"),("faite (.done)","tâche terminée","titre barré --muted")], states=[("default","—","—","—"),("done","—","—","barré")], transitions=[], responsive="Les actions passent sous le texte si nécessaire.", a11y=["ul/li"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-PILL", name="Pastille de statut", fam="feedback", status="COMPLET", desc="Capsule tonale avec puce, pour un statut.", resp="Statut d'un objet.",
 parents="tableaux, en-têtes de fiche", children="puce ::before (sauf .nd), icône 13 px", deps="tons t-*/c-*", impl="`<span class='pill t-{ton} c-{ton}'>` ; `P.badge(type, valeur)` mappe statut → ton",
 props=[("ton","ton","green | sky | amber | violet | coral | teal | slate | yellow | red | orange","—","oui","fond + encre"),("nd","booléen","—","false","non","sans puce")],
 variants=[("avec puce","statut","puce 6 px couleur du texte"),("sans puce .nd","étiquette de valeur","—")], states=[("statique","—","—","—")], transitions=[],
 responsive="nowrap ; pastilles empilées espacées verticalement.", a11y=["Le libellé porte l'information (jamais la couleur seule)"], bad=["Statut affiché en couleur sans texte"], accept=["Correspondance statut → ton unique (table dans states/statuts.md)"], dec=[])

comp(id="DS-TAG", name="Étiquette", fam="feedback", status="COMPLET", desc="Étiquette neutre (compétence, catégorie).", resp="Qualifier sans statut.",
 parents="tableaux, fiches", children="—", deps="--surface-3, --ink-2, --r-tag", impl="`.tag`", props=[], variants=[("neutre","—","rayon 8 px, 11,5 px/700"),("tonale","avec t-*","—")],
 states=[], transitions=[], responsive="—", a11y=["—"], bad=["Étiquette utilisée comme bouton"], accept=["—"], dec=[])

comp(id="DS-CHIP", name="Puce de filtre", fam="selects", status="COMPLET", desc="Puce cliquable de vue prête ou de filtre, avec compteur coloré.", resp="Filtrer une liste en un clic.",
 parents="barres de filtres, PT-FILTER-BAR", children="libellé, compteur `b`", deps="--ink, --green, --line-2", impl="`K.chips([[clé, libellé, compteur]], actif, fonction)` ; `.cf-chip` avec bouton ✕",
 props=[("compteur","nombre","—","—","non","pastille colorée (menthe, verte si active)"),("actif","booléen","—","—","—","fond --ink")],
 variants=[("vue prête","onglets de filtre","capsule 6/12 px, 12,5 px/700"),("filtre retirable (.cf-chip)","filtres combinés","bouton ✕ 18 px")],
 states=[("default","—","—","bordure --line-2"),("on","clic","autre puce","fond --ink, texte --surface, compteur vert"),("hover","—","—","—")],
 transitions=[("default","clic","—","on","liste filtrée")], responsive="Passent à la ligne.", a11y=["role=tab/aria-selected pour les vues prêtes ; bouton ✕ avec aria-label « Retirer le filtre … »"], bad=["Compteur peu visible"], accept=["Compteur coloré visible sur chaque puce"], dec=[])

comp(id="DS-AVATAR", name="Avatar à initiales", fam="data", status="COMPLET", desc="Cercle avec initiales d'une personne.", resp="Identifier une personne.",
 parents="DS-VALUE (v-person), menu utilisateur, listes", children="—", deps="tons", impl="`.av` (+ ton, `.lg`) ; `K.av`",
 props=[("ton","ton","violet | sky | amber | teal | coral | green | slate","green","non",""),("lg","booléen","—","false","non","40 px")],
 variants=[("30 px","standard","12 px/800"),("40 px (.lg)","en-têtes de fiche","14 px")], states=[], transitions=[], responsive="—", a11y=["Nom complet lisible à côté (l'avatar est décoratif)"], bad=["Photo de personne réelle"], accept=["Initiales issues de « Prénom NOM »"], dec=[])

comp(id="DS-DUE", name="Badge d'échéance", fam="feedback", status="COMPLET", desc="Échelle d'urgence d'une date (rouge, orange, jaune, vert, neutre) avec icône et libellé relatif.", resp="Faire ressortir les échéances.",
 parents="tableaux, fiches", children="icône calendrier ou alerte", deps="--red, --orange, --yellow, --mint-2, --slate", impl="`K.due(niveau, texte)` ; `.due.r|o|y|g|n`",
 props=[("niveau","enum","r (aujourd'hui ou dépassée) | o (1–3 j) | y (4–7 j) | g (> 7 j) | n (non renseignée / terminé)","—","oui",""),("texte","texte","relatif (« dans 23 j »)","—","oui","")],
 variants=[("5 niveaux","—","capsule 3/10 px, 12 px/700")], states=[], transitions=[], responsive="nowrap", a11y=["Icône + libellé relatif ; contraste orange 4,26:1 (A11Y-01)"], bad=["Date colorée sans libellé relatif"], accept=["Seuils identiques partout"], dec=["DEC-01"])

comp(id="DS-DOT-STATUS", name="Statut à puce", fam="feedback", status="COMPLET", desc="Texte coloré précédé d'une puce 8 px (OK, avertissement, erreur).", resp="Statut léger en tableau.",
 parents="tableaux", children="—", deps="--green, --amber-ink, --coral-ink", impl="`.dot-st.g|o|r|n`", props=[], variants=[("g, o, r, n","—","12,5 px/700")], states=[], transitions=[], responsive="nowrap", a11y=["Libellé obligatoire"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-VALUE", name="Valeur formatée", fam="data", status="COMPLET",
 desc="Mise en forme automatique des dates, montants, durées, pourcentages, identifiants, personnes et clients, avec lien discret vers la fiche si l'utilisateur y a accès.",
 resp="Rendre les données homogènes et navigables.", parents="toute cellule, dd, ligne", children="lien `a.v-link` + icône `.v-go`", deps="couleurs d'encre des tons",
 impl="`formatNode` / `enhanceCells` (ux.js) ; `linkFor` (droits par rôle) ; noms via `P.prenom`/`P.nomFamille`",
 props=[("type","enum","v-date (bleu) | v-money (gras) | v-dur | v-pct | v-id (mono) | v-person (avatar + Prénom NOM) | v-client (vert) | v-inh","détecté","—",""),("lien","calculé","fiche E-11 / E-27 / E-21 / E-14 / E-41 si droit","—","—","icône flèche 11 px opacité .45")],
 variants=[("date","—","--sky-ink"),("montant","toujours HT ou TTC","700"),("identifiant","CM-, AF-, F-…","mono, nowrap"),("personne","—","avatar 18 px + nom"),("client","—","--green-ink 700"),("lien de fiche","droit d'accès","soulignement au survol, flèche → opacité 1")],
 states=[("lien","droit OK et pas sur la fiche elle-même","—","icône discrète"),("sans lien","droit absent","—","texte simple")], transitions=[("lien","clic","—","fiche","navigation")],
 responsive="—", a11y=["Lien distinguable autrement que par la couleur (violation axe link-in-text-block sur 2 écrans, A11Y-03)", "Cible ≥ 24 px (A11Y-02)"],
 bad=["Montant sans HT/TTC", "Nom « LÉA MOREAU » ou « léa moreau »"], accept=["Prénom NOM partout", "Lien uniquement si droit"], dec=[])

comp(id="DS-STEPS", name="Indicateur d'étapes", fam="navigation", status="COMPLET", desc="Suite d'étapes en capsules (faite, en cours, à venir).", resp="Situer un processus.",
 parents="pages de cycle (clôture, onboarding)", children="li `.n`", deps="--mint, --green", impl="`K.steps(étapes, index)`",
 props=[("étapes","liste","—","—","oui",""),("index","entier","étape courante","—","oui","")], variants=[("horizontale","—","capsules 12,5 px/700, numéro 22 px")],
 states=[("done","—","—","fond --mint, numéro vert"),("cur","—","—","bordure verte + halo --mint-2, numéro --ink"),("todo","—","—","--muted")], transitions=[], responsive="Passe à la ligne.", a11y=["aria-current=step sur l'étape en cours (à ajouter, L-07)"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-TIMELINE", name="Frise chronologique", fam="data", status="PARTIEL", desc="Frise horizontale de jalons (fil de vie, versions).", resp="Historique daté.",
 parents="DS-CARD", children="jalons, segments", deps="--green, --line-2", impl="`K.frise([{l, d, tip, today, plan}])` — styles majoritairement en ligne (EX-02)",
 props=[("points","liste","{l, d, tip, today, plan}","—","oui","")], variants=[("standard","—","défilement horizontal sans barre visible, padding 14/52/46 px")], states=[("passé","—","—","plein"),("aujourd'hui","today","—","anneau"),("planifié","plan","—","pointillé")], transitions=[],
 responsive="Défilement horizontal.", a11y=["Liste ordonnée sémantique à prévoir (L-08)"], bad=["Barre de défilement visible"], accept=["Styles migrés vers des classes (EX-02)"], dec=[])

comp(id="DS-CHART", name="Graphique", fam="data", status="COMPLET", desc="Barres et courbes SVG avec survol, guide, légende et infobulle riche.", resp="Tendances et comparaisons.",
 parents="DS-CARD, MT-LOST-CARD", children="`.ct-g` groupes, `.ct-bar`, `.ct-pt`, `.ct-guide`, `.ct-leg`, `.ct-tip`", deps="--ch1…--ch6, --shadow-float",
 impl="`K.chartBars(étiquettes, séries, {h, fmt})`, `K.chartLine(…)` ; module infobulle de ux.js",
 props=[("séries","liste","{n, v[], c, op}","—","oui",""),("fmt","fonction","format des valeurs","—","non","")], variants=[("barres","—","—"),("courbe","—","—"),("mini-courbe","DS-SPARK","—")],
 states=[("default","—","—","—"),("survol d'une période","pointeur sur la zone","sortie","barre/point mis en avant, autres atténués, guide vertical, infobulle (période, série, valeur)")],
 transitions=[("default","survol","—","survol","opacité .15s")], responsive="SVG fluide (viewBox).", a11y=["Résumé textuel ou tableau équivalent à prévoir (L-09)"], bad=["Graphique sans légende"], accept=["Légende + infobulle sur tous les graphiques"], dec=[])

comp(id="DS-SPARK", name="Mini-courbe", fam="data", status="COMPLET", desc="Courbe de tendance dans un KPI.", resp="Tendance courte.", parents="DS-KPI", children="—", deps="--green", impl="`P.spark(valeurs)`",
 props=[], variants=[("standard","—","22 px de haut")], states=[("survol","—","—","dernier point grossi, infobulle")], transitions=[], responsive="—", a11y=["Décorative (aria-hidden) : la valeur est dans le KPI"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-PROGRESS", name="Barre de progression", fam="feedback", status="PARTIEL", desc="Barre de consommation (plafond de jours, budget).", resp="Proportion consommée.",
 parents="tableaux, fiches", children="—", deps="--surface-3, --green", impl="`K.bar(v, max, ton, h)` — styles en ligne, sans classe (EX-02)",
 props=[("v / max","nombres","—","—","oui",""),("ton","couleur","token","--green","non","")], variants=[("8 px","standard","rayon pill")], states=[("< seuil","—","—","vert"),("tension","—","—","ambre/corail selon la règle métier")], transitions=[],
 responsive="min-width 60 px.", a11y=["role=progressbar + aria-valuenow à ajouter (L-10)"], bad=["—"], accept=["Composant de classe dédiée"], dec=[])

comp(id="DS-EMPTY", name="État vide", fam="feedback", status="COMPLET", desc="Encadré pointillé avec illustration, titre, texte et action.", resp="Expliquer l'absence de données et proposer l'action suivante.",
 parents="DS-TABLE, DS-CARD", children="`.ill`, b, span, DS-BUTTON", deps="--line-2, --mint", impl="`K.empty([titre, texte, action])`",
 props=[("titre","texte","—","—","oui",""),("texte","texte","—","—","oui",""),("action","bouton","—","—","non","")], variants=[("standard","—","bordure pointillée 1,5 px, rayon 14 px, padding 28/20 px")], states=[], transitions=[], responsive="—", a11y=["—"], bad=["Tableau vide sans message"], accept=["Toute liste vide a titre + piste d'action"], dec=[])

comp(id="DS-SKELETON", name="Squelette de chargement", fam="feedback", status="COMPLET", desc="Blocs animés qui préfigurent le contenu.", resp="Chargement initial.",
 parents="état générique « chargement »", children="—", deps="--surface-2/3", impl="`.sk` (animation `sk` 1,2 s)", props=[], variants=[("ligne, bloc","—","rayon 8 px")], states=[], transitions=[], responsive="—", a11y=[NO_MOTION, "aria-busy sur la zone (à ajouter)"], bad=["Spinner plein écran"], accept=["—"], dec=[])

comp(id="DS-BANNER", name="Bandeau d'information", fam="feedback", status="COMPLET", desc="Message contextuel tonal avec icône, titre, texte et actions.", resp="Avertir, bloquer, confirmer.",
 parents="pages, cartes, panneaux", children="icône, `.bt` (b + span), `.ba` (DS-BUTTON .sm .dark)", deps="--coral, --amber, --mint-2, --sky, --r-md", impl="`K.banner(type, titre, texte, action, spec)`",
 props=[("type","enum","crit | warn | ok | info","—","oui","ton et icône"),("titre","texte","—","—","oui","13,5 px gras"),("texte","texte","—","—","non","--ink-2"),("action","HTML","—","—","non","")],
 variants=[("crit","blocage, erreur métier","--coral / --coral-ink, icône alerte"),("warn","avertissement","--amber"),("ok","succès durable","--mint-2"),("info","information","--sky")],
 states=[], transitions=[], responsive="Les actions passent sous le texte.", a11y=["role=alert pour crit (à ajouter, L-11)"], bad=["Bandeau collé à la carte précédente"], accept=["Espace de 16 px avant un bandeau qui suit une carte"], dec=[])

comp(id="DS-TOAST", name="Notification éphémère", fam="feedback", status="PARTIEL", desc="Message court en bas à droite après une action, avec annulation éventuelle.", resp="Confirmer une action.",
 parents="pile `.toasts`", children="icône verte, texte, bouton Annuler", deps="--ink, --z-toast", impl="`P.toast(message, annuler)` (shell.js)",
 props=[("message","texte","—","—","oui",""),("annuler","fonction","—","—","non","bouton « Annuler »")], variants=[("succès","—","fond --ink, icône verte")],
 states=[("visible","action","délai (≈ 4 s, à confirmer)","glissement .15s")], transitions=[], responsive="Bas droit, largeur max 420 px.", a11y=["role=status / aria-live=polite (à vérifier, L-12)"], bad=["Toast pour une erreur bloquante (utiliser DS-BANNER)"], accept=["—"], dec=["DEC-08"])

comp(id="DS-TOOLTIP", name="Infobulle", fam="feedback", status="PARTIEL", desc="Bulle sombre affichée au survol ou au focus de tout élément `data-tip`.", resp="Expliquer une icône ou une règle.",
 parents="global", children="b (titre), texte, `.src`", deps="--ink, --z-tooltip, --shadow-float", impl="`showTip`/`hideTip` (shell.js) sur mouseover/focusin de `[data-tip]`",
 props=[("data-tip","texte","—","—","oui",""),("data-tip-t","texte","titre","—","non",""),("data-src","texte","référence","—","non","")], variants=[("simple","icônes","—"),("riche","DS-INFO","titre + source"),("graphique (.ct-tip)","DS-CHART","—"),("planning (.gt-tip)","PT-GANTT","carte claire 300 px")],
 states=[("hidden","—","—","—"),("visible","survol/focus","sortie/blur","max 320 px, 12,5 px")], transitions=[], responsive="Masquée sur écrans tactiles sans survol.", a11y=["Contenu aussi accessible au focus", "aria-describedby à ajouter (L-13)"], bad=["Information indispensable uniquement en infobulle"], accept=["Toute icône seule a une infobulle"], dec=[])

comp(id="DS-MODAL", name="Fenêtre modale", fam="feedback", status="COMPLET", desc="Fenêtre centrée sur voile, pour une saisie courte ou une lecture.", resp="Tâche courte bloquante.",
 parents="`.scrim`", children="`.drawer-h` (titre + fermer), corps, pied d'actions", deps="--scrim, --z-modal, --r-lg, --shadow-float", impl="`K.modal(id, titre, corps, pied, {w, close, spec})`",
 props=[("w","px","largeur max","680","non",""),("close","code","action de fermeture","état par défaut","non","")], variants=[("standard","1 à 3 champs, lecture","max 80vh, défilement interne")],
 states=[("open","action","fermer, clic voile, Échap","voile flouté 2 px")], transitions=[("open","Annuler / ✕ / voile","—","closed","—")], responsive="Largeur 100 % - 32 px sur mobile.", a11y=["role=dialog + aria-label", "Piège de focus et retour du focus à prévoir (L-14)", "Échap ferme"],
 bad=["Formulaire de création de plus de 3 champs en modale (règle : page dédiée)"], accept=["Création > 3 champs en PT-FORM-PAGE"], dec=[])

comp(id="DS-DRAWER", name="Panneau latéral", fam="feedback", status="COMPLET", desc="Panneau à droite (440 px) pour un détail ou une action contextuelle.", resp="Consulter ou agir sans quitter la liste.",
 parents="body", children="`.drawer-h`, `.drawer-b`, pied", deps="--z-drawer, --shadow-float", impl="`K.drawer(id, titre, corps, pied, {w, close, spec})`",
 props=[("w","px","—","440","non","")], variants=[("standard","détail, saisie courte, dérogation","pleine hauteur")], states=[("open","—","fermer","—")], transitions=[], responsive="100 % de largeur sur mobile.", a11y=["Même exigences que DS-MODAL"],
 bad=["Formulaire de création long en panneau"], accept=["—"], dec=[])

comp(id="DS-CONFIRM", name="Dialogue de confirmation", fam="feedback", status="COMPLET", desc="Modale courte (460 px) avec icône, texte et deux boutons, avant une action engageante.", resp="Éviter les actions involontaires.",
 parents="DS-MODAL", children="icône tonale, texte, Annuler (ghost) + Confirmer (pri)", deps="—", impl="`P.confirm(titre, texte, libellé, callback, ton)` (kit.js)",
 props=[("titre","texte","—","—","oui",""),("texte","texte","nomme l'objet et la conséquence","—","oui",""),("libellé","texte","verbe d'action","—","oui",""),("ton","ton","amber par défaut","amber","non","")],
 variants=[("standard","restitution, suppression, effacement","—")], states=[("open","clic sur l'action","Annuler / Confirmer / voile","focus sur Confirmer")], transitions=[("open","Confirmer","—","closed + action + toast","—"),("open","Annuler","—","closed","aucun effet")],
 responsive="—", a11y=["Focus initial sur le bouton de confirmation ; Échap = Annuler"], bad=["Action irréversible sans confirmation"], accept=["Toute action engageante passe par ce dialogue"], dec=[])

comp(id="DS-ERRBOX", name="Erreur technique et accès refusé", fam="feedback", status="COMPLET", desc="États génériques de page : erreur technique (réessayer) et accès refusé.", resp="Expliquer l'impossibilité.",
 parents="page", children="`.ill`, h2, p, actions", deps="--slate", impl="`.errbox`, `.denied` (maquette-bar.js, états génériques)",
 props=[], variants=[("erreur","échec de chargement","carte avec bouton Réessayer"),("refusé","droits insuffisants","illustration 72 px, texte centré")], states=[], transitions=[], responsive="—", a11y=["Titre h2"], bad=["Écran blanc"], accept=["Tout écran dispose des 4 états génériques"], dec=[])

# ---------------------------------------------------------------- NAVIGATION
comp(id="DS-SIDEBAR", name="Menu latéral", fam="navigation", status="COMPLET", desc="Menu sombre à groupes repliables, repliable en mode icônes.", resp="Navigation principale par rôle.",
 parents="DS-SHELL", children="marque, DS-NAV-ITEM, `.nav-sub`, `.side-toggle`, `.side-fly` (sous-menu flottant en mode replié), pied", deps="--side, --side-2, --side-text",
 impl="`P.renderShell` (shell.js), menus par rôle dans roles.js",
 props=[("menu","enum","full | mini","full","—","mémorisé et transmis dans l'URL")], variants=[("déplié","≥ 1280 px","256 px"),("replié (.app.mini)","choix ou < 1280 px","icônes, sous-menus flottants")],
 states=[("groupe ouvert","contient l'écran courant ou clic","clic","chevron bas"),("replié","bouton","bouton","—")], transitions=[], responsive="Remplacé par DS-BOTTOM-NAV sous 760 px.", a11y=["nav aria-label « Menu principal » ; groupes aria-expanded", "Contraste du pied #5D6B79 sur --side : 3,49:1 (A11Y-01)"],
 bad=["Entrée de menu vers un écran non autorisé"], accept=["Menu strictement dérivé des droits du rôle"], dec=["DEC-01"])

comp(id="DS-NAV-ITEM", name="Entrée de menu", fam="navigation", status="COMPLET", desc="Lien du menu latéral avec pastille d'icône et compteur.", resp="—", parents="DS-SIDEBAR", children="`.pi`, `.nl`, `.cnt`", deps="—",
 impl="`item()` (shell.js)", props=[("on","booléen","écran courant ou écran parent (PAGE.parent)","—","—","")],
 variants=[("niveau 1","—","13,5 px/600, pastille 28 px"),("sous-entrée","—","12,8 px, pastille 24 px")], states=[("hover","—","—","fond --side-2, texte blanc"),("on","—","—","fond vert 14 %, pastille verte"),("bientôt","écran non livré","—","« lot n »")],
 transitions=[], responsive="—", a11y=["aria-current=page"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-TOPBAR", name="Barre supérieure", fam="navigation", status="COMPLET", desc="Barre collante : recherche globale, action « Envoyer les documents réglementaires », boutons icônes, menu utilisateur.", resp="Outils globaux.",
 parents="DS-SHELL", children="DS-SEARCH-TRIGGER, DS-BUTTON, DS-ICON-BUTTON, DS-USER-CHIP", deps="--z-topbar", impl="`P.renderShell`", props=[], variants=[("standard","—","padding 12/32 px, filet bas")], states=[], transitions=[], responsive="Recherche réduite et actions masquées sous 760 px.", a11y=["header"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-SEARCH-TRIGGER", name="Recherche globale", fam="navigation", status="COMPLET", desc="Capsule qui ouvre la palette de recherche (Ctrl K).", resp="Recherche instantanée.", parents="DS-TOPBAR", children="icône, texte, kbd", deps="--surface-2",
 impl="`P.openSearch`, `P.searchResults` (shell.js)", props=[], variants=[("capsule","—","300 px max 40vw")], states=[("palette ouverte","clic / Ctrl K","Échap","modale de résultats groupés"),("aucun résultat","—","—","état vide")], transitions=[], responsive="—", a11y=["Raccourci annoncé dans aria-label ; contraste du texte 4,1:1 (A11Y-01)"], bad=["—"], accept=["—"], dec=["DEC-01"])

comp(id="DS-USER-CHIP", name="Menu utilisateur", fam="navigation", status="COMPLET", desc="Avatar, nom et rôles ; ouvre le menu (déconnexion…).", resp="—", parents="DS-TOPBAR", children="DS-AVATAR", deps="—", impl="`P.userMenu`",
 props=[], variants=[("standard","—","capsule")], states=[("menu ouvert","clic","clic extérieur","menu flottant")], transitions=[], responsive="Nom masqué sur mobile.", a11y=["aria-haspopup=menu"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-BOTTOM-NAV", name="Barre de navigation mobile", fam="navigation", status="COMPLET", desc="Barre basse sous 760 px : 4 raccourcis + « Plus ».", resp="Navigation mobile.", parents="DS-SHELL", children="liens icône + libellé", deps="--z-bottom-nav",
 impl="`P.renderShell`", props=[], variants=[("standard","—","—")], states=[("on","écran courant","—","—")], transitions=[], responsive="Visible sous 760 px uniquement.", a11y=["nav aria-label"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-BREADCRUMB", name="Fil d'Ariane", fam="navigation", status="COMPLET", desc="Chemin de la page.", resp="Situer et remonter.", parents="haut de page", children="liens, séparateur ›, élément courant", deps="--muted",
 impl="`K.crumbs([[libellé, cible]])`", props=[], variants=[("standard","—","12,5 px")], states=[("courant","—","—","--ink-2 700, aria-current")], transitions=[], responsive="Passe à la ligne.", a11y=["nav aria-label « Fil d'Ariane » ; contraste --muted sur --ground 3,76:1 (A11Y-01)"], bad=["—"], accept=["—"], dec=["DEC-01"])

comp(id="DS-PAGE-HEADER", name="En-tête de page", fam="layout", status="COMPLET", desc="Sur-titre, titre h1, sous-titre, badge et actions de page.", resp="Identifier l'écran.", parents="page", children="`.eyebrow`, h1, `.sub`, `.ph-actions`", deps="--fs-3xl",
 impl="`K.ph({eyebrow, title, badge, sub, actions})` ; `K.fiche` pour les fiches objet (avatar, badge, KPI d'en-tête)", props=[], variants=[("page de liste","—","h1 28 px/800"),("fiche objet (K.fiche)","—","avatar/icône, badge de statut, mini-KPI")],
 states=[], transitions=[], responsive="Actions sous le titre quand la place manque.", a11y=["Un seul h1 par page"], bad=["Plusieurs h1"], accept=["—"], dec=[])

comp(id="DS-TABS", name="Onglets", fam="navigation", status="COMPLET", desc="Onglets avec compteurs colorés et flèches de défilement quand ils débordent.", resp="Sections d'un même objet.",
 parents="fiches", children="`.tab`, `.tab-n`, `.tabs-arr`", deps="--green", impl="`K.tabs(liste, actif, fonction)` ; `tabArrows` (ux.js)", props=[("compteur","nombre","—","—","non","pastille .tab-n")],
 variants=[("standard","—","soulignement 2,5 px vert sur l'onglet actif")], states=[("actif","clic","—","texte --ink"),("débordement","trop d'onglets","—","flèches gauche/droite, défilement sans barre")], transitions=[], responsive="Défilement horizontal avec flèches.", a11y=["role=tablist/tab, aria-selected"], bad=["Barre de défilement visible"], accept=["Compteurs colorés"], dec=[])

comp(id="DS-SECTION-TABS", name="Onglets de contenu « sur cette page »", fam="navigation", status="COMPLET", desc="Barre collante générée sur les pages longues (≥ 3 sections) : chaque onglet remplace la section affichée.", resp="Éviter les pages trop longues.",
 parents="sous `.ph`", children="titre, `.ux-links` (role=tablist), bouton haut de page", deps="--z-sticky-section, --top-h", impl="`sectionNav` (ux.js) ; classes `.ux-hide`, `.ux-tg`",
 props=[], variants=[("onglets de contenu","page longue sans onglets propres","—")], states=[("collée (.stuck)","défilement sous l'en-tête","—","ombre"),("section active","clic","autre clic","une seule section visible, mise en page ramenée à une colonne"),("mémorisée","re-rendu","—","onglet conservé")],
 transitions=[], responsive="Liens défilants.", a11y=["role=tab + aria-selected"], bad=["Ancres qui font défiler"], accept=["Le premier onglet est affiché par défaut"], dec=[])

# ---------------------------------------------------------------- PATTERNS / EDITABLE
comp(id="PT-DASHBOARD", name="Tableau de bord personnalisable (blocs éditables)", fam="editable-blocks", status="PARTIEL", scope="pattern",
 desc="Grille de 4 colonnes de blocs déplaçables, redimensionnables (1 à 4 colonnes), masquables, réaffichables, avec disposition enregistrée dans le profil (Ma journée E-02, tous profils).",
 resp="Personnaliser l'accueil.", parents="E-02", children="`.dash-c` (bloc, container query `bloc`), `.dash-it` (barre d'outils du bloc), `.dash-bar` (barre d'édition), `.dash-ghost` (fantôme de glissement), `.dash-ph` (emplacement de dépôt), boutons largeur 1–4, ↑ ↓, masquer",
 deps="--z-drag, --dur-base, unités de grille 8 px", impl="`P.dash(hôte, blocs, {key, spec, after})` (dash.js) ; stockage `pulsar-dash-<rôles>:<persona>` v2 ; spec : table user_preference, PUT /api/me/preferences/ma_journee",
 props=[("blocs","liste","{id, titre, w (1–4), html}","—","oui",""),("key","texte","clé de préférence","—","oui","")],
 variants=[("consultation","—","blocs sans contrôles"),("édition","bouton « Personnaliser ma journée »","barre sombre collante, poignées, boutons visibles au survol et au clavier")],
 states=[("consultation","—","—","—"),("survol de bloc (édition)","—","—","barre d'outils du bloc visible"),("édition","clic Personnaliser","Terminé","barre `.dash-bar.on`"),
  ("glissement","pointeur maintenu sur la poignée","relâchement","fantôme sous le curseur ; les autres blocs ne bougent pas ; emplacement en pointillés"),
  ("dépôt sur un bloc (zone centrale)","relâchement au centre d'un bloc","—","échange de place et de largeur + toast « Annuler »"),
  ("dépôt entre blocs","relâchement sur l'emplacement","—","insertion"),("bloc masqué","bouton masquer","« Ajouter un bloc »","retiré de la grille, listé dans le menu d'ajout"),
  ("enregistré","toute modification","—","indicateur « enregistré » `.dash-saved`"),("réinitialisé","Rétablir la disposition par défaut","—","disposition initiale du rôle"),
  ("échec d'enregistrement, conflit de modification, perte de connexion","—","—","ABSENTS (stockage local dans la maquette) — DEC-09")],
 transitions=[("consultation","Personnaliser","—","édition",""),("édition","glisser-déposer","—","édition (disposition modifiée)","enregistrement immédiat"),("édition","Terminé","—","consultation","—"),("édition","Échap pendant un glissement","—","édition (annulé)","—")],
 responsive="Chaque bloc s'adapte à sa propre largeur (container queries `bloc` 300/330/420/480/560/640/680/820/980 px) ; zone `jb` sous 700 px : contrôles toujours visibles, boutons ↑ ↓ à la place du glisser.",
 a11y=["Alternatives clavier au glisser-déposer : boutons ↑ ↓ et largeur", "Annonce des déplacements (aria-live) à ajouter (L-15)"],
 bad=["Contrôles masqués sous 1 024 px", "Blocs qui bougent pendant le glissement"], accept=["Toutes les actions possibles au clavier", "Disposition rechargée identique"], dec=["DEC-09"])

comp(id="PT-FORM-PAGE", name="Page de création", fam="patterns", status="COMPLET", scope="pattern",
 desc="Gabarit de toute création de plus de 3 champs : sections numérotées (libellé à gauche, champs à droite), encadré « Ce qui se passe ensuite », barre d'actions collante.",
 resp="Créer un objet métier.", parents="écrans E-xxC, E-23", children="`.fp-sec` (`.fp-n`, `.fp-l`, `.fp-f`), `.fp-aside` (DS-CARD, `.fp-next`), `.fp-bar` (mention obligatoire, Annuler, action)", deps="--gap-blocks",
 impl="`K.formPage({crumbs, eyebrow, title, sub, banner, sections, aside, back, submit, extra})` ; `K.next`, `K.checks`, `K.radios` ; `P.done` (message puis retour)",
 props=[("sections","liste","{t, d, html, spec}","—","oui",""),("submit","[libellé, action]","—","—","non","absent = action impossible (ex. doublon)"),("back","[libellé, écran]","—","—","oui","")],
 variants=[("standard","—","colonne principale + aside 300 px"),("bloquée","doublon, chevauchement","bandeau crit + pas de bouton de création")],
 states=[("saisie","—","—","—"),("invalide","contrôle d'un champ","correction","message sous le champ"),("bloquée","règle métier","—","bandeau + bouton absent"),("enregistrée","action","—","toast puis retour à l'écran cible")],
 transitions=[("saisie","Créer","valide","écran cible","toast"),("saisie","Annuler","—","écran d'origine","modifications perdues — confirmation de sortie à ajouter (DEC-10)")],
 responsive="Sous 1 100 px, aside sous le formulaire ; sous 760 px, libellé au-dessus des champs.", a11y=["Une section = un groupe ; ordre de tabulation naturel"], bad=["Création longue en modale"], accept=["Mention des champs obligatoires et barre d'actions toujours visible"], dec=["DEC-10"])

comp(id="PT-FILTER-BAR", name="Barre de filtres combinés", fam="patterns", status="COMPLET", scope="pattern", desc="Filtres ajoutables et retirables (critère + valeur), compteur de résultats.", resp="Filtrer finement une liste.",
 parents="E-18", children="DS-CHIP .cf-chip, deux DS-COMBOBOX, bouton Ajouter, Tout effacer, compteur", deps="—", impl="CVthèque E-18 (`P._cf*`)",
 props=[], variants=[("standard","—","—")], states=[("aucun filtre","—","—","texte d'aide"),("filtres actifs","ajout","retrait","puces sombres avec ✕")], transitions=[], responsive="Passe à la ligne.", a11y=["Boutons ✕ nommés"], bad=["Filtre impossible à retirer"], accept=["Ajout, retrait, tout effacer"], dec=[])

comp(id="PT-GANTT", name="Planning (Gantt)", fam="patterns", status="COMPLET", scope="metier", desc="Planning par consultant : navigation temporelle, durée 3–12 mois, bandeau des années, barres de mission, absences, aujourd'hui, filtre client, infobulle riche.", resp="Piloter les ressources.",
 parents="E-25", children="`.gt-*`", deps="--mint-2, --amber, --sky-ink, --z-floating-tip", impl="E-25", props=[], variants=[("mission","signée","plein"),("prévu","non signé","pointillé"),("intercontrat","—","hachures ambre")],
 states=[("survol d'une barre","—","—","infobulle détaillée"),("filtré par client","—","—","autres lignes masquées")], transitions=[], responsive="Défilement horizontal, largeur min 95 px par mois.", a11y=["Barres focusables (tabindex) avec infobulle au focus"], bad=["—"], accept=["—"], dec=[])

comp(id="MT-CONNECTOR", name="Carte connecteur", fam="metier", status="COMPLET", scope="metier", desc="Carte d'un connecteur : logo, domaine, statut, 24 dernières exécutions, métriques, avertissement.", resp="Supervision.",
 parents="E-92", children="`.cx-*`", deps="—", impl="E-92", props=[], variants=[("ok, avertissement, erreur","—","—")], states=[("survol","—","—","élévation")], transitions=[], responsive="—",
 a11y=["Logos texte blanc sur rouge 3,92:1 (Gmail) et bleu 4,48:1 (Lemlist) — A11Y-01"], bad=["Couleurs de marques tierces hors tokens (EX-03)"], accept=["—"], dec=[])
comp(id="MT-CONTROL-TILE", name="Tuile de contrôle", fam="metier", status="COMPLET", scope="metier", desc="Tuile de conformité : liseré de priorité, domaine, statut, résumé, lien.", resp="Synthèse de contrôles.", parents="E-96", children="`.cf-*`", deps="--cf", impl="E-96",
 props=[], variants=[("coral prioritaire, amber à surveiller, sky information","—","liseré 4 px")], states=[], transitions=[], responsive="auto-fill 300 px", a11y=["—"], bad=["—"], accept=["—"], dec=[])
comp(id="MT-DOC-TILE", name="Tuile de document", fam="metier", status="COMPLET", scope="metier", desc="Tuile dense d'un document téléchargeable (bulletins).", resp="—", parents="E-73", children="`.pay-*`", deps="—", impl="E-73", props=[], variants=[("standard","—","190 px min")], states=[("survol","—","—","bordure verte, fond menthe")], transitions=[], responsive="—", a11y=["Bouton entier avec title"], bad=["—"], accept=["—"], dec=[])
comp(id="MT-LOST-CARD", name="Carte « argent perdu »", fam="metier", status="COMPLET", scope="metier", desc="Carte d'alerte chiffrée cliquable avec graphique.", resp="—", parents="E-50", children="`.lost-*`, DS-CHART", deps="--coral", impl="E-50", props=[], variants=[("BU, direction","—","—")], states=[("survol","—","—","élévation")], transitions=[], responsive="Graphique masqué sur mobile.", a11y=["—"], bad=["—"], accept=["—"], dec=[])

comp(id="TPL-AUTH", name="Gabarit authentification", fam="templates", status="ABSENT", scope="template", desc="Écran de connexion et d'activation (E-01) : visuel à gauche, formulaire à droite. Styles locaux à la page.", resp="—", parents="E-01", children="`.auth-*`, DS-OTP", deps="—", impl="styles dans `_src/e-01-connexion.html` (EX-01)", props=[], variants=[("connexion, code, activation, verrouillé, secours","—","—")], states=[], transitions=[], responsive="Visuel masqué sur mobile.", a11y=["—"], bad=["—"], accept=["Styles migrés dans la feuille de composants"], dec=[])
comp(id="TPL-ONBOARDING", name="Gabarit parcours d'accueil", fam="templates", status="ABSENT", scope="template", desc="Parcours en 15 étapes (E-71) : étapes verticales, carte, lecteur de document, pied d'actions, confettis.", resp="—", parents="E-71", children="`.onb-*`, `.vsteps`, `.reader`", deps="—", impl="styles locaux (EX-01)", props=[], variants=[], states=[], transitions=[], responsive="Barre de progression mobile `.mob-prog`.", a11y=["—"], bad=["—"], accept=["Styles migrés"], dec=[])
comp(id="TPL-PORTAL", name="Gabarit portail externe", fam="templates", status="ABSENT", scope="template", desc="Portails freelance, partenaire SDR et lien candidat (E-81, E-82, E-83), sans menu latéral.", resp="—", parents="E-81/82/83", children="`.pt-top`, `.pt-body`", deps="—", impl="styles locaux (EX-01)", props=[], variants=[], states=[], transitions=[], responsive="—", a11y=["—"], bad=["—"], accept=["Styles migrés"], dec=[])
comp(id="MT-CRA-CALENDAR", name="Calendrier de CRA", fam="metier", status="ABSENT", scope="metier", desc="Calendrier mensuel de saisie du CRA (E-30) : jours, demi-journées, absences PayFit, fériés, astreintes, compteurs.", resp="Saisie d'activité.", parents="E-30", children="`.cal`, `.day`, `.dv`, `.wk-nav`, `.legend`, `.attest`", deps="--mint, --sky", impl="styles locaux (EX-01)",
 props=[], variants=[("jour : 1, ½ matin, ½ après-midi, 0, férié, week-end, absence","—","—")], states=[("brouillon, complet, bloqué, dérogation, soumis, verrouillé, correction","états d'écran E-30","—","—")], transitions=[("jour","clic","—","valeur suivante","1 → ½ matin → ½ après-midi → 0")], responsive="Liste de jours sur mobile.", a11y=["Grille de boutons nommés (date + valeur)"], bad=["—"], accept=["Styles migrés"], dec=[])
comp(id="MT-ORGCHART", name="Organigramme", fam="metier", status="ABSENT", scope="metier", desc="Organigramme daté des BU (E-101).", resp="—", parents="E-101", children="`.org`, `.ocard`, `.top-node`", deps="—", impl="styles locaux (EX-01)", props=[], variants=[], states=[], transitions=[], responsive="Défilement.", a11y=["Région défilante focusable (violation axe scrollable-region-focusable, A11Y-05)"], bad=["—"], accept=["—"], dec=[])

comp(id="DS-SHELL", name="Coque d'application", fam="layout", status="COMPLET", scope="template", desc="Grille menu latéral (256 px) + colonne principale (barre supérieure, contenu max 1 440 px, panneau documentation 340 px optionnel).", resp="Structure commune de tous les écrans internes.",
 parents="body", children="DS-SIDEBAR, DS-TOPBAR, `#page`, PT-DOC-PANEL, DS-BOTTOM-NAV", deps="--ground", impl="`_build.py` (SHELL_OPEN/CLOSE) + `P.renderShell`",
 props=[("shell","booléen","PAGE.shell","true","non","false = gabarit sans coque (E-01, portails)")], variants=[("interne","—","menu + barre"),("sans coque (.no-shell)","authentification, portails","—"),("mini (.mini)","menu replié","icônes")],
 states=[("doc ouverte (.with-doc)","bouton aide","bouton aide","colonne 340 px à droite")], transitions=[], responsive="Menu replié < 1 280 px ; barre basse < 760 px.", a11y=["Repères main, nav, header"], bad=["Écran interne sans coque"], accept=["—"], dec=["DEC-11"])
comp(id="DS-TONE", name="Tons sémantiques", fam="layout", status="COMPLET", desc="Classes `.t-{ton}` (fond) et `.c-{ton}` (encre) pour green, sky, amber, violet, coral, teal, slate, yellow, red, orange.", resp="Coder une signification par une paire de couleurs contrastée.",
 parents="DS-PILL, pastilles `.pi`, DS-KPI, DS-AVATAR", children="—", deps="tokens --{ton} / --{ton}-ink", impl="components.css l. 108-117",
 props=[("ton","enum","10 tons","—","oui","")], variants=[("fond + encre","toujours ensemble","—")], states=[], transitions=[], responsive="—", a11y=["Contraste encre/fond ≥ 4,5:1 sauf orange 4,26:1 (DEC-01)"], bad=["`.t-*` sans `.c-*` correspondant", "Ton choisi hors table des statuts"], accept=["Ton issu de states/statuts.md pour un statut"], dec=["DEC-01"])
comp(id="DS-ICON", name="Icône SVG", fam="layout", status="COMPLET", desc="Icône au trait 1,8 px, currentColor.", resp="Doubler un libellé ou une couleur.", parents="tous", children="—", deps="currentColor", impl="`P.icon(nom, taille)` (shell.js)",
 props=[("taille","enum","défaut 18 | s16 | s14 | s22","18","non","")], variants=[("18 / 16 / 14 / 22 px","—","—")], states=[], transitions=[], responsive="—", a11y=["aria-hidden=true ; icône seule interactive nommée"], bad=["Icône externe ou emoji"], accept=["—"], dec=[])
comp(id="DS-TOUR", name="Visite guidée", fam="feedback", status="COMPLET", scope="pattern", desc="Bulle d'étape + anneau de mise en évidence, recalée en continu (défilement, redimensionnement).", resp="Découverte d'un écran à la première visite.",
 parents="body", children="`.tour`, `.tour-ring`", deps="--z-tour, --z-tour-ring", impl="`P.startTour` (shell.js), étapes dans PAGE.tour",
 props=[("étapes","liste","{sel, t, d}","—","oui","")], variants=[("standard","—","320 px")], states=[("étape n/N","Suivant","Passer / fin","anneau vert + voile")], transitions=[("étape","Suivant","—","étape suivante","—"),("étape","Passer / Échap","—","fermée","mémorisée par écran et rôle")],
 responsive="Bulle repositionnée dans la fenêtre.", a11y=["role=dialog, focus sur Suivant"], bad=["Bulle décalée de l'élément visé"], accept=["Recalage au défilement et au redimensionnement"], dec=[])
comp(id="PT-DOC-PANEL", name="Panneau de documentation de page", fam="patterns", status="COMPLET", scope="pattern", desc="Colonne d'aide de l'écran (but, sections, règles).", resp="Aide contextuelle.", parents="DS-SHELL", children="contenu PAGE.doc", deps="—", impl="shell.js",
 props=[], variants=[("ouvert / fermé","bouton aide de la barre","340 px")], states=[], transitions=[], responsive="Masqué sous 760 px.", a11y=["aside aria-label"], bad=["—"], accept=["—"], dec=[])
comp(id="MT-SITUATION", name="Cartes de situation (Mon espace)", fam="metier", status="COMPLET", scope="metier", desc="Cartes catégorie / mission / manager alignées en haut et de même hauteur.", resp="—", parents="E-70", children="`.sit-c`", deps="—", impl="E-70",
 props=[], variants=[("standard","—","—")], states=[], transitions=[], responsive="Passent à la ligne.", a11y=["—"], bad=["Cartes décalées"], accept=["Même hauteur, alignées en haut"], dec=[])
