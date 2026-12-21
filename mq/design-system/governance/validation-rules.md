# Règles de validation (contrôles automatisés)

| Commande | Contrôle | Bloquant si |
|---|---|---|
| `npm run ds:lint` | Analyse statique de `assets/components.css`, des gabarits `_src/*.html` et de `kit.js` (règles DS01 à DS10) | une règle bloquante dépasse la référence `tests/lint/baseline.json` |
| `npm run ds:visual` | Capture de chaque exemple du catalogue et comparaison pixel à pixel à `tests/visual/baseline/` | plus de 0,5 % de pixels différents sur un exemple, ou dimensions différentes |
| `npm run ds:a11y` | axe-core WCAG 2.0/2.1/2.2 A et AA sur le catalogue et l’état par défaut de chaque écran | violation « critical » dans le catalogue |
| `npm run ds:inventory` puis `npm run ds:build` | Inventaire des écrans et régénération de la documentation, des matrices et de la traçabilité | élément non classé (> 0 dans `traceability/elements-non-classes.md`) — contrôle de revue |
| `npm run ds:check` | lint + visuel + accessibilité | l’un des trois échoue |

## Règles bloquantes et avertissements

- Bloquantes : DS01 couleur en dur, DS03 taille de police hors échelle, DS05 z-index hors échelle, DS07 style local d’écran, DS09 liste native longue, DS10 élément cliquable non sémantique.
- Avertissements (dette existante, à résorber) : DS02 rgba en dur, DS04 rayon hors échelle, DS06 style en ligne, DS08 `!important`.

La référence (`baseline.json`) gèle la dette existante : le nouveau code ne peut pas l’augmenter. Elle ne doit être régénérée (`--baseline`) qu’après une réduction de la dette, jamais pour absorber une régression.

## Intégration continue (à brancher sur le dépôt de production)

```yaml
# .github/workflows/design-system.yml
name: design-system
on: [pull_request]
jobs:
  ds:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: cd design-system && npm ci && npx playwright install --with-deps chromium
      - run: cd design-system && npm run ds:check
```
