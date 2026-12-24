# Brancher les API extérieures

Pulsar parle à neuf services : **PayFit, Pennylane, Gmail, Aircall, Read AI, Lemlist, Zoho Sign, INSEE (Sirene), Resend**.
Par défaut tout est **simulé** (`sim`) : aucun appel réseau, aucune clé. Ce guide explique comment passer chaque service en **réel** (`live`).

> **État honnête du code.** Les clients `live` (`web/src/integrations/live.ts`) sont écrits d'après les documentations publiques des éditeurs,
> mais **n'ont jamais été appelés avec un vrai compte**. Chaque branchement doit être validé avec la clé réelle (étape 4 ci-dessous).
> Ce que le code garantit déjà : sélection par variable d'environnement, erreur explicite si la clé manque, timeout, retries, idempotence,
> journal des appels, file « à renvoyer ». Ce qu'il ne garantit pas : que les chemins et formats JSON de chaque éditeur soient exacts.

## 1. Principe

```
domain/ (métier)  →  connector("<service>")  →  sim.ts   (défaut)
                                              →  live.ts  (si <SERVICE>_PROVIDER=live)
```

Le métier ne connaît pas le fournisseur. Passer en réel = **variables d'environnement seulement**, aucun changement de code métier.

| Variable | Rôle |
|---|---|
| `<SERVICE>_PROVIDER` | `sim` (défaut) ou `live` |
| `<SERVICE>_API_KEY` | clé ou jeton d'accès (jamais affiché dans l'application) |
| `<SERVICE>_API_URL` | facultatif : surcharge de l'URL de base (sandbox, proxy, autre centre de données) |
| `<SERVICE>_WEBHOOK_SECRET` | secret HMAC des webhooks entrants (voir §3) |
| `<SERVICE>_DOWN=1` | simulateurs seulement : simule une panne (tests) |

`<SERVICE>` vaut `PAYFIT`, `PENNYLANE`, `GMAIL`, `AIRCALL`, `READAI`, `LEMLIST`, `ZOHOSIGN`, `INSEE`, `RESEND`.
Réglages communs : `INTEGRATION_TIMEOUT_MS` (8000), `INTEGRATION_RETRIES` (2, max 5), `INTEGRATION_RETRY_DELAY_MS` (250, doublé à chaque essai).

Règles à connaître :
- `live` **sans clé** : erreur explicite (« PENNYLANE_API_KEY est absente… »). Jamais de repli silencieux sur le simulateur.
- Une **panne** du tiers (5xx, délai, réseau) ne bloque pas le métier : l'envoi passe « à renvoyer » (Resend, Pennylane encaissement, PayFit export, Zoho Sign) et se rejoue depuis `/integrations`, avec la **même clé d'idempotence**.
- Après 5 échecs consécutifs, le circuit suspend les appels 30 s (en mémoire, par processus).
- Un interrupteur par service existe dans `/parametres` (`integration.<service>.enabled`).

## 2. Procédure de branchement (à répéter pour chaque service)

1. **Obtenir la clé** chez l'éditeur (tableau §4). Commencer par un compte **sandbox/test** quand il existe.
2. **Renseigner l'environnement** du serveur (jamais dans le dépôt) : `<SERVICE>_PROVIDER=live`, `<SERVICE>_API_KEY=…`, plus les variables propres au service. Redémarrer Pulsar.
3. Ouvrir **`/integrations`** (rôles SA, AD) : le service doit afficher « live » et « clé présente ».
4. **Tester la connexion** (bouton) : appel de sonde `ping()`. Vert = authentification et URL de base corrects.
5. **Rejouer un flux métier réel** sur des données de test (colonne « Test fonctionnel » du §4), puis lire le **journal des appels** : statut, durée, erreur nettoyée.
6. Si l'éditeur répond 400/404 ou un JSON différent : corriger **uniquement la fonction concernée** dans `web/src/integrations/live.ts` (une fonction par opération), ajouter le cas dans le test à `fetch` simulé, puis revalider.
7. Une fois stable : retirer le test de données fictives, activer le webhook (§3) s'il y en a un.

Ne jamais passer plusieurs services en `live` en même temps : en cas d'erreur, on ne saurait pas lequel fautif.

## 3. Webhooks entrants

