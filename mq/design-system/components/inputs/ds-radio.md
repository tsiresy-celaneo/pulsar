# DS-RADIO — Bouton radio

> Statut : **PARTIEL** · Famille : inputs · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Choix exclusif (`K.radios`).
- **Responsabilité** : Choisir une option parmi peu.
- **Composants parents** : PT-FORM-PAGE
- **Sous-composants** : —
- **Dépendances (tokens)** : —
- **Implémentation de référence** : `K.radios(name, options, index)` → inputs natifs
- **Sélecteur canonique** : `input[type=radio]` · classes : —
- **Usage mesuré** : 30 occurrences sur 5 écrans (E-14C, E-16C, E-21, E-46C, E-71)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| name | texte | groupe | — | oui | exclusivité |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| native | types d'affaire, modes de calcul | rendu navigateur — à styliser (DEC-06) | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| selected | — | — | natif |
| disabled | — | — | natif |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Les options passent à la ligne.

## Accessibilité

- role=radiogroup sur le conteneur

## Exemples

Rendus réels dans `examples/catalogue.html#DS-RADIO` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-RADIO.png`.

### Utilisations interdites

- Plus de 5 options en radio (utiliser DS-COMBOBOX)

## Critères d’acceptation

- [ ] Groupe nommé
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-06 (voir DECISIONS.md)
