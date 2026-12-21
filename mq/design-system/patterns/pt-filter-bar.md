# PT-FILTER-BAR — Barre de filtres combinés

> Statut : **COMPLET** · Famille : patterns · Portée : pattern · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Filtres ajoutables et retirables (critère + valeur), compteur de résultats.
- **Responsabilité** : Filtrer finement une liste.
- **Composants parents** : E-18
- **Sous-composants** : DS-CHIP .cf-chip, deux DS-COMBOBOX, bouton Ajouter, Tout effacer, compteur
- **Dépendances (tokens)** : —
- **Implémentation de référence** : CVthèque E-18 (`P._cf*`)
- **Sélecteur canonique** : `.cf-bar` · classes : `cf-bar`, `cf-chip`, `cf-add`, `cf-n`
- **Usage mesuré** : 3 occurrences sur 1 écrans (E-18)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| aucun filtre | — | — | texte d'aide |
| filtres actifs | ajout | retrait | puces sombres avec ✕ |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Passe à la ligne.

## Accessibilité

- Boutons ✕ nommés

## Exemples

Rendus réels dans `examples/catalogue.html#PT-FILTER-BAR` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/PT-FILTER-BAR.png`.

### Utilisations interdites

- Filtre impossible à retirer

## Critères d’acceptation

- [ ] Ajout, retrait, tout effacer
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
