# MT-CONTROL-TILE — Tuile de contrôle

> Statut : **COMPLET** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Tuile de conformité : liseré de priorité, domaine, statut, résumé, lien.
- **Responsabilité** : Synthèse de contrôles.
- **Composants parents** : E-96
- **Sous-composants** : `.cf-*`
- **Dépendances (tokens)** : --cf
- **Implémentation de référence** : E-96
- **Sélecteur canonique** : `.cf` · classes : `cf`, `cf-grid`, `cf-h`, `cf-ic`, `cf-dom`, `cf-t`, `cf-s`, `cf-go`, `cf-coral`, `cf-amber`, `cf-sky`
- **Usage mesuré** : 18 occurrences sur 2 écrans (E-70, E-96)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| coral prioritaire, amber à surveiller, sky information | — | liseré 4 px | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

auto-fill 300 px

## Accessibilité

- —

## Exemples

Rendus réels dans `examples/catalogue.html#MT-CONTROL-TILE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-CONTROL-TILE.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
