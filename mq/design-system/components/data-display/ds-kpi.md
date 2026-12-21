# DS-KPI — Indicateur (KPI)

> Statut : **INCOHÉRENT** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Carte chiffrée : libellé, valeur, unité, variation, mini-courbe.
- **Responsabilité** : Rendre visible un indicateur clé et ouvrir son détail.
- **Composants parents** : grille K.kpis, PT-DASHBOARD
- **Sous-composants** : `.kl` (pastille + libellé + DS-INFO), `.kv` (valeur + `small` unité), `.kd` (variation), DS-SPARK
- **Dépendances (tokens)** : --fs-kpi, --fs-kpi-compact
- **Implémentation de référence** : `K.kpis(liste, {cols, spec})` ; densification globale (components.css « KPI denses ») ; version compacte si pas de `.kd`
- **Sélecteur canonique** : `.kpi` · classes : `kpi`, `kl`, `kv`, `kd`, `var-up`, `var-down`, `spark`
- **Usage mesuré** : 820 occurrences sur 22 écrans (E-02, E-04, E-10, E-103, E-105, E-13, E-15, E-16, E-20, E-31, E-40, E-41, E-42, E-45, E-50, E-51, E-52, E-57, E-58, E-70, E-92, E-96)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| libellé | texte | MAJUSCULES 11 px | — | oui |  |
| valeur | nombre | — | — | oui | compte progressif à l'apparition |
| unité | texte | €, k€ HT, %, j | — | non |  |
| variation | up \| down \| flat | — | — | non | flèche colorée |
| règle | texte | — | — | non | DS-INFO |
| ton | ton | — | cycle green/sky/amber/violet | non | pastille |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | avec variation | grille label / valeur + variation / courbe ; padding 12/16 px | — |
| compacte | sans sous-titre | label et valeur sur une ligne, valeur 24 px, padding 10/14 px | — |
| bloc de tableau de bord | dans PT-DASHBOARD | s'adapte à la largeur du bloc (container queries) | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | — |
| hover | — | — | élévation -2 px |
| chargement | — | — | DS-SKELETON |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | clic | — | écran de détail | navigation |

## Responsive

Grille auto-fit, largeur min 170 px.

## Accessibilité

- Carte cliquable : rôle lien et tabindex
- La couleur de variation est doublée d'une flèche

## Exemples

Rendus réels dans `examples/catalogue.html#DS-KPI` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-KPI.png`.

### Utilisations interdites

- Indicateur avec beaucoup de blanc
- Valeur à 36 px (spec v1.0) mélangée à 32/28/24 px

## Critères d’acceptation

- [ ] Taille de valeur conforme à DEC-02
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-02 (voir DECISIONS.md)
