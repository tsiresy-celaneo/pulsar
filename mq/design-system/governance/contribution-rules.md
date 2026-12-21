# Proposer une extension du Design System

Un besoin non couvert (composant, variante, état, token) suit ce circuit. Aucune étape ne peut être sautée par un agent IA.

1. **Vérifier** qu’aucun composant, variante ou pattern existant ne répond au besoin (recherche dans `components/README.md`, `patterns/`, `traceability/usages.csv`).
2. **Rédiger la proposition** dans `DECISIONS.md` (identifiant DEC-xx suivant) : constat, écrans concernés, sources consultées, options, conséquences, recommandation, criticité, statut « À arbitrer ».
3. **Distinguer** le comportement fonctionnel (exigé) du rendu visuel (proposé, non approuvé).
4. **Ne pas implémenter** comme définitif tant que le statut n’est pas « Validée ». Si l’écran doit être livré avant, inscrire une exception temporaire dans `EXCEPTIONS.md`.
5. **Après validation** : compléter `_build/comps.py` (fiche) et `_data/registry.json` (sélecteur, classes), ajouter les tokens dans `assets/tokens.css`, ajouter l’exemple au catalogue (`_src/ds-catalogue.html`), relancer `npm run ds:build`, `npm run ds:visual:update`, `npm run ds:check`.

Modèle de fiche : toute fiche contient Identification, API et propriétés, Variantes, États, Transitions, Responsive, Accessibilité, Exemples, Utilisations interdites, Critères d’acceptation.
