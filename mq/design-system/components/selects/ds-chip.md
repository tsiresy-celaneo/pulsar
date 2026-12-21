# DS-CHIP — Puce de filtre

> Statut : **COMPLET** · Famille : selects · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Puce cliquable de vue prête ou de filtre, avec compteur coloré.
- **Responsabilité** : Filtrer une liste en un clic.
- **Composants parents** : barres de filtres, PT-FILTER-BAR
- **Sous-composants** : libellé, compteur `b`
- **Dépendances (tokens)** : --ink, --green, --line-2
- **Implémentation de référence** : `K.chips([[clé, libellé, compteur]], actif, fonction)` ; `.cf-chip` avec bouton ✕
- **Sélecteur canonique** : `.chip` · classes : `chip`, `on`, `cf-chip`
- **Usage mesuré** : 1018 occurrences sur 39 écrans (E-04, E-05, E-10, E-100, E-101, E-103, E-104, E-13, E-15, E-16, E-18, E-20, E-21, E-24, E-25, E-26, E-31, E-32, E-33, E-34, E-35, E-36, E-40, E-41, E-42, E-47, E-50, E-51, E-52, E-59 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| compteur | nombre | — | — | non | pastille colorée (menthe, verte si active) |
| actif | booléen | — | — | — | fond --ink |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| vue prête | onglets de filtre | capsule 6/12 px, 12,5 px/700 | — |
| filtre retirable (.cf-chip) | filtres combinés | bouton ✕ 18 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | bordure --line-2 |
| on | clic | autre puce | fond --ink, texte --surface, compteur vert |
| hover | — | — | — |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | clic | — | on | liste filtrée |

## Responsive

Passent à la ligne.

## Accessibilité

- role=tab/aria-selected pour les vues prêtes ; bouton ✕ avec aria-label « Retirer le filtre … »

## Exemples

Rendus réels dans `examples/catalogue.html#DS-CHIP` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-CHIP.png`.

### Utilisations interdites

- Compteur peu visible

## Critères d’acceptation

- [ ] Compteur coloré visible sur chaque puce
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
