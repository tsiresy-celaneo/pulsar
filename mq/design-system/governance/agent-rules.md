# Règles obligatoires pour les agents IA (Claude Code et autres)

Ces règles sont reprises dans `CLAUDE.md` à la racine du projet. Elles priment sur toute initiative graphique.

## Procédure avant de produire ou modifier un écran

1. **Lire la spécification de l’écran** (maquette, état, rôle) et lister chaque élément d’interface nécessaire.
2. **Pour chaque élément, répondre aux 10 questions** à partir du Design System :
   1. Quel composant ? → `components/README.md` puis la fiche.
   2. Quelle variante ? → section « Variantes » de la fiche.
   3. Quels tokens ? → `tokens/components/components.json`, `TOKENS.md`.
   4. Quelles propriétés ? → section « API et propriétés ».
   5. Quels états possibles ? → section « États » et `states/combinaisons.md`.
   6. Quelles transitions autorisées ? → section « Transitions ».
   7. Quels comportements obligatoires ? → fiche + `patterns/`.
   8. Quelles contraintes responsive ? → fiche + `foundations/responsive.md`.
   9. Quelles règles d’accessibilité ? → fiche + `accessibility/README.md`.
   10. Quels tests démontrent la conformité ? → critères d’acceptation + `npm run ds:check`.
3. **Si une réponse manque**, ne pas inventer : rédiger une proposition d’extension (`contribution-rules.md`) et la soumettre ; en attendant, utiliser le composant existant le plus proche **et** inscrire l’écart dans `EXCEPTIONS.md` avec le statut « proposée ».
4. **Implémenter** uniquement avec les composants du kit (`K.*`, `P.*`) ou leurs équivalents de production, et les classes du registre (`_data/registry.json`).
5. **Contrôler** : `npm run ds:check` (lint, captures, axe) doit être vert ; aucune régression bloquante.
6. **Documenter** : mettre à jour la spec de l’écran et, si un composant partagé change, sa fiche et sa capture de référence (`npm run ds:visual:update` après validation).

## Les 10 règles

| N° | Règle | Contrôle |
|---|---|---|
| 1 | **Réutilisation obligatoire** : chercher le composant dans le Design System avant de créer un élément. | revue + lint DS10 |
| 2 | **Interdiction des composants parallèles** : ne jamais recréer localement un composant existant (pas de `<style>` d’écran, pas de bouton maison). | lint DS07, DS10 |
| 3 | **Tokens obligatoires** : aucune couleur, taille, rayon, ombre, z-index, durée en dur. | lint DS01–DS05 |
| 4 | **Variantes déclarées** : une variante = une classe documentée ; pas de variante par style local. | lint DS06, revue |
| 5 | **États explicites** : tout état interactif utilise un état de la fiche. | revue + captures |
| 6 | **Aucun design improvisé** : en cas de référence manquante, s’arrêter et proposer une extension. | revue |
| 7 | **Extension contrôlée** : une proposition n’est jamais intégrée comme décision validée. | DECISIONS.md |
| 8 | **Pas de dérive visuelle** : toute modification d’un composant partagé est vérifiée sur tous ses usages (`traceability/usages.csv`) et sur les captures. | ds:visual |
| 9 | **Accessibilité obligatoire** : WCAG 2.2 AA ; aucun nouveau défaut axe critique ou sérieux. | ds:a11y |
| 10 | **Conformité avant livraison** : un écran n’est terminé que si `npm run ds:check` est vert. | CI |

## Règles d’interface issues des arbitrages du Président (à appliquer partout)

- Densifier : pas de blanc inutile dans les cartes et indicateurs ; indicateur sans sous-titre en version compacte.
- Espacer de façon homogène : 18 px entre blocs et rangées, 16 px avant un bandeau qui suit une carte.
- Pages longues : onglets de contenu qui remplacent la section (pas d’ancres).
- Création d’un objet de plus de 3 champs : page dédiée (PT-FORM-PAGE), jamais une modale.
- Action engageante : DS-CONFIRM.
- Tableaux : tri, recherche, filtres, pagination, colonnes, sélection ; cellules alignées en haut ; HT/TTC dans les en-têtes.
- Listes de plus de 4 options : DS-COMBOBOX (tri alphabétique, personnes sur le nom, filtrage dès 3 caractères).
- Noms « Prénom NOM » ; montants toujours HT ou TTC ; couleur jamais seule.
- Icône seule : infobulle obligatoire ; graphique : survol, légende, infobulle.
- Donnée ayant une fiche : lien discret (DS-VALUE) seulement si l’utilisateur a le droit d’y accéder.
