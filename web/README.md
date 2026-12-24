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
`karim.bensalem@` (second commercial),
`julie.leroy@` (commerciale Solution), `romain.duval@` (freelance), `hugo.perrin@` (élu CSE).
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
- `src/sim/sirene.ts` : base INSEE ; `src/sim/payfit.ts` : absences (`PAYFIT_STALE=1` simule une synchronisation trop ancienne) ;
  la facture Pennylane ESN se saisit à la main sur l’écran Facturation ; `src/sim/pennylane.ts` émet les factures des jalons Solution (`PENNYLANE_DOWN=1` simule une panne).
  Ces simulateurs sont les implémentations `sim` de la couche `src/integrations/` (voir « Intégrations »).
- `src/sim/ai.ts` : assistant IA simulé (voir « Assistant IA »). `AI_PROVIDER` (défaut `simulation`) et `AI_API_KEY` : sans clé, le simulateur répond ; avec une clé et un autre fournisseur, l’appel échoue tant qu’aucun fournisseur réel n’est branché dans `complete()`.

## API

Une seule app Hono montée sur `/api` (`src/lib/http/`, comme onehunt) :
`/api/auth/*` (better-auth), puis, derrière le middleware de session et le contrôle d'origine,
`/api/extension/*` (extension Chrome : jeton personnel, hors session, voir « Extension Chrome »), `/api/societes` (REST JSON validé par zod), `/api/documents/:id`, `/api/frais/:id`, `/api/paie?mois=`, `POST /api/sepa`.
Client typé : `import { rpc } from "@/lib/http/client"`. Les formulaires postent leur `FormData` sur
`/api/forms/<ressource>/<action>` (`routers/forms-*.ts`, helper `form()`), via `<ActionForm action="besoins/qualify">`.
Un refus métier revient en `{ error }` ; un succès rafraîchit la page ou suit `{ redirect }`. Il n'y a plus d'action serveur.

## Extension Chrome

Extension Manifest V3 dans `../extension/` (JavaScript simple, **aucun build**). Sur une page de profil (LinkedIn ou autre), elle lit nom, poste, société, ville, email, téléphone, adresse du profil et la sélection de texte, puis envoie vers Pulsar : **Créer un lead**, **Ajouter un candidat** ou **Rattacher à une société existante** (crée un contact). Les champs se corrigent dans le popup avant l'envoi.

**Installer (mode développeur, non empaquetée)**
1. Côté serveur, autoriser l'extension : `EXTENSION_ORIGINS=chrome-extension://dgojefjheahmlpgjdahjkakgbpkmdjma` dans `.env.local` (valeur déjà dans `.env.example` ; l'identifiant est fixe car la clé publique est dans `extension/manifest.json`). Plusieurs origines : séparées par des virgules. Vide : l'API de l'extension refuse tout. Redémarrer Pulsar.
2. Chrome : `chrome://extensions`, activer « Mode développeur », « Charger l'extension non empaquetée », choisir le dossier `extension/` du dépôt. Épingler l'icône Pulsar.
3. Dans Pulsar : **Mon espace > Extension Chrome** (`/mon-compte/extension`, rôles AD, DD, BU, CO, SDR, COS et SA). Nommer le jeton, choisir 7, 30 ou 90 jours, « Générer un jeton », copier le jeton (affiché une seule fois).
4. Popup de l'extension, « Connexion à Pulsar » : saisir l'adresse de Pulsar (https obligatoire, http accepté pour `localhost`), coller le jeton, « Enregistrer et tester ». Chrome demande l'autorisation d'appeler cette adresse seulement. Le popup indique « Connecté : <nom> » ou la cause (jeton invalide, révoqué, expiré, origine non autorisée, injoignable).
5. Sur une page de profil, cliquer sur l'icône : le formulaire est prérempli. « Oublier le jeton » le retire de Chrome ; « Révoquer » dans Pulsar le désactive côté serveur.

