# Rapport final — Design System Pulsar v2.0

Date : 12/11/2026. Intervention : audit, enrichissement et verrouillage du Design System existant, sans refonte des écrans.

## A. État initial

Design System OneCrew v1.0 (PDF de 13 sections) et page `design-system.html` de la maquette : couleurs, typographie, rayons, ombres, boutons, badges, échelle d’urgence, cartes, formulaires, navigation, tableaux. Pas de fiche composant (API, états, transitions, accessibilité, critères), pas de tokens d’espacement, typographie, z-index, mouvement ; pas de règles pour agents IA ; pas de contrôle automatisé. Couverture initiale estimée : couleurs et boutons complets, autres familles partielles (voir AUDIT.md).

## B. Inventaire

| Mesure | Valeur |
|---|---|
| Écrans | 84 (+ accueil, recette, catalogue, page design system) |
| États métier déclarés | 392 |
| Rendus analysés (exécution Chromium) | 742 (659 à 1 440 px, 83 à 390 px) |
| Classes CSS distinctes rencontrées | 361 |
| Composants documentés | 65 (dont patterns, blocs métier, gabarits) |
| Variantes / états / transitions documentés | 115 / 128 / 40 |
| Éléments non classés | 0 |

## C. Fichiers créés ou modifiés

Modifiés dans la maquette :
- `assets/tokens.css` : bloc « Compléments Design System Pulsar v2.0 » (77 tokens, valeurs identiques à l’existant) ;
- `assets/components.css` : survol du bouton primaire en `var(--green-hover)` (N-02) ;
- `assets/ux.js` : correction du double état vide des tableaux (N-06) ;
- `_src/ds-catalogue.html` → `ds-catalogue.html` : catalogue rendu ;
- `CLAUDE.md` (racine) : règles persistantes.

Créés dans `design-system/` : 100 fichiers Markdown, tokens JSON (3 niveaux), registre, matrices CSV, scripts de contrôle (`tests/lint`, `tests/visual`, `tests/a11y`, `tests/inventory`), 56 captures de référence, `package.json`, générateur `_build/`.

## D. Composants enrichis

Toutes les familles présentes ont désormais une fiche complète : actions (bouton, bouton icône), saisie (champ, contrôle, case, radio, interrupteur, code), sélection (liste avec autocomplétion, puces), affichage (carte, KPI, fiche, tableau, liste, valeurs formatées, avatar, graphiques, frise, progression), retours (bandeau, toast, infobulle, modale, panneau, confirmation, vide, squelette, erreur, visite guidée), navigation (coque, menu, barre, fil d’Ariane, en-tête, onglets, onglets de contenu, étapes), blocs éditables (tableau de bord personnalisable avec machine à états complète), patterns (page de création, filtres combinés, planning) et blocs métier. Nouveaux états documentés : hint et résultats vides de l’autocomplétion, sélection partielle/totale des tableaux, glissement/échange/insertion des blocs, page de création bloquée.

## E. Normalisations

