# DS-SPARK — Mini-courbe

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Courbe de tendance dans un KPI.
- **Responsabilité** : Tendance courte.
- **Composants parents** : DS-KPI
- **Sous-composants** : —
- **Dépendances (tokens)** : --green
- **Implémentation de référence** : `P.spark(valeurs)`
- **Sélecteur canonique** : `svg.spark` · classes : `spark`
- **Usage mesuré** : 109 occurrences sur 6 écrans (E-02, E-13, E-31, E-41, E-50, E-52)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 22 px de haut | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| survol | — | — | dernier point grossi, infobulle |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Décorative (aria-hidden) : la valeur est dans le KPI

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SPARK` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SPARK.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
