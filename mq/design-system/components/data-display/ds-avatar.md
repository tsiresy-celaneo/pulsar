# DS-AVATAR — Avatar à initiales

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Cercle avec initiales d'une personne.
- **Responsabilité** : Identifier une personne.
- **Composants parents** : DS-VALUE (v-person), menu utilisateur, listes
- **Sous-composants** : —
- **Dépendances (tokens)** : tons
- **Implémentation de référence** : `.av` (+ ton, `.lg`) ; `K.av`
- **Sélecteur canonique** : `.av` · classes : `av`
- **Usage mesuré** : 918 occurrences sur 81 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| ton | ton | violet \| sky \| amber \| teal \| coral \| green \| slate | green | non |  |
| lg | booléen | — | false | non | 40 px |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| 30 px | standard | 12 px/800 | — |
| 40 px (.lg) | en-têtes de fiche | 14 px | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Nom complet lisible à côté (l'avatar est décoratif)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-AVATAR` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-AVATAR.png`.

### Utilisations interdites

- Photo de personne réelle

## Critères d’acceptation

- [ ] Initiales issues de « Prénom NOM »
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