`POST https://<votre-domaine>/api/webhooks/<service>` (ex. `/api/webhooks/zohosign`).
- Corps JSON `{ "id": "…", "type": "…", "data": { … } }`.
- En-tête **`X-Signature`** = HMAC-SHA256 **hexadécimal** du **corps brut** avec `<SERVICE>_WEBHOOK_SECRET` (préfixe `sha256=` accepté).
- Sans secret configuré : **503**. Signature fausse : refus. Un événement `(service, id)` n'est traité qu'**une fois** ; un rejeu répond `duplicate: true`.
- Seul **Zoho Sign** a un effet métier aujourd'hui : `request.completed|signed|declined|expired` met à jour l'état de la demande de signature (`data.requestId` requis). Les autres services sont **journalisés** seulement.

**Limite à lever au branchement** : la vérification est uniforme (`X-Signature`). Chaque éditeur a son propre en-tête, son propre algorithme et son propre format de corps.
Pour un webhook réel : soit configurer l'éditeur pour envoyer ce format, soit adapter `web/src/integrations/signature.ts` et `webhooks.ts` (`parseEvent`) au format de l'éditeur. Le domaine doit être en **https**.

## 4. Service par service

Les URL de base ci-dessous sont celles codées dans `live.ts` ; elles se surchargent par `<SERVICE>_API_URL`.
La colonne « Où obtenir la clé » est indicative : **vérifier dans la console de l'éditeur**, les écrans changent.

### PayFit : éléments variables, absences, coût employeur
| | |
|---|---|
| Variables | `PAYFIT_PROVIDER=live`, `PAYFIT_API_KEY`, **`PAYFIT_COMPANY_ID`** (obligatoire en live) |
| URL de base | `https://partners-api.payfit.com` |
| Où obtenir la clé | accès partenaire/API PayFit (administrateur du compte PayFit, ou contact éditeur) |
| Opérations | `ping` `GET /companies/{id}` · `absences` `GET …/absences` · `monthlyEmployerCost` `GET …/employer-costs` · `exportVariables` `POST …/variable-elements` (idempotent) |
| Test fonctionnel | saisir et exporter les éléments variables d'un mois test (`/paie`), vérifier la référence renvoyée |
| Si PayFit tombe | lectures : « aucune absence » et coût prévisionnel 6 000 € (échec journalisé) ; export : « à renvoyer » |
| À valider | noms de champs `absences[].date/halfDay`, `monthlyCost`, `reference`, format de `lines` |

### Pennylane : factures Solution et encaissements
| | |
|---|---|
| Variables | `PENNYLANE_PROVIDER=live`, `PENNYLANE_API_KEY` |
| URL de base | `https://app.pennylane.com/api/external/v2` |
| Où obtenir la clé | jeton d'API dans les paramètres développeur de Pennylane |
| Opérations | `ping` `GET /me` · `emitInvoice` `POST /customer_invoices` (clé `milestone-<id>`) · `registerPayment` `POST /customer_invoices/{n}/payments` · `invoiceStatus` `GET /customer_invoices/{n}` |
| Test fonctionnel | sur une affaire Solution signée : marquer un jalon atteint, **émettre la facture**, puis enregistrer le règlement |
| Si Pennylane tombe | émission : message « Pennylane est indisponible », le jalon reste « atteint », on réessaie ; encaissement : « à renvoyer » |
| À valider | le corps d'`emitInvoice` ne contient que référence/date/échéance : **lignes, client et TVA doivent être ajoutés** selon l'exigence réelle de l'API avant un usage en production |

### Gmail : mails liés à une société
| | |
|---|---|
| Variables | `GMAIL_PROVIDER=live`, `GMAIL_API_KEY` = **jeton OAuth d'accès** |
| URL de base | `https://gmail.googleapis.com/gmail/v1/users/me` |
| Où obtenir la clé | projet Google Cloud, écran de consentement OAuth, scopes Gmail lecture (et envoi si utilisé) |
| Opérations | `ping` `GET /profile` · `listThreads` `GET /messages` + métadonnées · `send` `POST /messages/send` |
| Test fonctionnel | fiche société > onglet « Mails liés » avec un contact dont l'email a des échanges |
| **Limite majeure** | un jeton d'accès Google **expire en ~1 h**. Le **flux OAuth (consentement, refresh token) n'est pas écrit** : il faut soit l'ajouter (stockage chiffré du refresh token, rafraîchissement), soit un compte de service avec délégation à l'échelle du domaine. Sans cela, Gmail live ne tient pas plus d'une heure. |
| Confidentialité | lit des boîtes mail : base légale et information des personnes à valider (RGPD) avant activation |

