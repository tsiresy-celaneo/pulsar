# DS-DOT-STATUS — Statut à puce

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Texte coloré précédé d'une puce 8 px (OK, avertissement, erreur).
- **Responsabilité** : Statut léger en tableau.
- **Composants parents** : tableaux
- **Sous-composants** : —
- **Dépendances (tokens)** : --green, --amber-ink, --coral-ink
- **Implémentation de référence** : `.dot-st.g|o|r|n`
- **Sélecteur canonique** : `.dot-st` · classes : `dot-st`
- **Usage mesuré** : 430 occurrences sur 9 écrans (E-42, E-56, E-57, E-59, E-61, E-91, E-92, E-93, E-96)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| g, o, r, n | — | 12,5 px/700 | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

nowrap

## Accessibilité

- Libellé obligatoire

## Exemples

Rendus réels dans `examples/catalogue.html#DS-DOT-STATUS` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-DOT-STATUS.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
