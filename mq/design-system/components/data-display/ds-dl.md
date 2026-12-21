# DS-DL — Liste de définitions (fiche)

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Paires libellé / valeur d'une fiche, regroupées par familles.
- **Responsabilité** : Lire les attributs d'un objet.
- **Composants parents** : DS-CARD, DS-DRAWER
- **Sous-composants** : dt/dd, DS-VALUE
- **Dépendances (tokens)** : --fs-sm2
- **Implémentation de référence** : `K.dl([[libellé, valeur, spec]])` ; enrichi par `enhanceGloss` (classe `.gx`, séparateurs `.g-break` entre familles : identité, dates, montants…)
- **Sélecteur canonique** : `dl.gloss` · classes : `gloss`, `gx`, `g-break`
- **Usage mesuré** : 284 occurrences sur 36 écrans (E-02, E-04, E-10, E-101, E-104, E-106, E-11, E-12, E-13, E-14, E-15, E-19, E-21, E-27, E-30, E-31, E-33, E-40, E-41, E-42, E-45, E-46C, E-47, E-53, E-59, E-60, E-61, E-72, E-74, E-81 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| lignes | liste | [libellé, valeur, spec?] | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | grille auto / 1fr, 12,5 px | — |
| enrichie .gx | ≥ 5 lignes | groupement par famille avec espace | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| valeur manquante | — | — | « — » |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Sous 760 px, libellé au-dessus de la valeur.

## Accessibilité

- Sémantique dl/dt/dd

## Exemples

Rendus réels dans `examples/catalogue.html#DS-DL` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-DL.png`.

### Utilisations interdites

- Tableau HTML pour des paires libellé/valeur

## Critères d’acceptation

- [ ] Familles séparées visuellement
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
