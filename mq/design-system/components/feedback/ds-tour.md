# DS-TOUR — Visite guidée

> Statut : **COMPLET** · Famille : feedback · Portée : pattern · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Bulle d'étape + anneau de mise en évidence, recalée en continu (défilement, redimensionnement).
- **Responsabilité** : Découverte d'un écran à la première visite.
- **Composants parents** : body
- **Sous-composants** : `.tour`, `.tour-ring`
- **Dépendances (tokens)** : --z-tour, --z-tour-ring
- **Implémentation de référence** : `P.startTour` (shell.js), étapes dans PAGE.tour
- **Sélecteur canonique** : `.tour` · classes : `tour`, `tour-ring`
- **Usage mesuré** : 1 occurrences sur 1 écrans (E-02)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| étapes | liste | {sel, t, d} | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 320 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| étape n/N | Suivant | Passer / fin | anneau vert + voile |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| étape | Suivant | — | étape suivante | — |
| étape | Passer / Échap | — | fermée | mémorisée par écran et rôle |

## Responsive

Bulle repositionnée dans la fenêtre.

## Accessibilité

- role=dialog, focus sur Suivant

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TOUR` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TOUR.png`.

### Utilisations interdites

- Bulle décalée de l'élément visé

## Critères d’acceptation

- [ ] Recalage au défilement et au redimensionnement
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
