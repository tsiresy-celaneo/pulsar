# DS-DRAWER — Panneau latéral

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Panneau à droite (440 px) pour un détail ou une action contextuelle.
- **Responsabilité** : Consulter ou agir sans quitter la liste.
- **Composants parents** : body
- **Sous-composants** : `.drawer-h`, `.drawer-b`, pied
- **Dépendances (tokens)** : --z-drawer, --shadow-float
- **Implémentation de référence** : `K.drawer(id, titre, corps, pied, {w, close, spec})`
- **Sélecteur canonique** : `aside.drawer` · classes : `drawer`, `drawer-h`, `drawer-b`
- **Usage mesuré** : 91 occurrences sur 31 écrans (E-04, E-05, E-102, E-12, E-15, E-17, E-24, E-31, E-32, E-33, E-34, E-35, E-40, E-41, E-42, E-45, E-47, E-55, E-56, E-59, E-60, E-61, E-72, E-76, E-90, E-91, E-92, E-93, E-94, E-95 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| w | px | — | 440 | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | détail, saisie courte, dérogation | pleine hauteur | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| open | — | fermer | — |

## Transitions

Aucune transition propre : composant statique.

## Responsive

100 % de largeur sur mobile.

## Accessibilité

- Même exigences que DS-MODAL

## Exemples

Rendus réels dans `examples/catalogue.html#DS-DRAWER` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-DRAWER.png`.

### Utilisations interdites

- Formulaire de création long en panneau

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
