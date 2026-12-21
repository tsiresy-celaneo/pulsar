# DS-SIDEBAR — Menu latéral

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Menu sombre à groupes repliables, repliable en mode icônes.
- **Responsabilité** : Navigation principale par rôle.
- **Composants parents** : DS-SHELL
- **Sous-composants** : marque, DS-NAV-ITEM, `.nav-sub`, `.side-toggle`, `.side-fly` (sous-menu flottant en mode replié), pied
- **Dépendances (tokens)** : --side, --side-2, --side-text
- **Implémentation de référence** : `P.renderShell` (shell.js), menus par rôle dans roles.js
- **Sélecteur canonique** : `.side` · classes : `side`, `brand`, `brand-logo`, `brand-mark`, `nav-group`, `nav-label`, `nav-sub`, `side-foot`, `side-toggle`, `side-fly`, `side-fly-h`, `open`
- **Usage mesuré** : 687 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| menu | enum | full \| mini | full | — | mémorisé et transmis dans l'URL |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| déplié | ≥ 1280 px | 256 px | — |
| replié (.app.mini) | choix ou < 1280 px | icônes, sous-menus flottants | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| groupe ouvert | contient l'écran courant ou clic | clic | chevron bas |
| replié | bouton | bouton | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Remplacé par DS-BOTTOM-NAV sous 760 px.

## Accessibilité

- nav aria-label « Menu principal » ; groupes aria-expanded
- Contraste du pied #5D6B79 sur --side : 3,49:1 (A11Y-01)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SIDEBAR` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SIDEBAR.png`.

### Utilisations interdites

- Entrée de menu vers un écran non autorisé

## Critères d’acceptation

- [ ] Menu strictement dérivé des droits du rôle
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-01 (voir DECISIONS.md)
