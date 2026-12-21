# MT-SITUATION — Cartes de situation (Mon espace)

> Statut : **COMPLET** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Cartes catégorie / mission / manager alignées en haut et de même hauteur.
- **Responsabilité** : —
- **Composants parents** : E-70
- **Sous-composants** : `.sit-c`
- **Dépendances (tokens)** : —
- **Implémentation de référence** : E-70
- **Sélecteur canonique** : `.sit-cards` · classes : `sit-cards`, `sit-c`
- **Usage mesuré** : 6 occurrences sur 1 écrans (E-70)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Passent à la ligne.

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#MT-SITUATION` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-SITUATION.png`.

### Utilisations interdites

- Cartes décalées

## Critères d’acceptation

- [ ] Même hauteur, alignées en haut
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
