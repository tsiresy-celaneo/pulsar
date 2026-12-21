# DS-TOAST — Notification éphémère

> Statut : **PARTIEL** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Message court en bas à droite après une action, avec annulation éventuelle.
- **Responsabilité** : Confirmer une action.
- **Composants parents** : pile `.toasts`
- **Sous-composants** : icône verte, texte, bouton Annuler
- **Dépendances (tokens)** : --ink, --z-toast
- **Implémentation de référence** : `P.toast(message, annuler)` (shell.js)
- **Sélecteur canonique** : `.toast` · classes : `toasts`, `toast`
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| message | texte | — | — | oui |  |
| annuler | fonction | — | — | non | bouton « Annuler » |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| succès | — | fond --ink, icône verte | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| visible | action | délai (≈ 4 s, à confirmer) | glissement .15s |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Bas droit, largeur max 420 px.

## Accessibilité

- role=status / aria-live=polite (à vérifier, L-12)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-TOAST` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-TOAST.png`.

### Utilisations interdites

- Toast pour une erreur bloquante (utiliser DS-BANNER)

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue

## Décisions ouvertes

- DEC-08 (voir DECISIONS.md)
