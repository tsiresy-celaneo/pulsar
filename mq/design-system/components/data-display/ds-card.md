# DS-CARD — Carte

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Conteneur principal de contenu : en-tête (icône, titre, sous-titre, actions) et corps.
- **Responsabilité** : Regrouper un bloc d'information cohérent.
- **Composants parents** : pages, grilles
- **Sous-composants** : `.ch` (`.pi` icône tonale 36 px, `.ch-txt` h3 + `.cs`), `.cb` corps
- **Dépendances (tokens)** : --surface, --line, --r-lg, --shadow
- **Implémentation de référence** : CSS `.card/.ch/.cb` ; JS `K.card(titre, corps, {ic, tone, sub, actions, spec, id, cls, style})`
- **Sélecteur canonique** : `.card` · classes : `card`, `ch`, `ch-txt`, `cs`, `cb`, `pi`
- **Usage mesuré** : 2861 occurrences sur 83 écrans (E-01, E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| titre | texte | — | — | non | h3 15,5 px/800 |
| ic | icône | — | — | non | pastille tonale |
| tone | ton | green \| sky \| amber \| violet \| coral \| teal \| slate | green | non | couleur de la pastille |
| actions | HTML | boutons | — | non | à droite de l'en-tête |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | fond --surface, bordure --line, rayon 22 px, ombre --shadow ; en-tête 18/20/12 px, corps 4/20/20 px | — |
| cliquable | tuiles, KPI | curseur pointeur + élévation au survol | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | — |
| hover (cliquable) | — | — | translateY(-1 à -2 px) + ombre renforcée |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Les grilles de cartes ont un espace vertical de 18 px entre rangées (`--gap-blocks`).

## Accessibilité

- Titre de carte en h3
- Carte cliquable : élément `<a>` ou `<button>` entier, pas un `<div onclick>` (lacune L-05 sur certaines tuiles)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-CARD` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-CARD.png`.

### Utilisations interdites

- Carte sans blanc tournant
- Carte collée à un bandeau sans espace

## Critères d’acceptation

- [ ] Rayon, ombre et espacements issus des tokens
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
