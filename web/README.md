# Pulsar

Outil de pilotage de CELANEO TECH. Référence métier : `../LOGIQUE_METIER.md`. Référence design : `../mq/`.

## Démarrer

Prérequis : Node 22+, pnpm, PostgreSQL 16+.

```bash
pnpm install
createdb pulsar_dev && createdb pulsar_test && createdb pulsar_e2e   # ou via psql
cp .env.example .env.local   # ajuster DATABASE_URL et BETTER_AUTH_SECRET
pnpm db:migrate
pnpm db:demo                 # comptes et scénario fictifs
pnpm dev                     # http://localhost:3100
```

Comptes de démonstration (mot de passe `Pulsar-Demo-2026!`) :
`nicolas.rolland@celaneo.test` (super administrateur), `selim.bouaila@` (commercial),
`camille.marois@` (delivery), `isabelle.marchal@` (ADV), `lea.moreau@` (salariée), `sophie.giraud@` (responsable de BU), `jessica.vasseur@` (manager),
`karim.bensalem@` (second commercial).
La première connexion demande d’activer la double authentification avec une application TOTP.

## Tests

```bash
pnpm check       # types, lint, règles métier et base (pulsar_test, remise à zéro)
pnpm test:e2e    # parcours dans Chrome sur un build de production (pulsar_e2e)
```

Les bases de test se configurent par `TEST_DATABASE_URL` et `E2E_DATABASE_URL`.

## Simulation

- `PULSAR_NOW` fige la date (laisser vide en production).
- `EMAIL_MODE=simulation` : invitations et liens de mot de passe lisibles sur `/boite-simulee`, **sans connexion**.
  Ne jamais l’activer en production.
- `src/sim/sirene.ts` : base INSEE ; `src/sim/payfit.ts` : absences (`PAYFIT_STALE=1` simule une panne) ;
  la facture Pennylane se saisit à la main sur l’écran Facturation.

## Organisation

- `src/domain/` : règles métier, testées sans interface.
- `src/app/` : écrans et actions serveur. Chaque page et chaque action vérifie les droits (`requireAccess`)
  puis le périmètre du dossier (`src/domain/scope.ts`).
- `drizzle/` : migrations (`pnpm db:generate` après un changement de schéma).

## Pas encore fait

- Périmètre de l’avant-vente : il voit tous les dossiers (sans montants) au lieu de ses seules contributions (RG-SEC-05).
- Envoi réel des emails (Resend) ; réinitialisation de la double authentification par un administrateur (UC-02) ;
  limite de débit partagée entre plusieurs instances.
- Dossier salarié complet à l’activation (RG-DOC-04), contrats freelances, rectificatifs de paie.
- Activité Solution et les autres modules de la maquette.
