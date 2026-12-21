# DS-SHELL — Coque d'application

> Statut : **COMPLET** · Famille : layout · Portée : template · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Grille menu latéral (256 px) + colonne principale (barre supérieure, contenu max 1 440 px, panneau documentation 340 px optionnel).
- **Responsabilité** : Structure commune de tous les écrans internes.
- **Composants parents** : body
- **Sous-composants** : DS-SIDEBAR, DS-TOPBAR, `#page`, PT-DOC-PANEL, DS-BOTTOM-NAV
- **Dépendances (tokens)** : --ground
- **Implémentation de référence** : `_build.py` (SHELL_OPEN/CLOSE) + `P.renderShell`
- **Sélecteur canonique** : `.app` · classes : `app`, `main`, `content`, `layout-doc`, `with-doc`, `no-shell`
- **Usage mesuré** : 687 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| shell | booléen | PAGE.shell | true | non | false = gabarit sans coque (E-01, portails) |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| interne | — | menu + barre | — |
| sans coque (.no-shell) | authentification, portails | — | — |
| mini (.mini) | menu replié | icônes | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| doc ouverte (.with-doc) | bouton aide | bouton aide | colonne 340 px à droite |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Menu replié < 1 280 px ; barre basse < 760 px.

## Accessibilité

- Repères main, nav, header

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SHELL` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SHELL.png`.

### Utilisations interdites

- Écran interne sans coque

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-11 (voir DECISIONS.md)
