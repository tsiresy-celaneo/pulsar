# MT-DOC-TILE — Tuile de document

> Statut : **COMPLET** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Tuile dense d'un document téléchargeable (bulletins).
- **Responsabilité** : —
- **Composants parents** : E-73
- **Sous-composants** : `.pay-*`
- **Dépendances (tokens)** : —
- **Implémentation de référence** : E-73
- **Sélecteur canonique** : `.pay-t` · classes : `pay-grid`, `pay-t`, `pay-i`, `pay-x`, `pay-d`
- **Usage mesuré** : 10 occurrences sur 1 écrans (E-73)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 190 px min | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| survol | — | — | bordure verte, fond menthe |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Bouton entier avec title

## Exemples

Rendus réels dans `examples/catalogue.html#MT-DOC-TILE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-DOC-TILE.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
