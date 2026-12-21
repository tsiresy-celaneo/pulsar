# Registre des décisions à arbitrer

Aucune recommandation n’est appliquée tant que sa décision n’est pas validée. Statut initial : « À arbitrer ».

## DEC-01 — Contraste insuffisant de --muted et du pied de menu

- **Criticité** : critique
- **Constat** : Mesures : --muted #6B7A8B sur --surface 4,39:1, sur --ground 3,76:1, sur --surface-2 4,10:1 ; #5D6B79 sur --side 3.50:1 ; --orange-ink sur --orange 4,26:1. Le Design System v1.0 annonce « contraste ≥ 4,5 » : la promesse n’est pas tenue. axe-core signale color-contrast sur les 83 écrans audités.
- **Éléments concernés** : components (libellés, sous-titres, en-têtes de tableau, fil d’Ariane, pied de menu, badge d’échéance orange)
- **Sources consultées** : tokens.css, axe-core, DS v1.0 (PDF)
- **Options** :
  - A. Assombrir --muted à #5E6D7D (calculé : 5,30:1 sur blanc, 4,55:1 sur --ground, 4,96:1 sur --surface-2, 4,95:1 sur --mint) et le pied de menu à #7B8A98 ou plus clair
  - B. Garder --muted et réserver son usage aux textes ≥ 18,66 px gras (grand texte)
  - C. Statu quo documenté comme exception
- **Recommandation** : A (plus petit écart visuel, conforme RGAA)
- **Statut** : À arbitrer

## DEC-02 — Taille de la valeur KPI

- **Criticité** : moyenne
- **Constat** : DS v1.0 : 36 px. Code : 32 px (`.kpi .kv`), 28 px (densification globale), 24 px (version compacte), 36 px dans design-system.html.
- **Éléments concernés** : DS-KPI
- **Sources consultées** : components.css, design-system.html, PDF v1.0
- **Options** :
  - A. 28 px standard / 24 px compact (rendu actuel des écrans, validé par la demande de densification)
  - B. Revenir à 36 px
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-03 — État « chargement » des boutons

- **Criticité** : moyenne
- **Constat** : Aucune action asynchrone n’est simulée ; aucun état loading n’existe.
- **Éléments concernés** : DS-BUTTON
- **Sources consultées** : components.css, kit.js
- **Options** :
  - A. Spinner 16 px à la place de l’icône + libellé conservé + disabled + aria-busy
  - B. Pas d’état bouton, chargement porté par la page
- **Recommandation** : A (rendu proposé, non approuvé)
- **Statut** : À arbitrer

## DEC-04 — États de sauvegarde au niveau du champ

- **Criticité** : faible
- **Constat** : Les formulaires annoncent « brouillon enregistré automatiquement » sans état par champ (saving / saved / erreur serveur).
- **Éléments concernés** : DS-FIELD, PT-FORM-PAGE
- **Sources consultées** : kit.js
- **Options** :
  - A. Indicateur global uniquement (actuel)
  - B. Indicateur par champ (icône discrète)
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-05 — Combobox asynchrone, multiple et création de valeur

- **Criticité** : moyenne
- **Constat** : Listes 100 % locales ; pas de debounce, pas de chargement, pas de multi-sélection en tags, pas de « créer une valeur ».
- **Éléments concernés** : DS-COMBOBOX
- **Sources consultées** : ux.js
- **Options** :
  - A. Spécifier : debounce 250 ms, 20 résultats paginés, indicateur « Recherche… », message « Erreur de recherche — réessayer », multi-sélection en puces DS-CHIP
  - B. Hors périmètre v1
- **Recommandation** : A pour les recherches serveur (comptes, ressources)
- **Statut** : À arbitrer

## DEC-06 — Apparence unique des cases à cocher et boutons radio

- **Criticité** : faible
- **Constat** : Deux rendus coexistent : `.check` personnalisé et cases natives (tableaux, K.checks, K.radios).
- **Éléments concernés** : DS-CHECKBOX, DS-RADIO
- **Sources consultées** : components.css, kit.js
- **Options** :
  - A. Étendre le style `.check` à toutes les cases et créer `.radio` équivalent
  - B. Garder le natif
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-07 — Tableau éditable (cellules modifiables)

