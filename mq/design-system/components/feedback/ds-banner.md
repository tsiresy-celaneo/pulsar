# DS-BANNER — Bandeau d'information

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Message contextuel tonal avec icône, titre, texte et actions.
- **Responsabilité** : Avertir, bloquer, confirmer.
- **Composants parents** : pages, cartes, panneaux
- **Sous-composants** : icône, `.bt` (b + span), `.ba` (DS-BUTTON .sm .dark)
- **Dépendances (tokens)** : --coral, --amber, --mint-2, --sky, --r-md
- **Implémentation de référence** : `K.banner(type, titre, texte, action, spec)`
- **Sélecteur canonique** : `.banner` · classes : `banner`, `bt`, `ba`, `info`, `warn`, `crit`, `ok`
- **Usage mesuré** : 265 occurrences sur 53 écrans (E-01, E-02, E-101, E-103, E-104, E-105, E-106, E-10C, E-12, E-12C, E-13, E-14, E-14C, E-17, E-20, E-21, E-22, E-24, E-26, E-27, E-30, E-31, E-32, E-33, E-35, E-36, E-40, E-41, E-42, E-45 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| type | enum | crit \| warn \| ok \| info | — | oui | ton et icône |
| titre | texte | — | — | oui | 13,5 px gras |
| texte | texte | — | — | non | --ink-2 |
| action | HTML | — | — | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| crit | blocage, erreur métier | --coral / --coral-ink, icône alerte | 87 |
| warn | avertissement | --amber | 82 |
| ok | succès durable | --mint-2 | 31 |
| info | information | --sky | 65 |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Les actions passent sous le texte.

## Accessibilité

- role=alert pour crit (à ajouter, L-11)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-BANNER` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-BANNER.png`.

### Utilisations interdites

- Bandeau collé à la carte précédente

## Critères d’acceptation

- [ ] Espace de 16 px avant un bandeau qui suit une carte
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
