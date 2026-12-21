# TPL-AUTH — Gabarit authentification

> Statut : **ABSENT** · Famille : templates · Portée : template · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Écran de connexion et d'activation (E-01) : visuel à gauche, formulaire à droite. Styles locaux à la page.
- **Responsabilité** : —
- **Composants parents** : E-01
- **Sous-composants** : `.auth-*`, DS-OTP
- **Dépendances (tokens)** : —
- **Implémentation de référence** : styles dans `_src/e-01-connexion.html` (EX-01)
- **Sélecteur canonique** : `—` · classes : —
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| connexion, code, activation, verrouillé, secours | — | — | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Visuel masqué sur mobile.

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#TPL-AUTH` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/TPL-AUTH.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] Styles migrés dans la feuille de composants
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
