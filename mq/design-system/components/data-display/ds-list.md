# DS-LIST — Liste de lignes

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Liste verticale de lignes avec pastille, titre, sous-titre et actions.
- **Responsabilité** : Tâches, alertes, documents.
- **Composants parents** : DS-CARD
- **Sous-composants** : `.row` (`.pi`, `.rt` b + small, actions)
- **Dépendances (tokens)** : --line
- **Implémentation de référence** : `K.rows([{ic, tone, t, s, a, e}])`
- **Sélecteur canonique** : `ul.list` · classes : `list`, `row`, `rt`
- **Usage mesuré** : 216 occurrences sur 27 écrans (E-02, E-04, E-10C, E-11, E-12, E-14, E-16C, E-17, E-19, E-21, E-22, E-27, E-31, E-32, E-33, E-34, E-42, E-46, E-50, E-59, E-60, E-70, E-71, E-73, E-74, E-75, E-98)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| t | texte | titre | — | oui | tronqué avec ellipse |
| s | texte | sous-titre | — | non |  |
| a | HTML | actions | — | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 11 px de padding vertical, filet --line | — |
| faite (.done) | tâche terminée | titre barré --muted | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | — |
| done | — | — | barré |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Les actions passent sous le texte si nécessaire.

## Accessibilité

- ul/li

## Exemples

Rendus réels dans `examples/catalogue.html#DS-LIST` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-LIST.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
