#!/usr/bin/env bash
# Déploiement : construit les images, migre la base, relance l'app. Données préservées (volumes).
# Usage : ./deploy.sh        (le code est déjà dans ce dossier ; .env doit exister)
set -euo pipefail
cd "$(dirname "$0")"
[ -f .env ] || { echo "✗ .env manquant (POSTGRES_PASSWORD, BETTER_AUTH_SECRET, BETTER_AUTH_URL…). Voir .env.example."; exit 1; }
docker compose up -d --build
docker image prune -f >/dev/null
docker compose ps
