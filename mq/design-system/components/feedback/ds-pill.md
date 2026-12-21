# DS-PILL — Pastille de statut

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Capsule tonale avec puce, pour un statut.
- **Responsabilité** : Statut d'un objet.
- **Composants parents** : tableaux, en-têtes de fiche
- **Sous-composants** : puce ::before (sauf .nd), icône 13 px
- **Dépendances (tokens)** : tons t-*/c-*
- **Implémentation de référence** : `<span class='pill t-{ton} c-{ton}'>` ; `P.badge(type, valeur)` mappe statut → ton
- **Sélecteur canonique** : `.pill` · classes : `pill`, `nd`
- **Usage mesuré** : 1780 occurrences sur 49 écrans (E-02, E-04, E-05, E-10, E-100, E-103, E-105, E-106, E-11, E-12, E-13, E-14, E-15, E-16, E-17, E-18, E-19, E-20, E-21, E-22, E-24, E-26, E-27, E-30, E-31, E-32, E-33, E-34, E-35, E-36 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| ton | ton | green \| sky \| amber \| violet \| coral \| teal \| slate \| yellow \| red \| orange | — | oui | fond + encre |
| nd | booléen | — | false | non | sans puce |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| avec puce | statut | puce 6 px couleur du texte | — |
| sans puce .nd | étiquette de valeur | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| statique | — | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

nowrap ; pastilles empilées espacées verticalement.

## Accessibilité

- Le libellé porte l'information (jamais la couleur seule)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-PILL` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-PILL.png`.

### Utilisations interdites

- Statut affiché en couleur sans texte

## Critères d’acceptation

- [ ] Correspondance statut → ton unique (table dans states/statuts.md)
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
