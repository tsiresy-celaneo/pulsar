# Typographie

Polices : `--font` (Manrope, repli Inter, système) ; `--mono` (JetBrains Mono) pour identifiants et codes. Chiffres tabulaires sur `.num`, tableaux et KPI.

## Échelle normative

| Rôle | Token | Taille | Graisse | Interlettrage / casse | Usage |
|---|---|---|---|---|---|
| Titre de page h1 | --fs-3xl | 28 px | 800 | -0,02em, interligne 1,15 | .ph h1 |
| Valeur KPI | --fs-kpi / --fs-kpi-compact | 32 / 24 px (DEC-02) | 800 | -0,03em | .kpi .kv |
| Titre de modale / bloc | --fs-2xl | 22 px | 800 | — | .denied h2 |
| Marque | --fs-xl | 17 px | 800 | -0,01em | .brand b |
| Titre de carte h3 | --fs-lg | 15,5 px | 800 | -0,01em | .ch h3, .drawer-h h3 |
| Texte courant | --fs-base | 14 px | 400–500 | interligne 1,5 | body |
| Texte de champ, menu | --fs-md2 | 13,5 px | 400–600 | — | .ctl, .nav-item, .row b |
| Bouton, cellule | --fs-md | 13 px | 700 / 400 | — | .btn, .tbl td |
| Secondaire | --fs-sm2 | 12,5 px | 500 | — | .cs, .sub, chip |
| Aide, erreur, pill | --fs-sm | 12 px | 500–700 | — | .help, .err-msg, .pill |
| Étiquette | --fs-xs2 | 11,5 px | 700 | — | .tag |
| Libellé de champ, en-tête de tableau, KPI | --fs-xs | 11 px | 800 | MAJUSCULES, 0,07em | .field label, .tbl th, .kpi .kl |
| Sur-titre | --fs-xs | 11 px | 800 | MAJUSCULES, 0,09em, --green-ink | .eyebrow |
| Micro (compteurs, menu) | --fs-2xs | 10,5 px | 800 | MAJUSCULES 0,09em | .nav-label |
| Identifiant | mono | 12 px | 500 | — | .mono |

## Valeurs mesurées dans les écrans (texte rendu)

| Taille | Occurrences |
|---|---|
| 9px | 190 |
| 9.18px | 105 |
| 9.5px | 1551 |
| 10px | 917 |
| 10.5px | 2114 |
| 10.92px | 120 |
| 11px | 8055 |
| 11.34px | 18 |
| 11.5px | 4302 |
| 12px | 7789 |
| 12.5px | 10437 |
| 12.8px | 31934 |
| 13px | 10661 |
| 13.5px | 11021 |
| 14px | 4630 |
| 14.5px | 116 |
| 15px | 725 |
| 15.5px | 1460 |
| 16px | 39 |
| 17px | 772 |
| 18px | 11 |
| 19px | 460 |
| 20px | 57 |
| 22px | 5 |
| 24px | 145 |
| 26px | 231 |
| 28px | 1149 |
| 32px | 13 |
| 34px | 31 |
| 36px | 4 |
| 38px | 15 |
| 40px | 8 |
| 48px | 1 |

33 tailles distinctes mesurées contre 15 dans l’échelle : les tailles hors échelle (9 px, 9,18 px, 10,92 px, 11,34 px, 19 px, 26 px, 34 px, 38 px, 40 px, 48 px) proviennent des styles en ligne et des graphiques SVG (EX-02, DEC-12).

## Textes tronqués

Titres de ligne (`.row .rt b`) et libellés de combobox : ellipse sur une ligne. Les libellés de bouton ne sont jamais tronqués.
