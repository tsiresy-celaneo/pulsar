# DS-ICON — Icône SVG

> Statut : **COMPLET** · Famille : layout · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Icône au trait 1,8 px, currentColor.
- **Responsabilité** : Doubler un libellé ou une couleur.
- **Composants parents** : tous
- **Sous-composants** : —
- **Dépendances (tokens)** : currentColor
- **Implémentation de référence** : `P.icon(nom, taille)` (shell.js)
- **Sélecteur canonique** : `svg.ico` · classes : `ico`, `s14`, `s16`, `s22`
- **Usage mesuré** : 58090 occurrences sur 83 écrans (E-01, E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| taille | enum | défaut 18 \| s16 \| s14 \| s22 | 18 | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| 18 / 16 / 14 / 22 px | — | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- aria-hidden=true ; icône seule interactive nommée

## Exemples

Rendus réels dans `examples/catalogue.html#DS-ICON` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-ICON.png`.

### Utilisations interdites

- Icône externe ou emoji

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
