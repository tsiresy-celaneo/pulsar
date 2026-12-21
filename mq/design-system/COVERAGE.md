# Rapport de couverture

Méthode : inventaire automatique (classes et composants du DOM rendu), comparaison au registre et aux fiches. Périmètre : maquette Pulsar v18 ; l’exhaustivité réelle d’une future application n’est pas mesurable ici.

| Indicateur | Valeur | Méthode |
|---|---|---|
| Écrans analysés | 83 / 84 | rendus Chromium |
| États métier rendus (desktop) | 659 rendus | écran × état × rôle |
| Classes CSS distinctes rencontrées | 361 | DOM rendu |
| Éléments non classés | 0 | registre + utilitaires + gabarits |
| Couverture structurelle | 100 % | classes rattachées / classes rencontrées |
| Composants distincts (fiches) | 65 | comps.py |
| Variantes documentées | 115 | fiches |
| États documentés | 128 | fiches |
| Transitions documentées | 40 | fiches |
| Composants COMPLET | 46 | — |
| Composants PARTIEL / INCOHÉRENT / ABSENT | 13 / 1 / 5 | — |
| Décisions à arbitrer | 12 | DECISIONS.md |
| Exceptions | 5 | EXCEPTIONS.md |
| Couverture documentaire | 100 % des composants du registre produit ont une fiche | — |
| Couverture des tests | lint DS, captures de référence du catalogue, axe (écrans + catalogue) | tests/ |
| Violations axe (règles / écrans touchés) | 6 / 83 | accessibility/ |

La couverture n’est pas de 100 % : états absents (DEC-03, 05, 09), composants ABSENT (gabarits locaux), contrastes (DEC-01) et contrôles manuels d’accessibilité restent ouverts.
