# DS-PROGRESS — Barre de progression

> Statut : **PARTIEL** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Barre de consommation (plafond de jours, budget).
- **Responsabilité** : Proportion consommée.
- **Composants parents** : tableaux, fiches
- **Sous-composants** : —
- **Dépendances (tokens)** : --surface-3, --green
- **Implémentation de référence** : `K.bar(v, max, ton, h)` — styles en ligne, sans classe (EX-02)
- **Sélecteur canonique** : `.bar` · classes : `bar`
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| v / max | nombres | — | — | oui |  |
| ton | couleur | token | --green | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| 8 px | standard | rayon pill | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| < seuil | — | — | vert |
| tension | — | — | ambre/corail selon la règle métier |

## Transitions

Aucune transition propre : composant statique.

## Responsive

min-width 60 px.

## Accessibilité

- role=progressbar + aria-valuenow à ajouter (L-10)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-PROGRESS` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-PROGRESS.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] Composant de classe dédiée
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
