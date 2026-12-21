# MT-CONNECTOR — Carte connecteur

> Statut : **COMPLET** · Famille : metier · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Carte d'un connecteur : logo, domaine, statut, 24 dernières exécutions, métriques, avertissement.
- **Responsabilité** : Supervision.
- **Composants parents** : E-92
- **Sous-composants** : `.cx-*`
- **Dépendances (tokens)** : —
- **Implémentation de référence** : E-92
- **Sélecteur canonique** : `.cx` · classes : `cx`, `cx-g`, `cx-gt`, `cx-grid`, `cx-h`, `cx-logo`, `cx-t`, `cx-d`, `cx-runs`, `cx-m`, `cx-w`
- **Usage mesuré** : 32 occurrences sur 1 écrans (E-92)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| ok, avertissement, erreur | — | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| survol | — | — | élévation |

## Transitions

Aucune transition propre : composant statique.

## Responsive

—

## Accessibilité

- Logos texte blanc sur rouge 3,92:1 (Gmail) et bleu 4,48:1 (Lemlist) — A11Y-01

## Exemples

Rendus réels dans `examples/catalogue.html#MT-CONNECTOR` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/MT-CONNECTOR.png`.

### Utilisations interdites

- Couleurs de marques tierces hors tokens (EX-03)

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
