# Résultat du lint Design System

21/12/2026 11:09:37

| Règle | Niveau | Description | Occurrences |
|---|---|---|---|
| DS01-couleur-en-dur | bloquant | Couleur hexadécimale en dur hors tokens.css | 58 |
| DS02-rgba-en-dur | avertissement | Couleur rgba en dur hors tokens.css | 68 |
| DS03-taille-police-hors-echelle | bloquant | font-size hors échelle --fs-* | 19 |
| DS04-rayon-hors-echelle | avertissement | border-radius hors échelle --r-* | 73 |
| DS05-z-index-hors-echelle | bloquant | z-index littéral hors échelle --z-* | 2 |
| DS06-style-en-ligne | avertissement | attribut style dans un gabarit d’écran (DEC-12) | 1009 |
| DS07-style-local | bloquant | bloc <style> dans un écran hors exceptions EX-01 | 0 |
| DS08-important | avertissement | !important | 121 |
| DS09-select-natif-long | bloquant | <select> marqué data-cbx (exclu de l’autocomplétion) hors exemples interdits | 0 |
| DS10-bouton-div | bloquant | <div onclick> ou <span onclick> (utiliser un bouton ou un lien) | 2 |

**Régressions bloquantes par rapport à la référence : 0**

