# Design tokens

Architecture à trois niveaux :

1. **Primitives** (`tokens/primitives/primitives.json`) : valeurs brutes (couleurs hexadécimales, dimensions, durées, z-index, graisses, ombres).
2. **Sémantiques** (`tokens/semantic/semantic.json`, thèmes clair et sombre) : rôles (`--surface`, `--ink`, `--muted`, tons…).
3. **Composants** (`tokens/components/components.json`) : valeurs par composant, exprimées en références aux sémantiques.

Implémentation CSS normative : `assets/tokens.css` (variables CSS consommées par `assets/components.css`). Format JSON compatible W3C Design Tokens (`$value`, `$type`).

- Couleurs primitives (clair) : 50 ; surcharges sombres : 38
- Tokens sémantiques : 59 (clair), 39 (sombre)
- Familles de tokens composants : 18
- Tokens ajoutés en v2.0 (sans changement de rendu) : 77

## Tokens ajoutés en v2.0

| Token | Valeur |
|---|---|
| `--ink-3` | var(--muted) |
| `--green-hover` | #28B077 |
| `--sp-1` | 2px |
| `--sp-2` | 4px |
| `--sp-3` | 6px |
| `--sp-4` | 8px |
| `--sp-5` | 10px |
| `--sp-6` | 12px |
| `--sp-7` | 14px |
| `--sp-8` | 16px |
| `--sp-9` | 18px |
| `--sp-10` | 20px |
| `--sp-11` | 24px |
| `--sp-12` | 28px |
| `--sp-13` | 32px |
| `--sp-14` | 48px |
| `--gap-blocks` | 18px |
| `--gap-grid` | 16px |
| `--gap-form` | 14px |
| `--r-xs` | 4px |
| `--r-tag` | 8px |
| `--r-ico` | 9px |
| `--r-tile` | 11px |
| `--r-pill` | 999px |
| `--fs-2xs` | 10.5px |
| `--fs-xs` | 11px |
| `--fs-xs2` | 11.5px |
| `--fs-sm` | 12px |
| `--fs-sm2` | 12.5px |
| `--fs-md` | 13px |
| `--fs-md2` | 13.5px |
| `--fs-base` | 14px |
| `--fs-lg` | 15.5px |
| `--fs-xl` | 17px |
| `--fs-2xl` | 22px |
| `--fs-3xl` | 28px |
| `--fs-kpi` | 32px |
| `--fs-kpi-compact` | 24px |
| `--fw-regular` | 400 |
| `--fw-medium` | 500 |
| `--fw-semibold` | 600 |
| `--fw-bold` | 700 |
| `--fw-heavy` | 800 |
| `--ls-caps` | .07em |
| `--ls-eyebrow` | .09em |
| `--ls-title` | -.02em |
| `--lh-base` | 1.5 |
| `--lh-tight` | 1.15 |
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
| `--dur-fast` | .12s |
| `--dur-base` | .15s |
| `--dur-slow` | .2s |
| `--dur-emph` | .3s |
| `--ease-out` | cubic-bezier(.2,.7,.3,1) |
| `--ctl-h` | 40px |
| `--btn-h` | 36px |
| `--btn-sm-h` | 28px |
| `--btn-icon` | 34px |
| `--target-min` | 24px |
| `--focus-ring` | 2px solid var(--green) |
| `--focus-offset` | 2px |
| `--cf` | var(--green) |

## Règle

Un écran n’utilise que des tokens sémantiques ou composants ; les primitives ne sont référencées que dans `tokens.css`. Toute valeur absente → proposition d’extension (governance/contribution-rules.md).
