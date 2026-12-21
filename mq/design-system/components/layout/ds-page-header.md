# DS-PAGE-HEADER — En-tête de page

> Statut : **COMPLET** · Famille : layout · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Sur-titre, titre h1, sous-titre, badge et actions de page.
- **Responsabilité** : Identifier l'écran.
- **Composants parents** : page
- **Sous-composants** : `.eyebrow`, h1, `.sub`, `.ph-actions`
- **Dépendances (tokens)** : --fs-3xl
- **Implémentation de référence** : `K.ph({eyebrow, title, badge, sub, actions})` ; `K.fiche` pour les fiches objet (avatar, badge, KPI d'en-tête)
- **Sélecteur canonique** : `.ph` · classes : `ph`, `ph-txt`, `ph-actions`, `eyebrow`, `sub`
- **Usage mesuré** : 559 occurrences sur 69 écrans (E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-12C, E-13, E-14C, E-15, E-16, E-16C, E-18, E-18C, E-20, E-22, E-23, E-24, E-25, E-26, E-30, E-31, E-32 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| page de liste | — | h1 28 px/800 | — |
| fiche objet (K.fiche) | — | avatar/icône, badge de statut, mini-KPI | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Actions sous le titre quand la place manque.

## Accessibilité

- Un seul h1 par page

## Exemples

Rendus réels dans `examples/catalogue.html#DS-PAGE-HEADER` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-PAGE-HEADER.png`.

### Utilisations interdites

- Plusieurs h1

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
