# DS-COMBOBOX — Liste déroulante avec autocomplétion

> Statut : **PARTIEL** · Famille : autocomplete · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Remplace automatiquement tout `<select>` de plus de 4 options ou contenant des personnes par un champ avec liste filtrable.
- **Responsabilité** : Choisir une valeur dans une liste longue, avec tri et filtrage.
- **Composants parents** : DS-FIELD, filtres de tableaux, PT-GANTT, barres d'outils
- **Sous-composants** : input `.cbx-in` (role=combobox), liste `.cbx-list` (role=listbox), options `.cbx-o`
- **Dépendances (tokens)** : --z-listbox, --shadow-float, --r-md
- **Implémentation de référence** : `combos()` dans ux.js, appliqué par `P.enhance()` ; le `<select>` d'origine reste la source de valeur (événements input/change relayés)
- **Sélecteur canonique** : `.cbx` · classes : `cbx`, `cbx-in`, `cbx-list`, `cbx-o`, `cbx-hint`
- **Usage mesuré** : 342 occurrences sur 45 écrans (E-04, E-10, E-101, E-102, E-103, E-104, E-105C, E-10C, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16C, E-17, E-18, E-20, E-21, E-23, E-25, E-26, E-31, E-35, E-36, E-40, E-41, E-42, E-45, E-47 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| options | liste | options du select | — | oui | contenu |
| tri | règle | alphabétique (fr) ; personnes triées sur le NOM ; options contenant des chiffres gardent l'ordre source ; « Tous / Sélectionner » en tête | — | — | ordre affiché |
| seuil de filtrage | entier | 3 caractères | 3 | — | en dessous : liste complète + aide « Encore N caractères pour filtrer » |
| surbrillance | — | <mark> sur la correspondance | — | — | mise en évidence |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| simple | sélection d'une valeur | — | — |
| personnes | options reconnues comme « Prénom NOM » | pastille d'initiales `i` avant le nom | — |
| compact (.ux-sel) | filtres de tableau | largeur ajustée | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| closed | — | focus/clic/↓/Entrée | flèche à droite (icône chevron gris) |
| open | focus ou clic | blur (120 ms), Échap, choix | liste sous le champ (au-dessus si moins de 260 px disponibles), max 280 px de haut, min 200 px de large |
| filtering | ≥ 3 caractères | effacement | options filtrées, correspondance surlignée |
| hint | 1–2 caractères | 3e caractère | message d'aide en tête de liste |
| empty result | aucune option ne correspond | modification de la saisie | message « Aucun résultat » |
| active option | ↑/↓ | — | fond --surface-2 |
| selected | valeur courante | — | texte gras |
| disabled | select désactivé | — | non ouvrable |
| loading / search failed / async / multiple / création de valeur | — | — | ABSENTS : listes 100 % locales dans la maquette — DEC-05 |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| closed | focus / clic / ↓ | non désactivé | open | liste affichée, texte sélectionné |
| open | saisie | — | filtering ou hint | — |
| open | Entrée / clic option | — | closed | valeur reportée, change déclenché |
| open | Échap | — | closed | valeur précédente réaffichée |
| open | défilement de la page | pointeur hors liste | closed | — |

## Responsive

Liste positionnée en `fixed` par rapport au champ ; largeur max 360 px.

## Accessibilité

- role=combobox, aria-expanded, aria-autocomplete=list ; liste role=listbox, options role=option
- Navigation ↑ ↓ Entrée Échap ; Tab ferme la liste
- aria-activedescendant non renseigné : lacune L-04
- Focus visible : `outline: var(--focus-ring)` décalé de `var(--focus-offset)` (règle globale `:focus-visible`).

## Exemples

Rendus réels dans `examples/catalogue.html#DS-COMBOBOX` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-COMBOBOX.png`.

### Utilisations interdites

- Liste déroulante native de plus de 4 options
- Tri non alphabétique d'une liste de personnes

## Critères d’acceptation

- [ ] Toute liste > 4 options filtrable dès 3 caractères
- [ ] Personnes triées sur le nom de famille
- [ ] Clavier complet
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-05 (voir DECISIONS.md)
