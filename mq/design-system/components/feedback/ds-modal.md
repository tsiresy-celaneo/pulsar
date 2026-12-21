# DS-MODAL — Fenêtre modale

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Fenêtre centrée sur voile, pour une saisie courte ou une lecture.
- **Responsabilité** : Tâche courte bloquante.
- **Composants parents** : `.scrim`
- **Sous-composants** : `.drawer-h` (titre + fermer), corps, pied d'actions
- **Dépendances (tokens)** : --scrim, --z-modal, --r-lg, --shadow-float
- **Implémentation de référence** : `K.modal(id, titre, corps, pied, {w, close, spec})`
- **Sélecteur canonique** : `.modal` · classes : `scrim`, `modal`, `drawer-h`, `drawer-b`
- **Usage mesuré** : 42 occurrences sur 16 écrans (E-03, E-101, E-102, E-11, E-14, E-15, E-17, E-19, E-21, E-30, E-31, E-53, E-56, E-72, E-74, E-91)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| w | px | largeur max | 680 | non |  |
| close | code | action de fermeture | état par défaut | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | 1 à 3 champs, lecture | max 80vh, défilement interne | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| open | action | fermer, clic voile, Échap | voile flouté 2 px |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| open | Annuler / ✕ / voile | — | closed | — |

## Responsive

Largeur 100 % - 32 px sur mobile.

## Accessibilité

- role=dialog + aria-label
- Piège de focus et retour du focus à prévoir (L-14)
- Échap ferme

## Exemples

Rendus réels dans `examples/catalogue.html#DS-MODAL` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-MODAL.png`.

### Utilisations interdites

- Formulaire de création de plus de 3 champs en modale (règle : page dédiée)

## Critères d’acceptation

- [ ] Création > 3 champs en PT-FORM-PAGE
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
