# PT-DASHBOARD — Tableau de bord personnalisable (blocs éditables)

> Statut : **PARTIEL** · Famille : editable-blocks · Portée : pattern · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Grille de 4 colonnes de blocs déplaçables, redimensionnables (1 à 4 colonnes), masquables, réaffichables, avec disposition enregistrée dans le profil (Ma journée E-02, tous profils).
- **Responsabilité** : Personnaliser l'accueil.
- **Composants parents** : E-02
- **Sous-composants** : `.dash-c` (bloc, container query `bloc`), `.dash-it` (barre d'outils du bloc), `.dash-bar` (barre d'édition), `.dash-ghost` (fantôme de glissement), `.dash-ph` (emplacement de dépôt), boutons largeur 1–4, ↑ ↓, masquer
- **Dépendances (tokens)** : --z-drag, --dur-base, unités de grille 8 px
- **Implémentation de référence** : `P.dash(hôte, blocs, {key, spec, after})` (dash.js) ; stockage `pulsar-dash-<rôles>:<persona>` v2 ; spec : table user_preference, PUT /api/me/preferences/ma_journee
- **Sélecteur canonique** : `.dash` · classes : `dash`, `dash-c`, `dash-it`, `dash-bar`, `dash-tools`, `dash-ghost`, `dash-ph`, `dash-x`, `dash-tip`, `dash-saved`, `dash-new`, `dash-hover`, `dash-ws`, `dash-h`, `dash-hb`, `dash-ud`, `dash-rs`, `dash-menu`, `dash-hint`, `dash-edit`
- **Usage mesuré** : 15 occurrences sur 1 écrans (E-02)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| blocs | liste | {id, titre, w (1–4), html} | — | oui |  |
| key | texte | clé de préférence | — | oui |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| consultation | — | blocs sans contrôles | — |
| édition | bouton « Personnaliser ma journée » | barre sombre collante, poignées, boutons visibles au survol et au clavier | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| consultation | — | — | — |
| survol de bloc (édition) | — | — | barre d'outils du bloc visible |
| édition | clic Personnaliser | Terminé | barre `.dash-bar.on` |
| glissement | pointeur maintenu sur la poignée | relâchement | fantôme sous le curseur ; les autres blocs ne bougent pas ; emplacement en pointillés |
| dépôt sur un bloc (zone centrale) | relâchement au centre d'un bloc | — | échange de place et de largeur + toast « Annuler » |
| dépôt entre blocs | relâchement sur l'emplacement | — | insertion |
| bloc masqué | bouton masquer | « Ajouter un bloc » | retiré de la grille, listé dans le menu d'ajout |
| enregistré | toute modification | — | indicateur « enregistré » `.dash-saved` |
| réinitialisé | Rétablir la disposition par défaut | — | disposition initiale du rôle |
| échec d'enregistrement, conflit de modification, perte de connexion | — | — | ABSENTS (stockage local dans la maquette) — DEC-09 |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| consultation | Personnaliser | — | édition |  |
| édition | glisser-déposer | — | édition (disposition modifiée) | enregistrement immédiat |
| édition | Terminé | — | consultation | — |
| édition | Échap pendant un glissement | — | édition (annulé) | — |

## Responsive

Chaque bloc s'adapte à sa propre largeur (container queries `bloc` 300/330/420/480/560/640/680/820/980 px) ; zone `jb` sous 700 px : contrôles toujours visibles, boutons ↑ ↓ à la place du glisser.

## Accessibilité

- Alternatives clavier au glisser-déposer : boutons ↑ ↓ et largeur
- Annonce des déplacements (aria-live) à ajouter (L-15)

## Exemples

Rendus réels dans `examples/catalogue.html#PT-DASHBOARD` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/PT-DASHBOARD.png`.

### Utilisations interdites

- Contrôles masqués sous 1 024 px
- Blocs qui bougent pendant le glissement

## Critères d’acceptation

- [ ] Toutes les actions possibles au clavier
- [ ] Disposition rechargée identique
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-09 (voir DECISIONS.md)
