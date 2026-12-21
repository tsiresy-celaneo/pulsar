# MT-CRA-CALENDAR — Calendrier de CRA

> Statut : **ABSENT** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Calendrier mensuel de saisie du CRA (E-30) : jours, demi-journées, absences PayFit, fériés, astreintes, compteurs.
- **Responsabilité** : Saisie d'activité.
- **Composants parents** : E-30
- **Sous-composants** : `.cal`, `.day`, `.dv`, `.wk-nav`, `.legend`, `.attest`
- **Dépendances (tokens)** : --mint, --sky
- **Implémentation de référence** : styles locaux (EX-01)
- **Sélecteur canonique** : `—` · classes : —
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| jour : 1, ½ matin, ½ après-midi, 0, férié, week-end, absence | — | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| brouillon, complet, bloqué, dérogation, soumis, verrouillé, correction | états d'écran E-30 | — | — |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| jour | clic | — | valeur suivante | 1 → ½ matin → ½ après-midi → 0 |

## Responsive

Liste de jours sur mobile.

## Accessibilité

- Grille de boutons nommés (date + valeur)

## Exemples

Rendus réels dans `examples/catalogue.html#MT-CRA-CALENDAR` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-CRA-CALENDAR.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] Styles migrés
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
