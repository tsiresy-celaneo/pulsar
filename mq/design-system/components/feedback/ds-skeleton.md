# DS-SKELETON — Squelette de chargement

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Blocs animés qui préfigurent le contenu.
- **Responsabilité** : Chargement initial.
- **Composants parents** : état générique « chargement »
- **Sous-composants** : —
- **Dépendances (tokens)** : --surface-2/3
- **Implémentation de référence** : `.sk` (animation `sk` 1,2 s)
- **Sélecteur canonique** : `.sk` · classes : `sk`
- **Usage mesuré** : 78 occurrences sur 5 écrans (E-02, E-03, E-05, E-20, E-31)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| ligne, bloc | — | rayon 8 px | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Sous `prefers-reduced-motion: reduce`, transitions et animations sont neutralisées (bloc global en fin de feuille).
- aria-busy sur la zone (à ajouter)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SKELETON` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SKELETON.png`.

### Utilisations interdites

- Spinner plein écran

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