### Aircall : journal d'appels
| | |
|---|---|
| Variables | `AIRCALL_PROVIDER=live`, `AIRCALL_API_KEY` = **`api_id:api_token`** (deux-points obligatoire) |
| URL de base | `https://api.aircall.io/v1` |
| Où obtenir la clé | console Aircall > intégrations > API (administrateur) |
| Opérations | `ping` `GET /ping` · `listCalls` `GET /calls` (50 derniers, filtrés sur les numéros des prospects) |
| Test fonctionnel | liste de prospection > importer le journal d'appels ; relancer : aucun doublon |
| À valider | pagination (seulement 50 appels récupérés), format des numéros (comparaison sur chiffres et `+`) |

### Read AI : comptes rendus de réunion
| | |
|---|---|
| Variables | `READAI_PROVIDER=live`, `READAI_API_KEY` |
| URL de base | `https://api.read.ai/v1` |
| Où obtenir la clé | compte Read AI ; **vérifier que l'accès API est ouvert à votre offre** |
| Opérations | `ping` `GET /meetings` · `fetchReport` `GET /meetings/{ref}` |
| Test fonctionnel | besoin ou société > rattacher le compte rendu d'une réunion de test (référence de la réunion) |
| À valider | l'existence et la forme exactes de l'API publique (titre, résumé, actions) : la moins certaine des neuf |

### Lemlist : séquences de prospection
| | |
|---|---|
| Variables | `LEMLIST_PROVIDER=live`, `LEMLIST_API_KEY` |
| URL de base | `https://api.lemlist.com/api` |
| Où obtenir la clé | Lemlist > paramètres > intégrations > API ; auth Basic avec mot de passe = clé |
| Opérations | `ping` `GET /team` · `listSequences` `GET /campaigns` · `addLeads` `POST /campaigns/{id}/leads/{email}` |
| Test fonctionnel | liste de prospection > ajouter à une séquence (une séquence de test, 1-2 prospects) |
| Attention | un ajout **déclenche de vrais envois** de la séquence : utiliser une séquence en pause ou des adresses à vous |
| À valider | un lead sans email est ignoré (compté « ignoré ») ; un lead déjà présent peut renvoyer une erreur 4xx |

### Zoho Sign : signature de contrats et avenants
| | |
|---|---|
| Variables | `ZOHOSIGN_PROVIDER=live`, `ZOHOSIGN_API_KEY` = jeton OAuth d'accès, `ZOHOSIGN_API_URL` si autre centre de données (défaut `https://sign.zoho.eu/api/v1`) |
| Où obtenir la clé | Zoho API Console (client OAuth), même limite d'expiration que Gmail |
| Opérations | `ping` `GET /requests` · `sendForSignature` `POST /requests` (idempotent) · `status` `GET /requests/{id}` |
| Webhook | `POST /api/webhooks/zohosign`, secret `ZOHOSIGN_WEBHOOK_SECRET` : met à jour l'état de la demande |
| Test fonctionnel | contrat > onglet « Signature électronique » > envoyer (à votre propre email), signer, vérifier le statut « signé » |
| **Limites** | jeton OAuth qui expire (flux non écrit, comme Gmail) ; l'envoi ne **joint pas encore le document PDF** : le corps ne décrit que nom et signataire, à compléter ; « signé » ne marque pas l'avenant signé dans Pulsar (état de la demande seulement) |

### INSEE : recherche Sirene
| | |
|---|---|
| Variables | `INSEE_PROVIDER=live`, `INSEE_API_KEY` = clé d'intégration |
| URL de base | `https://api.insee.fr/api-sirene/3.11` (en-tête `X-INSEE-Api-Key-Integration`) |
| Où obtenir la clé | portail des API de l'INSEE : créer un compte, souscrire à l'API Sirene |
| Opérations | `ping` `GET /informations` · `searchSiren` `GET /siren` (par SIREN à 9 chiffres ou dénomination, 10 résultats) |
| Test fonctionnel | `/societes` > recherche (3 caractères minimum) > création d'une société à partir d'un résultat |
| À valider | la **ville** n'est pas renvoyée (champ vide) : il faut interroger l'établissement siège (`/siret`) ; le quota de la formule gratuite |

