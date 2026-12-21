# Ombres, élévations, superpositions

| Token | Valeur | Usage |
|---|---|---|
| `--shadow` | 0 1px 2px rgba(10,16,23,.05), 0 6px 20px -8px rgba(10,16,23,.10) | cartes |
| `--shadow-pri` | 0 6px 16px -8px rgba(48,203,136,.9) | bouton primaire |
| `--shadow-float` | 0 18px 40px -16px rgba(10,16,23,.35) | menus, modales, panneaux, toasts, infobulles |

## Échelle de superposition (z-index)

| Token | Valeur |
|---|---|
| `--z-raised` | 2 |
| `--z-sticky-section` | 20 |
| `--z-topbar` | 30 |
| `--z-bottom-nav` | 40 |
| `--z-tooltip` | 80 |
| `--z-drawer` | 85 |
| `--z-modal` | 90 |
| `--z-tour-ring` | 105 |
| `--z-tour` | 110 |
| `--z-bulk-bar` | 110 |
| `--z-toast` | 120 |
| `--z-popover` | 140 |
| `--z-flyout` | 150 |
| `--z-floating-tip` | 200 |
| `--z-drag` | 200 |
| `--z-listbox` | 260 |

Toute nouvelle superposition doit utiliser un token `--z-*`. Les outils de maquette (300, 310) sont hors échelle produit.

## Ombres mesurées

| Valeur | Occurrences |
|---|---|
| rgba(10, 16, 23, 0.05) 0px 1px 2px 0px, rgba(10, 16, 23, 0.1) 0px 6px 20px -8px | 3243 |
| rgba(48, 203, 136, 0.9) 0px 6px 16px -8px | 635 |
| rgba(10, 16, 23, 0.35) 0px 18px 40px -16px | 134 |
| rgb(210, 246, 229) 0px 0px 0px 3px | 81 |
| rgb(48, 203, 136) 0px 0px 0px 2px | 61 |
| rgba(0, 0, 0, 0.03) 0px 1px 2px 0px | 50 |
| rgba(0, 0, 0, 0.08) 0px 8px 24px 0px | 41 |
| rgb(10, 16, 23) 0px 0px 0px 2px | 36 |
| rgba(0, 0, 0, 0.16) 0px 14px 34px 0px | 6 |
| rgb(248, 201, 194) 0px 0px 0px 1px inset | 4 |
| rgb(48, 203, 136) 0px 0px 0px 4px, rgba(10, 16, 23, 0.45) 0px 0px 0px 9999px | 1 |