- **N-01** — `--ink-3` utilisé par 14 règles mais jamais défini : la couleur retombait sur la couleur héritée. → Ajout du token `--ink-3: var(--muted)` dans tokens.css.
- **N-02** — Couleur de survol du bouton primaire codée en dur (#28B077). → Token `--green-hover` ; components.css utilise `var(--green-hover)`.
- **N-03** — Échelles implicites (espacements, rayons, tailles de police, z-index, durées). → Tokens `--sp-*`, `--r-xs/tag/ico/tile/pill`, `--fs-*`, `--fw-*`, `--z-*`, `--dur-*`, `--ctl-h`, `--btn-*`, `--target-min`, `--focus-ring` ajoutés (valeurs identiques à l’existant).
- **N-04** — `--cf` (tuiles de conformité) sans valeur par défaut déclarée. → Défaut `--cf: var(--green)` déclaré.
- **N-05** — Registre unique des composants et de leurs classes. → `design-system/_data/registry.json` (63 composants) : sert au contrôle « élément non classé ».
- **N-06** — Un tableau sans aucune donnée affichait à la fois l’état vide et « Aucun résultat » (révélé par le catalogue). → ux.js : la ligne « Aucun résultat » n’apparaît plus que si des lignes existent mais sont toutes filtrées.

## F. Contrôles exécutés

| Contrôle | Méthode | Résultat |
|---|---|---|
| Inventaire des écrans | exécution dans Chromium (Playwright), 742 rendus | 0 erreur JavaScript, 0 élément non classé |
| Responsive 390 px | exécution | débordement horizontal sur E-102, E-18, E-46C (R-01) |
| Lint Design System | analyse statique | DS01-couleur-en-dur : 59, DS02-rgba-en-dur : 22, DS03-taille-police-hors-echelle : 19, DS04-rayon-hors-echelle : 18, DS05-z-index-hors-echelle : 2, DS06-style-en-ligne : 807, DS08-important : 37, DS10-bouton-div : 2 ; régressions : 0 ; test de détection d’une violation volontaire : échec attendu obtenu |
| Non-régression visuelle | exécution, pixelmatch | 56 captures, 0 échec (seuil 0.5 %) ; seconde exécution identique |
| Accessibilité | axe-core 4.10, exécution | 84 pages ; règles en violation : color-contrast (84 pages), target-size (6 pages), select-name (2 pages), link-in-text-block (2 pages), scrollable-region-focusable (1 pages), label (1 pages) ; catalogue : 0 violation critique |
| Contrastes des tokens | calcul (formule WCAG) | voir foundations/colors.md ; --muted < 4,5:1 (DEC-01) |
| Contrôles manuels (lecteur d’écran, clavier complet, zoom 200 %, tactile) | — | **non réalisés** |
| Thème sombre | analyse des tokens | rendus non capturés |

## G. Gouvernance

`CLAUDE.md` (racine) et `governance/agent-rules.md` imposent les 10 règles et la procédure en 6 étapes ; `contribution-rules.md` encadre les extensions ; `validation-rules.md` définit règles bloquantes / avertissements et le workflow d’intégration continue ; `change-management.md` le versionnement ; `EXCEPTIONS.md` le registre des dérogations.

## H. Couverture finale

Voir COVERAGE.md : couverture structurelle 100 % (classes rattachées / classes rencontrées, périmètre : maquette Pulsar v18) ; 46 composants COMPLET, 13 PARTIEL, 1 INCOHÉRENT, 5 ABSENT (gabarits à styles locaux). La couverture n’est pas de 100 % : états non représentés et décisions ouvertes ci-dessous.

## I. Points restant à arbitrer (par criticité)

1. **DEC-01** (critique) — Contraste insuffisant de --muted et du pied de menu · recommandation : A (plus petit écart visuel, conforme RGAA)
2. **DEC-12** (élevée) — Styles en ligne générés par le kit et les écrans · recommandation : A
3. **DEC-02** (moyenne) — Taille de la valeur KPI · recommandation : A
4. **DEC-03** (moyenne) — État « chargement » des boutons · recommandation : A (rendu proposé, non approuvé)
5. **DEC-05** (moyenne) — Combobox asynchrone, multiple et création de valeur · recommandation : A pour les recherches serveur (comptes, ressources)
6. **DEC-09** (moyenne) — Erreurs d’enregistrement du tableau de bord · recommandation : A
7. **DEC-10** (moyenne) — Confirmation de sortie d’un formulaire modifié · recommandation : A
8. **DEC-04** (faible) — États de sauvegarde au niveau du champ · recommandation : A
9. **DEC-06** (faible) — Apparence unique des cases à cocher et boutons radio · recommandation : A
10. **DEC-07** (faible) — Tableau éditable (cellules modifiables) · recommandation : A
11. **DEC-08** (faible) — Durée d’affichage et file des notifications · recommandation : A
12. **DEC-11** (faible) — Point de rupture mobile 760 ou 767 px · recommandation : A (aligné sur la convention 768)

Autres écarts : R-01 (débordement mobile), lacunes d’accessibilité L-02 à L-15, exceptions EX-01 à EX-05.

## J. Procédure pour les futurs développements

1. Lire `CLAUDE.md` et `design-system/governance/agent-rules.md`.
2. Lister les éléments d’interface de l’écran et, pour chacun, trouver composant, variante, tokens, propriétés, états, transitions, responsive, accessibilité dans les fiches.
3. Si une réponse manque : proposition dans `DECISIONS.md`, jamais d’invention.
4. Implémenter avec les composants et tokens existants uniquement.
5. `cd design-system && npm run ds:check` doit être vert ; mettre à jour la spec de l’écran.
6. Si un composant partagé change : mettre à jour sa fiche, vérifier ses usages (`traceability/usages.csv`), régénérer les captures après validation.

## Limites

Vérifié par **exécution** : rendus, débordements, captures, axe. Par **analyse** : code CSS/JS, tokens, contrastes calculés, cohérence documentaire. Par **simulation** : aucun (pas de backend). Non vérifié : lecteur d’écran, clavier exhaustif, tactile réel, thème sombre rendu, performances.
