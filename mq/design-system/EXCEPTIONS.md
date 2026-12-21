# Registre des exceptions

Toute dérogation au Design System doit être inscrite ici avant d’être utilisée.

| Identifiant | Objet | Composants / écrans | Justification | Caractère | Réexamen / action |
|---|---|---|---|---|---|
| EX-01 | Styles locaux d’écran | TPL-AUTH, TPL-ONBOARDING, TPL-PORTAL, MT-CRA-CALENDAR, MT-ORGCHART | Blocs `<style>` dans E-01, E-30, E-71, E-81, E-82, E-83, E-101 (antérieurs au DS v2) | temporaire | migration dans components.css avant développement |
| EX-02 | Composants du kit rendus en styles en ligne | DS-PROGRESS (K.bar), DS-TIMELINE (K.frise), K.grid, K.kpis (grilles) | Génération rapide de maquette | temporaire | création de classes dédiées |
| EX-03 | Couleurs de marques tierces | MT-CONNECTOR (logos PayFit, Edenred, Pennylane, Qonto, Gmail, Google Agenda, Lemlist, Read AI) | Identité des services tiers | permanente | contraste du texte blanc à vérifier (Gmail 3,92:1) |
| EX-04 | Outils de maquette | OUT-MAQUETTE, OUT-RECETTE, OUT-SPEC, design-system.html | N’existent pas dans le produit ; palette --mq-*, --spec-* hors charte | permanente | exclus des contrôles de conformité produit |
| EX-05 | Valeurs de couleur en dur dans components.css | 87 littéraux hexadécimaux, 25 rgba | Antérieurs à la formalisation des tokens | temporaire | remplacement par tokens (lint en avertissement) |

Responsable de validation et dates : à renseigner par le Président (non définis dans les sources).
