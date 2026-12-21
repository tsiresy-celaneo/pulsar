# DS-SECTION-TABS — Onglets de contenu « sur cette page »

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Barre collante générée sur les pages longues (≥ 3 sections) : chaque onglet remplace la section affichée.
- **Responsabilité** : Éviter les pages trop longues.
- **Composants parents** : sous `.ph`
- **Sous-composants** : titre, `.ux-links` (role=tablist), bouton haut de page
- **Dépendances (tokens)** : --z-sticky-section, --top-h
- **Implémentation de référence** : `sectionNav` (ux.js) ; classes `.ux-hide`, `.ux-tg`
- **Sélecteur canonique** : `.ux-secnav` · classes : `ux-secnav`, `ux-links`, `ux-t`, `ux-top`, `ux-tabs`, `stuck`, `ux-hide`, `ux-tg`
- **Usage mesuré** : 158 occurrences sur 61 écrans (E-04, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-12C, E-13, E-14C, E-15, E-16, E-16C, E-18, E-18C, E-20, E-22, E-23, E-24, E-25, E-26, E-30, E-31, E-32, E-33, E-34 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| onglets de contenu | page longue sans onglets propres | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| collée (.stuck) | défilement sous l'en-tête | — | ombre |
| section active | clic | autre clic | une seule section visible, mise en page ramenée à une colonne |
| mémorisée | re-rendu | — | onglet conservé |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Liens défilants.

## Accessibilité

- role=tab + aria-selected

## Exemples

Rendus réels dans `examples/catalogue.html#DS-SECTION-TABS` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-SECTION-TABS.png`.

### Utilisations interdites

- Ancres qui font défiler

## Critères d’acceptation

- [ ] Le premier onglet est affiché par défaut
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
