# DS-ICON-BUTTON — Bouton icône de barre

> Statut : **PARTIEL** · Famille : buttons · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Bouton carré de la barre supérieure (alertes, assistant, documentation).
- **Responsabilité** : Accès rapide à un outil global avec compteur éventuel.
- **Composants parents** : DS-TOPBAR
- **Sous-composants** : DS-ICON, pastille `.dot` (compteur)
- **Dépendances (tokens)** : --r-ctl, --coral-ink
- **Implémentation de référence** : CSS `.icon-btn` (+ `.on`, `.dot`) ; rendu par `P.renderShell` (shell.js)
- **Sélecteur canonique** : `.icon-btn` · classes : `icon-btn`, `dot`
- **Usage mesuré** : 1717 occurrences sur 78 écrans (E-02, E-03, E-04, E-05, E-10, E-100, E-101, E-102, E-103, E-104, E-105, E-105C, E-106, E-10C, E-11, E-12, E-12C, E-13, E-14, E-14C, E-15, E-16, E-16C, E-17, E-18, E-18C, E-19, E-20, E-21, E-22 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| aria-label | texte | fonction + compteur | — | oui | nom accessible |
| data-tip | texte | fonction en clair | — | oui | infobulle au survol |
| on | booléen | outil ouvert | false | non | fond --mint, icône --green-ink |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | alertes, assistant, aide | 38×38 px, rayon 12 px, icône 18 px | — |
| avec compteur | alertes non résolues | pastille .dot --coral-ink, 16 px, texte blanc 10 px/800 | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| default | — | — | transparent |
| hover | survol | — | fond --surface-2, bordure --line |
| on | outil ouvert | fermeture | fond --mint |
| focus-visible | clavier | — | anneau vert |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| default | clic | — | on | ouverture du panneau correspondant |

## Responsive

Le bouton documentation est masqué sous 760 px (`.hide-mob`).

## Accessibilité

- aria-label incluant le compteur (« Alertes, 3 non résolues »)
- aria-pressed pour le bouton documentation
- Focus visible : `outline: var(--focus-ring)` décalé de `var(--focus-offset)` (règle globale `:focus-visible`).

## Exemples

Rendus réels dans `examples/catalogue.html#DS-ICON-BUTTON` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-ICON-BUTTON.png`.

### Utilisations interdites

- Icône sans infobulle ni aria-label

## Critères d’acceptation

- [ ] Infobulle présente sur chaque bouton icône (règle 7 de la synthèse UX)
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