**Sécurité**
- **Jeton personnel** `pxt_…` (256 bits), stocké **haché** (SHA-256) dans `extension_token`, montré une seule fois, expirant (30 jours par défaut, 90 au plus), révocable par son propriétaire, dernier usage tracé. Pas de réutilisation des cookies de session : l'extension envoie `credentials: omit` et le serveur ignore tout cookie sur `/api/extension/*`. Le jeton n'ouvre **rien d'autre** : il est monté hors du middleware de session, donc inutilisable sur le reste de l'API et des écrans.
- **CORS strict** : `/api/extension/*` répond 403 sans en-tête `Origin` ou si l'origine n'est pas dans `EXTENSION_ORIGINS` ; l'origine autorisée est renvoyée telle quelle (jamais de joker). La création et la révocation du jeton passent par la session et le contrôle d'origine habituels.
- **Droits** : relus à chaque appel dans la base (rôles actuels, compte actif, double authentification) : lead = écriture Prospection, candidat = écriture CVthèque, recherche de société = lecture Sociétés, contact = écriture Sociétés. Refus : 403 sans détail.
- **Débit** : 60 requêtes par minute et par jeton (`EXTENSION_RATE_LIMIT`), 20 jetons faux par minute et par adresse (`x-forwarded-for`), puis 429. Compteurs en mémoire d'un processus : à reprendre (Redis ou table) en multi-instances.
- **Doublons** : email, téléphone ou adresse de profil déjà connus (leads, candidats, contacts, prospects ; téléphone comparé avec ou sans `+33`) : rien n'est créé, la réponse `200 { created: false, duplicate: "email" | "telephone" | "profil" }` dit seulement quel champ.
- **Rien de sensible en retour** : les captures répondent `{ ok, created }` ; `ping` renvoie le nom de la personne, l'expiration et ses droits ; la recherche renvoie identifiant, nom et ville des sociétés (8 au plus).
- **Audit** : `create` / `revoke` d'un jeton (jamais sa valeur), `extension_capture` et `extension_duplicate` à chaque capture, en plus de l'audit habituel de la fiche créée.

**API** (`routers/extension.ts`, validée par zod) : `GET /api/extension/ping`, `GET /api/extension/societes?q=`, `POST /api/extension/lead|candidat|contact`. Le lead créé porte la source « Extension Chrome » (hors référentiel administrable) et l'adresse du profil ; le poste, la ville et la sélection vont dans son message. Le candidat garde la sélection en synthèse.

