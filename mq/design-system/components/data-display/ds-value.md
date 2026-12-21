# DS-VALUE — Valeur formatée

> Statut : **COMPLET** · Famille : data · Portée : ds · Version DS 2.0 du 12/11/2026

## Identification

- **Description** : Mise en forme automatique des dates, montants, durées, pourcentages, identifiants, personnes et clients, avec lien discret vers la fiche si l'utilisateur y a accès.
- **Responsabilité** : Rendre les données homogènes et navigables.
- **Composants parents** : toute cellule, dd, ligne
- **Sous-composants** : lien `a.v-link` + icône `.v-go`
- **Dépendances (tokens)** : couleurs d'encre des tons
- **Implémentation de référence** : `formatNode` / `enhanceCells` (ux.js) ; `linkFor` (droits par rôle) ; noms via `P.prenom`/`P.nomFamille`
- **Sélecteur canonique** : `.v` · classes : `v`, `v-date`, `v-money`, `v-id`, `v-person`, `v-client`, `v-dur`, `v-pct`, `v-inh`, `v-link`, `v-go`, `v-mono`, `v-wrap`, `v-done`
- **Usage mesuré** : 7252 occurrences sur 68 écrans (E-02, E-10, E-100, E-101, E-103, E-104, E-105, E-106, E-10C, E-11, E-12, E-13, E-14, E-15, E-16, E-16C, E-17, E-18, E-19, E-20, E-21, E-23, E-24, E-26, E-27, E-30, E-31, E-32, E-33, E-34 …)
- **Sources** : maquette Pulsar v18 (code), Design System OneCrew v1.0 (PDF du 10/11/2026), design-system.html

## API et propriétés

| Propriété | Type | Valeurs autorisées | Défaut | Obligatoire | Effet |
|---|---|---|---|---|---|
| type | enum | v-date (bleu) \| v-money (gras) \| v-dur \| v-pct \| v-id (mono) \| v-person (avatar + Prénom NOM) \| v-client (vert) \| v-inh | détecté | — |  |
| lien | calculé | fiche E-11 / E-27 / E-21 / E-14 / E-41 si droit | — | — | icône flèche 11 px opacité .45 |

## Variantes

| Variante | Cas d’utilisation | Dimensions et tokens | Occurrences mesurées |
|---|---|---|---|
| date | — | --sky-ink | — |
| montant | toujours HT ou TTC | 700 | — |
| identifiant | CM-, AF-, F-… | mono, nowrap | — |
| personne | — | avatar 18 px + nom | — |
| client | — | --green-ink 700 | — |
| lien de fiche | droit d'accès | soulignement au survol, flèche → opacité 1 | — |

## États

| État | Condition d’entrée | Condition de sortie | Rendu visuel |
|---|---|---|---|
| lien | droit OK et pas sur la fiche elle-même | — | icône discrète |
| sans lien | droit absent | — | texte simple |

## Transitions

| État initial | Événement | Condition | État cible | Effet |
|---|---|---|---|---|
| lien | clic | — | fiche | navigation |

## Responsive

—

## Accessibilité

- Lien distinguable autrement que par la couleur (violation axe link-in-text-block sur 2 écrans, A11Y-03)
- Cible ≥ 24 px (A11Y-02)

## Exemples

Rendus réels dans `examples/catalogue.html#DS-VALUE` (nominal, variantes, états désactivé / erreur / vide / données longues lorsqu’ils existent) ; capture de référence dans `tests/visual/baseline/DS-VALUE.png`.

### Utilisations interdites

- Montant sans HT/TTC
- Nom « LÉA MOREAU » ou « léa moreau »

## Critères d’acceptation

- [ ] Prénom NOM partout
- [ ] Lien uniquement si droit
- [ ] Aucune valeur graphique hors token (lint `npm run ds:lint` sans erreur bloquante)
- [ ] Rendu identique à la capture de référence (écart ≤ 0,5 % des pixels)
- [ ] Aucune violation axe-core critique ou sérieuse sur l’exemple du catalogue
