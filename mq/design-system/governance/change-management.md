# Gestion des changements

- **Versionnement** : version sémantique du Design System (`package.json`). Majeure : changement visuel d’un composant partagé ou suppression ; mineure : ajout de composant, variante, état ou token ; correctif : documentation, correction sans effet visuel.
- **Changement d’un composant partagé** : lister ses usages (`traceability/usages.csv`), mettre à jour la fiche, régénérer les captures concernées après validation, relancer `npm run ds:check`, consigner dans le journal ci-dessous.
- **Suppression** : un composant n’est supprimé qu’après vérification qu’il n’a plus aucun usage (inventaire) ; il passe d’abord au statut OBSOLÈTE pendant une version.
- **Synchronisation maquette ↔ Design System** : toute évolution du Design System est répercutée dans la maquette (règle déjà posée par le DS v1.0) et inversement.

## Journal

| Version | Date | Changements |
|---|---|---|
| 1.0 | 10/11/2026 | Design System OneCrew v1.0 (PDF) : couleurs, typographie, rayons, ombres, boutons, badges, urgence, cartes, formulaires, navigation, tableaux. |
| 2.0 | 12/11/2026 | Audit complet de la maquette Pulsar (83 écrans, 742 rendus) ; tokens à 3 niveaux ; 65 fiches composants ; matrices d’états ; catalogue rendu ; lint, captures de référence et axe ; règles pour agents IA ; corrections N-01 à N-06. |
