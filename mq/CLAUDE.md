# Pulsar — instructions persistantes pour les agents de développement

Le **Design System Pulsar v2.0** (`design-system/`) est un contrat d’interface obligatoire. Avant toute production ou modification d’écran, appliquer `design-system/governance/agent-rules.md`.

## Règles non négociables

1. Réutiliser un composant du Design System avant de créer quoi que ce soit (`design-system/components/README.md`).
2. Ne jamais recréer localement un composant existant ; aucun bloc `<style>` d’écran (hors exceptions EX-01).
3. Utiliser exclusivement les tokens (`assets/tokens.css`) : aucune couleur, taille de police, rayon, ombre, z-index ou durée en dur.
4. Aucune variante implicite : une variante = une classe documentée dans la fiche.
5. Tout état interactif utilise un état documenté (`design-system/states/`).
6. Ne jamais inventer un composant, une couleur, une taille ou une interaction : si la réponse manque, proposer une extension (`design-system/governance/contribution-rules.md`) et l’inscrire dans `DECISIONS.md`.
7. Une proposition n’est jamais traitée comme une décision validée.
8. Toute modification d’un composant partagé est contrôlée sur tous ses usages (`design-system/traceability/usages.csv`) et sur les captures de référence.
9. Accessibilité WCAG 2.2 AA obligatoire.
10. Un écran n’est terminé que si `cd design-system && npm run ds:check` est vert.

## Pour chaque élément d’interface, savoir répondre

Composant · variante · tokens · propriétés · états · transitions · comportements obligatoires · responsive · accessibilité · tests de conformité. Si une réponse manque : s’arrêter et solliciter une décision.

## Repères

- Tokens : `assets/tokens.css` (normatif), `design-system/tokens/` (JSON 3 niveaux).
- Composants : `assets/components.css`, kit `assets/kit.js` (`K.*`), comportements `assets/ux.js`, `assets/dash.js`.
- Catalogue rendu : `ds-catalogue.html`.
- Décisions ouvertes : `design-system/DECISIONS.md` ; exceptions : `design-system/EXCEPTIONS.md`.
- Spécifications métier : `assets/specs-full.js` et documents du cahier des charges.
- Données fictives : prénoms et noms français classiques, format « Prénom NOM » ; pas de prénom « Julien ».
