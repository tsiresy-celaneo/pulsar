# DS-EMPTY — État vide

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Encadré pointillé avec illustration, titre, texte et action.
- **Responsabilité** : Expliquer l'absence de données et proposer l'action suivante.
- **Composants parents** : DS-TABLE, DS-CARD
- **Sous-composants** : `.ill`, b, span, DS-BUTTON
- **Dépendances (tokens)** : --line-2, --mint
- **Implémentation de référence** : `K.empty([titre, texte, action])`
- **Sélecteur canonique** : `.empty` · classes : `empty`, `ill`
- **Usage mesuré** : 27 occurrences sur 11 écrans (E-02, E-03, E-04, E-10, E-16, E-30, E-33, E-70, E-73, E-75, E-81)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| titre | texte | — | — | oui |  |
| texte | texte | — | — | oui |  |
| action | bouton | — | — | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | bordure pointillée 1,5 px, rayon 14 px, padding 28/20 px | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#DS-EMPTY` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-EMPTY.png`.

### Utilisations interdites

- Tableau vide sans message

## Critères d’acceptation

- [ ] Toute liste vide a titre + piste d'action
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
