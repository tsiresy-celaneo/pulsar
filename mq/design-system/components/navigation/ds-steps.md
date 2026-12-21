# DS-STEPS — Indicateur d'étapes

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Suite d'étapes en capsules (faite, en cours, à venir).
- **Responsabilité** : Situer un processus.
- **Composants parents** : pages de cycle (clôture, onboarding)
- **Sous-composants** : li `.n`
- **Dépendances (tokens)** : --mint, --green
- **Implémentation de référence** : `K.steps(étapes, index)`
- **Sélecteur canonique** : `.steps` · classes : `steps`
- **Usage mesuré** : 82 occurrences sur 13 écrans (E-01, E-106, E-14, E-22, E-30, E-36, E-40, E-41, E-45, E-47, E-72, E-81, E-96)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| étapes | liste | — | — | oui |  |
| index | entier | étape courante | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| horizontale | — | capsules 12,5 px/700, numéro 22 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| done | — | — | fond --mint, numéro vert |
| cur | — | — | bordure verte + halo --mint-2, numéro --ink |
| todo | — | — | --muted |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Passe à la ligne.

## Accessibilité

- aria-current=step sur l'étape en cours (à ajouter, L-07)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-STEPS` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-STEPS.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
