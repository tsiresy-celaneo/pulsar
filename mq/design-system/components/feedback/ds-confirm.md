# DS-CONFIRM — Dialogue de confirmation

> Statut : **COMPLET** · Famille : feedback · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Modale courte (460 px) avec icône, texte et deux boutons, avant une action engageante.
- **Responsabilité** : Éviter les actions involontaires.
- **Composants parents** : DS-MODAL
- **Sous-composants** : icône tonale, texte, Annuler (ghost) + Confirmer (pri)
- **Dépendances (tokens)** : —
- **Implémentation de référence** : `P.confirm(titre, texte, libellé, callback, ton)` (kit.js)
- **Sélecteur canonique** : `#cfm` · classes : —
- **Usage mesuré** : 0 occurrences sur 0 écrans ()
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| titre | texte | — | — | oui |  |
| texte | texte | nomme l'objet et la conséquence | — | oui |  |
| libellé | texte | verbe d'action | — | oui |  |
| ton | ton | amber par défaut | amber | non |  |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| standard | restitution, suppression, effacement | — | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| open | clic sur l'action | Annuler / Confirmer / voile | focus sur Confirmer |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| open | Confirmer | — | closed + action + toast | — |
| open | Annuler | — | closed | aucun effet |

## Responsive

—

## Accessibilité

- Focus initial sur le bouton de confirmation ; Échap = Annuler

## Exemples

Rendus réels dans `examples/catalogue.html#DS-CONFIRM` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-CONFIRM.png`.

### Utilisations interdites

- Action irréversible sans confirmation

## Critères d’acceptation

- [ ] Toute action engageante passe par ce dialogue
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
