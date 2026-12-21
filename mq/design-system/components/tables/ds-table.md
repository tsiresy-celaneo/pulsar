# DS-TABLE — Tableau de données

> Statut : **PARTIEL** · Famille : tables · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Tableau enrichi automatiquement : tri, recherche, filtres automatiques, pagination, choix des colonnes, densité, sélection multiple et barre d'actions groupées, export.
- **Responsabilité** : Consulter, filtrer et agir sur des listes d'objets.
- **Composants parents** : DS-CARD (obligatoire pour l'enrichissement)
- **Sous-composants** : th (`.ux-sort`, `.th-tax`), DS-VALUE, DS-PILL, DS-BUTTON .sm, `.ux-flt`, `.ux-pager`, `.ux-pop`, `#ux-bulk`
- **Dépendances (tokens)** : --surface-2, --line, --r-ctl, --z-bulk-bar, --z-popover
- **Implémentation de référence** : `K.table({title, cols:[{l, f, r}], rows, rowE, select, filters, extra, empty, total, tools, spec})` ; `enhanceTable` (ux.js) ; `taxHeaders` (HT/TTC) ; `P.exportFrom` (CSV ;)
- **Sélecteur canonique** : `.tbl` · classes : `tbl`, `tw`, `tbl-wrap`, `r`, `num`, `th-tax`, `v-tax`, `ux-pager`, `ux-flt`, `ux-sel`, `ux-pop`, `ux-reset`, `stack`, `sel`
- **Usage mesuré** : 433 occurrences sur 59 écrans (E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-106, E-11, E-13, E-14, E-15, E-16, E-18, E-19, E-20, E-21, E-23, E-24, E-26, E-27, E-31, E-32, E-34, E-35, E-36, E-40, E-41 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| cols | liste | {l: libellé, f: rendu, r: aligné à droite} | — | oui | colonnes |
| rows | liste | objets | — | oui | lignes |
| rowE | E-xx ou code | — | — | non | ligne cliquable vers une fiche |
| select | booléen | — | false | non | colonne de cases + barre d'actions groupées |
| filters | HTML | DS-CHIP | — | non | vues prêtes au-dessus |
| empty | [titre, texte, action] | — | — | non | état vide |
| total | liste | ligne de total | — | non | pied |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | — | en-tête 11 px/800 MAJUSCULES sur --surface-2 ; cellules 10/12 px, alignées en haut | — |
| empilé mobile (.stack) | sous 767 px | chaque ligne devient une carte, libellés via data-l | — |
| compact | densité réduite (option) | padding réduit | — |
| avec total | sommes | ligne de pied | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | — |
| hover ligne | — | — | fond --surface-2 |
| tri asc/desc | clic ou Entrée sur un en-tête | nouveau clic | indicateur ↑/↓ ; aria-sort |
| filtré | choix d'un filtre | Réinitialiser | compteur de résultats ; bouton réinitialiser |
| aucune correspondance | filtre/recherche sans résultat | — | ligne d'état vide |
| vide | aucune donnée | — | DS-EMPTY avec action |
| pagination | > 10 lignes | — | sélecteur 10/25/50 + pages |
| sélection partielle / totale | cases | — | barre `#ux-bulk` flottante en bas (n sélectionnés + actions) |
| colonnes masquées | menu Colonnes | — | colonnes retirées, choix mémorisé pendant la session |
| chargement | état générique « chargement » | — | DS-SKELETON |
| erreur | état générique « erreur » | — | DS-ERRBOX |
| édition de ligne / cellule, colonnes redimensionnables ou réordonnables, lignes extensibles, groupement | — | — | ABSENTS de l'application — non requis (aucun écran) ; barème E-46C utilise des champs dans les cellules (DEC-07) |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | clic en-tête | colonne triable | tri asc | — |
| tri asc | clic | — | tri desc |  |
| default | saisie recherche | — | filtré |  |
| filtré | Réinitialiser | — | default |  |
| default | case cochée | — | sélection partielle | barre d'actions |
| default | clic ligne | rowE défini | écran fiche | navigation |

## Responsive

Conteneur `.tw` en défilement horizontal ; sous 767 px, rendu empilé `.stack`.

## Accessibilité

- En-têtes triables : tabindex=0, role=columnheader, activation Entrée/Espace ; aria-sort à ajouter (lacune L-06)
- Cellules multi-lignes alignées en haut
- Liens de cellule : cible ≥ 24 px (violation axe target-size sur 5 écrans, A11Y-02)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TABLE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TABLE.png`.

### Utilisations interdites

- Tableau hors carte (perd tri/filtre/pagination)
- Montant sans HT/TTC
- Couleur seule pour un statut

## Critères d’acceptation

- [ ] Tri, recherche, filtres, pagination, colonnes présents dès 4 lignes
- [ ] HT/TTC dans l'en-tête des colonnes de montant
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-07 (voir DECISIONS.md)
