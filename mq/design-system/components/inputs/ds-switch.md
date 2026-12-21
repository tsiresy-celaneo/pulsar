# DS-SWITCH — Interrupteur

> Statut : **COMPLET** · Famille : inputs · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Bascule immédiate d'un paramètre (canaux d'alertes).
- **Responsabilité** : Activer/désactiver sans validation.
- **Composants parents** : E-04 (canaux)
- **Sous-composants** : —
- **Dépendances (tokens)** : --line-2, --green, --dur-base
- **Implémentation de référence** : `<button class=switch role=switch aria-checked>`
- **Sélecteur canonique** : `.switch` · classes : `switch`
- **Usage mesuré** : 21 occurrences sur 1 écrans (E-04)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| aria-checked | booléen | true/false | false | oui | position et couleur |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 36×20 px, curseur 16 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| off | — | — | fond --line-2 |
| on | clic | — | fond --green, curseur décalé 16 px |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| off | clic/Espace | — | on | translation .15s |

## Responsive

Inchangé.

## Accessibilité

- role=switch + aria-checked
- Libellé visible associé

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SWITCH` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SWITCH.png`.

### Utilisations interdites

- Interrupteur qui nécessite un bouton Enregistrer

## Critères d’acceptation

- [ ] Effet immédiat et toast de confirmation
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