- **Criticité** : faible
- **Constat** : Seul le barème E-46C place des champs dans des cellules, sans libellés.
- **Éléments concernés** : DS-TABLE
- **Sources consultées** : E-46C
- **Options** :
  - A. Créer la variante « tableau de saisie » (label masqué par cellule, ajout/suppression de ligne)
  - B. Remplacer par une liste de sections
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-08 — Durée d’affichage et file des notifications

- **Criticité** : faible
- **Constat** : Durée non documentée ; pile sans limite.
- **Éléments concernés** : DS-TOAST
- **Sources consultées** : shell.js
- **Options** :
  - A. 4 s, 6 s avec Annuler, 3 au maximum
  - B. Autre
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-09 — Erreurs d’enregistrement du tableau de bord

- **Criticité** : moyenne
- **Constat** : Persistance locale dans la maquette ; échec, conflit (deux onglets) et perte de connexion non représentés.
- **Éléments concernés** : PT-DASHBOARD
- **Sources consultées** : dash.js
- **Options** :
  - A. Toast d’erreur + retour à la dernière disposition enregistrée ; dernière écriture gagne
  - B. Verrou optimiste avec message de conflit
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-10 — Confirmation de sortie d’un formulaire modifié

- **Criticité** : moyenne
- **Constat** : Annuler quitte sans confirmation alors que la saisie est perdue.
- **Éléments concernés** : PT-FORM-PAGE
- **Sources consultées** : kit.js
- **Options** :
  - A. DS-CONFIRM « Quitter sans enregistrer ? » si le formulaire est modifié
  - B. Brouillon réellement conservé, pas de confirmation
- **Recommandation** : A
- **Statut** : À arbitrer

## DEC-11 — Point de rupture mobile 760 ou 767 px

- **Criticité** : faible
- **Constat** : Deux valeurs coexistent dans components.css (760 et 767 px).
- **Éléments concernés** : responsive
- **Sources consultées** : components.css
- **Options** :
  - A. 767 px partout
  - B. 760 px partout
- **Recommandation** : A (aligné sur la convention 768)
- **Statut** : À arbitrer

## DEC-12 — Styles en ligne générés par le kit et les écrans

- **Criticité** : élevée
- **Constat** : 18996 éléments avec attribut style mesurés sur 742 rendus (moyenne 25.6 par rendu), dont 333 avec une couleur codée en dur.
- **Éléments concernés** : tous
- **Sources consultées** : inventaire
- **Options** :
  - A. Migrer progressivement vers des classes utilitaires tokenisées (règle bloquante pour le nouveau code, avertissement pour l’existant)
  - B. Tolérer
- **Recommandation** : A
- **Statut** : À arbitrer


## DEC-V2-01 — Interrupteur d'activité Solution | ESN | Consolidé (maquette v03)

- **Criticité** : moyenne
- **Constat** : la V2 introduit deux activités cloisonnées (D3, D76 de l'analyse d'impact). Aucun composant existant ne porte une sélection d'activité persistante dans le header.
- **Éléments concernés** : header (`.top`), nouveau composant `.act-sw`
- **Options** :
  - A. Contrôle segmenté dans le header, couleurs d'activité violet (Solution) et bleu (ESN) issues des jetons `--violet` / `--sky`, liseré bas du header
  - B. Liste déroulante dans le menu utilisateur
- **Recommandation** : A (implémenté dans la maquette v03, jetons uniquement)
- **Statut** : Proposition à valider

## DEC-V2-02 — Gabarit de simulation de l'extension Chrome (maquette v03)

- **Criticité** : faible
- **Constat** : la simulation de l'extension (Gmail, LinkedIn) nécessite une fenêtre de navigateur factice et un panneau latéral de 360 px.
- **Éléments concernés** : classes `.xb-*` dans components.css (aucun bloc <style> local)
- **Recommandation** : conserver comme outil de maquette ; le panneau réel de l'extension réutilisera les composants carte, champ et bouton.
- **Statut** : Proposition à valider
