# DS-CHECKBOX — Case à cocher

> Statut : **PARTIEL** · Famille : inputs · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Case carrée personnalisée (classe `.check`) ou native dans les tableaux (sélection de lignes) et listes de choix (`K.checks`).
- **Responsabilité** : Choix binaire ou multiple.
- **Composants parents** : DS-TABLE (colonne de sélection), PT-FORM-PAGE (`.fp-checks`), DS-FIELD
- **Sous-composants** : —
- **Dépendances (tokens)** : --green, --on-green, --r-sm
- **Implémentation de référence** : CSS `.check input` (18 px, rayon 6 px) ; `K.checks(noms, cochés)` ; sélection de tableau dans ux.js
- **Sélecteur canonique** : `input[type=checkbox]` · classes : `check`, `fp-checks`
- **Usage mesuré** : 839 occurrences sur 31 écrans (E-01, E-10, E-11, E-12C, E-13, E-15, E-17, E-18, E-18C, E-19, E-20, E-22, E-23, E-30, E-31, E-33, E-35, E-36, E-36C, E-40, E-42, E-46C, E-47, E-56, E-71, E-72, E-74, E-76, E-83, E-91 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| checked | booléen | — | false | non | coche vert + encre #06231A |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| personnalisée .check | consentements, attestations | 18 px, rayon 6 px | — |
| native | sélection de lignes, listes K.checks | rendu navigateur — divergence V-01 | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| unchecked | — | — | bordure --line-2 |
| checked | clic/Espace | — | fond --green |
| indeterminate | sélection partielle d'un tableau | — | natif |
| disabled | — | — | non stylé — lacune L-03 |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| unchecked | clic/Espace | — | checked | — |

## Responsive

Inchangé.

## Accessibilité

- Libellé cliquable (`<label>`)
- Focus visible : `outline: var(--focus-ring)` décalé de `var(--focus-offset)` (règle globale `:focus-visible`).

## Exemples

Rendus réels dans `examples/catalogue.html#DS-CHECKBOX` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-CHECKBOX.png`.

### Utilisations interdites

- Case sans libellé

## Critères d’acceptation

- [ ] Une seule apparence de case dans l'application (résolution V-01)
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-06 (voir DECISIONS.md)
