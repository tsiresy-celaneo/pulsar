# DS-SEARCH-TRIGGER — Recherche globale

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Capsule qui ouvre la palette de recherche (Ctrl K).
- **Responsabilité** : Recherche instantanée.
- **Composants parents** : DS-TOPBAR
- **Sous-composants** : icône, texte, kbd
- **Dépendances (tokens)** : --surface-2
- **Implémentation de référence** : `P.openSearch`, `P.searchResults` (shell.js)
- **Sélecteur canonique** : `.search-trigger` · classes : `search-trigger`
- **Usage mesuré** : 687 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| capsule | — | 300 px max 40vw | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| palette ouverte | clic / Ctrl K | Échap | modale de résultats groupés |
| aucun résultat | — | — | état vide |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Raccourci annoncé dans aria-label ; contraste du texte 4,1:1 (A11Y-01)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SEARCH-TRIGGER` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SEARCH-TRIGGER.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-01 (voir DECISIONS.md)
