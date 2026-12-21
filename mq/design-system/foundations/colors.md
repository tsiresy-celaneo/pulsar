# Couleurs

Source unique : `assets/tokens.css` (copie normative : `tokens/`). Aucune couleur ne doit être écrite en dur dans un écran.

## Principes

- Un seul vert d’action (#30CB88) ; jamais en fond de page.
- Tons sémantiques en paires fond (`--{ton}`) / encre (`--{ton}-ink`), classes `.t-{ton}` et `.c-{ton}`.
- Thème sombre natif (prefers-color-scheme, forcé par `data-theme`).
- La couleur n’est jamais la seule porteuse d’information.

## Tokens sémantiques


### Marque et actions

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--green` | #30CB88 | #34D491 | action principale, état actif, accent, focus |
| `--green-ink` | #127A4E | #6FE3B0 | liens, texte sur menthe, eyebrow |
| `--green-deep` | #0B5A3A | #A6E9C9 | texte d’accent foncé |
| `--on-green` | #06231A | — | texte sur bouton primaire |
| `--green-hover` | #28B077 | — | survol du bouton primaire |
| `--mint` | #EAFBF3 | #0F2A20 | fond doux (bouton soft, illustration, sélection) |
| `--mint-2` | #D2F6E5 | #123526 | fond du ton vert, sélection forte |

### Surfaces et fonds

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--ground` | #E9EFEC | #05090D | fond d’application |
| `--surface` | #FFFFFF | #0E161F | cartes, champs, modales |
| `--surface-2` | #F5F8F7 | #121C26 | en-têtes de tableau, survols |
| `--surface-3` | #EDF2F0 | #172230 | étiquettes, rails de progression |
| `--scrim` | rgba(10,16,23,.42) | rgba(0,0,0,.6) | voile des modales |

### Texte

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--ink` | #0A1017 | #ECF2EF | texte principal, fonds sombres (bouton dark, toast, infobulle) |
| `--ink-2` | #34424F | #BCC8D2 | texte secondaire fort |
| `--ink-3` | #6B7A8B | — | texte tertiaire (alias de --muted) |
| `--muted` | #6B7A8B | #8696A6 | texte atténué, libellés |

### Bordures et séparateurs

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--line` | #E1E8E5 | #1E2A36 | bordures de cartes et séparateurs |
| `--line-2` | #CFD9D5 | #2A3846 | bordures de contrôles et de boutons ghost |

### Menu latéral

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--side` | #0A1017 | #070C11 | fond du menu |
| `--side-2` | #131C26 | #121C26 | survol du menu |
| `--side-text` | #A9B7C4 | #A9B7C4 | texte du menu |

### Tons sémantiques (fond / encre)

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--sky` | #E9F1FF | #14233D |  |
| `--sky-ink` | #2A62C9 | #8DB4FF |  |
| `--amber` | #FFF3DC | #2E2310 |  |
| `--amber-ink` | #9A5B06 | #F6C46B |  |
| `--violet` | #F1ECFF | #221A3A |  |
| `--violet-ink` | #6A43C7 | #BCA6FF |  |
| `--coral` | #FFEBE6 | #351813 |  |
| `--coral-ink` | #BF3B28 | #FF9A87 |  |
| `--teal` | #E3F6F7 | #0F2A2D |  |
| `--teal-ink` | #0C7680 | #6FD6DE |  |
| `--slate` | #EEF1F4 | #18222D |  |
| `--slate-ink` | #4B5A6A | #B0BECB |  |
| `--yellow` | #FFF5C2 | #2C2508 |  |
| `--yellow-ink` | #7A5F00 | #F0D35A |  |
| `--red` | #FFE3DF | #3A1410 |  |
| `--red-ink` | #C0271B | #FF8B7D |  |
| `--orange` | #FFE9D2 | #33200D |  |
| `--orange-ink` | #B4530A | #FFB066 |  |

### Données (graphiques)

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--ch1` | #4FCB93 | — |  |
| `--ch2` | #F0A84E | — |  |
| `--ch3` | #7FA6F0 | — |  |
| `--ch4` | #E88A78 | — |  |
| `--ch5` | #A48BE6 | — |  |
| `--ch6` | #4DBFC8 | — |  |
| `--pv1` | #A6E9C9 | #1C5A40 |  |
| `--pv2` | #30CB88 | — |  |
| `--pv3` | #127A4E | — |  |
| `--cv1` | #14A3A8 | — |  |
| `--cv2` | #7B5BD6 | — |  |
| `--cv3` | #E0A020 | — |  |

### Focus

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--focus-ring` | 2px solid var(--green) | — | anneau de focus |
| `--focus-offset` | 2px | — | décalage du focus |

### Outils de maquette (hors produit)

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--mq-bg` | #0A1017 | — |  |
| `--mq-fg` | #F2F5F4 | — |  |
| `--mq-accent` | #FFD43B | — |  |
| `--spec` | #C026D3 | — |  |
| `--spec-bg` | #FDF0FE | #2A0E2E |  |
| `--spec-ink` | #86198F | #F0ABFC |  |

## Correspondance statut → ton

Voir `states/statuts.md`.

## Contrastes mesurés

### Thème clair

| Couple | Valeurs | Contraste | WCAG 2.2 AA texte |
|---|---|---|---|
| `--ink` sur `--surface` | #0A1017 / #FFFFFF | 19.10:1 | ✅ AA |
| `--ink-2` sur `--surface` | #34424F / #FFFFFF | 10.30:1 | ✅ AA |
| `--muted` sur `--surface` | #6B7A8B / #FFFFFF | 4.39:1 | ⚠️ AA grand texte seulement |
| `--muted` sur `--ground` | #6B7A8B / #E9EFEC | 3.77:1 | ⚠️ AA grand texte seulement |
| `--muted` sur `--surface-2` | #6B7A8B / #F5F8F7 | 4.11:1 | ⚠️ AA grand texte seulement |
| `--on-green` sur `--green` | #06231A / #30CB88 | 7.94:1 | ✅ AA |
| `--surface` sur `--ink` | #FFFFFF / #0A1017 | 19.10:1 | ✅ AA |
| `--green-ink` sur `--mint` | #127A4E / #EAFBF3 | 5.00:1 | ✅ AA |
| `--green-ink` sur `--mint-2` | #127A4E / #D2F6E5 | 4.61:1 | ✅ AA |
| `--green-ink` sur `--surface` | #127A4E / #FFFFFF | 5.36:1 | ✅ AA |
| `--side-text` sur `--side` | #A9B7C4 / #0A1017 | 9.33:1 | ✅ AA |
| `--sky-ink` sur `--sky` | #2A62C9 / #E9F1FF | 5.01:1 | ✅ AA |
| `--amber-ink` sur `--amber` | #9A5B06 / #FFF3DC | 4.93:1 | ✅ AA |
| `--violet-ink` sur `--violet` | #6A43C7 / #F1ECFF | 5.61:1 | ✅ AA |
| `--coral-ink` sur `--coral` | #BF3B28 / #FFEBE6 | 4.72:1 | ✅ AA |
| `--teal-ink` sur `--teal` | #0C7680 / #E3F6F7 | 4.80:1 | ✅ AA |
| `--slate-ink` sur `--slate` | #4B5A6A / #EEF1F4 | 6.24:1 | ✅ AA |
| `--yellow-ink` sur `--yellow` | #7A5F00 / #FFF5C2 | 5.51:1 | ✅ AA |
| `--red-ink` sur `--red` | #C0271B / #FFE3DF | 4.88:1 | ✅ AA |
| `--orange-ink` sur `--orange` | #B4530A / #FFE9D2 | 4.27:1 | ⚠️ AA grand texte seulement |
| `--coral-ink` sur `--surface` | #BF3B28 / #FFFFFF | 5.42:1 | ✅ AA |

### Thème sombre

| Couple | Valeurs | Contraste | WCAG 2.2 AA texte |
|---|---|---|---|
| `--ink` sur `--surface` | #ECF2EF / #0E161F | 16.05:1 | ✅ AA |
| `--ink-2` sur `--surface` | #BCC8D2 / #0E161F | 10.69:1 | ✅ AA |
| `--muted` sur `--surface` | #8696A6 / #0E161F | 6.01:1 | ✅ AA |
| `--muted` sur `--ground` | #8696A6 / #05090D | 6.59:1 | ✅ AA |
| `--muted` sur `--surface-2` | #8696A6 / #121C26 | 5.68:1 | ✅ AA |
| `--on-green` sur `--green` | #06231A / #34D491 | 8.69:1 | ✅ AA |
| `--surface` sur `--ink` | #0E161F / #ECF2EF | 16.05:1 | ✅ AA |
| `--green-ink` sur `--mint` | #6FE3B0 / #0F2A20 | 9.68:1 | ✅ AA |
| `--green-ink` sur `--mint-2` | #6FE3B0 / #123526 | 8.50:1 | ✅ AA |
| `--green-ink` sur `--surface` | #6FE3B0 / #0E161F | 11.52:1 | ✅ AA |
| `--side-text` sur `--side` | #A9B7C4 / #070C11 | 9.59:1 | ✅ AA |
| `--sky-ink` sur `--sky` | #8DB4FF / #14233D | 7.55:1 | ✅ AA |
| `--amber-ink` sur `--amber` | #F6C46B / #2E2310 | 9.55:1 | ✅ AA |
| `--violet-ink` sur `--violet` | #BCA6FF / #221A3A | 7.86:1 | ✅ AA |
| `--coral-ink` sur `--coral` | #FF9A87 / #351813 | 7.92:1 | ✅ AA |
| `--teal-ink` sur `--teal` | #6FD6DE / #0F2A2D | 8.89:1 | ✅ AA |
| `--slate-ink` sur `--slate` | #B0BECB / #18222D | 8.48:1 | ✅ AA |
| `--yellow-ink` sur `--yellow` | #F0D35A / #2C2508 | 10.30:1 | ✅ AA |
| `--red-ink` sur `--red` | #FF8B7D / #3A1410 | 7.18:1 | ✅ AA |
| `--orange-ink` sur `--orange` | #FFB066 / #33200D | 8.61:1 | ✅ AA |
| `--coral-ink` sur `--surface` | #FF9A87 / #0E161F | 8.87:1 | ✅ AA |

Pied de menu (#5D6B79 sur --side) : 3.50:1 ❌. Voir DEC-01.
