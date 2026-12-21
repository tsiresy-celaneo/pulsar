# DS-INFO — Pastille d'explication (i)

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Petit « i » en italique qui affiche la règle de calcul ou la définition d'un indicateur.
- **Responsabilité** : Expliquer une donnée sans encombrer l'écran.
- **Composants parents** : DS-KPI (.kl), DS-CARD (.ch)
- **Sous-composants** : DS-TOOLTIP (variante riche : titre + texte + source)
- **Dépendances (tokens)** : --line-2, --muted, --green
- **Implémentation de référence** : `P.i(titre, texte, source)` (shell.js) → `<button class=info-i data-tip data-tip-t data-src>`
- **Sélecteur canonique** : `.info-i` · classes : `info-i`
- **Usage mesuré** : 558 occurrences sur 22 écrans (E-02, E-10, E-103, E-11, E-13, E-14, E-16, E-21, E-27, E-30, E-31, E-33, E-40, E-41, E-42, E-45, E-50, E-51, E-52, E-57, E-58, E-70)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| titre | texte | nom de l'indicateur | — | oui | titre de l'infobulle (MAJUSCULES vertes) |
| texte | texte | règle | — | oui | corps |
| source | texte | référence RG-xx | — | non | ligne source |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 18 px, bordure 1,5 px --line-2, police Georgia italique 10,5 px | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | gris |
| hover / focus | — | — | bordure --green, texte --green-ink, infobulle affichée |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | survol ou focus | — | infobulle visible | apparition immédiate |
| infobulle visible | sortie ou Échap | — | default | — |

## Responsive

Inchangé.

## Accessibilité

- `<button>` avec aria-label « Explication : {titre} »
- Infobulle accessible au clavier (focusin)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-INFO` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-INFO.png`.

### Utilisations interdites

- Explication longue mise directement dans la carte

## Critères d’acceptation

- [ ] Chaque KPI calculé a sa pastille avec la règle et la référence
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