**Tests** : `tests/extension.test.ts` (jeton valide, révoqué, expiré, droits, doublons, CORS, débit, audit), `tests/extension-extract.test.ts` (extraction sur HTML de fixtures `tests/fixtures/`, configuration, manifeste ; le DOM est testé via des signaux sur chaînes, jsdom n'est pas une dépendance), `e2e/extension.spec.ts` (écran du jeton, usage, révocation).

**Limites** : pas de panneau dans Gmail, pas de lecture de la fiche contact ni de relance depuis l'extension (écrans `EXT` de la maquette), pas de domaines exclus ; l'extraction repose sur les métadonnées de la page (titre, Open Graph, JSON-LD, liens mailto et tel) et non sur la structure interne de LinkedIn, plus fragile ; pas de publication sur le Chrome Web Store ; pas d'icône ; Pulsar doit être joignable en https hors `localhost`.

## Organisation

- `src/domain/` : règles métier, testées sans interface.
- `src/app/` : écrans et actions serveur. Chaque page et chaque action vérifie les droits (`requireAccess`)
  puis le périmètre du dossier (`src/domain/scope.ts`).
- `drizzle/` : migrations (`pnpm db:generate` après un changement de schéma).

## Périmètre

Voir `../ROADMAP.md` pour ce qui est livré et ce qui reste.

## Avant une mise en production

- Héberger avec `TZ=Europe/Paris`, sans `PULSAR_NOW`, `EMAIL_MODE`, `AUTH_RATE_LIMIT` ni `PAYFIT_STALE`.
- Brancher les connecteurs réels (voir « Intégrations » et `../INTEGRATIONS.md`) : au minimum `RESEND_PROVIDER=live` (sans fournisseur d’email, invitations et relances échouent), puis PayFit, Pennylane et INSEE. Chaque connecteur réel est à valider avec une vraie clé : les chemins d’API sont écrits d’après les documentations publiques mais n’ont jamais été appelés.
- Déplacer les fichiers déposés (`STORAGE_DIR`) vers un stockage durable et sauvegardé.
- Faire relire le code par un tiers, en particulier droits d’accès et calculs de facturation.
- Remplacer les valeurs d’exemple : barème kilométrique et plafond hôtel (à saisir dans `/parametres`), coûts employeur.

## Intégrations

> Guide complet de branchement des API réelles (clés, URL, tests, limites connues, mise en production) : [`../INTEGRATIONS.md`](../INTEGRATIONS.md).

`src/integrations/` : une couche uniforme pour les neuf outils externes (PayFit, Pennylane, Gmail, Aircall, Read AI, Lemlist, Zoho Sign, INSEE, Resend). Le métier (`src/domain/`) n’appelle que `connector("<service>")` ou les aides `searchCompanies`, `sendMail`, `absences`... ; il ignore le fournisseur.

- **Interfaces** : `types.ts` (une interface par service, avec `ping()`). **`sim`** : `sim.ts`, déterministe, reprend `src/sim/*` sans le modifier. **`live`** : `live.ts`, un client `fetch` par opération, jamais appelé par les tests.
- **Sélection** : `<SERVICE>_PROVIDER=sim|live` (défaut `sim`). `live` sans `<SERVICE>_API_KEY` lève une erreur explicite (« PENNYLANE_API_KEY est absente… ») ; il n’y a jamais de repli silencieux sur le simulateur. Toutes les variables sont dans `.env.example`.
- **Robustesse** (`http.ts`, `circuit.ts`, `runner.ts`) : délai maximal (8 s), au plus 2 nouvelles tentatives (429, 5xx, réseau, délai) avec la même clé d’idempotence (`Idempotency-Key`), circuit simple (5 échecs consécutifs : appels suspendus 30 s). Chaque appel est journalisé (service, opération, durée, statut, erreur nettoyée de tout secret et email ; jamais de contenu).
- **Aucune panne ne bloque le métier** : un envoi qui échoue (email Resend, encaissement Pennylane, export PayFit, demande Zoho Sign) est rangé « à renvoyer » (`integration_outbox`, même clé d’idempotence) et se renvoie depuis `/integrations` (ou depuis le contrat pour une signature). Les lectures PayFit (absences, coût employeur) retombent sur « aucune absence » et le coût prévisionnel de 6 000 €. Les actions interactives (recherche INSEE, import Aircall, Lemlist, Read AI, Gmail) affichent le motif lisible. Une **configuration manquante** (clé absente) reste toujours une erreur explicite.
- **Écran `/integrations`** (SA, AD) : mode, présence de la clé (jamais la clé), interrupteur (paramètre `integration.<service>.enabled`, aussi dans `/parametres`), « Tester la connexion » (sim : OK ; live : appel de sonde), dernier appel, erreurs récentes, envois à renvoyer, journal des appels, webhooks reçus.
- **Webhooks** : `POST /api/webhooks/<service>`, corps JSON `{ id, type, data }`, en-tête `X-Signature` = HMAC-SHA256 hexadécimal du corps brut, secret `<SERVICE>_WEBHOOK_SECRET` (503 s’il manque). Un événement (service, id) n’est traité qu’une fois ; un rejeu répond `duplicate: true`. Effet actuel : `zohosign` (`request.completed|signed|declined|expired`) met à jour l’état de la demande de signature ; les autres sont journalisés.
- **Usages** : INSEE (recherche de société et création), Pennylane (facture d’un jalon Solution, encaissements), PayFit (export des éléments variables à la saisie de paie, absences, coûts), Resend (tous les emails), Aircall (journal d’appels d’une liste de prospection, import dédoublonné), Lemlist (ajout d’une liste à une séquence), Zoho Sign (onglet « Signature électronique » d’un contrat : contrat ou avenant, statut envoyé puis signé), Read AI (compte rendu rattaché à un besoin ou à une société), Gmail (onglet « Mails liés » d’une société).
- **Brancher un connecteur réel** : renseigner `<SERVICE>_PROVIDER=live` et la clé, ouvrir `/integrations`, « Tester la connexion ». Les chemins et formats de `live.ts` suivent les documentations publiques et sont à valider avec le compte réel (voir la ligne du ROADMAP). Les e-mails réels ne sont pas conservés dans le journal des emails (ni contenu ni lien) ; `EMAIL_MODE=simulation` n’active la boîte simulée que pour le connecteur `sim`.
- **Limites** : le circuit est en mémoire (par processus) ; le webhook `X-Signature` est uniforme (les en-têtes propres à chaque éditeur restent à adapter) ; Gmail « envoi » et PayFit/Pennylane « lecture du rapprochement » existent dans l’interface mais n’ont pas d’écran.

## Sourcing avancé

- Compétences en tags à niveaux (`Java:expert`, 4 niveaux, défaut intermédiaire) ; filtre CVthèque par tag et niveau minimum.
- Dossier de compétences CELANEO : page imprimable `/cv/<id>` (Imprimer › Enregistrer en PDF), identité réduite aux initiales.
- Lien candidat à usage unique, 7 jours, page publique `/candidat/<jeton>` (seul le hash est stocké ; email simulé si le candidat a une adresse).
- Matching sur la fiche besoin : tags requis + niveau minimum, score /10 explicable (niveau atteint = 1 point, trop faible = proportion, absent = 0).

## Paramètres et référentiels

Écran `/parametres`, réservé aux administrateurs (SA, AD ; fonctionnalité `parametres`).

- **Paramètres chiffrés** (`src/domain/setting-defs.ts`) : plafond hôtel, barème kilométrique par puissance fiscale, délais de relance (rappel, niveaux 1 à 3, mise en demeure). Chaque paramètre a une valeur par défaut (l'ancienne constante), des bornes, et se rétablit en un clic. Les paliers de relance doivent rester dans l'ordre. L'historique daté (`setting_history`) et le journal d'audit sont alimentés à chaque changement.
- **Référentiels** (`src/domain/referential-defs.ts`) : types d'absence, types d'échéances RH, canaux de besoin, sources de leads. On ajoute, renomme, désactive ; rien ne se supprime. Les dossiers stockent le `code` : renommer ne casse rien, et une valeur désactivée reste lisible sur l'existant mais n'est plus proposée ni acceptée.
- **Repli** : sans ligne en base, les valeurs par défaut du code s'appliquent (`getSettings()`, `listItems()`). Les lignes d'un référentiel sont créées à sa première modification.
- Les règles pures (`mileage`, `overCap`, `levelAt`) prennent la valeur en paramètre, avec le défaut du code en repli.

## Statistiques

Écran `/statistiques` (fonctionnalité `statistiques` : AD, DD, BU, MGR, CO, SDR, DL, ADV, COS ; SA a tout), en lecture seule. Filtre par formulaire GET : `?periode=mois|trimestre|annee&ref=AAAA-MM` (valeur invalide ou future : mois courant). Export `GET /api/statistiques` (mêmes paramètres, `src/lib/http/routers/stats.ts`).

- **Dix indicateurs**, chacun avec valeur, évolution vs période précédente (en % pour un montant ou un volume, en points pour un taux), mini-courbe SVG des 6 dernières périodes et règle/source (icône i) : CA facturé, marge, occupation (et intercontrat), conversion des besoins, CA Solution signé, encaissements, retard moyen d'encaissement, absentéisme, appels, leads convertis. Sous les cartes, entonnoirs « conversion par étape » des besoins reçus et des affaires Solution créées pendant la période.
- **Droits** : chaque indicateur suit le droit de son domaine (`marges`, `planning`, `besoins`, `solution`, `facturation`, `conges`, `prospection`) et le périmètre d'organigramme (`scopeOf`) ; un indicateur hors droit n'est ni affiché, ni calculé, ni exporté. Les leads entrants n'ont pas de propriétaire : tous, comme l'écran Leads.
- **Code** : `src/domain/stats-rules.ts` (périodes, évolutions, entonnoirs, calcul pur sur des données déjà filtrées), `src/domain/stats.ts` (chargement filtré par droits et périmètre).
- **Définitions retenues** : CA et marge = préfactures des CRA verrouillés (comme `/marges`) ; occupation = mois-personnes de salariés en mission / mois-personnes (contrats non brouillon) ; absentéisme = maladie, sans solde et autre (congés payés, RTT et repos exclus) / salariés × jours ouvrés ; retard moyen = moyenne par encaissement des jours après l'échéance (0 si à temps) ; appels = journal d'audit (le modèle ne garde que le dernier appel d'un prospect) ; lead converti = statut « Traité ».
- **Limites** : la période en cours est partielle face à la précédente complète ; les besoins récents n'ont pas encore converti ; encaissements ESN seulement (factures Solution exclues) ; appels comptés depuis la mise en place du journal d'audit ; pas d'objectifs ni de comparaison entre équipes.

## Résultat et budget

Écran `/resultat-budget` (fonctionnalité `budget` : lecture AD et DD, saisie AD ; SA a tout). `?annee=AAAA` (invalide : année courante). Export `GET /api/budget?annee=` (`routers/budget.ts`) : compte de résultat mensuel, budget, comparaison.

- **Compte de résultat mensuel** (HT) : produits = CA ESN + CA Solution ; charges = masse salariale, freelances, frais, charges fixes ; résultat et marge (`statement`). Un mois déjà facturé donne le réalisé (préfactures, comme `/marges`, factures Solution émises). À partir du mois en cours, les missions actives sans préfacture sont projetées (jours ouvrés × TJM consolidé, coût d'achat des freelances) et les jalons Solution prévus ou atteints comptés à leur échéance (en retard : mois en cours). Masse salariale = coût employeur simulé (PayFit) de tous les salariés actifs, chaque mois ; frais = notes de frais validées ou remboursées, non refacturées, HT.
- **Charges fixes** (`fixed_charge`) : intitulé, montant mensuel, premier et dernier mois (facultatif). Saisies dans l'écran, elles alimentent le compte de résultat prévu et réalisé.
- **Budget** (`budget_line`) : un montant par poste et par mois, saisi en euros, validé en bloc avant écriture, audité. Pas de versions figées.
- **Budget contre réalisé** : sur les **mois clos** de l'exercice seulement (avant le mois en cours), écart = réalisé − budget en € et en % du budget. Alerte « Dépassement » pour une charge au-dessus du budget de plus du seuil, « Sous-réalisation » pour un produit en dessous (la ligne Résultat compte comme un produit). Seuil `budget.alert_threshold` dans `/parametres` (10 % par défaut). Sans budget saisi, pas d'alerte.
- **Code** : `src/domain/budget-rules.ts` (calculs purs), `src/domain/budget.ts` (chargement, saisie, rapport).
- **Limites** : pas de découpage par BU ni de versions de budget ; masse salariale identique tous les mois et pour toute personne active ; projection sans congés ni plafonds de jours ; les mois passés sans préfacture ne sont pas projetés.

## Documents de la société

Écran `/documents-societe` (fonctionnalité `documents-societe` : lecture AD, ADV, CO, BU, DL, DD ; dépôt AD et ADV ; SA a tout). Téléchargement protégé `GET /api/documents-societe/:id` (mêmes droits, toujours en pièce jointe, 404 sinon).

- **Types** : référentiel administrable `company_doc_type` (Kbis, statuts, URSSAF, attestation fiscale, RC Pro, autre assurance, règlement intérieur), modifiable dans `/parametres`.
- **Versions** (RG-DOC-07) : chaque dépôt est une ligne `company_document`, rien n'est supprimé ni écrasé ; la dernière version d'un type est « en vigueur », les autres sont dans l'historique. Fichier PDF, PNG ou JPG vérifié sur le contenu (`src/lib/storage.ts`).
- **Échéance** (RG-DOC-06) : saisie, sinon émission + validité du type (Kbis et URSSAF 3 mois, attestation fiscale 12 mois, paramètre `documents.fiscal_months`) ; sans règle (statuts, règlement intérieur) : sans échéance. Un document déjà périmé ou émis dans le futur est refusé.
- **Alerte** (RG-DOC-05, JOB-23) : périmé le lendemain de l'échéance ; pré-alerte `documents.alert_days` (15 jours) avant. Une tâche par version en vigueur concernée dans Ma journée des utilisateurs qui peuvent déposer (AD, ADV).
- **Code** : `src/domain/company-document-rules.ts` (calculs purs), `src/domain/company-documents.ts`.
- **Limites** : pas de fenêtre bloquante à la connexion, pas d'envoi par email à un client (RG-MAIL-02), pas de validation d'un dépôt par une seconde personne, pas d'alerte « jamais déposé ».

## Messagerie interne

Écran `/messages` (fonctionnalité `messagerie` : tous les comptes internes, jamais le freelance, RG-CONF-01), fil `/messages/<id>`. Formulaires `messages/create` et `messages/reply`.

- **Fils** : sujet (150 caractères), message (5 000), destinataires choisis parmi les comptes actifs hors freelances (au moins un autre que soi), message initial puis réponses. Tables `thread`, `thread_participant`, `thread_message`.
- **Visibilité** : strictement limitée aux participants, aucun rôle n'y déroge, pas même SA ou AD. Un fil étranger ou inexistant répond de la même façon (« Fil introuvable », 404 en page). L'auteur d'un message est toujours l'utilisateur connecté. La création est auditée (sans le contenu).
- **Non-lu** : `thread_participant.last_read_id` ; ouvrir un fil le marque lu, répondre aussi. Ma journée affiche « N message(s) non lu(s) » avec les sujets.
- **Lien facultatif** vers un besoin, un contrat ou un candidat (identifiant de la fiche) : accepté seulement si l'auteur voit lui-même l'élément (droit + périmètre). Le fil n'affiche qu'une référence (`BES-0001`, numéro de contrat, `Candidat n° 12`), jamais un titre ni un nom ; le destinataire sans droit est refusé à l'ouverture du lien.
- **Code** : `src/domain/messages.ts`.
- **Limites** : pas de pièces jointes, pas de recherche, pas d'envoi d'email de notification, pas de modification ni de suppression d'un message, pas de départ d'un fil ; le lien se saisit par numéro de fiche, sans sélecteur.

## Assistant IA

Bouton « Assistant » flottant sur tous les écrans (fonctionnalité `assistant` : comptes internes, jamais le freelance), panneau latéral `ui/drawer.tsx` (`components/assistant-panel.tsx`). **Aucune clé ni appel réseau** : l'IA est simulée derrière une interface unique, `complete(task, input)` dans `src/sim/ai.ts` (règles et gabarits, déterministe). Pour brancher un vrai fournisseur plus tard : renseigner `AI_PROVIDER` et `AI_API_KEY` et implémenter la branche dans `complete()` ; sans clé, ou avec `AI_PROVIDER=simulation`, le simulateur répond.

- **Conversation** : l'historique est propre à chaque utilisateur (`ai_message`, effaçable par lui). Une question déclenche les « outils » reconnus (tâches de Ma journée, besoins ouverts, factures en retard, congés, messages non lus) qui sont les fonctions de domaine existantes appelées avec l'utilisateur connecté : mêmes droits (`can`) et même périmètre (`scope.ts`) que les écrans. Un sujet dont l'écran est interdit est refusé explicitement ; chaque réponse cite l'écran source (lien). Le simulateur ne lit jamais la base : il reçoit des données déjà filtrées.
- **Fonctions ciblées**, toujours des **brouillons** marqués « Brouillon IA simulé », à relire et copier, jamais appliqués : résumé d'un besoin (fiche besoin), résumé d'un fil et suggestion de réponse (fil de messagerie, participants seulement), brouillon de relance client (écran Encaissements, droit facturation, palier atteint d'après les paramètres de relance), extraction de tags depuis un CV collé (fiche candidat ; reprend l'analyseur `skill-rules.ts`, vocabulaire = tags de la CVthèque et des besoins + liste intégrée, niveaux déduits des années citées).
- **Garde-fous** (`ai-rules.ts`) : aucune donnée de santé ni arrêt maladie (question, fil, CV ou besoin qui en parlent refusés ; lignes retirées des réponses ; le type d'une absence n'est jamais cité), rémunérations refusées sans le droit paie et, avec le droit, renvoyées vers l'écran Éléments de paie (l'assistant ne manipule aucun montant de paie).
- **Administration** (Paramètres, groupe « Assistant IA ») : `ai.enabled` (1/0) coupe l'assistant pour tous ; `ai.daily_limit` (30 par défaut) plafonne les appels traités par utilisateur et par jour. Un refus de garde-fou ou de droits ne consomme pas le plafond. Le bloc « Usage de l'assistant IA » liste les appels (jour, utilisateur, fonction, issue, fournisseur, retour) et le bilan utile / pas utile.
- **Traçabilité** : table `ai_usage` (jamais le contenu) et audit `ai` / `ai_feedback` / `ai_clear` à chaque appel ; bouton « Utile / Pas utile » sur chaque réponse et brouillon.
- **API** : `routers/assistant.ts` (JSON, `/api/assistant/state|history|chat|run|feedback|clear`, droit `assistant`, refus métier en 409).
- **Code** : `src/domain/ai.ts` (orchestration), `ai-tools.ts` (outils), `ai-rules.ts` (règles pures), `src/sim/ai.ts`.
- **Limites** : pas de streaming, de mémoire de contexte entre deux questions ni d'actions préparées (formulaire pré-rempli) ; reconnaissance des questions par mots-clés ; pas de résumé de compte rendu Read AI ni de matching par l'IA ; pas de plafond par rôle ni de coût.

## Onboarding en 15 étapes

Écrans `/onboarding` (tableau de suivi RH, démarrage), `/onboarding/<id>` (étapes), `/onboarding/modele` (checklist, écriture AD et ADV) et `/mon-onboarding` (le salarié). Fonctionnalité `onboarding` : lecture AD, ADV, MGR ; écriture AD, ADV ; SA a tout. Formulaires `onboarding/start`, `onboarding/configure`, `onboarding/step`.

- **Checklist configurable** (`onboarding_template_step`) : exactement 15 étapes, chacune avec intitulé, responsable (RH, manager, IT, salarié), échéance en jours par rapport à la date d'arrivée (de -90 à 90), caractère bloquant et lien avec le dossier. Sans ligne en base, valeurs par défaut du code (`DEFAULT_STEPS`). Démarrer un onboarding copie le modèle (`onboarding_step`) : modifier le modèle ne touche que les suivants.
- **Responsable** : RH = AD et ADV ; manager = le manager désigné au démarrage (sinon le responsable hiérarchique en vigueur de l'organigramme) ; salarié = la personne ; IT = AD et ADV (Pulsar n'a pas de rôle IT). L'équipe RH peut clôturer n'importe quelle étape pour débloquer. Un tiers reçoit « Étape introuvable ».
- **Étapes bloquantes liées au dossier salarié** : une étape peut exiger une pièce validée et non expirée du dossier (identité, titre de séjour, RIB, sécurité sociale, sans objet si la nationalité ne l'impose pas) ou le dossier complet. Sans cela, elle ne peut pas être clôturée ; une étape bloquante ne peut pas être ignorée (les autres le peuvent, par l'équipe RH seulement).
- **Statut** : `Terminé` (toutes les étapes faites ou ignorées, date de fin posée), `Bloqué` (une étape bloquante en retard), `En retard`, `En cours`. Progression = étapes traitées / 15.
- **Ma journée** : une tâche par onboarding en cours et par personne, pour les étapes dont elle est responsable, en retard ou échues sous 7 jours (rouge si retard).
- **Visibilité** : le tableau et le détail sont ouverts à l'équipe RH, au manager désigné (ses arrivants seulement) et au salarié (le sien).
- **Code** : `src/domain/onboarding-rules.ts` (calculs purs), `src/domain/onboarding.ts`.
- **Limites** : pas de formulaire d'accueil en 15 écrans pour le salarié ni de signature électronique (E-71 de la maquette), pas d'email de rappel, pas de rôle IT, une seule checklist (pas de variantes par catégorie de salarié), pas de réouverture d'une étape clôturée, un seul onboarding par salarié.

## Conformité sociale

Écrans `/conformite/effectif`, `/conformite/elections`, `/conformite/registres`, `/conformite/das2`, `/conformite/cloture`, `/conformite/controle` (fonctionnalité `conformite` : lecture et écriture AD et ADV ; SA a tout) et `/cse` (fonctionnalité `cse`). Aucun nouveau rôle : « la RH » = AD et ADV ; le rôle `CSE` (élu) existait déjà. Menu « Conformité ». Formulaires `effectif/*`, `elections/*`, `cse/*`, `registres/*`, `das2/payment`, `cloture/*`, `controle/export` (`routers/forms-compliance.ts`) ; fichiers et exports CSV en `GET /api/conformite/...` et `GET /api/cse/minutes/:id` (404 hors droit). Tout est audité. Les délais légaux ci-dessous sont des repères indicatifs à faire valider par un juriste.

- **Effectif et seuils** (`staff-rules.ts`, `staff.ts`) : une fiche de personnel par salarié (`staff_record` : emploi, type de contrat, quotité %, collège, entrée, dernier jour de présence). Effectif mensuel = Σ ETP × jours de présence / jours du mois ; annuel = moyenne des 12 mois ; « à date » = ETP présents ce jour. Contrats exclus du décompte : CDD de remplacement, apprentissage, professionnalisation, stage (par code du référentiel `staff_contract_type`, modifiable dans `/parametres` ; un type ajouté compte par défaut). Seuils 11 et 50 (12 mois consécutifs), 20 et 250 (5 années civiles consécutives) : le compteur repart à zéro sous le seuil, calculé sur les mois et années écoulés. États : active, seuil franchi en cours, prévue (la projection des entrées et sorties déjà saisies atteint le seuil dans l’horizon, `conformite.projection_months`, 6 par défaut), non concernée. Les salariés actifs sans fiche ne sont pas comptés et sont signalés.
- **Élections du CSE** (`election-rules.ts`, `elections.ts`) : le rétroplanning se génère depuis la date du premier tour (information et invitation des syndicats −45 j, protocole −20, listes électorales −15, candidatures −8, scrutins, PV 2 j après le dernier tour) ; second tour planifiable ensuite. Candidature : fiche de personnel obligatoire, 12 mois d’ancienneté au premier tour, présent ce jour-là. Un scrutin ne se clôt pas avant sa date ; le PV exige un fichier, au moins un titulaire élu et une date de proclamation, et termine l’élection. Mandat = proclamation + durée (2 à 4 ans) ; salariés protégés jusqu’à 6 mois après la fin du mandat (élus) ou après le premier tour (non élus). Alertes : étapes en retard, fin de mandat dans `conformite.mandate_alert_days` (180 j) sans élection plus récente.
- **Espace CSE** (`cse.ts`) : réunions avec ordre du jour (modifiable jusqu’au jour J), comptes rendus déposés en versions (PDF, PNG, JPG, la dernière fait foi), composition issue des élus proclamés. Lecture : élus (rôle `CSE`), AD, ADV ; écriture : AD, ADV. Aucune donnée de paie ni dossier individuel. Ma journée : réunions des 14 prochains jours (élus et RH), comptes rendus manquants (RH).
- **Registres** (`registers.ts`) : registre unique du personnel (entrées, sorties, emploi, contrat, nationalité, autorisation de travail du dossier), registre des accidents du travail (déclaration CPAM attendue sous 2 jours calendaires si arrêt), registre des délégués (élus du CSE, issus des élections), registre des mises en demeure **reçues** d’une autorité (inspection, URSSAF… référentiel `notice_authority`) avec délai de réponse. On ajoute, on ne modifie ni ne supprime (une mise en demeure se clôt par sa réponse datée). Export CSV de chacun (`/api/conformite/registres/:registre`). Ma journée : accidents à déclarer, mises en demeure en retard ou à 7 jours.
- **DAS2** (`das2-rules.ts`, `das2.ts`) : cumul TTC par bénéficiaire non salarié et par année civile ; au-delà (strictement) de `conformite.das2_threshold` (1 200 €), le bénéficiaire est « à déclarer ». Sources : règlements de freelances (bons à facturer payés, facture HT convertie à `conformite.freelance_vat`, 20 %) et versements saisis (apporteurs, commissions, honoraires ; natures du référentiel `das2_nature`). Même SIRET = même bénéficiaire, sinon nom normalisé. État de l’année N à générer le 15 janvier N+1 ; alerte dans Ma journée en décembre et jusqu’au 15 janvier. Export `/api/conformite/das2?annee=`.
- **Clôtures** (`close-rules.ts`, `closing.ts`, `period-lock.ts`) : checklist mensuelle (CRA ou relevés non en attente, frais et absences du mois décidés : calculés ; paie saisie dans PayFit et rapprochement Pennylane : confirmés à la main) et annuelle (12 mois clos : calculé ; DAS2, effectif, registres : confirmés). Une période ne se clôt qu’une fois terminée et checklist complète. **Verrouillage** : une période close refuse, par `assertOpen`, la saisie et la décision de CRA, notes de frais, absences, la saisie PayFit du récapitulatif et les versements DAS2 datés dedans. Réouverture réservée à l’administrateur (`conformite-reouverture`), motif obligatoire, tracée ; un mois d’un exercice clos se rouvre après l’exercice.
- **Export contrôle** (`control-export.ts`, `lib/zip.ts`) : par autorité (URSSAF, inspection…), référence du courrier et exercice, une archive ZIP de CSV (effectif et seuils, les 4 registres, DAS2, élections), des pièces (documents réglementaires en vigueur de la société, PV d’élection), un dictionnaire des champs et un manifeste (taille et SHA-256 de chaque fichier). L’archive est conservée à l’identique (`control_export`, empreinte) : la génération, puis chaque téléchargement, sont audités.
- **Limites** : pas d’import PayFit ni de prestataire de vote (candidatures et résultats saisis par la RH, pas de dépôt par le salarié ni de listes électorales générées), pas d’envoi automatique des communications électorales, pas de budgets ni de consultations du CSE, DUERP, canal de signalement et formulaires A1 non couverts (E-99), pas de recalcul à date de l’export contrôle, pas de multi-société, état de clôture comptable (factures à établir, charges à payer) et validation TOTP non faits, pas de proratisation des contrats courts sur 12 mois ni d’intérimaires ou de mises à disposition, délais légaux indicatifs.

## Limites connues

- Paramètres : les catégories de frais, statuts, tags, certifications, modèles et connecteurs restent codés en dur ; les remises et plafonds hors frais ne sont pas encore paramétrables.
- Avant-vente : voit tous les dossiers ESN (sans montants) au lieu de ses seules contributions (RG-SEC-05).
- Un congé validé après verrouillage du CRA ne crée pas de rectificatif.
- Deux encaissements saisis au même instant sur une facture ne sont pas sérialisés.
- La boîte `/boite-simulee` est ouverte à tous quand la simulation est active.

## Design : onglets, calques, états

Jetons, couleurs (mode sombre compris), rayons et typographie viennent de `mq/assets/tokens.css` (`src/app/globals.css`). Composants partagés, alignés sur les fiches du Design System :

- `ui/tabs.tsx` (`<Tabs tabs={[{ key, label, count?, content }]} />`, DS-TABS) : l'onglet actif est dans l'adresse (`?onglet=`, premier onglet = pas de paramètre, valeur inconnue = premier onglet), flèches, Début et Fin naviguent, un seul onglet dans l'ordre de tabulation. Tous les panneaux restent dans la page (formulaires conservés), les inactifs sont `hidden`. Logique pure dans `lib/tabs.ts`. Un redirect qui doit atterrir sur un onglet ajoute `?onglet=`.
- `ui/dialog.tsx` et `ui/drawer.tsx` (Radix, DS-MODAL et DS-DRAWER) : calques modaux, focus piégé puis rendu au déclencheur, Échap et clic sur le fond ferment. `form-drawer.tsx` ouvre un `<ActionForm>` dans un panneau et le referme au succès.
- `confirm-dialog.tsx` remplace `window.confirm` (`ActionForm confirm="…"`, `ConfirmButton`) : `role="alertdialog"`, boutons Annuler et Confirmer.
- `empty.tsx` (DS-EMPTY, utilisé par `DataTable`) et `ui/skeleton.tsx` (DS-SKELETON, `Suspense` du matching d'un besoin).
- Adoptés dans : besoin (Besoin, Candidats positionnés, Tags et matching, Clôture), contrat (Conditions, Activation ou Avenants), société (Contacts, Identité, panneau « Nouveau contact »), candidat (Compétences, Profil, Lien candidat), dossier salarié (Pièces, Nationalité et dérogation).
- Pas de `loading.tsx` global : un `Suspense` de route enverrait `200` avant un `notFound()` ou une redirection de droits. Les gabarits de chargement se placent dans la page, autour des blocs lents.
