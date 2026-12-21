# DS-OTP — Saisie de code à 6 chiffres

> Statut : **COMPLET** · Famille : inputs · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Six cases pour le code TOTP.
- **Responsabilité** : Double authentification.
- **Composants parents** : E-01
- **Sous-composants** : 6 inputs
- **Dépendances (tokens)** : --mono, --r-ctl
- **Implémentation de référence** : CSS `.otp` (+ `.err`)
- **Sélecteur canonique** : `.otp` · classes : `otp`
- **Usage mesuré** : 6 occurrences sur 2 écrans (E-01, E-71)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| err | booléen | — | false | non | cases en erreur |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | 46×54 px, 22 px/800 mono | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| empty | — | — | — |
| focus | — | — | outline vert |
| err | code faux | nouvelle saisie | bordure et fond corail |
| verrouillé | 5 erreurs | 15 min | écran E-01 état « verrouillé » |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| empty | saisie 6 chiffres | — | validation | — |

## Responsive

Inchangé.

## Accessibilité

- inputmode=numeric, autocomplete=one-time-code (à vérifier)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-OTP` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-OTP.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] Message d'erreur et compteur d'essais
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
