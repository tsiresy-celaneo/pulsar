# Audit du Design System existant

## État initial

Deux références coexistaient :

1. **Design System OneCrew v1.0** (PDF du 10/11/2026) : 13 sections — principes, couleurs de marque, neutres clair/sombre, tons sémantiques, typographie, rayons/ombres/espacements, boutons, badges/pastilles/puces, échelle d’urgence, cartes/KPI/formulaires, navigation, tableaux/icônes/états.
2. **design-system.html** (page de la maquette Pulsar) : couleurs, typographie, boutons, statuts, urgence, cartes et indicateurs, formulaires, tableaux, retours et états, navigation, composants métier, règles d’affichage des données, icônes, outils de maquette.

Aucune fiche composant détaillée (API, états, transitions, accessibilité, critères d’acceptation), aucun token d’espacement, de typographie, de z-index ou de mouvement, aucune règle pour agents IA, aucun contrôle automatisé.

## Périmètre analysé

- 84 écrans de la maquette (sources `_src/*.html`), 392 états métier déclarés.
- 742 rendus réels dans Chromium (659 à 1 440 px : chaque écran × chaque état en Super administrateur + les 505 étapes de la recette guidée dans le rôle de l’étape ; 83 à 390 px).
- 83 écrans audités avec axe-core.
- Code : tokens.css, components.css (838 lignes), kit.js, ux.js, shell.js, dash.js, maquette-bar.js, styles locaux de 7 écrans.
- Non accessibles ou non analysés : maquette OneCrew « Refonte UI » source du PDF (seul le PDF est disponible), éventuel code de production (inexistant), thème sombre en rendu réel (tokens analysés, rendus non capturés), interactions tactiles réelles.

## Couverture par composant (avant → après v2.0)

| Statut | Nombre |
|---|---|
| ABSENT | 5 |
| COMPLET | 46 |
| INCOHÉRENT | 1 |
| PARTIEL | 13 |

Détail : `components/README.md`.

## Constats

| Réf. | Constat | Traitement |
|---|---|---|
| C-01 | `--ink-3` utilisé sans être défini | corrigé (N-01) |
| C-02 | Couleurs en dur dans components.css : 87 hexadécimales, 25 rgba | EX-05, lint en avertissement |
| C-03 | 18996 styles en ligne mesurés, dont 333 avec couleur | DEC-12 |
| C-04 | 33 tailles de police rendues pour une échelle de 15 | échelle `--fs-*`, DEC-12 |
| C-05 | 21 rayons rendus distincts | échelle `--r-*` |
| C-06 | 22 valeurs de z-index sans échelle | échelle `--z-*` |
| C-07 | Contraste de `--muted` < 4,5:1 sur 3 fonds | DEC-01 |
| C-08 | Taille de valeur KPI divergente (36 / 32 / 28 / 24) | DEC-02 |
| C-09 | Deux apparences de cases à cocher | DEC-06 |
| C-10 | Styles locaux sur 7 écrans (auth, onboarding, portails, CRA, organigramme) | EX-01 |
| C-11 | Points de rupture 760 / 767 px | DEC-11 |
| C-12 | 6 règles axe en violation (voir accessibility/README.md) | lacunes L-xx |
| R-01 | Débordement horizontal à 390 px : E-102, E-18, E-46C | à corriger |
| C-13 | États non représentés : bouton loading, combobox asynchrone, erreurs d’enregistrement | DEC-03, DEC-05, DEC-09 |

Aucune refonte n’a été faite : seules les corrections N-01 à N-05 (sans changement visuel hors N-01) ont été appliquées.