### Resend : emails (invitations, relances, mots de passe oubliés)
| | |
|---|---|
| Variables | `RESEND_PROVIDER=live`, `RESEND_API_KEY`, **`RESEND_FROM`** (ex. `Pulsar <noreply@votre-domaine>`, obligatoire) |
| URL de base | `https://api.resend.com` |
| Où obtenir la clé | resend.com > API Keys ; **vérifier le domaine d'envoi** (DNS SPF/DKIM) avant tout envoi |
| Opérations | `ping` `GET /domains` · `send` `POST /emails` (idempotent) |
| Test fonctionnel | inviter un utilisateur de test (email à vous) ; vérifier réception et lien |
| **Priorité** | **c'est le premier à brancher** : sans fournisseur d'email, invitations, mot de passe oublié et relances échouent |
| Notes | en live, `EMAIL_MODE=simulation` ne sert plus et la boîte simulée est désactivée ; le journal des emails ne conserve ni contenu ni lien |

## 5. Ordre recommandé

1. **Resend** (indispensable, simple, sandbox facile)
2. **INSEE** (lecture seule, sans risque)
3. **Pennylane** puis **PayFit** (écritures comptables et paie : d'abord en sandbox, faire valider par la compta/RH)
4. **Aircall**, **Lemlist**, **Read AI**
5. **Gmail** et **Zoho Sign** en dernier : demandent d'écrire d'abord le flux OAuth avec rafraîchissement du jeton

## 6. Mise en production : liste de contrôle

- [ ] Clés dans le gestionnaire de secrets de l'hébergeur, jamais dans le dépôt ni dans `.env.example`
- [ ] Une clé **par environnement** (test et production distinctes), avec les droits minimum
- [ ] `PULSAR_NOW` absent en production (c'est une horloge de démonstration) et `EMAIL_MODE` retiré
- [ ] `BETTER_AUTH_URL` = URL publique en https
- [ ] Webhooks : domaine en https, `<SERVICE>_WEBHOOK_SECRET` défini, format de l'éditeur adapté (§3)
- [ ] Circuit, compteurs de débit de l'extension Chrome : **en mémoire** ; en plusieurs instances, les déplacer en Redis ou en table
- [ ] Surveiller `/integrations` : « envois à renvoyer » doit rester vide, erreurs récentes lues chaque jour
- [ ] Données personnelles : base légale, information des personnes et sous-traitants listés (Resend, Aircall, Lemlist, Read AI, Gmail)
- [ ] Un plan de retour arrière : repasser `<SERVICE>_PROVIDER=sim` ou couper l'interrupteur dans `/parametres`

## 7. Dépannage

| Symptôme | Cause probable | Action |
|---|---|---|
| « X_API_KEY est absente » | `live` sans clé | renseigner la variable, redémarrer |
| « Tester la connexion » en erreur 401/403 | clé fausse, expirée ou droits insuffisants | régénérer la clé ; pour Gmail/Zoho, jeton OAuth expiré |
| Erreur 404 sur une opération | chemin d'API différent du code | corriger la fonction dans `live.ts` |
| Appels suspendus ~30 s | circuit ouvert après 5 échecs | corriger la cause, attendre ou redémarrer |
| Envois « à renvoyer » qui s'accumulent | tiers en panne ou refus 4xx persistant | lire le journal, corriger, **Renvoyer** (même clé d'idempotence : pas de doublon) |
| Webhook 503 | `<SERVICE>_WEBHOOK_SECRET` manquant | définir le secret |
| Webhook refusé (signature) | format ou en-tête de l'éditeur différent | adapter `signature.ts` (§3) |
| Doublon d'événement | rejeu normal du tiers | rien : `duplicate: true` est attendu |

## 8. Où regarder dans le code

| Besoin | Fichier |
|---|---|
| Interfaces des 9 services | `web/src/integrations/types.ts` |
| Clients réels (chemins, formats) | `web/src/integrations/live.ts` |
| Simulateurs | `web/src/integrations/sim.ts`, `web/src/sim/*` |
| Sélection sim/live, clé | `web/src/integrations/core.ts`, `registry.ts`, `runner.ts` |
| Timeout, retries, idempotence | `web/src/integrations/http.ts` |
| Circuit | `web/src/integrations/circuit.ts` |
| File « à renvoyer » | `outbox.ts`, `handlers.ts` |
| Webhooks | `webhooks.ts`, `signature.ts`, `web/src/lib/http/routers/` (route `/api/webhooks`) |
| Écran d'administration | `web/src/app/(app)/integrations/` |
