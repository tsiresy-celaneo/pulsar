# Déploiement Docker (serveur `onehunt`)

Pulsar tourne dans `~/pulsar/web` sur le serveur, en Docker Compose (projet `pulsar` : `db`, `migrate`, `app`), port **3000**.
Le même serveur héberge OneHunt (`~/onehunt`, mêmes ports 3000) : **un seul des deux tourne à la fois**.

```bash
# Pause de Pulsar, reprise de OneHunt (rien n'est supprimé : conteneurs et volumes restent)
ssh onehunt 'cd ~/pulsar/web && docker compose stop && cd ~/onehunt && docker compose start'
# Pause de OneHunt, reprise de Pulsar
ssh onehunt 'cd ~/onehunt && docker compose stop && cd ~/pulsar/web && docker compose start'
```

Mettre à jour : envoyer le code (`git archive HEAD web | ssh onehunt 'tar -x -C ~/pulsar'`), puis `ssh onehunt 'cd ~/pulsar/web && ./deploy.sh'`.
Scénario de démonstration : `docker compose run --rm demo`. Journaux : `docker compose logs -f app`.
**Jamais `docker compose down -v`** (détruit la base).

`.env` (sur le serveur seulement, jamais dans le dépôt) : `POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
(l'adresse exacte utilisée dans le navigateur : les écritures sont refusées si l'origine diffère), `PULSAR_NOW`, `TZ`, `EMAIL_MODE`.
