# MT-ORGCHART — Organigramme

> Statut : **ABSENT** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Organigramme daté des BU (E-101).
- **Responsabilité** : —
- **Composants parents** : E-101
- **Sous-composants** : `.org`, `.ocard`, `.top-node`
- **Dépendances (tokens)** : —
- **Implémentation de référence** : styles locaux (EX-01)
- **Sélecteur canonique** : `—` · classes : —
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Transitions

Aucune transition propre : composant statique.

## Responsive

Défilement.

## Accessibilité

- Région défilante focusable (violation axe scrollable-region-focusable, A11Y-05)

## Exemples

Rendus réels dans `examples/catalogue.html#MT-ORGCHART` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-ORGCHART.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
