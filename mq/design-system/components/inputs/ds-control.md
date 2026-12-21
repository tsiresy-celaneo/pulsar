# DS-CONTROL — Contrôle de saisie

> Statut : **PARTIEL** · Famille : inputs · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Élément natif input, select ou textarea stylé.
- **Responsabilité** : Saisie d'une valeur.
- **Composants parents** : DS-FIELD, barres d'outils de tableau, DS-SECTION-TABS
- **Sous-composants** : —
- **Dépendances (tokens)** : --r-ctl, --line-2, --ctl-h
- **Implémentation de référence** : CSS `.ctl` (+ `.err`, `.num`)
- **Sélecteur canonique** : `.ctl` · classes : `ctl`, `err`, `num`
- **Usage mesuré** : 2286 occurrences sur 77 écrans (E-01, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| type | enum | text \| email \| number \| date (texte jj/mm/aaaa dans la maquette) \| password \| search | text | non | clavier et validation |
| placeholder | texte | — | — | non | indication en --muted |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | hauteur min 40 px, rayon 12 px, bordure --line-2, 13,5 px | — |
| recherche de tableau | barre d'outils de carte | placeholder « Rechercher », raccourci « / » | — |
| sélecteur compact (.ux-sel) | filtres de tableau, pagination | largeur ajustée au texte (130–220 px) | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | — |
| focus | — | — | outline vert |
| err | — | — | fond --coral |
| disabled | — | — | natif — à styliser (lacune L-03) |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Largeur 100 % de son conteneur.

## Accessibilité

- Nom accessible obligatoire (label ou aria-label)
- Les champs de barème (E-46C) n'ont pas de label : 8 violations axe « label » (A11Y-04)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-CONTROL` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-CONTROL.png`.

### Utilisations interdites

- Contrôle sans libellé

## Critères d’acceptation

- [ ] Tout contrôle a un nom accessible (test axe `label` et `select-name` à zéro)
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
