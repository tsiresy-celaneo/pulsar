# Traçabilité maquettes ↔ Design System

- `ecrans.csv` : matrice des écrans (identifiant, route, rôles, états, composants, variantes, responsive, complétude, points ambigus).
- `usages.csv` : pour chaque écran, chaque composant DS et chaque variante observée (sens écran → composant).
- Sens composant → écrans : section « Usage mesuré » de chaque fiche et `components/README.md`.
- `elements-non-classes.md` : classes CSS rencontrées dans les écrans sans composant de rattachement.

Actualisation : `bash design-system/tests/inventory/run.sh && python3 design-system/_build/build_ds.py`.

Une correspondance de nom ne prouve pas la conformité : la conformité est établie par les tests (lint, captures, axe).
