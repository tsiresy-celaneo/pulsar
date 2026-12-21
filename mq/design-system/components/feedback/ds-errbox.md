# DS-ERRBOX — Erreur technique et accès refusé

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : États génériques de page : erreur technique (réessayer) et accès refusé.
- **Responsabilité** : Expliquer l'impossibilité.
- **Composants parents** : page
- **Sous-composants** : `.ill`, h2, p, actions
- **Dépendances (tokens)** : --slate
- **Implémentation de référence** : `.errbox`, `.denied` (maquette-bar.js, états génériques)
- **Sélecteur canonique** : `.errbox,.denied` · classes : `errbox`, `denied`
- **Usage mesuré** : 9 occurrences sur 6 écrans (E-02, E-20, E-31, E-61, E-92, E-93)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| erreur | échec de chargement | carte avec bouton Réessayer | — |
| refusé | droits insuffisants | illustration 72 px, texte centré | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Titre h2

## Exemples

Rendus réels dans `examples/catalogue.html#DS-ERRBOX` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-ERRBOX.png`.

### Utilisations interdites

- Écran blanc

## Critères d’acceptation

- [ ] Tout écran dispose des 4 états génériques
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
