# DS-NAV-ITEM — Entrée de menu

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Lien du menu latéral avec pastille d'icône et compteur.
- **Responsabilité** : —
- **Composants parents** : DS-SIDEBAR
- **Sous-composants** : `.pi`, `.nl`, `.cnt`
- **Dépendances (tokens)** : —
- **Implémentation de référence** : `item()` (shell.js)
- **Sélecteur canonique** : `.nav-item` · classes : `nav-item`, `pi`, `cnt`, `soon`, `nl`
- **Usage mesuré** : 38395 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| on | booléen | écran courant ou écran parent (PAGE.parent) | — | — |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| niveau 1 | — | 13,5 px/600, pastille 28 px | — |
| sous-entrée | — | 12,8 px, pastille 24 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| hover | — | — | fond --side-2, texte blanc |
| on | — | — | fond vert 14 %, pastille verte |
| bientôt | écran non livré | — | « lot n » |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- aria-current=page

## Exemples

Rendus réels dans `examples/catalogue.html#DS-NAV-ITEM` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-NAV-ITEM.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
