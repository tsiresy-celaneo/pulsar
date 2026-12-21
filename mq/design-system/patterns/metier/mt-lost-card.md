# MT-LOST-CARD — Carte « argent perdu »

> Statut : **COMPLET** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Carte d'alerte chiffrée cliquable avec graphique.
- **Responsabilité** : —
- **Composants parents** : E-50
- **Sous-composants** : `.lost-*`, DS-CHART
- **Dépendances (tokens)** : --coral
- **Implémentation de référence** : E-50
- **Sélecteur canonique** : `.lost-c` · classes : `lost-c`, `lost-in`, `lost-ic`, `lost-t`, `lost-v`, `lost-ch`, `lost-b`
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| BU, direction | — | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| survol | — | — | élévation |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Graphique masqué sur mobile.

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#MT-LOST-CARD` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-LOST-CARD.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
