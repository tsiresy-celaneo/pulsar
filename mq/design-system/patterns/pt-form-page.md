# PT-FORM-PAGE — Page de création

> Statut : **COMPLET** · Famille : patterns · Portée : pattern · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Gabarit de toute création de plus de 3 champs : sections numérotées (libellé à gauche, champs à droite), encadré « Ce qui se passe ensuite », barre d'actions collante.
- **Responsabilité** : Créer un objet métier.
- **Composants parents** : écrans E-xxC, E-23
- **Sous-composants** : `.fp-sec` (`.fp-n`, `.fp-l`, `.fp-f`), `.fp-aside` (DS-CARD, `.fp-next`), `.fp-bar` (mention obligatoire, Annuler, action)
- **Dépendances (tokens)** : --gap-blocks
- **Implémentation de référence** : `K.formPage({crumbs, eyebrow, title, sub, banner, sections, aside, back, submit, extra})` ; `K.next`, `K.checks`, `K.radios` ; `P.done` (message puis retour)
- **Sélecteur canonique** : `.fp` · classes : `fp`, `fp-main`, `fp-sec`, `fp-l`, `fp-n`, `fp-f`, `fp-aside`, `fp-next`, `fp-bar`, `fp-req`, `fp-checks`
- **Usage mesuré** : 41 occurrences sur 10 écrans (E-105C, E-10C, E-12C, E-14C, E-16C, E-18C, E-23, E-36C, E-46C, E-91C)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| sections | liste | {t, d, html, spec} | — | oui |  |
| submit | [libellé, action] | — | — | non | absent = action impossible (ex. doublon) |
| back | [libellé, écran] | — | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | colonne principale + aside 300 px | — |
| bloquée | doublon, chevauchement | bandeau crit + pas de bouton de création | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| saisie | — | — | — |
| invalide | contrôle d'un champ | correction | message sous le champ |
| bloquée | règle métier | — | bandeau + bouton absent |
| enregistrée | action | — | toast puis retour à l'écran cible |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| saisie | Créer | valide | écran cible | toast |
| saisie | Annuler | — | écran d'origine | modifications perdues — confirmation de sortie à ajouter (DEC-10) |

## Responsive

Sous 1 100 px, aside sous le formulaire ; sous 760 px, libellé au-dessus des champs.

## Accessibilité

- Une section = un groupe ; ordre de tabulation naturel

## Exemples

Rendus réels dans `examples/catalogue.html#PT-FORM-PAGE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/PT-FORM-PAGE.png`.

### Utilisations interdites

- Création longue en modale

## Critères d’acceptation

- [ ] Mention des champs obligatoires et barre d'actions toujours visible
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-10 (voir DECISIONS.md)
