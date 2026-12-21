# DS-BREADCRUMB — Fil d'Ariane

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Chemin de la page.
- **Responsabilité** : Situer et remonter.
- **Composants parents** : haut de page
- **Sous-composants** : liens, séparateur ›, élément courant
- **Dépendances (tokens)** : --muted
- **Implémentation de référence** : `K.crumbs([[libellé, cible]])`
- **Sélecteur canonique** : `.crumbs` · classes : `crumbs`, `sep`, `cur`
- **Usage mesuré** : 687 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 12,5 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| courant | — | — | --ink-2 700, aria-current |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Passe à la ligne.

## Accessibilité

- nav aria-label « Fil d'Ariane » ; contraste --muted sur --ground 3,76:1 (A11Y-01)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-BREADCRUMB` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-BREADCRUMB.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-01 (voir DECISIONS.md)
