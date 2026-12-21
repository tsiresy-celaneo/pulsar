# DS-TOOLTIP — Infobulle

> Statut : **PARTIEL** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Bulle sombre affichée au survol ou au focus de tout élément `data-tip`.
- **Responsabilité** : Expliquer une icône ou une règle.
- **Composants parents** : global
- **Sous-composants** : b (titre), texte, `.src`
- **Dépendances (tokens)** : --ink, --z-tooltip, --shadow-float
- **Implémentation de référence** : `showTip`/`hideTip` (shell.js) sur mouseover/focusin de `[data-tip]`
- **Sélecteur canonique** : `.tip` · classes : `tip`
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| data-tip | texte | — | — | oui |  |
| data-tip-t | texte | titre | — | non |  |
| data-src | texte | référence | — | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| simple | icônes | — | — |
| riche | DS-INFO | titre + source | — |
| graphique (.ct-tip) | DS-CHART | — | — |
| planning (.gt-tip) | PT-GANTT | carte claire 300 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| hidden | — | — | — |
| visible | survol/focus | sortie/blur | max 320 px, 12,5 px |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Masquée sur écrans tactiles sans survol.

## Accessibilité

- Contenu aussi accessible au focus
- aria-describedby à ajouter (L-13)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TOOLTIP` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TOOLTIP.png`.

### Utilisations interdites

- Information indispensable uniquement en infobulle

## Critères d’acceptation

- [ ] Toute icône seule a une infobulle
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
