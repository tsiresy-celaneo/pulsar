# DS-USER-CHIP — Menu utilisateur

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Avatar, nom et rôles ; ouvre le menu (déconnexion…).
- **Responsabilité** : —
- **Composants parents** : DS-TOPBAR
- **Sous-composants** : DS-AVATAR
- **Dépendances (tokens)** : —
- **Implémentation de référence** : `P.userMenu`
- **Sélecteur canonique** : `.user-chip` · classes : `user-chip`
- **Usage mesuré** : 687 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | capsule | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| menu ouvert | clic | clic extérieur | menu flottant |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Nom masqué sur mobile.

## Accessibilité

- aria-haspopup=menu

## Exemples

Rendus réels dans `examples/catalogue.html#DS-USER-CHIP` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-USER-CHIP.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
