# Mouvement

| Token | Valeur | Usage |
|---|---|---|
| --dur-fast | .12 s | opacité d’infobulles |
| --dur-base | .15 s | survols, boutons, interrupteurs, cartes |
| --dur-slow | .2 s | panneaux, menu |
| --dur-emph | .3 s | progression |
| --ease-out | cubic-bezier(.2,.7,.3,1) | apparitions |

Animations autorisées : apparition du toast (`tin`, .15 s), squelette (`sk`, 1,2 s en boucle), compte progressif des KPI, élévation au survol (-1 à -2 px), translation d’1 px au clic.

Aucune autre animation n’est autorisée. Sous `prefers-reduced-motion: reduce`, transitions et animations sont neutralisées.

## Durées mesurées

| Durée | Occurrences |
|---|---|
| 0.15s, 0.15s, 0.15s | 5073 |
| 0.15s, 0.15s | 4884 |
| 0.15s | 1334 |
| 0.2s | 688 |
| 0.15s, 0.2s | 687 |
| 0.1s, 0.15s | 364 |
| 0.18s, 0.18s, 0.18s | 228 |
| 0.12s | 219 |
| 0.12s, 0.12s | 49 |
| 0.7s | 15 |
| 0.3s | 14 |
| 0.1s, 0.1s | 6 |
