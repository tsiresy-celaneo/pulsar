# DS-BOTTOM-NAV — Barre de navigation mobile

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Barre basse sous 760 px : 4 raccourcis + « Plus ».
- **Responsabilité** : Navigation mobile.
- **Composants parents** : DS-SHELL
- **Sous-composants** : liens icône + libellé
- **Dépendances (tokens)** : --z-bottom-nav
- **Implémentation de référence** : `P.renderShell`
- **Sélecteur canonique** : `.bottom-nav` · classes : `bottom-nav`
- **Usage mesuré** : 687 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| on | écran courant | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Visible sous 760 px uniquement.

## Accessibilité

- nav aria-label

## Exemples

Rendus réels dans `examples/catalogue.html#DS-BOTTOM-NAV` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-BOTTOM-NAV.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
