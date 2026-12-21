# DS-TAG — Étiquette

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Étiquette neutre (compétence, catégorie).
- **Responsabilité** : Qualifier sans statut.
- **Composants parents** : tableaux, fiches
- **Sous-composants** : —
- **Dépendances (tokens)** : --surface-3, --ink-2, --r-tag
- **Implémentation de référence** : `.tag`
- **Sélecteur canonique** : `.tag` · classes : `tag`
- **Usage mesuré** : 970 occurrences sur 30 écrans (E-02, E-03, E-04, E-05, E-10, E-101, E-11, E-12, E-13, E-15, E-17, E-18, E-19, E-27, E-31, E-33, E-34, E-36, E-46, E-56, E-61, E-71, E-72, E-73, E-75, E-76, E-90, E-91, E-94, E-95)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| neutre | — | rayon 8 px, 11,5 px/700 | — |
| tonale | avec t-* | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TAG` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TAG.png`.

### Utilisations interdites

- Étiquette utilisée comme bouton

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
