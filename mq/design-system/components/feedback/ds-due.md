# DS-DUE — Badge d'échéance

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Échelle d'urgence d'une date (rouge, orange, jaune, vert, neutre) avec icône et libellé relatif.
- **Responsabilité** : Faire ressortir les échéances.
- **Composants parents** : tableaux, fiches
- **Sous-composants** : icône calendrier ou alerte
- **Dépendances (tokens)** : --red, --orange, --yellow, --mint-2, --slate
- **Implémentation de référence** : `K.due(niveau, texte)` ; `.due.r|o|y|g|n`
- **Sélecteur canonique** : `.due` · classes : `due`
- **Usage mesuré** : 417 occurrences sur 17 écrans (E-02, E-103, E-15, E-16, E-17, E-20, E-21, E-24, E-26, E-41, E-42, E-47, E-57, E-70, E-72, E-76, E-99)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| niveau | enum | r (aujourd'hui ou dépassée) \| o (1–3 j) \| y (4–7 j) \| g (> 7 j) \| n (non renseignée / terminé) | — | oui |  |
| texte | texte | relatif (« dans 23 j ») | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| 5 niveaux | — | capsule 3/10 px, 12 px/700 | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

nowrap

## Accessibilité

- Icône + libellé relatif ; contraste orange 4,26:1 (A11Y-01)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-DUE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-DUE.png`.

### Utilisations interdites

- Date colorée sans libellé relatif

## Critères d’acceptation

- [ ] Seuils identiques partout
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-01 (voir DECISIONS.md)
