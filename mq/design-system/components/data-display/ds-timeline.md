# DS-TIMELINE — Frise chronologique

> Statut : **PARTIEL** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Frise horizontale de jalons (fil de vie, versions).
- **Responsabilité** : Historique daté.
- **Composants parents** : DS-CARD
- **Sous-composants** : jalons, segments
- **Dépendances (tokens)** : --green, --line-2
- **Implémentation de référence** : `K.frise([{l, d, tip, today, plan}])` — styles majoritairement en ligne (EX-02)
- **Sélecteur canonique** : `.frise` · classes : `frise`, `frise-k`
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| points | liste | {l, d, tip, today, plan} | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | défilement horizontal sans barre visible, padding 14/52/46 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| passé | — | — | plein |
| aujourd'hui | today | — | anneau |
| planifié | plan | — | pointillé |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Défilement horizontal.

## Accessibilité

- Liste ordonnée sémantique à prévoir (L-08)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TIMELINE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TIMELINE.png`.

### Utilisations interdites

- Barre de défilement visible

## Critères d’acceptation

- [ ] Styles migrés vers des classes (EX-02)
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
