# DS-BUTTON — Bouton

> Statut : **PARTIEL** · Famille : buttons · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Déclenche une action ou une navigation. Capsule à texte, éventuellement précédée d'une icône.
- **Responsabilité** : Porter une action unique et explicite ; signaler sa hiérarchie (primaire, secondaire, tertiaire, destructive).
- **Composants parents** : DS-PAGE-HEADER (.ph-actions), DS-CARD (.ch), DS-BANNER (.ba), DS-MODAL / DS-DRAWER (pied), PT-FORM-PAGE (.fp-bar), DS-TABLE (cellules d'action)
- **Sous-composants** : DS-ICON (16 px, 14 px en .sm)
- **Dépendances (tokens)** : tokens couleur, --shadow-pri, --r-pill
- **Implémentation de référence** : CSS `.btn` + modificateurs ; JS `K.btn(label, {cls, ic, e, on, href, spec, dis})` (kit.js)
- **Sélecteur canonique** : `.btn` · classes : `btn`, `pri`, `dark`, `ghost`, `soft`, `danger`, `link`, `sm`, `icon`
- **Usage mesuré** : 5023 occurrences sur 83 écrans (E-01, E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| label | texte | libellé exact de la spec | — | oui | texte affiché, `white-space:nowrap` |
| cls | enum | pri \| dark \| ghost \| soft \| danger \| link, combinable avec sm \| icon \| block | ghost | non | variante visuelle |
| ic | nom d'icône | clé de P.icon (ex. plus, download, check) | aucune | non | icône SVG avant le libellé |
| e | identifiant écran | E-xx | — | non | navigation vers l'écran (attribut data-e) |
| on | code d'action | appel PULSAR.* | — | non | action au clic |
| href | URL | fichier .html | — | non | rend un `<a>` au lieu d'un `<button>` |
| dis | booléen | true/false | false | non | état désactivé (attribut disabled) |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| pri | Action principale de l'écran — une seule par zone d'action | fond --green, texte --on-green, ombre --shadow-pri ; survol --green-hover | 635 |
| dark | Validation forte, confirmation, action dans un bandeau | fond --ink, texte --surface | 117 |
| ghost | Action secondaire par défaut (variante par défaut de K.btn) | fond --surface, bordure --line-2, texte --ink ; survol --surface-2 | 3672 |
| soft | Action tertiaire, barres d'outils, actions de carte | fond --mint, texte --green-ink ; survol --mint-2 | 470 |
| danger | Suppression ou action destructive | fond --coral, texte --coral-ink | 5 |
| link | Action de faible poids dans un texte ou une barre | sans fond, texte --green-ink, padding horizontal 4 px | 116 |
| sm | Taille compacte (tableaux, cartes, bandeaux) | padding 6/11 px, 12 px | 3267 |
| icon | Bouton icône seule (fermer, menu) | carré 34 px, rayon 10 px, label accessible obligatoire | 655 |
| block | Pleine largeur (mobile, pied de panneau) | width:100% ; .pri.mob-block : min-height 48 px sous 760 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | rendu initial | — | variante appliquée |
| hover | pointeur au-dessus | sortie du pointeur | fond de survol de la variante ; aucun soulignement |
| focus-visible | focus clavier | perte du focus | anneau vert 2 px décalé 2 px |
| active | pression | relâchement | translateY(1px) |
| disabled | condition métier non remplie ou droits insuffisants | condition remplie | opacité .45, pointer-events none |
| loading | — | — | ABSENT de la maquette : voir DEC-03 (aucune action asynchrone simulée) |
| success / error | — | — | ABSENT : le retour d'action passe par DS-TOAST ou DS-BANNER, pas par le bouton |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | survol | — | hover | fond .15s |
| default | clic | action synchrone | default | toast de confirmation (DS-TOAST) |
| default | clic | action engageante | default + DS-CONFIRM ouvert | dialogue de confirmation |
| disabled | condition remplie | — | default | — |

## Responsive

Libellé jamais tronqué (`nowrap`) : en cas de manque de place, les groupes passent à la ligne (`flex-wrap`). Sous 760 px, le bouton primaire de pied d'écran passe en `.mob-block` (48 px de haut).

## Accessibilité

- `<button type=button>` pour une action, `<a>` pour une navigation
- Bouton `.icon` : `aria-label` obligatoire et infobulle `data-tip`
- Focus visible : `outline: var(--focus-ring)` décalé de `var(--focus-offset)` (règle globale `:focus-visible`).
- Désactivé : attribut `disabled` (et non seulement la classe) ; expliquer la raison à proximité (texte d'aide ou infobulle)
- Cible minimale 24×24 px (`--target-min`)
- Sous `prefers-reduced-motion: reduce`, transitions et animations sont neutralisées (bloc global en fin de feuille).

## Exemples

Rendus réels dans `examples/catalogue.html#DS-BUTTON` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-BUTTON.png`.

### Utilisations interdites

- Deux boutons `.pri` dans la même zone d'action
- Couleur de fond codée en dur (`style="background:#…"`)
- Bouton icône sans aria-label
- `<div onclick>` à la place d'un bouton

## Critères d’acceptation

- [ ] Une seule variante `pri` par zone d'action
- [ ] Toutes les couleurs proviennent de tokens
- [ ] Activation et désactivation décrites dans la spec de l'écran
- [ ] Contraste texte/fond ≥ 4,5:1 (variantes pri, dark, ghost, soft, danger)
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-03 (voir DECISIONS.md)
