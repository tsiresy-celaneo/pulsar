# DS-TABS — Onglets

> Statut : **COMPLET** · Famille : navigation · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Onglets avec compteurs colorés et flèches de défilement quand ils débordent.
- **Responsabilité** : Sections d'un même objet.
- **Composants parents** : fiches
- **Sous-composants** : `.tab`, `.tab-n`, `.tabs-arr`
- **Dépendances (tokens)** : --green
- **Implémentation de référence** : `K.tabs(liste, actif, fonction)` ; `tabArrows` (ux.js)
- **Sélecteur canonique** : `[role=tablist]` · classes : `tabs`, `tab`, `tab-n`, `tabs-wrap`, `tabs-arr`
- **Usage mesuré** : 144 occurrences sur 16 écrans (E-104, E-11, E-14, E-19, E-21, E-27, E-30, E-33, E-45, E-46, E-53, E-72, E-73, E-74, E-81, E-82)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| compteur | nombre | — | — | non | pastille .tab-n |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | soulignement 2,5 px vert sur l'onglet actif | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| actif | clic | — | texte --ink |
| débordement | trop d'onglets | — | flèches gauche/droite, défilement sans barre |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Défilement horizontal avec flèches.

## Accessibilité

- role=tablist/tab, aria-selected

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TABS` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TABS.png`.

### Utilisations interdites

- Barre de défilement visible

## Critères d’acceptation

- [ ] Compteurs colorés
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
