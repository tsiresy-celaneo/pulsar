# Design System Pulsar v2.0

Source de vérité unique et contraignante de l’interface de Pulsar (CELANEO TECH). Il formalise fidèlement la maquette Pulsar et le Design System OneCrew v1.0, sans nouveau langage graphique.

## Par où commencer

| Besoin | Fichier |
|---|---|
| Règles pour un agent IA | `governance/agent-rules.md` (et `../CLAUDE.md`) |
| Trouver un composant | `components/README.md` |
| Tokens | `TOKENS.md`, `tokens/`, `../assets/tokens.css` |
| Fondations | `foundations/` (couleurs, typographie, espacements, dimensions, élévations, icônes, mouvement, responsive) |
| États et combinaisons | `states/` |
| Patterns, blocs métier, gabarits | `patterns/`, `templates/` |
| Catalogue rendu | `../ds-catalogue.html` (copie : `examples/catalogue.html`) |
| Accessibilité | `accessibility/README.md` |
| Traçabilité écrans ↔ composants | `traceability/` |
| Audit, couverture, décisions, exceptions | `AUDIT.md`, `COVERAGE.md`, `DECISIONS.md`, `EXCEPTIONS.md` |
| Contrôles | `tests/`, `governance/validation-rules.md` |
| Rapport de l’intervention | `RAPPORT-FINAL.md` |

## Commandes

```bash
cd design-system && npm install
npm run ds:check        # lint + captures + accessibilité
npm run ds:inventory    # inventaire des écrans (Chromium)
npm run ds:build        # régénère la documentation et les matrices
```

Les fichiers Markdown de `components/`, `foundations/`, `states/`, `traceability/`, `TOKENS.md`, `AUDIT.md`, `COVERAGE.md`, `DECISIONS.md`, `EXCEPTIONS.md` sont générés par `_build/build_ds.py` à partir de `_build/comps.py` et `_data/registry.json` : modifier les sources, pas les fichiers générés.
