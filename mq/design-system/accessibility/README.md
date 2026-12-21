# Accessibilité

Référentiel : WCAG 2.2 niveau AA et RGAA 4.1.

## Exigences transversales

- Contraste texte ≥ 4,5:1 (3:1 pour le grand texte et les composants d’interface).
- Focus visible sur tout élément interactif : `outline: 2px solid var(--green)`, décalage 2 px.
- Cible minimale 24×24 px (2.5.8).
- Couleur jamais seule porteuse d’information (icône + libellé).
- Navigation clavier complète, ordre logique, Échap ferme les surcouches.
- `prefers-reduced-motion` respecté.

## Audit automatique axe-core 4.10

83 écrans audités (état par défaut, 1 440 px), règles wcag2a/aa, wcag21a/aa, wcag22aa. Écrans sans violation : 0.

| Réf. | Règle | Impact | Écrans | Nœuds | Description | Exemples |
|---|---|---|---|---|---|---|
| A11Y-01 | color-contrast | serious | 83 | 1673 | Elements must meet minimum color contrast ratio thresholds | `.side-foot`<br>`.search-trigger > span` |
| A11Y-02 | target-size | serious | 5 | 44 | All touch targets must be 24px large, or leave sufficient space | `tr:nth-child(1) > td[data-l="Consultant"] > b > .v-person[href$="e-27-fiche-ressource.html"][data-e="E-27"]`<br>`tr:nth-child(1) > td[data-l="Consultant"] > .muted > .v-client[href$="e-11-fiche-compte.html"][data-e="E-11"]` |
| A11Y-03 | link-in-text-block | serious | 2 | 3 | Links must be distinguishable without relying on color | `a[href$="e-11-fiche-compte.html"]` |
| A11Y-04 | select-name | critical | 2 | 12 | Select element must have an accessible name | `tr:nth-child(1) > td[data-l="Catégorie"] > span[data-spec="cat"] > select[onclick="event.stopPropagation()"][onchange="PULSAR.setEtat('categorie')"]`<br>`tr:nth-child(2) > td[data-l="Catégorie"] > span[data-spec="cat"] > select[onclick="event.stopPropagation()"][onchange="PULSAR.setEtat('categorie')"]` |
| A11Y-05 | scrollable-region-focusable | serious | 1 | 1 | Scrollable region must have keyboard access | `div[data-spec="board"] > div` |
| A11Y-06 | label | critical | 1 | 8 | Form elements must have labels | `td:nth-child(1) > .ctl[value="0 %"]`<br>`.r > .ctl[value="0 %"]` |

## Lacunes de composants

| Réf. | Composant | Lacune |
|---|---|---|
| L-02 | DS-FIELD | Message d’erreur non relié par aria-describedby |
| L-03 | DS-CONTROL / DS-CHECKBOX | État disabled non stylé |
| L-04 | DS-COMBOBOX | aria-activedescendant absent |
| L-05 | DS-CARD | Certaines cartes cliquables sont des div |
| L-06 | DS-TABLE | aria-sort absent |
| L-07 | DS-STEPS | aria-current=step absent |
| L-08 | DS-TIMELINE | Structure de liste absente |
| L-09 | DS-CHART | Alternative textuelle absente |
| L-10 | DS-PROGRESS | role=progressbar absent |
| L-11 | DS-BANNER | role=alert absent sur crit |
| L-12 | DS-TOAST | aria-live à vérifier |
| L-13 | DS-TOOLTIP | aria-describedby absent |
| L-14 | DS-MODAL / DS-DRAWER | Piège de focus et retour du focus absents |
| L-15 | PT-DASHBOARD | Annonce des déplacements absente |

Les contrôles manuels (lecteur d’écran, zoom 200 %, navigation clavier complète) n’ont pas été réalisés : ils restent à faire avant mise en production.
