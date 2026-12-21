# PT-GANTT — Planning (Gantt)

> Statut : **COMPLET** · Famille : patterns · Portée : metier · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Planning par consultant : navigation temporelle, durée 3–12 mois, bandeau des années, barres de mission, absences, aujourd'hui, filtre client, infobulle riche.
- **Responsabilité** : Piloter les ressources.
- **Composants parents** : E-25
- **Sous-composants** : `.gt-*`
- **Dépendances (tokens)** : --mint-2, --amber, --sky-ink, --z-floating-tip
- **Implémentation de référence** : E-25
- **Sélecteur canonique** : `.gt` · classes : `gt`, `gt-row`, `gt-head`, `gt-lab`, `gt-years`, `gt-months`, `gt-jan`, `gt-track`, `gt-yl`, `gt-bar`, `gt-g`, `gt-p`, `gt-i`, `gt-dim`, `gt-abs`, `gt-today`, `gt-tools`, `gt-nav`, `gt-per`, `gt-f`, `gt-scroll`, `gt-leg`, `gt-sw`, `gt-tip`, `gt-tip-h`, `gt-tip-c`, `gt-tip-f`
- **Usage mesuré** : 6 occurrences sur 1 écrans (E-25)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| mission | signée | plein | — |
| prévu | non signé | pointillé | — |
| intercontrat | — | hachures ambre | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| survol d'une barre | — | — | infobulle détaillée |
| filtré par client | — | — | autres lignes masquées |

## Transitions

Aucune transition propre : composant statique.

## Responsive

Défilement horizontal, largeur min 95 px par mois.

## Accessibilité

- Barres focusables (tabindex) avec infobulle au focus

## Exemples

Rendus réels dans `examples/catalogue.html#PT-GANTT` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/PT-GANTT.png`.

### Utilisations interdites

- —

## Critères d’acceptation

- [ ] —
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
