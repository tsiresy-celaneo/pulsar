# DS-CHART — Graphique

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Barres et courbes SVG avec survol, guide, légende et infobulle riche.
- **Responsabilité** : Tendances et comparaisons.
- **Composants parents** : DS-CARD, MT-LOST-CARD
- **Sous-composants** : `.ct-g` groupes, `.ct-bar`, `.ct-pt`, `.ct-guide`, `.ct-leg`, `.ct-tip`
- **Dépendances (tokens)** : --ch1…--ch6, --shadow-float
- **Implémentation de référence** : `K.chartBars(étiquettes, séries, {h, fmt})`, `K.chartLine(…)` ; module infobulle de ux.js
- **Sélecteur canonique** : `.chart` · classes : `chart`, `ct-g`, `ct-bar`, `ct-pt`, `ct-hit`, `ct-guide`, `ct-leg`, `ct-tip`
- **Usage mesuré** : 36 occurrences sur 7 écrans (E-104, E-21, E-27, E-50, E-51, E-52, E-58)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| séries | liste | {n, v[], c, op} | — | oui |  |
| fmt | fonction | format des valeurs | — | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| barres | — | — | — |
| courbe | — | — | — |
| mini-courbe | DS-SPARK | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | — |
| survol d'une période | pointeur sur la zone | sortie | barre/point mis en avant, autres atténués, guide vertical, infobulle (période, série, valeur) |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | survol | — | survol | opacité .15s |

## Responsive

SVG fluide (viewBox).

## Accessibilité

- Résumé textuel ou tableau équivalent à prévoir (L-09)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-CHART` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-CHART.png`.

### Utilisations interdites

- Graphique sans légende

## Critères d’acceptation

- [ ] Légende + infobulle sur tous les graphiques
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
