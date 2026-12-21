# DS-FIELD — Champ de formulaire

> Statut : **PARTIEL** · Famille : inputs · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Conteneur libellé + contrôle + aide ou message d'erreur.
- **Responsabilité** : Associer un libellé, une contrainte et un message à un contrôle.
- **Composants parents** : PT-FORM-PAGE, DS-DRAWER, DS-MODAL, grilles K.grid
- **Sous-composants** : label (+ .req), DS-CONTROL ou DS-COMBOBOX, .help | .err-msg
- **Dépendances (tokens)** : --fs-xs, --ls-caps, --coral-ink
- **Implémentation de référence** : CSS `.field` ; JS `K.field(id, libellé, valeur, {req, sel, area, num, dis, err, help, inh, spec})`
- **Sélecteur canonique** : `.field` · classes : `field`, `req`, `help`, `err-msg`, `lbl`
- **Usage mesuré** : 951 occurrences sur 52 écrans (E-01, E-101, E-102, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-14, E-14C, E-15, E-16C, E-17, E-18C, E-19, E-21, E-22, E-23, E-24, E-30, E-31, E-32, E-33, E-34, E-35, E-36C, E-40, E-41, E-45 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| id | identifiant | unique dans la page | — | oui | lien label/contrôle |
| libellé | texte | exact de la spec | — | oui | label 11 px/800 MAJUSCULES |
| valeur | texte | — | '' | non | valeur initiale |
| req | booléen | — | false | non | astérisque `.req` --coral-ink |
| sel | liste | options | — | non | rend un `<select>` (transformé en DS-COMBOBOX au-delà de 4 options ou si personnes) |
| area | entier | nombre de lignes | — | non | rend un `<textarea>` |
| num | booléen | — | false | non | alignement chiffres (.num) |
| dis | booléen | — | false | non | désactivé |
| err | texte | message | — | non | état invalide + `.err-msg` avec icône alerte |
| help | texte | aide | — | non | texte `.help` 12 px --muted |
| inh | texte | origine de la valeur | — | non | valeur héritée : fond --surface-2, texte --muted, icône calques |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| texte | saisie libre | contrôle .ctl 40 px | — |
| liste | choix | select puis combobox | — |
| zone de texte | texte long | textarea, lignes = area | — |
| valeur héritée | donnée reprise d'un objet parent (contrat cadre) | lecture atténuée + aide d'origine | — |
| en grille | formulaires multi-colonnes | K.grid(min, …) auto-fit, gouttière 14 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| empty | — | saisie | placeholder --muted |
| filled | saisie | — | texte --ink |
| focus | focus | blur | outline 2 px vert décalé 1 px, bordure verte |
| required | req | — | astérisque rouge après le libellé |
| invalid | err | correction | bordure --coral-ink, fond --coral, message `.err-msg` |
| disabled | dis | — | attribut disabled |
| readonly / hérité | inh | — | fond --surface-2 |
| warning, saving, saved, erreur serveur | — | — | ABSENTS au niveau du champ : enregistrement automatique signalé au niveau du formulaire (« brouillon enregistré ») — DEC-04 |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| empty | saisie | — | filled | — |
| filled | validation | règle non respectée | invalid | message sous le champ |
| invalid | correction | règle respectée | filled | message retiré |

## Responsive

Grilles `K.grid` en auto-fit : les champs passent sur une colonne quand la largeur minimale n'est plus disponible.

## Accessibilité

- `<label for>` relié au contrôle (y compris après transformation en combobox)
- Message d'erreur relié par aria-describedby — à ajouter (lacune L-02)
- Champ obligatoire : `required` + astérisque
- Focus visible : `outline: var(--focus-ring)` décalé de `var(--focus-offset)` (règle globale `:focus-visible`).

## Exemples

Rendus réels dans `examples/catalogue.html#DS-FIELD` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-FIELD.png`.

### Utilisations interdites

- Libellé en placeholder seulement
- Message d'erreur en couleur seule sans icône

## Critères d’acceptation

- [ ] Chaque champ a libellé, contrainte et message d'erreur définis dans la spec écran
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-04 (voir DECISIONS.md)
