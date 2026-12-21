# Matrices d’états et combinaisons

Règles de priorité générales : **disabled > loading > error > focus > hover > default**. Un composant désactivé n’affiche ni survol ni focus. Une erreur reste visible au focus.

## Bouton (DS-BUTTON)

| Dimension | Valeurs |
|---|---|
| Variante | pri, dark, ghost, soft, danger, link |
| Taille | standard, sm, icon |
| Interaction | default, hover, focus-visible, active |
| Disponibilité | enabled, disabled |

Combinaisons impossibles : disabled + hover/active ; icon sans aria-label. Combinaison à arbitrer : loading (DEC-03).

## Champ (DS-FIELD + DS-CONTROL)

| Dimension | Valeurs |
|---|---|
| Contenu | vide, rempli, hérité |
| Disponibilité | enabled, disabled, readonly |
| Validation | neutre, invalide |
| Focus | non, oui |
| Exigence | obligatoire, facultatif |

Table de décision :

| Contenu | Disponibilité | Validation | Rendu |
|---|---|---|---|
| vide | enabled | neutre | placeholder --muted |
| vide | enabled | invalide (obligatoire) | fond --coral, message « Champ obligatoire » |
| rempli | enabled | invalide | fond --coral, message de la règle |
| rempli | readonly / hérité | — | fond --surface-2, aide d’origine |
| * | disabled | — | non focalisable, pas de message |

Impossible : disabled + invalide (la validation ne s’exécute pas sur un champ désactivé).

## Liste déroulante avec autocomplétion (DS-COMBOBOX)

Machine à états : `closed → open (focus|clic|↓|Entrée) → hint (1–2 car.) → filtering (≥3 car.) → empty-result | results → closed (choix|Échap|blur|défilement)`.

| Saisie | Résultats | Rendu |
|---|---|---|
| 0 caractère | liste complète | options triées, valeur courante en gras |
| 1–2 caractères | liste complète | aide « Encore N caractères pour filtrer » |
| ≥ 3 | ≥ 1 | correspondances surlignées |
| ≥ 3 | 0 | « Aucun résultat » |
| — | disabled | non ouvrable |

Non couvert (DEC-05) : recherche en cours, erreur réseau, résultat devenu indisponible, multi-sélection, suppression interdite.

## Tableau (DS-TABLE)

Dimensions : données (vide, 1, n, > page), tri (aucun, asc, desc), filtre (aucun, actif), recherche (vide, saisie), sélection (aucune, partielle, totale), densité (normale, compacte), colonnes (toutes, masquées).

| Données | Filtre/recherche | Rendu |
|---|---|---|
| 0 | — | DS-EMPTY avec action |
| n | actif, 0 résultat | ligne « Aucun résultat » + Réinitialiser |
| > 10 | — | pagination 10/25/50 |
| n | sélection ≥ 1 | barre d’actions groupées flottante |

## Bloc du tableau de bord (PT-DASHBOARD)

Machine : `consultation ⇄ édition` ; en édition : `repos → survol → glissement → (dépôt sur bloc = échange | dépôt sur emplacement = insertion | Échap = annulation) → enregistré`. Masqué ⇄ visible via « Ajouter un bloc ». Largeur 1–4 indépendante de la position. Non couvert : échec, conflit, perte de connexion (DEC-09).

## Page de création (PT-FORM-PAGE)

`saisie → (invalide ⇄ saisie) → enregistrée (toast + retour)` ; `saisie → bloquée (doublon, chevauchement : bandeau crit, pas d’action)` ; `saisie → annulée` (confirmation de sortie : DEC-10).
