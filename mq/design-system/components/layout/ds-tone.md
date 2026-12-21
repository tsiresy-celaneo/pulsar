# DS-TONE — Tons sémantiques

> Statut : **COMPLET** · Famille : layout · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Classes `.t-{ton}` (fond) et `.c-{ton}` (encre) pour green, sky, amber, violet, coral, teal, slate, yellow, red, orange.
- **Responsabilité** : Coder une signification par une paire de couleurs contrastée.
- **Composants parents** : DS-PILL, pastilles `.pi`, DS-KPI, DS-AVATAR
- **Sous-composants** : —
- **Dépendances (tokens)** : tokens --{ton} / --{ton}-ink
- **Implémentation de référence** : components.css l. 108-117
- **Sélecteur canonique** : `[class*=' t-'],[class^='t-']` · classes : `t-green`, `t-sky`, `t-amber`, `t-violet`, `t-coral`, `t-teal`, `t-slate`, `t-yellow`, `t-red`, `t-orange`, `c-green`, `c-sky`, `c-amber`, `c-violet`, `c-coral`, `c-teal`, `c-slate`, `c-yellow`, `c-red`, `c-orange`
- **Usage mesuré** : 4305 occurrences sur 77 écrans (E-01, E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| ton | enum | 10 tons | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| fond + encre | toujours ensemble | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Contraste encre/fond ≥ 4,5:1 sauf orange 4,26:1 (DEC-01)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TONE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TONE.png`.

### Utilisations interdites

- `.t-*` sans `.c-*` correspondant
- Ton choisi hors table des statuts

## Critères d’acceptation

- [ ] Ton issu de states/statuts.md pour un statut
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-01 (voir DECISIONS.md)
