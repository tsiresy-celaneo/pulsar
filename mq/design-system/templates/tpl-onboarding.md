# TPL-ONBOARDING — Gabarit parcours d'accueil

> Statut : **ABSENT** · Famille : templates · Portée : template · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Parcours en 15 étapes (E-71) : étapes verticales, carte, lecteur de document, pied d'actions, confettis.
- **Responsabilité** : —
- **Composants parents** : E-71
- **Sous-composants** : `.onb-*`, `.vsteps`, `.reader`
- **Dépendances (tokens)** : —
- **Implémentation de référence** : styles locaux (EX-01)
- **Sélecteur canonique** : `—` · classes : —
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Transitions

Aucune transition propre : composant statique.

## Responsive

Barre de progression mobile `.mob-prog`.

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#TPL-ONBOARDING` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/TPL-ONBOARDING.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] Styles migrés
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
