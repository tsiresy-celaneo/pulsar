# Pulsar — logique métier par écran

Extrait du mode « Dév » de la maquette (rôle Super administrateur, état par défaut). Règles citées par code : texte complet en annexe.

## E-01 · Connexion
`mq/e-01-connexion.html`

**1. Objet de l’écran**
- Connexion par email et mot de passe pour tous, internes compris (décision du 10/11) : plus de connexion Google Workspace. L’OAuth Google reste utilisé pour l’agenda et la boîte sourcing.
- Pas d’application installable : accès par le navigateur.
- Les boutons de l’écran enchaînent réellement les états : essayez « Se connecter » puis un code faux.

**2. Accès et droits**
- Rôles autorisés : tous.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 12**
- connexion Connexion : email et mot de passe affiché
- totp Code de double authentification
- totp-erreur Code erroné (2 essais restants)
- verrouille Compte verrouillé 15 minutes
- secours J’ai perdu mon téléphone : code de secours
- oubli Mot de passe oublié
- oubli-envoye Mot de passe oublié : email envoyé
- act-mdp Activation 1/3 : créer le mot de passe
- act-totp Activation 2/3 : application d’authentification
- act-codes Activation 3/3 : codes de secours
- lien-expire Lien d’invitation expiré
- ferme Compte désactivé
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-SEC-01, RG-SEC-06

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Connexion email + mot de passe — Pour tous les comptes, internes et externes. L’email est l’identifiant unique ; une personne peut avoir plusieurs comptes. — F-001, RG-SEC-06
- Mot de passe oublié — Envoie un lien à usage unique valable 1 h. Message identique que l’email existe ou non (pas de divulgation des comptes). — F-001
- Code TOTP à 6 chiffres — Obligatoire pour tout compte. Saisie case par case avec collage possible ; passage automatique à la case suivante. Un compte sans TOTP actif est redirigé vers l’activation. — RG-SEC-01, CA-001
- Essais restants — Verrouillage 15 minutes après 5 codes faux ; l’événement est écrit au journal d’audit. — RG-SEC-01, CA-002
- Compte verrouillé — Compte à rebours de 15 minutes, puis nouvelle tentative possible. Email de sécurité EM-02 envoyé à l’utilisateur. — CA-002, EM-02
- Code de secours — Un des 10 codes fournis à l’activation, à usage unique. Après connexion, l’utilisateur est invité à réactiver son application (réinitialisation possible par un Super administrateur). — UC-01, EM-02
- Règles du mot de passe — 12 caractères minimum, une majuscule, un chiffre, un caractère spécial. Contrôle en direct, bouton actif seulement quand tout est vert. — UC-01
- QR code et clé en clair — Compatible avec toute application TOTP (Google Authenticator, Microsoft Authenticator…). La clé est affichée pour une saisie manuelle. — UC-01, RG-SEC-01
- 10 codes de secours — À télécharger ; case « J’ai conservé mes codes » obligatoire pour terminer. Ensuite : redirection vers Ma journée (E-02), ou vers l’onboarding (E-71) si un onboarding est en cours. — UC-01
- Lien d’invitation expiré — Le lien de l’invitation EM-01 est valable 7 jours. « Renvoyer une invitation » notifie l’ADV. — UC-01, EM-01
- Accès fermé — Compte désactivé (par exemple à la date de sortie). Aucune information sur la raison. — UC-01
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-001

**8. Tâches automatiques et emails · 2**
EM-01, EM-02

**9. Critères d’acceptation · 5**
CA-001, CA-002, CA-298, CA-299, CA-300

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-01

## E-02 · Ma journée
`mq/e-02-ma-journee.html`

**1. Objet de l’écran**
- Page d’accueil adaptée au rôle : tâches du jour, alertes, RDV, éléments à confirmer.
- Changez la date simulée (le 25, dernier jour du mois) pour voir apparaître les tâches de paie de l’ADV et l’échéance du CRA du salarié.
- Pour un Salarié seul, l’accueil détaillé est « Mon espace » (E-70, lot 1) ; cette version de Ma journée en est l’aperçu.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- nominal Journée type affiché
- degrade Mode dégradé PayFit
- vide Tout est à jour (aucune tâche)
- v2-brief V2 · Brief IA et propositions Read AI
- v2-completer V2 · Fiches à compléter et points trimestriels
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- RDV du jour — Google Agenda (bidirectionnel) — D24
- Tâches et relances — Planning Pulsar (E-127), dont tâches créées par Aircall — D91, D92
- Brief IA avant RDV — IA embarquée sur les données de la société — D36
- Leads à traiter — Leads entrants (E-122) — D94

**5. Règles métier**
- Contenu filtré par l’activité active (interrupteur) et par le périmètre du rôle (RG-SEC-02).
- Les tâches imposées par la direction sont marquées d’un cadenas.
RG-ANN-01, RG-CRA-07, RG-CTR-10, RG-CTR-11, RG-DOC-02, RG-PAIE-01, RG-RECT-01, RG-SEC-02, RG-SEC-04, RG-SEC-08

**6. Actions et effets**
- Cliquer une tâche — Ouvre l’objet lié (affaire, contact, candidat) ou le planning
- Confirmer une création Aircall — Passe l’élément de « à confirmer » à « confirmé »
- Éléments de l’écran (annotations)
- Ma journée personnalisable — Grille de 4 colonnes et d’autant de lignes que nécessaire. Mode « Personnaliser » : glisser-déposer d’un bloc par sa poignée — lâché au centre d’un autre bloc, les deux blocs s’échangent (emplacement et largeur, annulable) ; lâché ailleurs, il s’insère et les autres se décalent (aperçu en pointillé pendant le geste) ; boutons monter / descendre et flèches du clavier, étirement du bord droit sur 1, 2, 3 ou 4 colonnes, masquage d’un bloc et remise depuis « Ajouter un bloc », retour à la disposition par défaut. Les blocs remontent automatiquement pour ne laisser aucun trou. Persistance : profil de l’utilisateur en base (table user_preference, clé « ma_journee », JSON {version, blocs:[{id, colonne, ligne, largeur}], masques:[id]}) par utilisateur et par combinaison de rôles, écrite par PUT /api/me/preferences/ma_journee à chaque modification (anti-rebond 1 s), relue à la connexion. Un nouveau bloc lié à un rôle ajouté apparaît en bas ; sur téléphone, les blocs s’empilent dans l’ordre de lecture.
- Accueil adapté au rôle — Salutation avec le prénom, date du jour en clair et phrase de synthèse générée à partir des tâches et indicateurs du rôle. Sur mobile, cet écran est prioritaire. — F-007
- Avancement de la journée — Nombre de tâches du jour déjà traitées sur le total. Une tâche passe « traitée » quand l’objet lié change de statut (pas de case à cocher manuelle). — F-007
- Tâches du jour — Triées par échéance (en retard en tête, en rouge). Chaque tâche ouvre directement l’écran et l’objet concernés : 3 clics maximum pour toute action quotidienne. Une échéance RH non traitée reste en tâche rouge. — CA-206, RG-CTR-11
- Cartes indicateurs — Libellé, valeur, variation vs période précédente, mini-courbe 12 mois, icône i (règle + source). Clic = liste détaillée. Les montants respectent le périmètre du rôle. — RG-SEC-02
- Alertes prioritaires — Les 3 alertes non résolues les plus graves du périmètre. Lien vers le centre d’alertes (E-04). — F-006, JOB-20
- RDV du jour — Importés de Google Agenda toutes les 15 minutes (invités externes). « Brief prêt » ouvre la fiche affaire ou société avec l’historique ; mise à jour rapide après le RDV, prioritaire sur mobile. — JOB-14
- Anniversaires — Jour même et 7 jours suivants, prénom, nom, entité, jour et mois uniquement. Jamais pour un compte Salarié seul, freelance ou externe. Un salarié qui décoche « Afficher mon anniversaire » disparaît aussitôt. — RG-ANN-01, F-187, CA-325, CA-326
- Fenêtre des documents périmés — Pièces salariés et fournisseurs expirées ou dans leur fenêtre d’alerte, recalculées chaque nuit. Échelle d’urgence : rouge dépassé, orange 1-3 j, jaune 4-7 j, vert au-delà. — JOB-01, RG-DOC-02
- Bandeau « Rectificatif à faire » — Affiché tant qu’un rectificatif paie ou titres-restaurant est « À faire ». Disparaît quand l’ADV clique « Rectificatif fait » sur E-100. — RG-RECT-01
- Bandeau mode dégradé PayFit — Si la dernière synchronisation PayFit date de plus de 24 h : bandeau et suspension du contrôle automatique des CRA, qui attendent un contrôle manuel. — RG-SEC-08, F-185, RG-CRA-07, CA-311
- Récapitulatif des éléments variables — Prêt le 25 du mois pour la saisie manuelle dans PayFit ; clôture de paie le dernier jour du mois. — RG-PAIE-01
- Raccourcis — Écrans les plus utilisés du rôle.
- Ma mission — Mission en cours (ou intercontrat) du salarié, avec son manager opérationnel à la date. — RG-SEC-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 5**
F-006, F-007, F-169, F-185, F-187

**8. Tâches automatiques et emails · 10**
- Digest du lundi 8 h par activité (D37).
JOB-01, JOB-14, JOB-20, JOB-11, JOB-42, EM-10, EM-11, EM-18, EM-51

**9. Critères d’acceptation · 22**
- Un utilisateur ne voit aucun élément hors de son périmètre.
CA-003, CA-004, CA-205, CA-206, CA-311, CA-325, CA-326, CA-120, CA-234, CA-261, CA-262, CA-273, CA-274, CA-276, CA-290, CA-291, CA-292, CA-307, CA-319, CA-322, CA-323

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D36, D37, D38, D50, D76, D77

**11. Cas d’usage de référence · 3**
UC-01, UC-43, UC-50

## E-03 · Recherche globale
`mq/e-03-recherche.html`

**1. Objet de l’écran**
- Trouvez n’importe quelle société, consultant, candidat, contrat, facture ou document en tapant quelques lettres.
- La recherche est une fenêtre superposée, ouverte depuis n’importe quel écran (barre du haut ou Ctrl+K). Cette page la montre ouverte pour la revue.
- Changez de rôle : un Avant-vente ne voit ni factures ni contrats, un Salarié ne voit que ses propres documents.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- resultats Résultats pour « mor » affiché
- recents Ouverture : recherches récentes
- contrat Recherche par numéro « CM-2026 »
- aucun Aucun résultat
- chargement-res Résultats en cours de chargement
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-SEC-02, RG-SEC-05

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-005

**9. Critères d’acceptation · 5**
CA-003, CA-004, CA-234, CA-270, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-04 · Centre d’alertes
`mq/e-04-alertes.html`

**1. Objet de l’écran**
- Le centre d’alertes réunit tout ce qui sort de la normale dans votre périmètre : un plafond atteint, une pièce expirée, un besoin sans CV, un connecteur en panne…
- La liste dépend du rôle : un Commercial ne voit que les alertes de ses comptes et missions, un Salarié les siennes.
- Les boutons « Prendre en charge » et « Résoudre » fonctionnent (avec « Annuler » pendant 5 secondes).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- nominal Alertes du périmètre affiché
- canaux Mes canaux de notification ouverts
- filtre-vide Filtres sans résultat
- vide Aucune alerte
- v2-validations V2 · Validations : remise, marge plancher, congés
- v2-ext V2 · Signal d’achat et affaire dormante
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-ACT-04, RG-COUT-12, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Compteurs par gravité — Alertes non résolues du périmètre, par gravité. Clic = filtre. Gravité toujours doublée d’une icône et d’un libellé. — F-006
- Filtres — Statut (ouvertes, escaladées, prises en charge, résolues — cycle de vie section 4), domaine, recherche texte. Les filtres sont mémorisés pour l’utilisateur.
- Alerte et action en un clic — Titre, explication en clair, domaine, ancienneté. Le bouton principal ouvre directement l’écran et l’objet qui permettent de lever l’alerte. — F-006
- Escalade automatique — Une alerte non prise en charge dans son délai passe « Escaladée » et part au niveau suivant (manager opérationnel, puis Responsable de BU, puis Administrateurs) sur le canal choisi par chacun. — JOB-20, CA-205
- Prendre en charge — Affiche le nom de la personne qui traite et arrête l’escalade. Réversible pendant 5 secondes. — F-006
- Résoudre — Clôt l’alerte. Une alerte dont la cause disparaît (pièce déposée, plafond levé) se résout automatiquement au passage de la tâche correspondante. — F-006
- Canaux choisis par l’utilisateur — Dans Pulsar, email, ou digest. Pas de notification mobile push (pas d’application installable). Les alertes critiques restent toujours visibles dans Pulsar. — F-006, JOB-18
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-006, F-031, F-176

**8. Tâches automatiques et emails · 6**
JOB-18, JOB-20, JOB-06, JOB-41, EM-08, EM-31

**9. Critères d’acceptation · 8**
CA-003, CA-004, CA-205, CA-020, CA-021, CA-234, CA-269, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-05 · Assistant IA
`mq/e-05-assistant.html`

**1. Objet de l’écran**
- L’assistant répond à vos questions sur Pulsar et sur les données de votre périmètre, cite ses sources et prépare des actions que vous validez vous-même.
- Fonction du lot de développement 3, maquettée dès maintenant car le bouton est présent dans la barre du haut de tous les écrans.
- Changez de rôle : les questions et réponses s’adaptent (ADV, Commercial, Direction, Manager, Salarié, Avant-vente).
- État « refus » : l’assistant applique exactement les droits de l’utilisateur (critère CA-004).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- accueil Ouverture : suggestions affiché
- donnees Question sur les données
- action Action préparée à valider
- usage Question sur l’usage
- refus Donnée hors périmètre (refus)
- reflexion Réponse en cours
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-SEC-02, RG-SEC-05

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-011

**9. Critères d’acceptation · 5**
CA-003, CA-004, CA-234, CA-270, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-10 · Sociétés
`mq/e-10-comptes.html`

**1. Objet de l’écran**
- Tous les clients et prospects de votre périmètre, avec leur poids dans le CA et leur niveau de risque.
- Le périmètre change selon le rôle : un Commercial ne voit que ses comptes, un Responsable de BU ceux de sa BU, la direction tout (RG-SEC-02).
- Avant-vente : aucun montant affiché (RG-SEC-05).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Delivery ESN, Avant-vente ESN, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- nominal Toutes mes sociétés affiché
- clients Filtre : clients
- prospects Filtre : prospects
- aconfirmer Filtre : à confirmer (créées depuis les listes d’appels)
- vide Aucune société
- v2-activite V2 · Sociétés par activité
- v2-cibles V2 · Sociétés cibles (DD)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Sociétés, contacts, affaires, RDV — Base Pulsar (CRM) — Saisie utilisateur, extension Chrome, Aircall, leads entrants
- Emails et RDV — Google Workspace (Gmail, Agenda) — Autorisation globale du domaine (D21)
- Comptes rendus de RDV — Read AI — Propositions validées par l’utilisateur (D25)

**5. Règles métier**
RG-COUT-05, RG-CRM-01, RG-CRM-04, RG-FAC-06, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Colonne Missions — Nombre de missions actives, centré et en gras ; la flèche ouvre Commercial ESN (pipeline en liste) filtré sur ce client, avec accès direct à ses besoins. — D240
- Tableau des sociétés — Colonnes : nom, type, propriétaire, BU, CA 12 mois, missions actives, encours, note de risque. Tri, filtres, recherche, export Excel, ligne cliquable vers la fiche. — F-120
- Note de risque client — 0 à 100 : combinaison paramétrable du retard moyen, de l’encours échu, de la concentration dans le CA et des incidents. — RG-FAC-06
- CA 12 mois — Somme des factures des 12 derniers mois lues dans Pennylane, hors frais refacturés. — RG-COUT-05
- Création d’une société — Contrôle de doublon sur le nom et le domaine email ; le domaine sert à rattacher automatiquement les RDV et emails. — RG-CRM-01, RG-CRM-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-120

**8. Tâches automatiques et emails · 1**
JOB-14

**9. Critères d’acceptation · 7**
CA-003, CA-004, CA-234, CA-238, CA-252, CA-279, CA-307

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D240

## E-10C · Créer une société
`mq/e-10c-creer-compte.html`

**1. Objet de l’écran**
- Créer une société.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Delivery ESN, Avant-vente ESN, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- saisie Saisie affiché
- doublon Doublon détecté
- client Société cliente (facturation)
- etranger Société hors France
- v2-categorie V2 · Catégorie Solution / ESN
- v2-doublon V2 · Client existant dans l’autre activité
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Société — API Sirene (INSEE) — D402

**5. Règles métier**
- Liaison INSEE obligatoire sauf société étrangère (D402).
- Contrôle de doublon (raison sociale, SIREN, domaine).
RG-CRM-01

**6. Actions et effets**
- Rechercher (INSEE) — Nom, SIREN, SIRET ou TVA
- Créer la société
- Éléments de l’écran (annotations)
- Société hors France — Case à cocher : remplace le SIREN par le pays et le numéro d’identification de la société (obligatoires). Seul cas où une société peut être enregistrée sans lien avec la base INSEE. — D187
- Base INSEE — Même composant que partout ailleurs : interrupteur « Liée à la base INSEE », recherche Sirene (nom, SIREN, SIRET, TVA), contrôle « déjà dans le CRM » ; création impossible sans liaison INSEE, sauf société étrangère. — D187
- Identification — Raison sociale obligatoire et unique ; le domaine email rattache automatiquement les RDV et les emails ; le SIREN complète les données légales. — F-120, RG-CRM-01
- Contrôle de doublon — Pulsar compare raison sociale, SIREN et domaine email aux comptes existants avant l’enregistrement. — RG-CRM-01
- Facturation — Obligatoire avant la première facture d’un client : adresse, conditions de paiement, destinataires des factures. — F-120
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-120

**8. Tâches automatiques et emails · 1**
JOB-14

**9. Critères d’acceptation · 1**
CA-238

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D187, D402

## E-11 · Fiche société
`mq/e-11-fiche-compte.html`

**1. Objet de l’écran**
- Fiche société.
- Gabarit de fiche commun : en-tête (nom, statut, 3 à 5 indicateurs, actions à droite) puis onglets.
- Avant-vente : onglets financiers masqués, aucun montant (RG-SEC-05).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Delivery ESN, Avant-vente ESN, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 12**
- synthese Synthèse affiché
- contacts Contacts
- esn ESN
- solution Solution
- factures Factures et encaissements
- documents Documents
- emails Emails
- activite Activité
- organigramme Organigramme
- envoi Envoyer les documents réglementaires
- v2-onglets V2 · Onglets Solution et ESN
- v2-sol V2 · Vue Commercial Solution (cloisonnée)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Besoins, entretiens, contrats ESN — Pulsar — D403
- Appels d’offres, chiffrages — Pulsar — D403

**5. Règles métier**
- SIREN affiché en entier (D396).
RG-COUT-06, RG-FAC-05, RG-FAC-06, RG-MAIL-01, RG-MAIL-02, RG-SEC-02, RG-SEC-05

**6. Actions et effets**
- Éléments de l’écran (annotations)
- En-tête de fiche — Nom, badge de statut, indicateurs clés avec icône i, actions principales à droite. Une seule action primaire. — F-120
- Note de risque et DSO — DSO réel = moyenne pondérée par le montant des jours entre émission et encaissement sur 12 mois glissants. Note de risque 0-100. — RG-FAC-05, RG-FAC-06, F-086
- Marge de la société — Marge = CA − coût − tiers − frais, coût PayFit définitif ; vues par consultant, mission, client. — RG-COUT-06, F-101
- Envoyer les documents réglementaires — Kbis, attestations URSSAF et fiscale, RC Pro : version en vigueur jointe automatiquement ; expéditeur contact-pulsar@celaneo.com, initiateur en copie et en réponse ; envoi tracé au journal des emails. — RG-MAIL-02, E-56, F-147
- Journal des emails de la fiche — Emails envoyés par Pulsar et emails capturés depuis Gmail avec les contacts connus. — F-147, F-124
- Organigramme client — Contacts du client positionnés par rattachement, avec rôle dans la décision. — F-120
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 6**
F-086, F-101, F-120, F-124, F-147, F-177

**8. Tâches automatiques et emails · 1**
JOB-35

**9. Critères d’acceptation · 12**
CA-003, CA-004, CA-124, CA-150, CA-151, CA-231, CA-234, CA-238, CA-241, CA-270, CA-284, CA-307

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D396, D403

## E-12 · Fiche contact
`mq/e-12-fiche-contact.html`

**1. Objet de l’écran**
- Fiche d’un contact : coordonnées, enrichissement, Lemlist, historique des appels, vue complète.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Delivery ESN, Avant-vente ESN, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 10**
- nominal Fiche contact affiché
- campagne Ajouter à une campagne Lemlist
- doublon Doublon détecté
- v2-enrichir V2 · Enrichir (Lusha) et Lemlist
- v2-email V2 · Écrire depuis un modèle
- v2-lemlist-sortie V2 · Sortie automatique de Lemlist
- v2-lemlist-envoi V2 · Envoyer dans une campagne Lemlist (API)
- v2-lemlist-trace V2 · Envoi Lemlist tracé
- v2-aircall V2 · Appels Aircall du contact
- v2-360 V2 · Vue complète : appels, notes, affaires
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Coordonnées — Base Pulsar ; enrichissement Lusha (source tracée) — D28, D47
- Campagnes Lemlist — API Lemlist (lecture des campagnes, inscription) — D95
- Appels — Aircall (reconnus par le numéro de téléphone) — D91
- Notes de prospection — Mode appels (E-119) — D96
- Affaires — Base Pulsar (affaires liées au contact) — D97

**5. Règles métier**
- Ouverte depuis CRM › Contacts (œil) : même page que le détail prospect des listes d’appels (D140) : bandeau d’indicateurs (D141), Prospect, Société, Affaires signées et Besoins ouverts si présents, Appels Aircall en accordéon (D138, D139) ; fil d’Ariane Accueil › CRM › Contacts › nom ; un contact hors liste d’appels l’indique.
- Envoi dans une campagne : campagnes « en pause » et campagne où le contact est déjà inscrit non sélectionnables.
- Chaque envoi est tracé : date, heure, utilisateur connecté, nom de la campagne.
- Sortie automatique de Lemlist dès qu’un RDV est pris ou qu’une affaire est créée et validée (D26).
- Qualification : Prospect, En cours, Client (automatique à la première affaire signée).
RG-CRM-01

**6. Actions et effets**
- Envoyer dans une campagne — Appel API Lemlist (ajout du contact à la campagne), écriture de la trace, calque de confirmation
- Compte rendu — Ouvre l’appel dans E-128
- Écouter dans Aircall — Ouvre l’enregistrement dans Aircall (nouvel onglet, lien fourni par l’API)
- Enrichir — Appel Lusha, source et date enregistrées
- Éléments de l’écran (annotations)
- Historique des postes — Une seule fiche par personne. « Changement de poste » : nouvelle société (CRM ou INSEE), nouvelle fonction, date ; le poste précédent passe dans l’historique (fonction, société, période). Appels, ConfCall, emails et notes suivent la personne, pas la société ; sur la fiche de l’ancienne société, le contact apparaît comme « ancien contact ». — D278
- Onglet Emails — Emails échangés avec l’adresse du contact, captés toutes les heures dans les boîtes Gmail connectées (JOB-16), du plus récent au plus ancien, avec destinataires, boîte qui l’a capté, contenu complet et pièces jointes. Même onglet sur la fiche prospect. — F-189, D237
- Identité et rôle — Fonction, société, rôle dans la décision ; email unique, domaine rattaché au compte. — F-120
- Statut Lemlist — Synchronisation bidirectionnelle : séquence, ouvertures, réponses (classement automatique). — F-125, JOB-32
- Historique — RDV (Google Agenda), emails capturés (Gmail), affaires et notes, du plus récent au plus ancien. — F-124, JOB-14, JOB-16
- Dédoublonnage — Email ou nom + société identiques : fusion proposée, jamais automatique. — F-120, JOB-28
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-120, F-124, F-125

**8. Tâches automatiques et emails · 5**
- Synchronisation des statuts Lemlist (ouvertures, réponses) par l’API.
JOB-14, JOB-16, JOB-28, JOB-32

**9. Critères d’acceptation · 5**
- Un contact désinscrit ne peut pas être envoyé dans une campagne.
- La trace d’envoi est visible dans l’historique Lemlist du contact.
CA-238, CA-241, CA-242

**10. Décisions de cadrage · 16**
D3, D4, D7, D24, D26, D28, D50, D76, D77, D91, D95, D97, D146, D164, D237, D278

## E-12C · Créer un contact
`mq/e-12c-creer-contact.html`

**1. Objet de l’écran**
- Créer ou modifier un contact.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Delivery ESN, Avant-vente ESN, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- saisie Saisie affiché
- doublon Email déjà utilisé (création bloquée)
- doublon-tel Téléphone déjà utilisé (création bloquée)
- edition Modifier un contact
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contact — Saisie : prénom, nom, fonction, email (unique), téléphone, LinkedIn — F-121
- Société — Saisie libre, société du CRM (autocomplétion) ou API Sirene (INSEE) — D131

**5. Règles métier**
- Champ « Société » (remplace « Compte ») : interrupteur « Liée à la base INSEE » ; désactivé = saisie libre avec autocomplétion sur les sociétés du CRM ; activé = recherche API Sirene dépliée dans le formulaire (nom, SIREN, SIRET, TVA), « Lier cette société » ; société absente du CRM créée automatiquement (D131).
- Même formulaire en création et en modification (titre « Modifier le contact », bouton « Enregistrer »).
- Email unique dans Pulsar : doublon signalé avec lien vers la fiche existante.
RG-CRM-01, RG-SEC-02

**6. Actions et effets**
- Créer le contact / Enregistrer — Contact enregistré et rattaché à la société
- Éléments de l’écran (annotations)
- Contact — Une seule fiche par personne, rattachée à sa société actuelle (l’historique des postes est conservé sur la fiche). — F-121, RG-CRM-01, D278
- Email et téléphone uniques — Dès que l’email (adresse complète) ou le téléphone (10 chiffres) saisi correspond à une personne existante, contact OU candidat, une pop-in s’ouvre aussitôt : « Cet email / ce numéro est déjà utilisé », nom de la personne et lien « Ouvrir la fiche de … ». La création est bloquée (bouton masqué) tant que la saisie n’est pas corrigée. Un numéro de standard est enregistré sur une seule personne de la société. — D278, RG-CRM-01
- Prospection et RGPD — Base légale (intérêt légitime B2B), information à la première sollicitation, opposition respectée par Lemlist. — RG-SEC-02
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-121

**8. Tâches automatiques et emails · 1**
JOB-14

**9. Critères d’acceptation · 6**
- Un contact est rattaché à une seule société.
CA-003, CA-004, CA-234, CA-239, CA-307

**10. Décisions de cadrage · 18**
D3, D4, D7, D24, D50, D76, D77, D131, D146, D164, D179, D180, D181, D187, D190, D191, D192, D278

## E-13 · Pipeline ESN
`mq/e-13-pipeline.html`

**1. Objet de l’écran**
- Pipeline des affaires : ESN (étapes v02) ou Solution (étapes D11) selon l’interrupteur.
- Pipeline ESN (régie) uniquement : étapes du cahier des charges §6.2. Le pipeline Solution (forfait, §5.1) est un autre écran, sous Commercial Solution ; aucune donnée ni étape Solution ici.
- Une affaire ESN change d’étape automatiquement selon son meilleur positionnement (RG-CRM-06).
- Vue équipe : réservée au Responsable de BU (sa BU) et au Directeur du développement (toutes BU).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Avant-vente ESN, Delivery ESN, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- kanban Pipeline ESN · kanban affiché
- liste Pipeline ESN · liste
- equipe Pipeline ESN · vue équipe (BU, DD)
- deplacement Besoin passé en Entretien client (étape déduite)
- nouveau-besoin Nouvelle entrée « Besoin reçu » créée depuis la prospection
- sol-kanban Pipeline Solution · kanban (frise)
- sol-liste Pipeline Solution · liste
- sol-equipe Pipeline Solution · vue équipe
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Affaires — Base Pulsar — Filtrées par activité et par propriétaire
- Probabilités — Paramétrage (une table par activité) — RG-CRM-06, D11

**5. Règles métier**
- Profil mono-activité : son activité seulement. Commercial : ses affaires ; DD et direction : toutes.
- Passage Solution à « Proposition » bloqué sans douleur documentée.
- Perdu : motif obligatoire.
- Pipe à date : reconstitution du pipeline à une date passée (D38).
RG-BU-01, RG-CRM-02, RG-CRM-05, RG-CRM-06, RG-VAR-02

**6. Actions et effets**
- Glisser une carte — Change l’étape (contrôles de sortie appliqués)
- Ouvrir une carte — Fiche affaire E-14
- Éléments de l’écran (annotations)
- Montants de la colonne — Potentiel : somme des montants des besoins affichés dans la colonne. Pondéré : potentiel × probabilité de l’étape. Icône i avec calque d’explication sur chacun. — D309
- Filtre BU — Liste enrichie : pour chaque BU, icône, description, nombre de besoins affichés dans le pipeline et montant potentiel ; « Toutes les BU » pour la vue consolidée. Filtre les colonnes, les totaux et la liste. — D311
- Totaux du pipeline — À droite des vues Kanban / Liste / Équipe : pipeline potentiel (somme de tous les montants affichés, toutes étapes) et pipeline pondéré (somme des montants × probabilité de leur étape). Icône i avec calque. Remplacent les indicateurs du haut (supprimés). — D309
- Colonne d’étape — Une colonne par étape du Pipeline ESN, dans l’ordre paramétré (E-151) : étiquette colorée, nombre de cartes, probabilité, montants potentiel et pondéré, puis les cartes. — D305
- Retrait automatique — Contrat signé et Perdu : les éléments présents depuis plus de 60 jours (paramétrable) ne sont plus affichés ; le nombre d’éléments masqués est indiqué. — D305
- Colonne d’étape — Une colonne par étape du Pipeline Solution, dans l’ordre paramétré (E-152). — D305
- Retrait automatique — Signé et Perdu : éléments de plus de 60 jours masqués (paramétrable). — D305
- Menu : entrée de contexte — Depuis une carte, la page de détail (affaire, besoin, projet) garde allumée l’entrée Pipeline ESN ou Pipeline Solution, rubrique ouverte, avec un chevron « › » ; fil d’Ariane Commercial ESN › Pipeline ESN › … ou Commercial Solution › Pipeline Solution › …. — D284
- Pipeline Solution · vue Kanban (frise) — (États Pipeline Solution.) Vues Kanban, Liste, Équipe comme le pipeline ESN. Frise numérotée 1 à 8 (RDV obtenu, Découverte, Atelier / cadrage, Proposition envoyée, Négociation, Accord verbal, Signé, Perdu) : titre centré sous le numéro, petit rond avec le nombre de cartes, pastille Urgent ; calque au survol (probabilité, cartes, urgentes, montant estimé, critère de sortie). Un clic affiche dessous les cartes de l’étape. — D281, D283, CDC §5.1
- Carte d’affaire Solution — Titre cliquable suivi de l’étiquette Urgent (liseré corail) ; dans l’angle en haut à droite, bouton rond à grande flèche qui ouvre l’affaire (« Voir l’affaire » en infobulle) ; société (lien vers la fiche société, seul le nom se souligne, flèche, calque), contact (lien vers la fiche contact), date d’entrée dans l’étape et nombre de jours, estimation tarifaire (récurrent au survol), offre, commercial ou « Commercial à affecter », prochaine action. La carte elle-même n’est pas un lien. Tri : urgentes d’abord, puis les plus anciennes dans l’étape. — D281
- Commercial à affecter — Une affaire sans commercial (par exemple un RDV pris par un SDR) affiche « Commercial à affecter » à la place du porteur. — D281
- Pipeline ESN pondéré — Σ (montant × probabilité de l’étape) des besoins ESN ouverts ; contrats signés et perdus exclus. Montant = TJM × jours prévus. — CDC §6.2, RG-CRM-06
- Vue Kanban · frise des étapes — Même présentation que le pipeline Solution : frise numérotée (1 à 7 : Besoin reçu, Besoin qualifié, Candidat présenté, Entretien client, Retenu, Contrat signé, Perdu), titre de l’étape avec un petit rond indiquant le nombre de cartes, pastille Urgent avec leur nombre. Au survol, calque : probabilité, nombre de cartes et d’urgentes, montant estimé, critère de sortie. Un clic affiche dessous les cartes de l’étape. — D283, CDC §6.2
- Cartes besoin ESN — Carte : titre du besoin cliquable suivi de l’étiquette Urgent ; dans l’angle en haut à droite, bouton rond à grande flèche vers la fiche besoin (« Voir le besoin » en infobulle) ; société (lien vers la fiche société, souligné et flèche au survol, calque), contact (lien vers la fiche contact), date d’entrée dans l’étape, meilleur candidat et TJM, montant, n° de besoin, porteur ou « à affecter », chrono 48 h, prochaine action. Seuls les liens se soulignent au survol, pas la carte. — CDC §6.2, RG-CRM-05
- Critères de sortie — Affichés dans le calque de chaque étape de la frise. Besoin reçu → besoin saisi avec date limite ; Besoin qualifié → TJM, démarrage, décideur et concurrence connus ; Candidat présenté → CV envoyé, horodaté ; Entretien client → date d’entretien fixée ; Retenu → go client écrit ; Contrat signé → bon de commande ou contrat dans Drive, création de la mission ; Perdu → motif obligatoire (prix, profil, délai, besoin annulé, concurrent). — CDC §6.2
- 48 h pour présenter un candidat — Un besoin reçu doit avoir un candidat présenté en moins de 48 h ouvrées : au-delà, pastille rouge sur la carte et alerte au BM ESN. — CDC §6, RG-CRM-02
- Entrée depuis la prospection — Quand l’issue d’un appel (« Joint · intéressé » ou « Joint · pas maintenant ») qualifie le prospect « En cours » avec l’activité ESN ou Solution et ESN, le prospect est obligatoirement ajouté au CRM et une entrée « Besoin reçu » est créée ici pour cette société et ce contact (pastille « Depuis la prospection »). — D280
- Affaire sans activité — Sans activité depuis 60 jours : clôture proposée. — RG-CRM-05
- Vue équipe — Pipeline ESN par commercial de la BU (BU) ou de toutes les BU (DD), à la date ; attribution partagée en quote-parts. — F-121, RG-VAR-02, RG-BU-01
- Étape déduite — L’étape suit le meilleur positionnement : candidat présenté → Candidat présenté ; entretien → Entretien client ; retenu → Retenu ; contrat signé → Contrat signé (création de la mission). — RG-CRM-06, CDC §6.2
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-121, F-182

**8. Tâches automatiques et emails · 3**
- Affaires dormantes : Solution 14 j, ESN 5 j ; fantômes à 60 j (D38).
JOB-25, EM-29

**9. Critères d’acceptation · 5**
- Le pondéré = montant × probabilité de l’étape.
CA-239, CA-277, CA-296, CA-308

**10. Décisions de cadrage · 16**
D3, D4, D7, D11, D24, D38, D50, D76, D77, D280, D281, D283, D284, D305, D309, D311

## E-14 · Fiche affaire
`mq/e-14-fiche-affaire.html`

**1. Objet de l’écran**
- Fiche affaire. Régie (ESN) : besoin, positionnements, proposition, IA de matching. Solution : découverte, jalons, Read AI, signature.
- Avant-vente : fiche visible et modifiable s’il est contributeur, sans aucun TJM, marge ni prime (CA-270).
- À la signature : contrat de mission créé en brouillon pré-rempli, tâche ADV (UC-09) et animation de félicitations.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Avant-vente ESN, Delivery ESN, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 22**
- details Détails affiché
- positionnements Positionnements
- double Double présentation bloquée
- proposition Proposition
- rdv RDV et comptes rendus
- emails Emails
- documents Documents
- signee Affaire signée
- perdue Passer en perdue
- ia-cv IA · analyser un CV
- ia-cv-res IA · résultat du matching
- ia-cv-ok IA · candidat intégré, DC CELANEO
- ia-top10 IA · rechercher les bons candidats
- prop-gen Générer la proposition
- sol-affaire V2 · Affaire Solution
- sol-bloque V2 · Passage à Proposition bloqué
- sol-jalons V2 · Jalons de facturation
- sol-signee V2 · Signée : passation et projet
- sol-readai V2 · Compte rendu Read AI
- esn-plancher V2 · ESN : marge sous le plancher
- esn-type V2 · Changer le type (DD)
- sol-perdue V2 · Affaire Solution perdue
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Descriptif du besoin — Saisie (éditeur de texte riche) ; pièces jointes stockées dans Pulsar — D20
- Candidats — Sourcing Pulsar — D99
- Analyse de CV — API Claude (clé dans Paramètres › Connecteurs) — D98
- Dossier de compétences — Généré au modèle CELANEO (E-94) — D98, D100
- Compte rendu Read AI — Read AI — D101
- Signature — Zoho Sign — D30, D58

**5. Règles métier**
- IA : indice d’adéquation 0 à 10, ce qui correspond, ce qui manque ; « Quitter » n’enregistre rien et ne conserve pas le CV ; « Ça m’intéresse » crée le candidat s’il est absent et génère son dossier de compétences.
- Recherche : les 10 meilleurs candidats, critères compétences, séniorité, localisation, disponibilité, prétentions.
- Proposition : PDF du dossier, objet et corps d’email en trois parties (forces, réponse aux exigences, profil) ; brouillon Gmail créé avec le PDF joint.
- Double présentation d’un même candidat sur un même besoin bloquée.
- Marge sous le plancher (ESN) : validation du DD avant envoi (D44). Aucune marge côté Solution (D18).
- Onglet Read AI Solution : compte rendu rédigé, sans cases à cocher (D101).
RG-CRM-03, RG-CRM-05, RG-CRM-06, RG-SEC-05, RG-VAR-02, RG-VAR-04, RG-VAR-14, RG-VAR-16

**6. Actions et effets**
- Analyser un CV — Envoi du CV et du besoin à l’API Claude, affichage du résultat
- Rechercher les bons candidats — Requête IA sur les candidats, top 10
- Générer la proposition — Génération du PDF et du texte d’email
- Créer le brouillon dans Gmail — API Gmail, email rattaché à l’affaire
- Marquer comme signée — Contrat de mission créé en brouillon, tâche ADV
- Éléments de l’écran (annotations)
- Étape de l’affaire — Stepper des 6 étapes avec probabilité. En régie, l’étape est déduite du meilleur positionnement. — RG-CRM-06
- En-tête affaire — Étape, montant pondéré, marge prévisionnelle, prochaine action, apporteur, client final, catégorie de forecast. — F-121, F-182
- Attribution — Quote-parts dont la somme vaut 100 %, fixées à la création, modifiables par le Directeur du développement seulement, avec historique. — RG-VAR-02, RG-VAR-16
- Positionnements — Proposé → Candidat présenté → Entretien client → Retenu → Contrat signé ; Perdu à toute étape. Un couple besoin + candidat est unique. — RG-CRM-03
- Proposition commerciale régie — Générée depuis le modèle, signée électroniquement. Contrôle de la marge prévisionnelle vs la « marge minimum par mission » du plan de commission (une mission sous ce seuil ne génère aucune commission). — F-129, RG-VAR-14
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Affaire signée — Crée le contrat de mission en brouillon pré-rempli (client, ressource, TJM, dates, commercial, attribution), rattaché au contrat cadre ; tâche et notification à l’ADV ; prime à la signature acquise. — UC-09, RG-VAR-04
- Affaire perdue — Motif de perte obligatoire (liste paramétrable). — F-121
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 7**
F-121, F-123, F-124, F-129, F-131, F-177, F-182

**9. Critères d’acceptation · 15**
- Les montants sont masqués pour un Avant-vente seul.
- Le texte proposé est modifiable avant envoi ; rien n’est envoyé sans clic.
CA-239, CA-240, CA-241, CA-243, CA-246, CA-248, CA-270, CA-277, CA-294, CA-295, CA-308, CA-320, CA-321

**10. Décisions de cadrage · 15**
D3, D4, D7, D18, D24, D25, D30, D44, D50, D76, D77, D98, D99, D100, D101

## E-14C · Créer une affaire
`mq/e-14c-creer-affaire.html`

**1. Objet de l’écran**
- Ouvrir une opportunité dans le pipeline, avec son origine, sa valeur et sa date de démarrage.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Avant-vente ESN, Delivery ESN, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- saisie Saisie (depuis le pipeline) affiché
- besoin Depuis un besoin client
- marge Marge sous le minimum
- v2-type V2 · Type de l’affaire selon l’activité
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CRM-03, RG-VAR-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Origine figée — L’origine (RDV SDR, partenaire, besoin, société existante…) est figée à la création : elle détermine les commissions SDR et partenaires. — RG-CRM-03
- Valeur et forecast — Montant HT, marge visée, date de démarrage : alimentent le pipeline pondéré et le forecast. — F-122
- Marge minimum — Sous la marge minimum du plan de variable en vigueur, l’affaire n’est pas commissionnée : alerte dès la saisie. — RG-VAR-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-122

**9. Critères d’acceptation · 3**
CA-071, CA-233, CA-243

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-15 · RDV à qualifier
`mq/e-15-rdv.html`

**1. Objet de l’écran**
- Les RDV commerciaux détectés dans les agendas, à qualifier puis à valider, pour suivre leur devenir jusqu’à la signature.
- Les 6 critères de la fiche de qualification sont paramétrables ; les libellés affichés sont une proposition à valider.
- Brief et mise à jour après RDV : écrans prioritaires sur mobile (commercial, BU).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- liste RDV importés affiché
- fiche Fiche de qualification (SDR)
- valider Validation par le DD ou un BU
- brief Brief de RDV (mobile)
- apres Mise à jour rapide après le RDV
- v2-type V2 · RDV typé Solution / ESN et écrit dans l’agenda
- v2-valider-sol V2 · Validation d’un RDV Solution (DD)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Sociétés, contacts, affaires, RDV — Base Pulsar (CRM) — Saisie utilisateur, extension Chrome, Aircall, leads entrants
- Emails et RDV — Google Workspace (Gmail, Agenda) — Autorisation globale du domaine (D21)
- Comptes rendus de RDV — Read AI — Propositions validées par l’utilisateur (D25)

**5. Règles métier**
RG-CRM-01, RG-VAR-13

**6. Actions et effets**
- Éléments de l’écran (annotations)
- RDV importés de Google Agenda — Tout événement avec au moins un invité externe est proposé ; la société est reconnue par le domaine de l’email ; les événements privés ne sont jamais importés. Prise horodatée. — RG-CRM-01, JOB-14
- Délais 48 h / 5 jours — Fiche saisie dans les 48 h de la prise ; validation « qualifié » par le DD ou un Responsable de BU dans les 5 jours ouvrés suivant la tenue (rappel EM-28 à J+3). Conditions d’éligibilité à la prime SDR. — RG-VAR-13, JOB-24, EM-28
- Fiche de qualification — 6 critères paramétrables, saisis par le SDR. Le compte rendu Read AI est rattaché après le RDV. — F-122
- Validation directeur — Qualifié / non qualifié avec motif. Seul un RDV qualifié ouvre droit à la prime SDR si l’affaire est signée dans les 12 mois. — RG-VAR-13
- Brief de RDV — Historique de la société, contacts, affaires, dernières factures et points d’attention, sur une page lisible sur téléphone. — F-122
- Mise à jour après RDV — En 3 champs : issue, prochaine étape, créer l’affaire (origine figée sur le RDV). — F-122, RG-VAR-13
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-122

**8. Tâches automatiques et emails · 3**
JOB-14, JOB-24, EM-28

**9. Critères d’acceptation · 3**
CA-080, CA-281, CA-324

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 2**
UC-26, UC-36

## E-16 · Besoins ESN
`mq/e-16-besoins.html`

**1. Objet de l’écran**
- Les demandes de profils des clients, avec le chrono de 48 h pour présenter un premier CV.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- tous Tous les besoins affiché
- ouverts Besoins ouverts (hors signés et perdus)
- vide Aucun besoin ouvert
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Candidats, besoins, positionnements — Base Pulsar — Saisie, Aircall (appels sourcing), IA de matching (D98)
- CV et dossiers de compétences — Stockage Pulsar — Modèle CELANEO (Paramètres › Modèles)

**5. Règles métier**
RG-CRM-02, RG-CRM-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Colonne Reçu le — Date de réception du besoin avec le mois abrégé et l’année (ex. 6 nov. 2026), et dessous, en petit, l’heure de réception (ex. 9 h 10), qui fait démarrer le chrono des 48 h. — D286
- Délai écoulé — Heures ouvrées (9 h-18 h, jours ouvrés) entre la réception et le premier positionnement « candidat présenté » ; rouge au-delà de 48 h. Vérifié toutes les heures ouvrées. — RG-CRM-02, JOB-25
- Liste des besoins — Colonnes : besoin (tag « À préparer » en première ligne si un candidat positionné doit être préparé à son entretien, intitulé, référence, lieu), client (société et contact, liens), étape du pipeline (Besoin reçu, Besoin qualifié, Candidat présenté, Entretien client, Retenu, Contrat signé, Perdu), reçu le, délai, nombre de candidats positionnés (en gras, centré, lien vers l’onglet Candidats de la fiche besoin), équipe. (Delivery, commercial). Pas de bouton Exporter. Clic : fiche besoin. — F-126, D293
- TJM visé — TJM visé du besoin (fourchette possible), HT par jour. Visible seulement par les rôles qui voient les montants. — D300
- Montant pondéré — Montant × probabilité de l’étape (Besoin reçu 5 %, Besoin qualifié 15 %, Candidat présenté 30 %, Entretien client 50 %, Retenu 80 %, Contrat signé 100 %, Perdu 0 %), sur le milieu de la fourchette. Sous le montant : « 30 % de 162 k€ ». Visible seulement par les rôles qui voient les montants. — D301
- Montant — TJM visé × durée (20 jours ouvrés par mois) × nombre de postes ; fourchette si le TJM est une fourchette. Sous le montant : durée en mois et nombre de jours. — D300
- Exclusivité — Petit rond discret à droite de l’intitulé quand CELANEO TECH a l’exclusivité ; calque au survol. — D318
- Filtre Exclusivité — Bouton bascule avec le nombre de besoins : n’affiche que les besoins en exclusivité. — D318
- Menu de la ligne — Icône « ⋯ » en fin de ligne : Voir le besoin (fiche), Voir le calendrier (planning filtré sur les tâches liées au besoin), Modifier le besoin (formulaire). — D328
- Recherche — Champ sur sa propre ligne, au-dessus des filtres, de largeur réduite : recherche dans l’intitulé, la référence, la description, le lieu et la note du besoin. — D293
- Filtre client — Liste avec autocomplétion : chaque ligne présente le client (initiales, nom, type, secteur, ville, contacts des besoins) et son nombre de besoins. Le filtre « Besoin » automatique est supprimé. — D293
- Filtre Reçu le — Dates de début et de fin (« Reçu du … au … »), effaçables d’un clic. — D293
- Pipeline — Filtre « Pipeline » (ex-« Étape ») : liste déroulante où chaque étape est affichée avec son étiquette colorée (point de couleur avant le libellé) et le nombre de besoins. Étiquette dans la cellule Besoin (sous « À préparer »), calque de pondération au survol, et filtre (liste déroulante) sur l’étape du Pipeline ESN. — D293, D280
- Filtre À préparer — Bouton bascule « À préparer » avec le nombre de besoins concernés : n’affiche que les besoins ayant au moins un candidat positionné à préparer à son entretien. — D293
- Tag À préparer — Préparation entretien : signale un candidat positionné qu’il faut préparer à son entretien client (préparation menée par le commercial et le Delivery ESN). Visible dans la liste des besoins (colonne Besoin, avec le nombre de candidats) et dans l’onglet Candidats de la fiche besoin. Il reste allumé tant qu’une personne ne l’a pas éteint, même après une ou plusieurs séances. — D293
- Créer un besoin — Rattaché à une société et à une affaire ; le chrono des 48 h démarre à la réception déclarée. — F-126
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-126

**8. Tâches automatiques et emails · 2**
JOB-25, EM-29

**9. Critères d’acceptation · 1**
CA-243

**10. Décisions de cadrage · 14**
D3, D4, D7, D24, D50, D76, D77, D280, D286, D293, D300, D301, D318, D328

**11. Cas d’usage de référence · 1**
UC-29

## E-16C · Créer un besoin
`mq/e-16c-creer-besoin.html`

**1. Objet de l’écran**
- Enregistrer une demande de profil d’un client (l’affaire ESN) et lancer le chrono de 48 heures.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, SDR, Delivery ESN, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- saisie Création directe (canal à choisir) affiché
- depuis-prospection Création depuis la prospection (canal tracé, verrouillé)
- edition Modifier un besoin
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CRM-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Exclusivité — Interrupteur dans l’onglet Besoin : « Nous avons l’exclusivité sur ce besoin ». Affiche le pictogramme d’exclusivité dans la liste et la fiche, et permet de filtrer la liste. — D318
- Onglets du formulaire — Mêmes onglets que la fiche du besoin, dans le même ordre : Besoin (identité et réception), Profil recherché, Tags, Certifications, Conditions, Équipe (et note), Candidats, Pipeline (en modification seulement). La saisie est conservée d’un onglet à l’autre ; rien n’est enregistré avant le bouton du bas, sauf Candidats et Pipeline, enregistrés immédiatement comme dans la fiche. Fiche et formulaire en miroir, comme pour un candidat. — D312
- Besoin — Intitulé ; société obligatoirement du CRM (autocomplétion) ; contact client obligatoirement du CRM, parmi les contacts de cette société. Pas d’affaire liée : le besoin est l’affaire ESN et suit le Pipeline ESN. — D287, CDC §6.1
- Réception et canal — Date et heure de réception (départ du chrono de 48 h). Canal d’acquisition au choix (Appel SDR, Référencement client, Salon, Réseautage, Développement d’un client existant, Autre) seulement pour un besoin créé directement. Quand le besoin vient d’un déroulé tracé (lead du site ou d’un salon → liste d’appels → appel SDR → RDV), le canal est fixé à « Appel SDR », non modifiable, et la traçabilité complète est affichée : origine du lead, liste d’appels et son origine, appel du SDR (date, issue), rendez-vous. — D287
- Tags — Mêmes catégories et même saisie que dans la création d’un candidat (niveau minimum attendu par tag). Utilisés par le matching avec la CVthèque. — D287, D222
- Certifications du besoin — Requises et appréciées, choisies dans le référentiel ; elles comptent dans le matching. — D278
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-126

**8. Tâches automatiques et emails · 2**
JOB-25, EM-29

**9. Critères d’acceptation · 1**
CA-243

**10. Décisions de cadrage · 12**
D3, D4, D7, D24, D50, D76, D77, D222, D278, D287, D312, D318

## E-17 · Fiche besoin
`mq/e-17-fiche-besoin.html`

**1. Objet de l’écran**
- Un besoin client et les meilleurs profils pour y répondre, classés automatiquement.
- Le matching mêle candidats et consultants libérables, avec leur coût réel pour vérifier la marge.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 18**
- besoin Onglet Besoin affiché
- profil Onglet Profil recherché
- tags Onglet Tags
- certifications Onglet Certifications
- conditions Onglet Conditions
- equipe Onglet Équipe
- candidats Onglet Candidats
- rdv Onglet Agenda
- contrat Onglet Contrat
- lier-contrat Lier un contrat (fenêtre)
- preparation Préparation entretien d’un candidat
- pipeline Onglet Pipeline (frise des étapes)
- ia Recherche IA (candidats proposés)
- matching Matching classé
- positionner Positionner un candidat
- double Double présentation bloquée
- dossier Envoyer un dossier de compétences
- rgpd Candidat sans consentement valide
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CRM-02, RG-CRM-03, RG-ETR-03, RG-SEC-07

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Calendrier du besoin — Icône calendrier à gauche de « Positionner » : ouvre le planning filtré sur ce besoin (filtre Besoin ESN prérempli). — D330
- Planifier un rendez-vous — Onglet Rendez-vous, après Candidats. Liste avec autocomplétion limitée aux candidats positionnés sur ce besoin (signale ceux qui ont déjà un rendez-vous) ; le choix ouvre la fenêtre du rendez-vous. — D329
- Rendez-vous — Jour, heure de début, durée prévisionnelle ; lieu (repris du lieu de la mission, modifiable) ; personne à demander à l’arrivée (par défaut le contact client de la mission, saisie libre) ; accompagné par (commerciaux et Delivery ESN) ; pièce d’identité à prévoir ; note. En modification : statut (À venir, Fait, Non fait) et compte-rendu de l’entretien. — D329
- Rendez-vous planifiés — Une carte par rendez-vous, du plus récent au plus ancien : candidat, statut, quand, lieu, personne à demander, pièce d’identité, accompagnant, note, compte-rendu. Modifier à tout moment ; supprimer avec confirmation. Le prochain rendez-vous à venir alimente l’indication « Entretien … » à côté du tag À préparer. — D329
- Lieu de la mission — Bloc de l’onglet Besoin : adresse, complément, code postal et ville. Repris par défaut dans les rendez-vous. — D329
- Contrat lié — Depuis le besoin, on lie le contrat (ordre de mission) signé : pop-in avec autocomplétion sur les contrats, ceux de la société en premier. Seul lien possible depuis un besoin. — D287
- TJM min, max et visé — Trois champs HT par jour ; le TJM visé est obligatoire et sert à tous les calculs (montant, pondéré, pipeline, forecast). Indicateurs du haut dans cet ordre : Reçu le (jour et mois, année en petit, sans l’heure), TJM visé, Durée, Montant de la mission (TJM visé × durée × postes), Positionnements. — D322
- Montant de la mission — Simulation avec le TJM min, le TJM visé (mis en avant) et le TJM max ; recalculée en direct dans le formulaire. — D322
- Exclusivité — Petit pictogramme rond à droite du titre quand CELANEO TECH a l’exclusivité ; calque au survol (seul prestataire consulté, accordée par qui et quand). — D318
- Recherche IA — Bouton du bloc Candidats positionnés : fenêtre avec une animation pendant l’analyse, puis 15 candidats au plus, classés par pertinence (score, raisons, disponibilité). Case à cocher par candidat et « Tout sélectionner » ; « Positionner la sélection » les ajoute directement aux candidats positionnés. Remplace le bloc « Matching classé ». — D318
- Positionner un candidat — Liste avec autocomplétion (nom, métier, ville) : chaque ligne montre l’avatar, le nom, le métier, l’expérience, la ville, la disponibilité et le TJM. Un clic sur un candidat l’ajoute aussitôt au tableau (plus de bouton « Positionner ») ; double présentation bloquée. — D318
- Onglet Réception — Date et heure de réception, chrono 48 h, canal d’acquisition ; pour un besoin issu de la prospection, canal « Appel SDR » verrouillé et traçabilité complète (lead, liste d’appels, appel SDR, rendez-vous). — D287
- Modifier — « Modifier » (en-tête et sur chaque bloc) ouvre le formulaire du besoin sur le même onglet, comme pour un candidat (fiche et formulaire en miroir). — D312
- Onglet Pipeline — Dernier onglet de la fiche besoin. Frise verticale de toutes les étapes du Pipeline ESN (Besoin reçu → Contrat signé, plus Perdu le cas échéant). Pour chaque étape atteinte : qui a fait passer le besoin à cette étape, date et heure ; les éléments survenus pendant l’étape (réception et canal, candidats positionnés et présentés, séances de préparation, contrat lié) ; les notes de l’équipe. Étapes non atteintes en grisé. — D294
- Voir / masquer les notes — Chevron sur chaque étape atteinte, avec le nombre de notes : affiche ou masque les notes et le champ d’ajout. Par défaut, seule l’étape actuelle est dépliée ; le choix est mémorisé. — D313
- Notes par étape — Chaque personne peut ajouter une ou plusieurs notes sur toute étape atteinte ; auteur, date et heure tracés. Pas de modification ni suppression (traçabilité). — D294
- Revenir à l’étape précédente — Sur l’étape actuelle (y compris Perdu et Contrat signé) : « Revenir à « étape précédente » » annule le dernier passage d’étape en cas d’erreur. Le retour est tracé par une note automatique sur l’étape retrouvée (qui, quand, étape annulée). — D336
- Changer d’étape — Sur l’étape actuelle : « Passer à l’étape suivante » ou « Marquer perdu ». L’auteur, la date et l’heure sont enregistrés dans l’historique ; la liste des besoins et le Pipeline ESN reprennent l’étape. — D294
- Éléments de l’étape — Rangés par date : un élément appartient à l’étape en cours à sa date. — D294
- Préparation entretien — Onglet Candidats, colonne « Préparation » : tag « À préparer » (ou « Prêt ») et bouton « Préparation » (nombre de séances). Pop-in : interrupteur À préparer (seule une personne l’éteint), historique des séances, ajout d’une séance : préparé par (commerciaux et Delivery ESN), date, heure et durée facultatives, note. Plusieurs séances possibles ; le tag peut rester allumé après une séance. — D293
- Tag À préparer — À côté du nom du candidat et dans la colonne « Préparation ». Au survol : calque détaillé (entretien client : date, heure, délai restant, durée, interlocuteur, format ; séances de préparation : nombre, dernière séance, auteur, note). — D293, D297
- Entretien client — En tout petit à droite du tag « À préparer » : date et heure de l’entretien client s’il est planifié, sinon « Pas d’entretien client ». — D297
- Onglets de la fiche besoin — Même navigation que la fiche candidat : Besoin, Réception, Profil recherché, Tags, Certifications, Conditions, Équipe, Candidats (avec leur nombre). — D287
- Onglet Besoin — Intitulé, référence, société et contact du CRM (liens avec flèche et calque), étape dans le Pipeline ESN. Pas d’affaire liée : le besoin est l’affaire. — D287
- Onglet Tags — Tags recherchés, affichés exactement comme l’onglet Tags d’un candidat (catégories, couleurs, niveaux). — D287
- Onglet Candidats — Candidats positionnés (même présentation que la CVthèque, étape du positionnement, auteur, date) ; ajout par autocomplétion sur la CVthèque (« Positionner ») ; ✕ retire le candidat du besoin après confirmation ; double présentation bloquée. Sous le tableau, le matching classé (IA). — D287, RG-CRM-03
- Certifications du besoin — Certifications requises (cadenas) et appréciées, saisies à la création ou modification du besoin, choisies dans le référentiel Paramètres › Certifications. — D278
- Certifications dans le matching — Sur chaque candidat du matching : pastille « Certif. x/y » (requises possédées / requises, verte si toutes, corail sinon) et « +n » appréciées possédées ; détail au survol. Les certifications entrent dans le calcul du score : une requise manquante pénalise fortement, une appréciée possédée ajoute des points. Le matching de la fiche besoin prend tous les profils, y compris à l’étranger. — D278
- Chrono 48 h — Heures ouvrées depuis la réception ; rouge au-delà de 48 h tant qu’aucun candidat n’est présenté. — RG-CRM-02
- Matching classé — Candidats et consultants libérables classés par adéquation (compétences, disponibilité, localisation, TJM), avec coût réel et marge prévisionnelle pour les consultants. — F-128
- Unicité besoin + candidat — Une seconde présentation du même candidat sur le même besoin est bloquée, quel que soit l’auteur. — RG-CRM-03
- Consentement RGPD — Candidat sans contact depuis 24 mois : purge ou anonymisation automatique ; consentement à recueillir avant tout envoi. — RG-SEC-07, F-186
- Dossier de compétences — Généré au modèle CELANEO TECH depuis la fiche candidat, anonymisable, envoyé depuis Pulsar et tracé. — F-127
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 4**
F-126, F-127, F-128, F-186

**8. Tâches automatiques et emails · 2**
JOB-25, EM-29

**9. Critères d’acceptation · 6**
CA-131, CA-243, CA-244, CA-245, CA-312, CA-313

**10. Décisions de cadrage · 19**
D3, D4, D7, D24, D50, D76, D77, D278, D287, D293, D294, D297, D312, D313, D318, D322, D329, D330, D336

**11. Cas d’usage de référence · 1**
UC-29

## E-18 · CVthèque
`mq/e-18-candidats.html`

**1. Objet de l’écran**
- Votre vivier de candidats, à jour et facile à filtrer.
- CVthèque enrichie automatiquement par la lecture des emails (connecteur Gmail, toutes les heures) pour les Delivery ESN qui ont connecté leur boîte. Création d’un candidat « À vérifier » seulement si le CV contient le nom ET le prénom : les CV anonymisés (sociétés en sous-traitance de rang 2) sont ignorés (D269). L’IA estampille « à l’étranger » un candidat créé automatiquement dont le téléphone a un indicatif étranger, avec le pays déduit de l’indicatif (D270).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- cvtheque CVthèque affiché
- verifier File « à vérifier »
- filtres Filtres par tags (filtre enregistré appliqué)
- ajout Ajouter un candidat : choix de la méthode
- enregistrer Enregistrer les filtres
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Candidats, besoins, positionnements — Base Pulsar — Saisie, Aircall (appels sourcing), IA de matching (D98)
- CV et dossiers de compétences — Stockage Pulsar — Modèle CELANEO (Paramètres › Modèles)

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Profil mis à jour par le candidat — Quand le candidat met à jour son profil via le lien sécurisé (E-83), un badge vert « Mis à jour aujourd’hui / hier / il y a N jours » s’affiche sous son nom, dans la colonne Candidat, pendant 8 jours glissants après la mise à jour. Au survol : date exacte et nombre de jours restants. — D271, D247
- Filtre « Mise à jour par le candidat » — Dans Autres critères : Indifférent (défaut), « 8 derniers jours » (glissants, avec le nombre de candidats concernés) ou « Période » avec date de début et date de fin (chacune facultative, pas de date future). Compte comme critère actif ; « Tout effacer » le remet à Indifférent. — D271
- Icône « à l’étranger » — Petite icône globe à droite du nom dans la colonne Candidat (et dans la file « À vérifier »). Au survol ou au focus : calque « Candidat à l’étranger », pays s’il est connu, et origine (détecté par l’IA ou indiqué sur la fiche). — D270
- Localisation des profils — Dans Autres critères : « France uniquement » (par défaut, les profils à l’étranger sont masqués, leur nombre est rappelé) ou « France et étranger ». Ce filtre ne vaut que pour la liste de la CVthèque (recherche IA comprise, puisqu’elle filtre cette liste) : le matching des candidats sur une fiche besoin et les statistiques du sourcing prennent tous les profils. Le compteur « Tous les candidats · N » suit ce filtre. Choisir « France et étranger » compte comme un critère actif. — D270
- Supprimer un candidat à vérifier — Icône corbeille à droite du bouton « Vérifier », sur chaque ligne de la file « À vérifier ». Visible seulement pour Delivery ESN et au-dessus (BU, DD, administrateurs). Supprime le candidat définitivement de la base, immédiatement et sans pop-in de confirmation (CV hors cible, doublon, CV anonymisé passé au travers). Toast de confirmation après coup. — D269
- CVthèque enrichie par la lecture des emails — La CVthèque est alimentée automatiquement par le connecteur Gmail (lecture toutes les heures), uniquement depuis les boîtes Gmail des Delivery ESN qui les ont connectées (Mon compte › Connexion Gmail, accord signé) ; les CV reçus par les autres profils ne créent pas de candidat. Un CV reçu en pièce jointe crée un candidat au statut « À vérifier » SEULEMENT si le CV contient le nom ET le prénom de la personne. Les CV anonymisés (envoyés par des sociétés qui veulent placer leurs consultants en sous-traitance de rang 2) sont ignorés : aucun candidat créé. Si l’email du CV existe déjà dans la CVthèque, pas de nouveau candidat : le CV est ajouté comme nouvelle version de ce candidat (« capté par email dans la boîte Gmail de … »). Estampille IA « à l’étranger » : si le téléphone du CV a un indicatif étranger (ex. +32, +41, +212), le candidat est marqué à l’étranger et le pays est déduit de l’indicatif (icône globe dans la liste). — D269, D270, D236
- Critère Certifications — Dans « Autres critères » : choix multiple (avec recherche) parmi le référentiel Paramètres › Certifications. Contrainte cumulative : seuls les candidats qui ont TOUTES les certifications choisies restent affichés. Chaque certification choisie apparaît en puce retirable ; « Tout effacer » vide aussi ce critère. — D268
- CVthèque — Recherche plein texte et filtres combinés (compétences, disponibilité, localisation, TJM, statut). — F-127
- File « à vérifier » — Candidats créés automatiquement par le connecteur Gmail (JOB-16, toutes les heures) : CV reçu en pièce jointe dans la boîte d’un Delivery ESN connecté, email du CV absent de la CVthèque. Colonne « Reçu via » (boîte, date) ; « Vérifier » ouvre le contrôle : valider (statut Qualifié), corriger dans le formulaire ou rejeter. — F-127, JOB-16, RG-GM-03
- Afficher : Tous / À vérifier — Bascule à droite de la ligne des filtres enregistrés. « À vérifier » affiche uniquement les candidats arrivés seuls par le connecteur Gmail, avec leur nombre (pastille rouge si au moins un). Survol : calque qui explique la logique. — D236
- Icône « à vérifier » — Petit drapeau rouge à droite du nom des candidats arrivés automatiquement par lecture d’email ; survol : calque explicatif. Même icône sur la fiche, à droite du nom ; elle disparaît une fois le candidat vérifié. — D236
- Ajouter un candidat — Trois points de départ : URL du profil LinkedIn, import d’un CV (PDF ou Word) ou formulaire vierge. Tous mènent au même formulaire, prérempli selon la source. LinkedIn et CV : animation de traitement IA (étapes et barre de progression) pendant l’extraction, puis ouverture du formulaire prérempli. — F-127, D194, D213
- Filtres par tags et niveaux — Pour chaque catégorie, les tags les plus utilisés en pastilles : un clic allume le tag au niveau Débutant, chaque clic suivant monte le niveau minimum (Intermédiaire, Avancé, Expert, retour à Débutant), le cadenas rend ce niveau minimum obligatoire (candidats en dessous exclus), ✕ le retire. Chiffre = candidats à ce niveau ou au-dessus. « + N autres » ouvre tous les tags. Seuil de matching 30 / 50 / 70 % / Parfait ; icône « i » = règles de matching. — D196, D198, D202
- Tags affichés dans la liste des filtres enregistrés — Chaque option montre au plus 5 tags du filtre, choisis par niveau recherché décroissant : d’abord les tags Expert, puis Avancé, Intermédiaire, Débutant jusqu’à 5. À niveau égal : ordre des catégories (écran Tags candidats), puis tag le plus utilisé, puis ordre alphabétique. Au-delà de 5 : « +N ». Suivent le seuil de matching et les autres critères. — D200
- Tags affichés dans la colonne Tags — Au plus 4 tags par candidat. Quand des tags sont allumés dans les filtres : d’abord les tags du candidat qui font partie de la recherche, puis ses autres tags. Dans chaque groupe : niveau du candidat décroissant (Expert, Avancé, Intermédiaire, Débutant), puis ordre des catégories, puis tag le plus utilisé, puis ordre alphabétique. Sans filtre : même ordre sur tous ses tags. Au-delà de 4 : « +N ». Survol, focus ou clic sur la cellule : calque avec toutes les catégories de tags et tous les tags du candidat (niveau et jauge), triés selon la même règle. Le clic sur la cellule ouvre la fiche du candidat, comme les autres cellules (D234). — D200, D201
- Vue carte — Bascule Tableau / Carte au-dessus de la liste. La carte de France affiche les candidats filtrés dont la localisation est renseignée (repère coloré selon le matching). Survol d’un repère : carte d’information (nom, titre, expérience, adresse, disponibilité, TJM et salaire, matching, tags) avec un lien qui ouvre la fiche dans un nouvel onglet. Champ adresse : centre la carte sur l’adresse avec une vue d’environ 10 km autour (cercle de 10 km). — D207
- TJM, salaire et disponibilité — TJM HT min et max, salaire brut annuel min et max (k€), disponibilité : Tous, Disponibles, Indisponibles, et « disponibles au plus tard le » (date). Un candidat indisponible jusqu’à une date passée est considéré disponible. — D208
- Recherche IA — Phrase libre (prompt) décrivant le profil recherché, combinable avec les filtres par tags. L’IA en extrait des critères (affichés sous le champ) et calcule un matching IA par candidat. Une seule colonne « Matching » : une ligne par matching disponible (Tag, IA, Tag + IA), sans cadre, densifiée ; clic sur Tag ou IA = détail. Bouton de tri dans l’en-tête : choix du matching et du sens. — D203
- Détail du matching — Clic sur le pourcentage : jauge, puis pour chaque tag recherché niveau demandé / niveau du candidat / écart / points, regroupés par catégorie ; autres compétences du candidat hors recherche. — D198
- Filtres enregistrés — Nommer et enregistrer les filtres affichés (tags, mode, critères) ; un clic les rejoue. Après modification d’un filtre rappelé, « Enregistrer « nom » » met à jour le même enregistrement, ou crée un nouveau nom. — D197
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-127, F-186

**8. Tâches automatiques et emails · 1**
JOB-16

**9. Critères d’acceptation · 3**
CA-244, CA-312, CA-313

**10. Décisions de cadrage · 24**
D3, D4, D7, D24, D50, D76, D77, D194, D196, D197, D198, D200, D201, D202, D203, D207, D208, D213, D236, D247, D268, D269, D270, D271

## E-18C · Ajouter ou modifier un candidat
`mq/e-18c-creer-candidat.html`

**1. Objet de l’écran**
- Ajouter un candidat à la CVthèque, depuis son profil LinkedIn, son CV ou à la main, avec ses tags.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- manuel Création · formulaire vierge affiché
- linkedin Création · depuis un profil LinkedIn
- import Création · depuis un CV analysé
- modifier Modification d’un candidat existant
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Autres certifications — Sous les certifications liées : texte libre (une par ligne) pour les certifications absentes du référentiel. En modification, on y voit et corrige ce que le candidat a saisi via le lien sécurisé (mention « saisi par le candidat » et date). — D276
- Profil à l’étranger — Dans Identité et coordonnées : interrupteur « Profil à l’étranger » (désactivé par défaut = candidat en France). Activé, un champ Pays facultatif apparaît. Si l’IA a estampillé le candidat (indicatif téléphonique étranger), une mention l’indique ; toute modification manuelle remplace l’estampille IA. Enregistré avec le formulaire (« Enregistrer les modifications »). — D270
- Onglet Certifications — À droite de l’onglet Tags. Recherche dans le référentiel puis « Ajouter » (ou Entrée) ; ✕ retire une certification ; année d’obtention facultative pour chacune. Comme le reste du formulaire, rien n’est enregistré avant « Enregistrer les modifications » (ou « Créer le candidat ») ; « Annuler » abandonne les changements. Une certification inconnue n’est pas créée ici : lien « Gérer les certifications » vers Paramètres › Certifications (nouvel onglet). Ouvert directement par « Modifier les certifications » de la fiche (?tab=certifications). — D268
- Compétences et tags — Une ligne par catégorie de tags (ordre défini dans Paramètres › Tags candidats) : les 15 tags les plus utilisés en un clic, avec 4 niveaux d’expertise par clics successifs (Débutant, Intermédiaire, Avancé, Expert, code couleur et jauge), saisie avec autocomplétion pour chercher ou créer un tag, bouton « Tous » pour allumer / éteindre n’importe quel tag de la catégorie dans une popin. Les tags proposés par la source (CV ou LinkedIn) sont allumés et marqués. — D195
- Doublon possible — Bloc d’avertissement au-dessus des onglets quand un candidat existant ressemble à celui qu’on ajoute (même email, même téléphone, même profil LinkedIn, nom identique ou proche). Liens vers les fiches (nouvel onglet) avec le motif de la ressemblance. La croix ferme l’avertissement si le doublon n’est pas justifié (tracé). — D214
- Onglets communs avec la fiche — Création et modification utilisent les mêmes onglets que la fiche candidat : Profil, Expérience, Tags, Localisation, Hobbies, CV (création) ou CV et versions (modification), Positionnements. Les onglets Appels et ConfCall n’existent qu’en consultation (alimentés par Aircall et Read AI). Chaque donnée saisie ici est affichée au même endroit dans la fiche (D210). — D210
- Source — Rappel du point de départ (LinkedIn, CV ou formulaire vierge). Dans le formulaire, un CV déposé ou une URL LinkedIn saisie sont enregistrés sans analyse IA et ne modifient pas les champs ; le préremplissage IA n’est déclenché que depuis la popin « Ajouter un candidat » de la liste. — D194, D213
- Analyse du CV — Le CV déposé est lu par l’IA, qui propose identité, titre, expérience et compétences ; chaque champ reste à vérifier. — F-128
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-128

**9. Critères d’acceptation · 5**
CA-003, CA-004, CA-234, CA-245, CA-307

**10. Décisions de cadrage · 15**
D3, D4, D7, D24, D50, D76, D77, D194, D195, D210, D213, D214, D268, D270, D276

## E-19 · Fiche candidat
`mq/e-19-fiche-candidat.html`

**1. Objet de l’écran**
- Lien sécurisé de mise à jour du profil (E-83) : PAS à usage unique. Le candidat peut l’ouvrir et enregistrer des mises à jour autant de fois qu’il le souhaite pendant 15 jours après l’envoi ; ensuite le lien expire (écran « Ce lien a expiré », demande d’un nouveau lien). Un nouvel envoi génère un nouveau lien valable 15 jours. Chaque enregistrement met à jour la fiche et la date « Mis à jour par le candidat » (indicateur 8 jours dans la CVthèque) (D275, D271).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 17**
- profil Profil affiché
- experience Expérience
- tags Tags
- certifications Certifications
- echanges Échanges (Appels, ConfCall, Emails)
- lier-poste Lier à une fiche de poste
- positionner-besoin Positionner sur un besoin ESN
- appels Appels Aircall
- confcalls ConfCall Read AI
- confcall Ajouter un compte rendu de ConfCall (Read AI)
- emails Emails
- localisation Localisation
- hobbies Hobbies
- cv CV et versions
- positionnements Positionnements
- preparation Préparation du rendez-vous (IA)
- a-verifier Candidat à vérifier (arrivé par le connecteur Gmail)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CRM-03, RG-DOC-01, RG-DOC-07, RG-SEC-07

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Positionner sur un besoin ESN — Onglet Positionnements : bouton « + » (Commercial ESN, Manager, BU, DD, administrateurs et Delivery ESN). Pop-in avec autocomplétion sur les besoins ESN ouverts ; chaque option montre l’essentiel (référence, intitulé, client, lieu, TJM visé, démarrage, date de réception, Delivery) et le détail s’affiche dès qu’un besoin est choisi. Le candidat apparaît dans l’onglet Candidats du besoin ; double présentation bloquée. — D287
- Lier à une fiche de poste — Bouton de l’en-tête, à droite de « Positionner » (Delivery ESN, BU, DD, administrateurs). Pop-in : choix de la fiche de poste du plan de recrutement par autocomplétion (postes ouverts ou en cours, numéro, profil, BU), commentaire facultatif propre à ce poste. Le candidat apparaît alors dans l’onglet Candidats de la fiche de poste. Onglet Positionnements : bloc « Fiches de poste » listant les postes liés. — D279
- Fiches de poste du candidat — Dans l’onglet Positionnements, sous les positionnements sur besoins : postes du plan de recrutement auxquels le candidat est lié (lien vers la fiche de poste, date, auteur, début du commentaire). — D279
- CV capté par Gmail — Un CV reçu par email pour un candidat déjà présent dans la CVthèque (même email) est ajouté automatiquement comme nouvelle version, sans validation : pastille « Gmail », « Reçu le {date} · capté par email dans la boîte Gmail de {Delivery ESN destinataire} ». Il devient la version en vigueur (la plus récente). Exemple : fiche de Léa LEMAIRE. — D278, D236
- Onglet Échanges — Regroupe les échanges avec le candidat en trois sous-onglets avec leur nombre : Appels (Aircall), ConfCall (Read AI) et Emails (Gmail). Le compteur de l’onglet est la somme des trois. Ouvert sur Appels par défaut. — D278, D206, D237
- Positionnements — Positionnements du candidat sur les besoins clients. Pas de bouton Exporter sur ce tableau. — D279
- Préparer le rendez-vous (IA) — Onglet Positionnements : sur chaque positionnement, bouton à icône IA « Préparer le RDV ». Il ouvre une préparation générée par l’IA à partir du CV en vigueur, des tags, des certifications et de la fiche besoin. Actif à partir de l’étape « Candidat présenté » (grisé avant, avec une infobulle). Une fois générée, la préparation est conservée et le bouton devient « Voir la préparation ». — D277
- Préparation du rendez-vous — En-tête : taux d’adéquation, besoin, client, date du rendez-vous. Synthèse du matching CV / besoin en 2 phrases, attendus du besoin, points forts (avec justification), points faibles et écarts (niveau : important, moyen, à confirmer), préconisations d’entraînement et points à travailler (durée estimée), questions probables du client. Actions : Régénérer (remplace la version enregistrée), Copier, PDF. Document interne : jamais envoyé au candidat, le collaborateur le commente avec lui de vive voix. La dernière version est conservée sur le positionnement (date et heure affichées) ; le bouton devient « Voir la préparation ». — D277
- Autres certifications — Sous les certifications du référentiel, dans l’onglet Certifications : zone de texte libre (une certification par ligne) pour les certifications absentes du référentiel, avec « Enregistrer ». Affiche aussi ce que le candidat a saisi dans son parcours de mise à jour (lien sécurisé), avec la mention « Saisi par le candidat via le lien sécurisé, le … ». Même champ que dans le formulaire Modifier. — D276
- Résidence — Profil, bloc Identité et coordonnées : « France » par défaut, ou « À l’étranger · pays » (pays facultatif), avec la mention « détecté par l’IA » si l’estampille vient de l’indicatif téléphonique. L’icône globe apparaît aussi à droite du nom. Modifiable dans le formulaire (onglet Profil). — D270
- Supprimer le candidat à vérifier — À droite de « Marquer comme vérifié », visible seulement pour un candidat à vérifier et pour Delivery ESN et au-dessus (BU, DD, administrateurs) : si on ne souhaite pas le valider, le candidat est supprimé définitivement de la base, sans pop-in de confirmation, puis retour à la file « À vérifier » de la CVthèque. — D269
- Onglet Certifications — Juste après l’onglet Tags (compteur). Certifications liées au candidat, sans niveau : intitulé, organisme, domaine. « Modifier les certifications » ouvre le formulaire du candidat sur l’onglet Certifications ; « Gérer le référentiel » ouvre Paramètres › Certifications dans un nouvel onglet. — D268
- Besoin ESN ciblé — Dans « Transformer le CV au format CELANEO » : besoin ESN ouvert facultatif (recherche par intitulé, client, référence). L’IA adapte le CV : titre, compétences demandées en premier, expériences et types de projets proches détaillés, sans invention. Sur le CV généré : « Adapté au besoin BES-… · intitulé · client », qui ouvre la fiche du besoin dans un nouvel onglet ; sinon « CV général ». — D253
- Lien sécurisé candidat — Icône lien à gauche de « Modifier » : fenêtre du lien personnel (sans compte, réutilisable autant de fois que voulu pendant 15 jours après l’envoi, puis expiré ; un nouvel envoi crée un nouveau lien de 15 jours) vers la page de mise à jour du profil (E-83) : copie du lien, aperçu. Gmail connecté : email préparé (objet et message préremplis et modifiables, lien inséré) avec « Envoyer depuis mon Gmail » ou « Créer le brouillon dans Gmail » ; l’email est rattaché à l’onglet Emails. Gmail non connecté : envoi standard par Pulsar et invitation à connecter Gmail. — F-151, D245
- Email et téléphone — Sous le titre, l’expérience et la ville : email cliquable (ouvre la messagerie) et téléphone cliquable (lien tel:, pris en charge par Aircall pour appeler). — D244
- Compétences clés — Premier bloc de l’en-tête, avant Disponibilité : les 3 tags du candidat au niveau le plus élevé (Expert, puis Avancé, Intermédiaire, Débutant ; à niveau égal : ordre des catégories, tag le plus utilisé, ordre alphabétique), sur deux lignes au plus pour garder la hauteur des autres blocs. « +N » indique les autres tags et ouvre l’onglet Tags ; un clic sur un tag aussi. Survol ou focus du bloc : même calque que la colonne Tags de la CVthèque (toutes les catégories et tous les tags avec leur niveau). — D243
- Candidat à vérifier — À droite du nom : le drapeau rouge « à vérifier » (même calque que dans la CVthèque) et l’étiquette « À vérifier ». Disparaissent une fois le candidat vérifié. — D236
- Marquer comme vérifié — Bouton à gauche de « Modifier », visible seulement pour un candidat à vérifier : le candidat passe au statut « Qualifié » et sort de la file « À vérifier ». — D236
- Onglet Emails — Emails échangés avec l’adresse du candidat, captés toutes les heures dans les boîtes Gmail connectées (JOB-16), du plus récent au plus ancien ; filtres Tous, Reçus, Envoyés, Avec pièces jointes ; recherche. — F-189, D237
- Email — En-tête : sens, objet, expéditeur et destinataires, pièces jointes, date. Déplié : De, À, Cc, date, boîte Pulsar qui l’a capté (un email reçu par plusieurs boîtes n’apparaît qu’une fois), contenu complet, pièces jointes (aperçu, téléchargement), lien Gmail, « Ne pas rattacher » pour la personne qui l’a capté. — F-189, RG-GM-04
- Fiche candidat — Titre, expérience, disponibilité, prétentions, statut. — F-127
- Versions du CV — Chaque nouvelle version est conservée ; la plus récente est utilisée pour le dossier de compétences. — RG-DOC-07
- Informations saisies à la création — Toutes les données du formulaire « Ajouter un candidat » : identité et coordonnées, profil LinkedIn, titre, expérience, disponibilité, prétentions, positionnement, source. — D194, D205
- Compétences et tags — Toutes les catégories de tags (ordre de l’écran Tags candidats) avec les tags du candidat et leur niveau ; « Modifier les tags » rouvre le sélecteur. — D195, D205
- Appels Aircall — Rattachés automatiquement par le numéro de téléphone du candidat. Accordéon par appel : synthèse IA, sujets clés, compte rendu, actions (création de tâche ou rappel), transcription. Même bloc que le détail d’un prospect. — D205
- ConfCall Read AI — Pas de rattachement automatique. « Ajouter un compte rendu de ConfCall » : choix d’une date, liste des ConfCall du compte Read AI de l’utilisateur connecté (participant reconnu mis en avant), clic = ajout de la ConfCall (date, heure, durée, participants) avec synthèse, sujets clés, compte rendu et actions. — D205
- Expériences — Frise des expériences (titre, période, entreprise, projet, description courte) ; « Description détaillée » déplie la description longue. — D215
- Hobbies — Texte libre saisi dans le formulaire (onglet Hobbies). — D215
- Modifier — Ouvre le formulaire du candidat en modification, avec les mêmes onglets (Profil, Expérience, Tags, Localisation, Hobbies, CV et versions, Positionnements). Chaque donnée de la fiche y est éditable au même endroit (D210). — D210
- Carte de localisation — Carte centrée sur l’adresse (environ 10 km autour) avec un repère déplaçable à la souris (ou double-clic sur la carte) ; latitude et longitude mises à jour en direct. — D206
- Adresse — Saisie de l’adresse puis « Localiser l’adresse » (géocodage) ; « Enregistrer la localisation » mémorise adresse et coordonnées, utilisées par la vue carte de la liste. Si le candidat déménage : nouvelle adresse ou repère déplacé. — D206
- Choix de la ConfCall — Date (par défaut aujourd’hui), ConfCall Read AI du jour avec heure, durée et participants ; une ConfCall déjà ajoutée n’est plus sélectionnable. — D205
- Dossier de compétences — Généré au modèle, anonymisable, versionné et nommé selon les règles. — F-127, RG-DOC-01
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-127, F-151, F-186

**9. Critères d’acceptation · 8**
CA-123, CA-243, CA-244, CA-253, CA-286, CA-287, CA-312, CA-313

**10. Décisions de cadrage · 27**
D3, D4, D7, D24, D50, D76, D77, D194, D195, D205, D206, D210, D215, D236, D237, D243, D244, D245, D253, D268, D269, D270, D276, D277, D278, D279, D287

## E-20 · Contrats ESN
`mq/e-20-pilotage-contractuel.html`

**1. Objet de l’écran**
- Contrats ESN.
- Commercial : ses missions seulement ; Delivery : lecture ; Responsable de BU : sa BU.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- tous Tous les contrats affiché
- fins Fins sous 30 / 60 / 90 jours
- avenants Avenants à signer
- reconductions Reconductions
- pieces Pièces manquantes
- sanscontrat Sans contrat valide
- v2-revalo V2 · Campagne de revalorisation des TJM
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats — Créés au passage d’un candidat à « Contrat signé » — D361

**5. Règles métier**
- Filtres et archivage (D360).
- Alerte plafond de jours au-delà de 85 % (D377).
RG-CTR-04, RG-CTR-05, RG-CTR-07, RG-CTR-10, RG-SEC-02

**6. Actions et effets**
- Voir le contrat
- Voir le besoin d’origine
- Modifier le contrat — Archivage possible si fin passée et sans avenant en cours
- Éléments de l’écran (annotations)
- Vues prêtes en onglets — Fins sous 30/60/90 jours, avenants à signer, reconductions, pièces manquantes, consultants sans contrat valide. — F-025
- Tous les contrats et avenants — Numérotation CC/CM/CF/CP/CA-AAAA-NNNN, jamais réutilisée ; avenants -AVnn. — RG-CTR-07
- Fins de mission — Alertes à J-90, J-60, J-30 de la date de fin consolidée ; décision de renouvellement attendue. — RG-CTR-05, RG-CTR-10
- Tacite reconduction — Date limite de dénonciation = fin − préavis ; alerte à J-30 ; sans dénonciation, nouvelle période créée automatiquement. — RG-CTR-04, UC-11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-025

**8. Tâches automatiques et emails · 3**
JOB-03, EM-26, EM-27

**9. Critères d’acceptation · 10**
CA-003, CA-004, CA-012, CA-013, CA-210, CA-234, CA-261, CA-262, CA-307, CA-319

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D360, D361, D377

## E-21 · Fiche contrat
`mq/e-21-fiche-contrat.html`

**1. Objet de l’écran**
- Fiche contrat ESN.
- Questions ouvertes à trancher sur cet écran : avenant de TJM rétroactif (date d’effet passée ?) et réaffectation d’une mission par un Responsable de BU.
- L’état « Activer un contrat » montre CM-2026-0057 (Émilie FONTAINE), en signature.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 13**
- contrat Contrat et avenants affiché
- incidents Incidents (consultation)
- adate État à une date passée
- fournisseur Fournisseurs
- activite Activité, plafond et BDC
- factures Factures
- marge Marge
- documents Documents
- ia Assistant IA
- arbitrage Arbitrer avenant ou congés
- renouvellement Décider le renouvellement
- reaffecter Réaffecter la mission à une date
- activation Activer un contrat (contrôles)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents — Téléversés, renommés (D379)
- Avenants — Saisis (D378)
- Factures client et d’achat — Pennylane (D376, D377)
- Marge — Pennylane et PayFit (D380)

**5. Règles métier**
- Onglets : D377.
- Plafond ≥ 85 % : alerte sur l’onglet et dans la liste.
RG-ACT-04, RG-ACT-05, RG-BU-01, RG-CONF-17, RG-COUT-02, RG-COUT-03, RG-COUT-06, RG-CTR-01, RG-CTR-03, RG-CTR-06, RG-CTR-10, RG-CTR-12, RG-VAR-02, RG-VAR-16

**6. Actions et effets**
- Créer un avenant — D378
- Ajouter un document — D379
- Rattacher une facture — D376
- Éléments de l’écran (annotations)
- Bandeau « état à date » — Version consolidée à une date D = contrat initial + avenants signés dont la date d’effet ≤ D, par date d’effet croissante. Les avenants prévus n’apparaissent que dans les vues prévisionnelles. — RG-CTR-01
- Frise du fil de vie — Une pastille par version : pleine = signée, pointillée = prévue ; survol = détail ; comparateur entre deux versions, export PDF du dossier. — F-024
- Plafond de jours — Excédent prévisionnel = consommés + ouvrés restants − absences posées − plafond. Info ≥ 75 % ; Attention si excédent > 0 et atteinte > 30 j ; Action requise si atteinte ≤ 30 j sans avenant ni congés ; Bloquant si consommé ≥ plafond. Jours au-delà exclus de la pré-facture et valorisés en perte. — RG-ACT-04, RG-ACT-05
- Arbitrage avenant ou congés — Par le Commercial ou le Responsable de BU (la décision du BU prévaut, BU en copie). Avenant : tâche ADV. Congés : email pré-rédigé au consultant (N jours, période recommandée). — F-031, UC-12, EM-08, EM-07
- Avenant de TJM — Le Commercial ou le Responsable de BU crée à tout moment un avenant de TJM (nouveau TJM, date d’effet) ; tâche ADV et email EM-53 pour signature ; le nouveau TJM ne s’applique aux pré-factures qu’une fois signé. — RG-CTR-12, EM-53
- Décision de renouvellement — Renouvelé (nouvelle fin, TJM), Non renouvelé (motif), Remplacé (autre consultant, mission conservée par le commercial), En discussion (date de relance). La décision du BU prime. « Renouvelé » crée une tâche ADV d’avenant. — RG-CTR-10, F-169, UC-10
- Modifier un avenant — Bouton Modifier sur chaque avenant non signé (Prévu, Brouillon, Envoyé) : type, date d’effet, valeurs avant/après, motif de correction. Document regénéré ; si l’avenant était envoyé, la signature en cours est annulée et renvoyée. Avenant signé : cadenas, non modifiable (créer un nouvel avenant). — D384
- Réaffectation datée — Une réaffectation à partir d’une date clôt l’attribution précédente la veille ; les factures émises avant restent à l’ancien commercial. — RG-VAR-16, RG-VAR-02
- Contrôles d’activation — Signé avec pièce SIGNE, ressource affectée, contrat fournisseur couvrant la période (freelance), questionnaire de mission, acceptation du sous-traitant si exigée, autorisation de travail, dossier salarié complet. Chaque condition non remplie est listée. Une vigilance expirée ne bloque jamais. — RG-CTR-03, F-022, RG-CONF-17
- Bon de commande — Consommation = HT facturé rattaché ; alerte à 80 % et 30 jours avant la fin ; une pré-facture qui ferait dépasser 100 % est bloquée. — RG-CTR-06, F-027
- Marge de la mission — Marge = CA − coût direct − tiers − frais non refacturés ; coût PayFit définitif, prévisionnel avant clôture. — RG-COUT-06, RG-COUT-02, RG-COUT-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 6**
F-022, F-024, F-027, F-031, F-169, F-179

**8. Tâches automatiques et emails · 6**
- Synchronisations Pennylane et PayFit.
JOB-06, JOB-41, EM-07, EM-08, EM-53

**9. Critères d’acceptation · 18**
CA-010, CA-011, CA-014, CA-020, CA-021, CA-022, CA-061, CA-062, CA-232, CA-239, CA-261, CA-262, CA-265, CA-295, CA-296, CA-297, CA-319, CA-323

**10. Décisions de cadrage · 13**
D3, D4, D7, D24, D50, D76, D77, D376, D377, D378, D379, D380, D384

**11. Cas d’usage de référence · 3**
UC-12, UC-46, UC-48

## E-22 · Formulaire contrat
`mq/e-22-formulaire-contrat.html`

**1. Objet de l’écran**
- Formulaire contrat de mission.
- Contrat pré-rempli depuis l’affaire AF-2026-031 signée (UC-09). Les valeurs héritées du contrat cadre sont en gris.
- Brouillon enregistré automatiquement toutes les 5 secondes.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- general Général, prix et plafond affiché
- prix Majorations
- facturation Facturation
- clauses Clauses
- tiers Fournisseur (ressource non salariée)
- documents Documents
- intermediation Intermédiation : client direct / final
- questionnaire Questionnaire de mission à risque
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**5. Règles métier**
- Bon de commande client : numéro seul, montants et plafond issus des conditions à date (D394).
RG-CONF-07, RG-CONF-17, RG-CTR-02, RG-CTR-07, RG-CTR-08, RG-CTR-09, RG-FAC-07

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Six onglets — Général, Prix et plafond, Facturation, Clauses, Tiers, Documents ; reprise à l’onglet quitté. — F-021
- Valeurs héritées — Un contrat de mission rattaché à un contrat cadre hérite de la grille TJM, des conditions de règlement, du rythme de facturation, de la clause de frais et des commissions tiers ; toute valeur saisie l’emporte. — RG-CTR-02
- Numérotation — CM-AAAA-NNNN, séquence par type et par année, jamais réutilisée. — RG-CTR-07
- Responsabilité et RC Pro — Alerte si le plafond de responsabilité dépasse la police RC Pro valide ; alerte si le client exige une acceptation de sous-traitant qui manque. — RG-CTR-08, F-029
- Intermédiation — Client direct = facturé et payeur ; client final = lieu et reporting ; date de fin ≤ contrat amont sans confirmation explicite ; qualification juridique et pièce obligatoires (achat-revente ou mandat). — RG-CTR-09, RG-CONF-07, F-028, F-160
- Questionnaire de mission — Obligatoire avant activation (encadrement, consignes, horaires, outils, lieu). Une réponse à risque de prêt de main-d’œuvre illicite crée une alerte aux Administrateurs et bloque l’activation. — RG-CONF-17, F-172
- Contrat fournisseur lié — Ressource non salariée : rattacher un contrat fournisseur existant (rubrique Fournisseurs) ou en créer un depuis cet écran ; sa période doit couvrir la mission. — UC-09, UC-13, RG-FAC-07
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 6**
F-020, F-021, F-028, F-029, F-160, F-172

**8. Tâches automatiques et emails · 1**
JOB-41

**9. Critères d’acceptation · 9**
CA-013, CA-191, CA-192, CA-210, CA-211, CA-212, CA-213, CA-227, CA-265

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D394

**11. Cas d’usage de référence · 1**
UC-09

## E-23 · Formulaire avenant
`mq/e-23-avenant.html`

**1. Objet de l’écran**
- Même formulaire que « Créer un avenant » de la fiche contrat (D378) : cases cumulables changement de TJM, prolongation, hausse du plafond de jours ; date d’effet, état, date de signature, fichiers ; pas d’envoi en signature.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Commercial ESN, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- avenant Créer un avenant affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CTR-01, RG-CTR-07, RG-CTR-12

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Avenant — Valeurs en vigueur rappelées (TJM, plafond et jours consommés, fin) ; le nouveau plafond doit dépasser le plafond actuel. — D378
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-023

**9. Critères d’acceptation · 4**
CA-010, CA-013, CA-210, CA-297

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D378

**11. Cas d’usage de référence · 2**
UC-10, UC-48

## E-24 · Fournisseurs
`mq/e-24-fournisseurs.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Directeur du développement, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Liste des fournisseurs affiché
- fiche Vigilance d’un fournisseur
- verifier Vérifier l’authenticité d’une attestation
- commissions Commissions tiers
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats, avenants, fournisseurs — Base Pulsar — Saisie ADV ; signature Zoho Sign (D58)
- Bons de commande — Base Pulsar — Saisie

**5. Règles métier**
RG-COM-01, RG-CONF-02, RG-CONF-03, RG-CONF-10, RG-CONF-11, RG-DOC-06, RG-DOC-08

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Pièces de vigilance — Dès 5 000 € HT cumulés : attestation URSSAF vérifiée (code, résultat « authentique », preuve), Kbis ou avis INSEE, liste des salariés étrangers. Attestation valable 3 mois. Version en vigueur + Historique (n). — RG-CONF-02, RG-DOC-06, RG-DOC-08
- Ne pas faire le virement — Pièce expirée à la date du paiement : avertissement sur la facture fournisseur et exclusion du fichier SEPA ; jamais de blocage de la facturation ni de l’activation. — RG-CONF-03, JOB-39
- Vérification d’authenticité — Code de sécurité de l’attestation saisi et vérifié sur le site de l’URSSAF ; preuve archivée. — F-157
- Commissions tiers — Activables et payables seulement avec contrat d’apport signé, preuve d’intervention et déclaration de conflit d’intérêts ; bénéficiaire refusé s’il correspond au client. DAS2 au-delà de 1 200 € par an. — RG-CONF-10, RG-CONF-11, F-162
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-026, F-157, F-162

**8. Tâches automatiques et emails · 6**
JOB-33, JOB-38, JOB-39, EM-37, EM-41, EM-44

**9. Critères d’acceptation · 10**
CA-063, CA-184, CA-185, CA-195, CA-196, CA-197, CA-278, CA-282, CA-288, CA-306

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-39

## E-25 · Planning des ressources ESN
`mq/e-25-planning.html`

**1. Objet de l’écran**
- Les motifs d’absence ne sont jamais affichés hors ADV (RG-SEC-02) : les autres rôles voient « Absent ».

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV, Manager ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- gantt Gantt par consultant affiché
- liberables Libérables à 90 jours
- intercontrat Intercontrat
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats, avenants, fournisseurs — Base Pulsar — Saisie ADV ; signature Zoho Sign (D58)
- Bons de commande — Base Pulsar — Saisie

**5. Règles métier**
RG-CTR-01, RG-CTR-05, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Gantt par consultant — Missions (version consolidée, avenants prévus en pointillé), absences PayFit superposées, intercontrat, fins de mission. — F-030, RG-CTR-01
- Absences — Superposées depuis PayFit. Au survol (immédiat, sans délai) ou au focus clavier : calque avec le consultant, le motif (ADV uniquement, sinon « Absent »), les dates de début et de fin, le nombre de jours ouvrés, le statut (à venir, en cours, passée), la mission concernée, le client prévenu, la BU et le manager, la source PayFit. — RG-SEC-02, D296
- Navigation dans le temps — Sur une seule ligne : reculer ou avancer d’une demi-période, revenir à aujourd’hui, période affichée, puis durée affichée (3, 6, 8 ou 12 mois) en boutons. Le planning n’a plus de titre ni d’icône. L’année est affichée au-dessus des mois ; le passage d’année est marqué. — F-030
- Filtre clients — Liste multi-choix avec autocomplétion : chaque client avec ses initiales, son type, son secteur, sa ville et le nombre de consultants en mission ; cases à cocher, « Tout effacer ». Les consultants sans mission chez les clients choisis sont masqués, les autres barres sont estompées. — D302
- Filtre personnes — Liste multi-choix avec autocomplétion : avatar, nom, BU et situation actuelle (client ou intercontrat) ; cases à cocher. — D302
- Bloc filtres — Au-dessus du planning : Tous, Libérables à 90 j, Intercontrat, puis personnes et clients (multi-choix). — D302
- Libérables — Fins de mission à 90 jours croisées avec les besoins ouverts. — RG-CTR-05, F-128
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-030, F-128

**9. Critères d’acceptation · 7**
CA-003, CA-004, CA-010, CA-214, CA-234, CA-245, CA-307

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D296, D302

## E-26 · Salariés
`mq/e-26-ressources.html`

**1. Objet de l’écran**
- Commercial, Responsable de BU, Directeur du développement : salaire et coût visibles pour les productifs régie seulement ; jamais pour les improductifs ni l’équipe forfait (CA-003, CA-307).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV, Manager ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- tous Tous les salariés affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Ressources, contrats de travail, matériel — PayFit (salariés, contrats) + Base Pulsar — JOB-02 synchronisation PayFit

**5. Règles métier**
RG-CRA-05, RG-DOC-04, RG-ETR-03, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Statut — Colonne Statut : Salarié ou Freelance (freelances et portés), même pastille que le statut des candidats. — D289
- Filtres — Bloc Filtres repliable, séparé du tableau : listes déroulantes Catégorie (Toutes, ESN, Solution, Improductif, avec code couleur) et Statut (Tous, Salarié, Freelance), avec leur nombre. — D289
- Ressources — Nom, statut (avec, pour la catégorie ESN, la date de fin de la mission actuelle : calque avec contrat de base et avenants), catégorie, mission, client, coût, voyants. — F-042
- Catégorie — ESN (productif régie, CRA obligatoire, bleu), Solution (équipe forfait, violet), Improductif (équipe interne, ambre) ; même code couleur dans toute la partie RH. Affichée en lecture seule dans la liste ; elle se modifie dans la fiche de la ressource (bouton Modifier). Changement tracé. — F-042, RG-CRA-05
- Salaire et coût — Visibles par CO, BU et DD pour les productifs régie (fixer le TJM), jamais pour les autres catégories : absents de la réponse API. — RG-SEC-02, CA-003
- Voyants — Étiquette « N à surveiller » (rouge si un point est urgent, ambre sinon) calculée à partir des points de surveillance de Pulsar ; survol : liste des points ; clic : onglet À surveiller de la fiche. « Rien à signaler » sinon. Un titre expiré bloque toujours mission, CRA et positionnement. — RG-DOC-04, RG-ETR-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-042

**8. Tâches automatiques et emails · 3**
JOB-01, EM-10, EM-11

**9. Critères d’acceptation · 6**
CA-003, CA-004, CA-035, CA-131, CA-234, CA-307

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D289

## E-27 · Fiche ressource
`mq/e-27-fiche-ressource.html`

**1. Objet de l’écran**
- Fiche ressource.
- Onglets selon les droits : bulletins réservés à l’ADV, à la direction et au salarié ; motifs d’absence visibles par l’ADV seulement ; rentabilité visible par CO, BU, DD pour les productifs régie.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV, Manager ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 16**
- synthese Synthèse et carrière affiché
- missions ESN (missions et intercontrat)
- absences Absences
- primes Primes
- frais Frais
- materiel Matériel
- documents Documents
- echanges Échanges (Appels, ConfCall, Emails)
- surveiller À surveiller
- incidents Incidents (consultation)
- appels Échanges · Appels
- confcalls Échanges · ConfCall
- emails Échanges · Emails
- arrivee Arrivée et départ
- depart Départ en cours (check-list)
- freelance Fiche freelance (dépendance)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Synthèse, absences, primes, frais, matériel, documents — PayFit et Pulsar — D357

**5. Règles métier**
- Voyants « À surveiller ».
RG-BU-01, RG-CONF-18, RG-COUT-03, RG-COUT-10, RG-COUT-12, RG-EFF-05, RG-MAIL-01, RG-MAT-01, RG-SEC-02, RG-SEC-04, RG-TR-03

**6. Actions et effets**
- Modifier — Message PayFit
- Synchroniser — API PayFit
- Éléments de l’écran (annotations)
- En-tête ressource — Catégorie, société, mission en cours, manager opérationnel à la date, BU héritée du contrat (en intercontrat : celle du dernier contrat). — F-041, RG-SEC-04, RG-BU-01
- Rentabilité — Par mois : CA, coût réel PayFit (ou prévisionnel avant clôture), marge et taux, marge par jour ; alerte effet ciseau. — F-101, RG-COUT-03, RG-COUT-10, RG-COUT-12
- Absences — Lues dans PayFit ; motif affiché seulement à l’ADV. — RG-SEC-02
- Matériel prêté — Aucun don : à la date de sortie, tout matériel non restitué crée une tâche et une alerte. — RG-MAT-01
- Départ — Check-list (matériel, accès client, documents de fin, primes à solder), CRA du dernier mois (rappels J-5 et J-1), compte désactivé à 23 h 59, titres-restaurant en excès signalés « à régulariser au solde de tout compte ». — UC-08, F-047, RG-TR-03
- Onglet Échanges — Comme la fiche candidat et la fiche contact : trois sous-onglets avec leur nombre, Appels (Aircall), ConfCall (Read AI) et Emails. Le compteur de l’onglet est la somme des trois. Ouvert sur Appels par défaut. — D278
- Dépendance économique — Alerte au commercial et à l’Administrateur si la part de CA du freelance réalisée avec nous dépasse 50 % ou si ses missions durent plus de 24 mois. — RG-CONF-18, F-173
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 7**
F-041, F-043, F-047, F-101, F-147, F-173, F-175

**8. Tâches automatiques et emails · 4**
JOB-26, JOB-35, JOB-41, EM-34

**9. Critères d’acceptation · 21**
CA-003, CA-004, CA-051, CA-052, CA-062, CA-150, CA-151, CA-203, CA-216, CA-218, CA-232, CA-234, CA-266, CA-268, CA-269, CA-273, CA-275, CA-284, CA-296, CA-307, CA-317

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D278, D357

## E-30 · Mon CRA
`mq/e-30-mon-cra.html`

**1. Objet de l’écran**
- Mon CRA (salarié).
- Cliquez sur les jours : 1 → ½ matin → ½ après-midi → 0. Clic droit (ou appui long) : activité et lieu du jour.
- Sur téléphone, le calendrier passe en vue semaine avec bascule vers le mois.
- Le texte de l’attestation est celui proposé au cahier des charges, à faire valider par l’avocat en droit social.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 13**
- brouillon Brouillon en cours (7 jours saisis) affiché
- complet Tous les jours saisis, prêt à soumettre
- bloque Soumission bloquée : dossier incomplet
- derogation Dossier incomplet avec dérogation ADV
- hors-auto Astreinte au-delà de l’enveloppe
- alerte-charge Signalement de surcharge
- soumis Soumis (contrôle ADV en cours)
- verrouille Mois verrouillé (octobre)
- correction Demande de correction
- saisi-adv Saisi par l’ADV pour mon compte
- a-corriger Parcours · correction demandée par l’ADV
- soumis-corrige Parcours · CRA corrigé renvoyé à l’ADV
- v2-conges V2 · Congés validés (infobulle)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**5. Règles métier**
- Rectificatif validé = nouvelle version, l’ancienne consultable (D388).
- Correction demandée par l’ADV : bannière avec motif, jours concernés entourés en rouge, renvoi à l’ADV (D395).
RG-ACT-01, RG-ACT-02, RG-ACT-03, RG-ALC-01, RG-AST-01, RG-AST-03, RG-CONF-01, RG-CRA-01, RG-CRA-02, RG-CRA-03, RG-CRA-04, RG-CRA-05, RG-CRA-06, RG-CRA-07, RG-DOC-04, RG-RECT-01, RG-TR-01, RG-TR-02

**6. Actions et effets**
- Renvoyer mon CRA corrigé — Conditions : jours signalés corrigés, attestation cochée
- Éléments de l’écran (annotations)
- Statut du CRA — Non commencé → Brouillon → Soumis → Contrôlé ADV → Verrouillé. Aucune validation client. Un CRA sans anomalie passe automatiquement « Contrôlé ADV ». — RG-CRA-02, RG-CRA-07
- Navigation entre les mois — Mois passés en lecture seule, téléchargeables en PDF. Un mois futur n’est pas saisissable. — RG-CRA-02
- Tout le mois sur ma mission — Remplit tous les jours saisissables à 1 sur la mission active (½ quand une demi-absence PayFit l’impose), puis on ajuste les exceptions. Ne touche pas aux jours déjà saisis. — F-060, RG-ACT-03
- Catégorie sans CRA — Seuls les productifs régie ont un CRA obligatoire ; Improductif et Équipe forfait n’en ont pas, sauf option CRA interne. — RG-CRA-05, RG-TR-02
- Compteurs — Jours ouvrés = lundis au vendredis − fériés (calendrier client s’il existe). À déclarer = jours ouvrés − absences PayFit. Les titres-restaurant attendus sont les jours à 1. — RG-ACT-01, RG-TR-01
- Astreintes autorisées — Déclarables seulement sur une astreinte validée couvrant la date, dans son enveloppe. Période d’astreinte et temps d’intervention séparés (l’intervention est du travail effectif). Le surplus part en file « hors autorisation » : ni payé ni facturé avant décision écrite de l’ADV. — RG-AST-01, RG-AST-03, EM-09
- Suivi de charge (forfait jours) — Trois questions à chaque CRA. Toute réponse « non » ou tout signalement ouvre un dossier d’alerte de charge confidentiel, traité par le manager opérationnel ; le CRA n’est pas modifié et aucune heure n’est créée. — RG-CRA-06, F-065, RG-ALC-01
- Attestation et soumission — Soumission possible seulement si : tous les jours renseignés, contrôles respectés, dossier complet (ou dérogation ADV valide), attestation cochée. Signature électronique simple et horodatage ; les rappels s’arrêtent. — RG-CRA-01, RG-CRA-03
- Blocage : dossier incomplet — Le bandeau nomme la pièce et mène directement au dépôt. Le blocage se lève dès que l’ADV valide la nouvelle pièce. Il ne suspend ni le salaire ni la facturation. — RG-CRA-01, RG-DOC-04, F-061
- Dérogation ADV — Datée et motivée, tracée ; permet de soumettre malgré une pièce manquante (ex. récépissé en attente). — RG-CRA-01
- Demande de correction — Sur un mois verrouillé : motif obligatoire ; après accord ADV, une version n+1 s’ouvre en brouillon ; la version n reste consultable. Si la paie est faite, un rectificatif est créé côté ADV. — RG-CRA-02, RG-RECT-01
- Saisi pour votre compte — Mention « saisi par X pour le compte de Y » avec motif ; le salarié confirme l’attestation à son retour, sans bloquer la facturation. — RG-CRA-04
- Rappels — Emails à 9 h à J-7, J-3, J, J+2, J+4 (J = dernier jour du mois), arrêtés dès la soumission ; à J+4, copie au manager et à l’ADV. — RG-CRA-03, EM-03, JOB-07
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 4**
F-060, F-061, F-065, F-180

**8. Tâches automatiques et emails · 10**
JOB-01, JOB-07, JOB-42, JOB-43, EM-03, EM-09, EM-10, EM-11, EM-51, EM-52

**9. Critères d’acceptation · 17**
CA-031, CA-032, CA-033, CA-034, CA-035, CA-040, CA-050, CA-181, CA-182, CA-221, CA-222, CA-274, CA-290, CA-291, CA-292, CA-301, CA-323

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D388, D395

**11. Cas d’usage de référence · 4**
UC-14, UC-15, UC-16, UC-17

## E-31 · Tableau de bord CRA
`mq/e-31-tableau-cra.html`

**1. Objet de l’écran**
- Tableau de bord CRA : CRA des salariés et relevés des fournisseurs, contrôle et décision de l’ADV.
- Manager : ses consultants uniquement ; Responsable de BU : son équipe.
- Seuls les CRA en anomalie restent à traiter : un CRA sans anomalie passe automatiquement « Contrôlé ADV » (RG-CRA-07).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, ADV, Manager ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 11**
- anomalies CRA en anomalie (à traiter) affiché
- tous Tous les CRA du mois
- releves Relevés d’activité fournisseurs
- pour-compte Saisir pour le compte
- corriger Corriger un CRA verrouillé
- degrade Mode dégradé PayFit
- derogation Accorder une dérogation (dossier incomplet)
- parcours-sal Parcours · CRA salarié en anomalie (Léa MOREAU)
- parcours-sal-2 Parcours · CRA salarié corrigé à revalider
- parcours-frs Parcours · relevé freelance en anomalie (Mathieu LEFÈVRE)
- parcours-frs-2 Parcours · relevé freelance corrigé à valider
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA et relevés — Pulsar, état partagé avec E-30 et E-81 — D389

**5. Règles métier**
- KPI calculés sur les lignes filtrées (D393).
- Un CRA renvoyé après une demande de correction revient à l’ADV (D395).
RG-ACT-05, RG-CRA-02, RG-CRA-03, RG-CRA-04, RG-CRA-07, RG-CRA-08, RG-RECT-01, RG-REL-01, RG-REL-02, RG-SEC-08

**6. Actions et effets**
- Valider / demander une correction / refuser — Motif obligatoire, email au salarié ou au fournisseur
- Saisir pour le compte
- Relancer — Aperçu email
- Éléments de l’écran (annotations)
- Taux de complétude — CRA soumis ou plus / salariés productifs régie du mois ; relance groupée en un clic. — F-064
- CRA en anomalie — Écart PayFit, plafond au niveau Bloquant, astreinte non couverte, dossier incomplet, non soumis à J+2. Un plafond « Attention » n’est pas une anomalie. — RG-CRA-07, RG-ACT-05
- Rappels — J-7, J-3, J, J+2, J+4 ; à J+4 copie au manager et à l’ADV ; date du dernier rappel et nombre affichés. — RG-CRA-03
- Saisir pour le compte — ADV ou Super administrateur ; motif obligatoire ; mention « saisi par X pour le compte de Y » ; statut Contrôlé ADV ; le salarié confirme l’attestation à son retour (EM-06). — RG-CRA-04, UC-16
- Correction d’un CRA verrouillé — Motif obligatoire, version n+1, version n consultable ; ne rouvre ni la pré-facture ni la paie : crée les rectificatifs (rattrapage sur la pré-facture suivante, paie et titres « à faire »). — RG-CRA-08, RG-RECT-01, UC-43
- Mode dégradé PayFit — Synchronisation de plus de 24 h : contrôle automatique suspendu ; les CRA soumis attendent un contrôle manuel. — RG-SEC-08, CA-311
- Relevés fournisseurs — Un relevé par contrat fournisseur et par mois ; Brouillon → Soumis → Validé ADV → Verrouillé ; au verrouillage, bon à facturer non fiscal envoyé au fournisseur. — RG-REL-01, RG-REL-02, F-167
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 6**
F-062, F-063, F-064, F-069, F-167, F-178

**8. Tâches automatiques et emails · 6**
JOB-07, JOB-08, JOB-42, EM-03, EM-17, EM-51

**9. Critères d’acceptation · 17**
- Parcours ADV-46 et ADV-47 de la recette guidée.
CA-311, CA-022, CA-033, CA-034, CA-221, CA-224, CA-228, CA-251, CA-258, CA-274, CA-289, CA-290, CA-291, CA-292, CA-316, CA-323

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D389, D393, D395

**11. Cas d’usage de référence · 5**
UC-15, UC-16, UC-40, UC-43, UC-50

## E-32 · Astreintes
`mq/e-32-astreintes.html`

**1. Objet de l’écran**
- Salarié : ses demandes ; ADV : décideur unique de la validation et de la file hors autorisation.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Commercial ESN, Responsable BU ESN, Salarié, Élu CSE.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- demandes Demandes et validations affiché
- demander Demander une astreinte
- urgence Demande sous le délai de prévenance
- hors File hors autorisation
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA, astreintes, frais, éléments variables — Base Pulsar — Saisie salariés et managers
- Titres-restaurant — PayFit (paramétrage) + Pulsar — D57

**5. Règles métier**
RG-AST-01, RG-AST-02, RG-AST-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Demande — Mission, dates, plages, heures prévues, motif, refacturation client oui / non. — F-066
- Délai de prévenance — Validation au moins 15 jours avant le début (param.) ; en dessous, motif d’urgence obligatoire et minimum 1 jour franc. — RG-AST-02
- Validation ADV — Décideur unique ; programmation envoyée au consultant (EM-09), demandeur et manager en copie. — RG-AST-02, EM-09
- Hors autorisation — Heures au-delà de l’enveloppe ou sans astreinte validée : ni payées ni facturées jusqu’à décision écrite de l’ADV. L’intervention est du temps de travail effectif : elle doit être examinée. — RG-AST-01, RG-AST-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-066

**8. Tâches automatiques et emails · 1**
EM-09

**9. Critères d’acceptation · 4**
CA-040, CA-041, CA-280, CA-314

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-18

## E-33 · Mes frais
`mq/e-33-mes-frais.html`

**1. Objet de l’écran**
- Déclarez vos dépenses professionnelles au fil du mois, puis soumettez la note en fin de mois pour être remboursé.
- Remboursement par la paie (export des éléments variables) ou par virement.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- brouillon Note du mois en brouillon affiché
- ajout Ajouter une dépense
- ajout-plafond Dépense au-delà du plafond
- ajout-ik Indemnités kilométriques
- soumise Note soumise
- refusee Note refusée (août)
- vide Aucune dépense ce mois-ci
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**5. Règles métier**
RG-CONF-05, RG-NDF-01, RG-NDF-02, RG-NDF-03, RG-NDF-04, RG-TR-01

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Statut de la note — Brouillon → Soumise → Validée (validation unique, ou automatique pour BU, DD, AD, SA) → Remboursée ; ou Refusée avec motif. — F-045, RG-NDF-04
- Lignes de dépense — Une ligne par dépense avec justificatif obligatoire. HT = TTC − TVA récupérable. Mission pré-remplie depuis la mission active. — RG-NDF-01
- Refacturable au client — Proposé selon la clause de frais du contrat actif à la date. Les refacturables validés partent sur la pré-facture suivante en « frais refacturés », hors CA et hors marge. — RG-NDF-02
- Repas et titre-restaurant — Un repas remboursé un jour où un titre est attendu : simple avertissement à la saisie ; à la validation, le titre du jour passe à 0 (pas de double avantage). — RG-CONF-05, RG-TR-01
- Indemnités kilométriques — Kilomètres × barème de l’année selon la puissance fiscale déclarée. Calcul affiché en direct. — RG-NDF-03
- Plafond de la politique de frais — Une ligne au-delà du plafond n’est pas bloquée : elle est signalée au valideur, qui voit le justificatif. — RG-NDF-04
- Soumettre la note du mois — Contrôles : plafonds, doublons, jour d’absence. Puis validation unique par un utilisateur de rôle autre que Salarié, jamais l’auteur. Email EM-33 à chaque décision. — RG-NDF-04, EM-33
- Notes précédentes — Statut, valideur, mode de remboursement, motif de refus éventuel. — EM-33
- Validation automatique — Les notes des Responsables de BU, du Directeur du développement, des Administrateurs et des Super administrateurs sont validées automatiquement (mode « automatique » tracé). — RG-NDF-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-045

**8. Tâches automatiques et emails · 1**
EM-33

**9. Critères d’acceptation · 8**
CA-050, CA-100, CA-101, CA-187, CA-217, CA-303, CA-304, CA-305

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-19

## E-34 · Validation des frais
`mq/e-34-validation-frais.html`

**1. Objet de l’écran**
- Jamais ses propres notes : la liste exclut les notes de l’utilisateur connecté.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Manager ESN, ADV, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- a-valider Notes à valider affiché
- detail Détail d’une note (dépassement)
- auto Notes validées automatiquement
- refuser Refuser une note
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA, astreintes, frais, éléments variables — Base Pulsar — Saisie salariés et managers
- Titres-restaurant — PayFit (paramétrage) + Pulsar — D57

**5. Règles métier**
RG-CONF-05, RG-CONF-08, RG-NDF-01, RG-NDF-02, RG-NDF-04

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Notes à valider — Validation unique par un rôle autre que Salarié, jamais l’auteur ; aucune double validation. — RG-NDF-04
- Dépassement de plafond — Signalé au valideur avec le justificatif, sans blocage. — RG-NDF-04
- TVA récupérable — Règle datée de la catégorie, jamais la TVA lue seule ; cadeaux au-delà de 73 € par bénéficiaire et par an : TVA 0. — RG-CONF-08, F-161
- Validées automatiquement — Notes des BU, DD, AD et SA validées automatiquement (mode tracé). — RG-NDF-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-045, F-161

**8. Tâches automatiques et emails · 1**
EM-33

**9. Critères d’acceptation · 9**
CA-100, CA-101, CA-187, CA-193, CA-194, CA-217, CA-303, CA-304, CA-305

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-19

## E-35 · Titres-restaurant
`mq/e-35-titres-restaurant.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- controle Contrôle mensuel affiché
- justifier Écart justifié (motif + pièce)
- commande Commande prévisionnelle Edenred
- parametrage Alerte de paramétrage (exonération)
- v2-attribuer V2 · Titres à attribuer (PayFit)
- v2-fige V2 · Liste figée (Edenred)
- v2-controle V2 · Contrôle après clôture de paie
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA, astreintes, frais, éléments variables — Base Pulsar — Saisie salariés et managers
- Titres-restaurant — PayFit (paramétrage) + Pulsar — D57

**5. Règles métier**
RG-CONF-04, RG-TR-01, RG-TR-02, RG-TR-03, RG-TR-04, RG-TR-05

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Contrôle CRA ↔ bulletin — Titres attendus (CRA validé : 1 par jour à 1 ; improductifs : jours ouvrés − absences) comparés aux titres sur bulletin (API PayFit). — RG-TR-01, RG-TR-02
- Compensation — Écart ≠ 0 : « à corriger », compensation = −écart sur la prochaine commande exportée. « OK traité » posé automatiquement quand la compensation figure dans l’export, ou en lot par l’ADV. — RG-TR-03
- Écart justifié — Motif choisi dans une liste paramétrable + pièce justificative obligatoires. Le libellé « anomalie voulue » n’existe pas. — RG-CONF-04
- Commande prévisionnelle — M+1 = jours ouvrés − congés et absences posés + compensations détectées ; prête le 25. — RG-TR-05, JOB-21
- Exonération — Part patronale entre 50 % et 60 % de la valeur faciale et ≤ 7,32 € en 2026 ; alerte sinon. — RG-TR-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-067, F-068

**8. Tâches automatiques et emails · 1**
JOB-21

**9. Critères d’acceptation · 8**
CA-050, CA-051, CA-052, CA-053, CA-186, CA-223, CA-275, CA-317

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-20

## E-36 · Éléments variables de paie
`mq/e-36-elements-variables.html`

**1. Objet de l’écran**
- L’API PayFit ne permet pas d’écrire les variables : Pulsar prépare un récapitulatif unique, l’ADV le saisit à la main dans PayFit. Aucune case « saisi » cochée à la main : le statut vient de l’export puis du constat sur bulletin.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- recap Récapitulatif du mois affiché
- regles Règles de primes
- saisie Marquer « Saisie PayFit »
- constat Constat sur bulletin (anomalies)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA, astreintes, frais, éléments variables — Base Pulsar — Saisie salariés et managers
- Titres-restaurant — PayFit (paramétrage) + Pulsar — D57

**5. Règles métier**
RG-PAIE-01, RG-PAIE-02, RG-PRI-01, RG-PRI-02, RG-PRI-03, RG-PRI-04

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Récapitulatif unique — Prêt le 25 : primes salariés dues, primes commerciales validées, astreintes et interventions, remboursements de frais ; détail par salarié ; clôture le dernier jour du mois. — RG-PAIE-01, JOB-11
- Explication de chaque prime — Ex. « intercontrat du 03/10 au 21/10 : prorata 44/64 » ; prorata des jours en mission, toute la période, dernier jour. — RG-PRI-01, RG-PRI-02, UC-21
- Statuts — À exporter → Saisie PayFit (à l’export) → Versé ou Constaté (lecture du bulletin, JOB-10) ; sinon Anomalie. — RG-PAIE-02, JOB-10
- Règles de primes — Conditions de présence en mission, montants nets convertis en brut estimé (taux 0,78), périodicité. — F-044, RG-PRI-03
- Anomalies au constat — Prime due non trouvée sur le bulletin ou prime sans règle : anomalie, tâche ADV. — RG-PRI-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-044, F-050, F-168

**8. Tâches automatiques et emails · 3**
JOB-10, JOB-11, EM-18

**9. Critères d’acceptation · 7**
CA-090, CA-091, CA-092, CA-259, CA-260, CA-283, CA-322

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 2**
UC-21, UC-41

## E-36C · Créer une règle de prime
`mq/e-36c-creer-regle.html`

**1. Objet de l’écran**
- Paramétrer une prime versée automatiquement aux salariés concernés.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- saisie Saisie affiché
- net Montant exprimé en net
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Règle de prime — Condition, montant, périodicité et population ; la règle calcule chaque mois les primes dues, reprises dans le récapitulatif PayFit. — F-136
- Montant net — Un montant net est converti en brut estimé pour la paie ; le brut réel est constaté sur le bulletin. — RG-PAI-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-40 · Facturation du mois
`mq/e-40-facturation.html`

**1. Objet de l’écran**
- Pulsar n’émet aucune facture : l’ADV crée la facture à la main dans Pennylane à partir de la pré-facture, puis Pulsar la lit et la rapproche.
- Le dépôt sur les portails clients est prévu au lot de développement 2.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- prefactures Pré-factures de novembre affiché
- detail Détail d’une pré-facture
- ecart Écart avec la facture Pennylane
- bloquee Pré-facture bloquée
- portails Dépôt sur les portails clients
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Factures clients, encaissements, fournisseurs — Pennylane + Base Pulsar — Synchronisation Pennylane ; Qonto pour les encaissements

**5. Règles métier**
RG-ACT-05, RG-COUT-05, RG-CRA-08, RG-CTR-06, RG-FAC-01, RG-RECT-01

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Génération — Pré-facture créée à l’événement « CRA verrouillé » (balayage quotidien JOB-08 à 7 h) : jours du CRA (hors non facturables) × TJM consolidé + majorations ± rattrapages ; frais refacturables en lignes séparées, hors CA. — RG-FAC-01, JOB-08
- Statuts — Prête → Facture créée dans Pennylane (rapprochement automatique) ; Écart si la facture Pennylane diffère ; Bloquée seulement si contrat non actif ou bon de commande épuisé. — RG-FAC-01, F-080
- Ligne de rattrapage — Créée par la correction d’un CRA verrouillé : « Rattrapage {mois} : ±N jours ». — RG-RECT-01
- Jours non facturables — Au-delà du plafond : exclus de la pré-facture sans la bloquer, valorisés en perte (jours × TJM). — RG-ACT-05
- Bon de commande — Consommation = HT facturé rattaché ; alerte à 80 % ; une pré-facture qui ferait dépasser le bon est bloquée. — RG-CTR-06
- Récapitulatif quotidien — Email à l’ADV : prêtes, bloquées, écarts, CRA manquants. — EM-17
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-080, F-084, F-178

**8. Tâches automatiques et emails · 4**
JOB-08, JOB-42, EM-17, EM-51

**9. Critères d’acceptation · 11**
CA-014, CA-022, CA-225, CA-226, CA-229, CA-279, CA-289, CA-290, CA-291, CA-292, CA-323

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-22

## E-41 · Factures et encaissements
`mq/e-41-factures.html`

**1. Objet de l’écran**
- Factures lues dans Pennylane (synchronisation toutes les 15 minutes et webhooks). Commercial et BU voient les factures de leur périmètre, en lecture.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- liste Toutes les factures affiché
- retard En retard
- balance Balance âgée
- relance Relance à envoyer
- demeure Mise en demeure à valider
- v2-solution V2 · Factures Solution (Pennylane)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Factures clients, encaissements, fournisseurs — Pennylane + Base Pulsar — Synchronisation Pennylane ; Qonto pour les encaissements

**5. Règles métier**
RG-FAC-02, RG-FAC-03, RG-FAC-04, RG-FAC-05, RG-FAC-06, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Statut de paiement — Lu dans Pennylane : non payée, partiellement payée (somme rapprochée < TTC), soldée (= TTC). Date d’encaissement = date de crédit bancaire. — RG-FAC-02, JOB-04
- Relances — J-3 rappel, J+7 niveau 1, J+15 niveau 2, J+30 niveau 3 avec copie au commercial, J+45 mise en demeure (validée par l’ADV). — RG-FAC-03, JOB-09, EM-15, EM-16
- Échéance — « N jours » = date de facture + N ; « N jours fin de mois » selon la méthode du client (A ou B). — RG-FAC-04
- DSO réel — Moyenne, pondérée par le montant, des jours entre émission et encaissement sur 12 mois glissants. — RG-FAC-05
- Note de risque — 0 à 100 : retard moyen, encours échu, concentration du client, incidents (paramétrable). — RG-FAC-06
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-081, F-082

**8. Tâches automatiques et emails · 4**
JOB-04, JOB-09, EM-15, EM-16

**9. Critères d’acceptation · 8**
CA-003, CA-004, CA-110, CA-111, CA-112, CA-231, CA-234, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-42 · Fournisseurs à payer
`mq/e-42-fournisseurs-a-payer.html`

**1. Objet de l’écran**
- Fournisseurs à payer.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- apayer Factures fournisseurs affiché
- sepa Préparer le lot SEPA
- bloque « Ne pas faire le virement »
- attendues Relevés et factures attendus
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Factures fournisseurs — Portail (dépôt) et E-117 (Solution validée) — D390

**5. Règles métier**
- KPI calculés sur les lignes filtrées (D393).
- « Payé quand payé » : date saisie par l’ADV (D391).
RG-CONF-02, RG-CONF-03, RG-COUT-08, RG-FAC-07, RG-REL-02

**6. Actions et effets**
- Saisir la date de règlement — Payé quand payé (D391)
- Éléments de l’écran (annotations)
- Rapprochement — Chaque facture fournisseur est rapprochée du relevé d’activité validé et du bon à facturer (jours × tarif d’achat ± rattrapages + frais justifiés). — RG-REL-02, RG-FAC-07
- Payé quand payé — Payable seulement quand la facture client liée est soldée. — RG-FAC-07
- Vigilance — Contrat ≥ 5 000 € HT : attestation URSSAF vérifiée et pièces à jour à la date du paiement. Sinon : « Ne pas faire le virement » et exclusion du fichier SEPA. Vérification quotidienne (JOB-39). — RG-CONF-02, RG-CONF-03, JOB-39, F-157
- Paiement par lot — L’Administrateur sélectionne et valide (code de double authentification redemandé) ; fichier SEPA à importer dans Qonto ; rapprochement bancaire → Payée, EM-39 au fournisseur. Écart facture / bon à facturer : ligne bloquée ; IBAN modifié depuis moins de 30 jours : signalé. — F-083, EM-39, RG-FAC-07
- Attendus — Le 3 du mois : relevés d’activité manquants et factures non reçues ; email au fournisseur et tâche ADV. — JOB-34
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-083, F-156, F-157

**8. Tâches automatiques et emails · 7**
JOB-08, JOB-34, JOB-39, EM-17, EM-39, EM-41, EM-45

**9. Critères d’acceptation · 8**
CA-184, CA-185, CA-227, CA-228, CA-251, CA-258, CA-282, CA-306

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D390, D391, D393

**11. Cas d’usage de référence · 2**
UC-24, UC-37

## E-45 · Ma variable
`mq/e-45-ma-variable.html`

**1. Objet de l’écran**
- Le contenu s’adapte au rôle : Commercial (commission sur marge), Partenaire interne SDR (prime par affaire), Responsable de BU et Directeur du développement (composante directe + management).
- Question ouverte affichée : la commission d’équipe du Responsable de BU.

**2. Accès et droits**
- Rôles autorisés : Commercial ESN, SDR, Responsable BU ESN, Directeur du développement, Super administrateur, Administrateur (direction), Commercial Solution, Avant-vente Solution, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- trimestre Trimestre en cours affiché
- releve Relevé du T3 (remis le 15 oct.)
- conditions Conditions annuelles
- contester Contester une ligne
- perdue Mission sous la marge minimum
- sol-variable V2 · Variable Solution
- v2-dd V2 · Variable DD en deux parts
- v2-sdr V2 · Prime SDR par activité
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-VAR-01, RG-VAR-03, RG-VAR-04, RG-VAR-05, RG-VAR-07, RG-VAR-08, RG-VAR-11, RG-VAR-14, RG-VAR-15, RG-VAR-16

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Statuts d’une prime — Potentielle (pipeline pondéré) → théorique (facturé ou signé) → acquise (facture soldée, ou signature) → validée (Admin) → saisie PayFit → versée ; ou perdue / régularisée. — RG-VAR-04, RG-VAR-05
- Assiette — Marge brute des factures de l’affaire dans la période × quote-part d’attribution. — RG-VAR-01
- Barème — Paliers globaux : le taux du palier atteint s’applique à toute l’assiette. Tranches : chaque tranche reçoit son taux. — RG-VAR-03
- Plan appliqué — Celui en vigueur à la date d’émission de la facture (ou de signature) ; affiché ligne par ligne avec sa version. — RG-VAR-15, UC-47
- Marge minimum par mission — Mission sous le seuil du plan : aucune commission. Au-dessus : calcul normal. Aucun seuil global. — RG-VAR-14
- Prime par affaire (SDR) — min(montant unitaire × N, plafond annuel − primes acquises) ; N = affaires dont la 1re facture est soldée dans le trimestre. — RG-VAR-08, RG-VAR-07
- Conditions annuelles — Évaluées au 31/12 ; avant, « théorique sous condition » avec jauge ; non remplie = prime perdue. — RG-VAR-11, UC-27
- Contestation — Dans les 30 jours de la remise, texte + pièce ; réponse sous 15 jours par le DD ou le BU, décision finale de l’Administrateur. — UC-28, EM-49, EM-50
- Relevé trimestriel — Arrêté le 5 du mois suivant le trimestre, PDF remis au plus tard le 15. — JOB-12
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-104

**8. Tâches automatiques et emails · 5**
JOB-12, JOB-13, EM-19, EM-49, EM-50

**9. Critères d’acceptation · 13**
CA-071, CA-073, CA-075, CA-076, CA-079, CA-233, CA-246, CA-285, CA-293, CA-294, CA-295, CA-320, CA-321

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 2**
UC-27, UC-28

## E-46 · Plans de variable
`mq/e-46-plans-variable.html`

**1. Objet de l’écran**
- Questions ouvertes affichées : commission d’équipe du Responsable de BU, période d’appréciation de la marge minimum par mission.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- liste Plans et bénéficiaires affiché
- plan Détail d’un plan
- version Nouvelle version au 1er juillet
- bu Plan Responsable de BU
- v2-briques V2 · Briques Solution et prime SDR par activité
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs — Calculés par Pulsar — À partir des affaires, contrats, CRA, factures ; objectifs paramétrés

**5. Règles métier**
RG-VAR-01, RG-VAR-02, RG-VAR-03, RG-VAR-07, RG-VAR-10, RG-VAR-11, RG-VAR-14, RG-VAR-15

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Versions datées — Chaque plan a une période de validité et un numéro de version ; une modification crée une nouvelle version, l’ancienne reste consultable. Plan applicable = celui en vigueur à la date de facture (ou de signature). — RG-VAR-15, UC-47
- Composantes — Commission sur marge (paliers ou tranches), prime par affaire, prime à la signature, composante management (excluant les affaires déjà commissionnées en direct). — F-103, RG-VAR-03, RG-VAR-10
- Marge minimum par mission — Seuil propre à chaque plan ; sous le seuil, aucune commission sur la mission. — RG-VAR-14
- Plafond annuel — Proraté en année d’entrée et de sortie (mois commencé compté), non reportable. — RG-VAR-07
- Conditions annuelles — Croissance d’un indicateur vs N-1, seuil minimum ; évaluées au 31/12. — RG-VAR-11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-103

**9. Critères d’acceptation · 11**
CA-071, CA-075, CA-078, CA-079, CA-233, CA-239, CA-246, CA-285, CA-293, CA-294, CA-321

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-47

## E-46C · Créer un plan de variable
`mq/e-46c-creer-plan.html`

**1. Objet de l’écran**
- Définir les règles de calcul de la variable d’une population, datées et versionnées.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- saisie Saisie affiché
- chevauchement Chevauchement de périodes
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-VAR-03, RG-VAR-10

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Composantes — Commission sur marge (paliers ou tranches), prime par affaire, prime à la signature, composante management. — F-103, RG-VAR-10
- Marge minimum — Sous la marge minimum par mission, la mission n’est pas commissionnée. — RG-VAR-03
- Période — Deux versions actives d’un même plan ne peuvent pas se chevaucher : une facture suit le plan en vigueur à sa date. — F-103
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-103

**9. Critères d’acceptation · 3**
CA-071, CA-078, CA-233

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-47 · Primes à valider
`mq/e-47-primes-a-valider.html`

**1. Objet de l’écran**
- Le DD et le Responsable de BU voient leur équipe et répondent aux contestations ; seul l’Administrateur valide et tranche.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- avalider Primes acquises à valider affiché
- contestations Contestations
- repondre Répondre à une contestation
- validees Validées (vers la paie)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs — Calculés par Pulsar — À partir des affaires, contrats, CRA, factures ; objectifs paramétrés

**5. Règles métier**
RG-PAIE-01, RG-VAR-04, RG-VAR-09, RG-VAR-12

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Validation — Acquise → validée par un Administrateur → export vers PayFit avec les éléments variables (E-36) → versée au constat sur bulletin. — RG-VAR-04, RG-PAIE-01
- Contestations — Réponse écrite sous 15 jours (rappel J+10) par le DD ou le BU ; décision finale de l’Administrateur : acceptée (régularisation le mois suivant) ou refusée (motif). — UC-28, EM-49, EM-50
- Avoir après prime — Avoir dans les 3 mois suivant l’encaissement : déduction sur les primes de la période suivante, jamais sur le fixe. — RG-VAR-09
- Départ — Seuls les faits générateurs datés au plus tard du dernier jour du contrat comptent ; versement au solde de tout compte. — RG-VAR-12
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-104

**8. Tâches automatiques et emails · 7**
JOB-11, JOB-12, JOB-13, EM-18, EM-19, EM-49, EM-50

**9. Critères d’acceptation · 6**
CA-077, CA-081, CA-285, CA-294, CA-320, CA-322

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-50 · Tableaux de bord
`mq/e-50-tableaux-de-bord.html`

**1. Objet de l’écran**
- Tableaux de bord ; vue direction Solution, ESN et total, avec graphiques d’évolution.
- Un tableau par profil (changez de rôle) ; chaque indicateur ouvre la liste qui le compose.
- « Argent perdu » : Administrateurs ; DD et BU sur leur périmètre.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Manager ESN, Delivery ESN, ADV, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- tableau Mon tableau de bord affiché
- perdu Argent perdu ce mois-ci
- ciseau Alerte effet ciseau
- trajectoire Trajectoire vs objectifs
- rapports Constructeur de rapports
- v2-conso V2 · Consolidé Solution / ESN
- sol-tableau V2 · Tableau Solution
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CA signé, pipe, forecast — Affaires Pulsar — Calcul
- Marge ESN — Contrats, CRA, coûts PayFit — RG-COUT
- Objectifs — Paramétrage

**5. Règles métier**
- Solution : aucune marge (D18). Pas d’objectif 7 M€.
- Sélecteur Mois / Trimestre commun aux deux activités (D102).
- CA par personne ventilé selon l’activité de l’affaire.
RG-ACT-05, RG-COUT-09, RG-COUT-10, RG-COUT-11, RG-COUT-12, RG-SEC-02

**6. Actions et effets**
- Mois / Trimestre — Recalcule les séries
- Ligne « prochaines étapes » — Ouvre l’affaire
- Éléments de l’écran (annotations)
- Argent perdu ce mois-ci — Jours non facturables au-delà du plafond (jours × TJM) + coût de l’intercontrat (coût réel des jours, primes de mission suspendues déduites). Recalcul chaque nuit (JOB-05). — F-108, RG-ACT-05, RG-COUT-11, JOB-05
- TACE — Jours facturés / (jours ouvrés − congés − absences), productifs régie seulement. — RG-COUT-09
- Marge par jour — Marge brute / jours facturés. — RG-COUT-10
- Effet ciseau — Hausse de coût d’un consultant sans hausse de TJM qui fait passer la marge sous le seuil ou la réduit de plus de 3 points : alerte au commercial, au BU et à l’Administrateur. — F-176, RG-COUT-12
- Trajectoire vs objectifs paramétrés — Cockpit : réalisé, forecast hebdomadaire (pipeline pondéré + missions en cours) et atterrissage. — F-106
- Périmètre — Le commercial ne voit que ses affaires et missions ; salaires et coûts des productifs régie visibles, jamais ceux des improductifs. — RG-SEC-02, CA-234
- Rapports — Constructeur de rapports, export Excel, envois programmés. — F-109
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 6**
F-101, F-105, F-106, F-108, F-109, F-176

**8. Tâches automatiques et emails · 2**
JOB-05, JOB-41

**9. Critères d’acceptation · 11**
- Les totaux = Solution + ESN.
CA-003, CA-004, CA-022, CA-234, CA-235, CA-237, CA-269, CA-284, CA-307, CA-323

**10. Décisions de cadrage · 9**
D3, D4, D7, D18, D24, D50, D76, D77, D102

## E-51 · Trésorerie
`mq/e-51-tresorerie.html`

**1. Objet de l’écran**
- Solde de départ lu dans Qonto chaque nuit ; flux prévus calculés depuis les factures, les pré-factures, la paie et les fournisseurs.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- s13 13 semaines affiché
- m12 12 mois
- pessimiste Scénario pessimiste
- seuil Alerte sous le seuil
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs — Calculés par Pulsar — À partir des affaires, contrats, CRA, factures ; objectifs paramétrés

**5. Règles métier**
RG-FAC-04, RG-FAC-05, RG-FAC-07

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Plan de trésorerie — 13 semaines ou 12 mois, trois scénarios ; recalcul chaque nuit à 5 h 30 et alerte aux Administrateurs sous le seuil. — F-085, JOB-31
- Encaissements prévus — Factures non soldées à leur échéance (corrigée du DSO réel du client), puis pré-factures et CA des contrats actifs. — RG-FAC-04, RG-FAC-05
- Décaissements prévus — Paie et charges sociales, fournisseurs « payé quand payé », TVA, loyers et abonnements récurrents. — RG-FAC-07
- Scénarios — Central : DSO réel. Optimiste : échéance contractuelle. Pessimiste : DSO + 15 jours et fins de mission non renouvelées. — F-085
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-085

**8. Tâches automatiques et emails · 1**
JOB-31

**9. Critères d’acceptation · 4**
CA-110, CA-227, CA-230, CA-231

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-52 · Compte de résultat et budget
`mq/e-52-resultat-budget.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- bu Par BU (cumul 2026) affiché
- budget Réel contre budget
- mois Mois par mois
- saisie Saisie du budget 2027
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs — Calculés par Pulsar — À partir des affaires, contrats, CRA, factures ; objectifs paramétrés

**5. Règles métier**
RG-BU-01, RG-CONF-07, RG-COUT-05, RG-COUT-06, RG-COUT-09, RG-COUT-10

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Chiffre d’affaires régie — Σ jours facturés × TJM consolidé + majorations ; frais refacturés exclus. — RG-COUT-05
- Marge brute — CA régie − coût direct − commissions tiers − frais non refacturés − écart négatif sur frais refacturés. — RG-COUT-06
- TACE — Jours facturés / (jours ouvrés − congés − absences), salariés productifs régie seulement. — RG-COUT-09
- Rattachement BU — CA et marge rattachés à la BU du commercial attributaire à la date de facture (organigramme daté). — RG-BU-01
- Budget — Saisi par BU et par mois ; écarts en € et en % ; versions figées à la validation. — F-107
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-049, F-107

**9. Critères d’acceptation · 6**
CA-191, CA-192, CA-220, CA-236, CA-279, CA-296

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-53 · Simulateur
`mq/e-53-simulateur.html`

**1. Objet de l’écran**
- Fixez le bon TJM : à partir d’un salaire, voyez le coût réel, la marge et la commission avant de proposer un consultant.
- Paramètres affichés (taux de charges 45 %, jours facturables 210, barème mutuelle…) : valeurs d’exemple, administrables sur E-90 avec date d’effet.
- Le calcul est réel : modifiez les champs à gauche.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- salarie Salarié : simulation affiché
- alerte-marge Marge sous la marge minimum
- alerte-syntec Salaire sous le minimum Syntec
- comparaison Comparer salarié, freelance, portage
- enregistrer Enregistrer sur un positionnement
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-COUT-01, RG-COUT-02, RG-COUT-06, RG-COUT-07, RG-COUT-08, RG-TR-04, RG-VAR-14

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Entrées — Depuis un positionnement ou de zéro : statut, rémunération (brut ou net souhaité), primes, TJM, jours. — F-102
- Coût employeur — Coût = brut × (1 + taux de charges) + prime de vacances Syntec × (1 + taux de charges) + part patronale des titres-restaurant + part patronale mutuelle + part patronale prévoyance, en lignes séparées. — F-102, RG-COUT-01, RG-TR-04
- Marge et taux — Marge = CA − coût ; taux arrondi à 0,01 point ; TJM minimum pour 15 % et 20 % de marge. — RG-COUT-06, RG-COUT-07
- Alertes — Minimum Syntec, minimum lié au titre de séjour, marge sous la « marge minimum par mission » du plan de commission (pas de commission). — RG-VAR-14
- Comparaison des statuts — Salarié, freelance, portage côte à côte : coût jour, marge, taux. Coût freelance = tarif d’achat (+ frais de gestion du portage). — RG-COUT-08
- Enregistrer sur un positionnement — La simulation enregistrée sert de coût prévisionnel tant qu’aucune paie n’est clôturée. — RG-COUT-02
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-102

**8. Tâches automatiques et emails · 1**
JOB-05

**9. Critères d’acceptation · 6**
CA-053, CA-061, CA-170, CA-215, CA-246, CA-321

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-30

## E-55 · Matériel
`mq/e-55-materiel.html`

**1. Objet de l’écran**
- Matériel.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- inventaire Inventaire affiché
- preter Prêter un matériel
- retard Restitution en retard
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Matériel — Saisi — D358

**5. Règles métier**
- Aucun don de matériel.
RG-MAT-01

**6. Actions et effets**
- Prêter
- Restituer
- Ajouter / modifier
- Éléments de l’écran (annotations)
- Inventaire — Matériel (référence, nom, description), détenteur, entrée en stock, prix HT et TTC (NC si non communiqué, exclu du total), garantie, statut (Prêté, En stock, Non restitué, En réparation, Réformé), factures. Total HT en haut à droite du tableau, selon les filtres. Le statut « donné » n’existe pas. — F-046, RG-MAT-01
- Restitution en retard — À la date de sortie, tout matériel prêté non restitué crée une tâche et une alerte (contrôle chaque jour à 7 h 30). — RG-MAT-01, JOB-26
- Prêt — Bon de prêt généré et signé par le salarié ; il rejoint ses documents. — F-046
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-046

**8. Tâches automatiques et emails · 2**
JOB-26, EM-34

**9. Critères d’acceptation · 1**
CA-203

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D358

## E-56 · Documents réglementaires
`mq/e-56-documents-reglementaires.html`

**1. Objet de l’écran**
- Commerciaux, BU, DD et Delivery consultent et envoient ; l’ADV et les Administrateurs déposent.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Commercial ESN, Responsable BU ESN, Delivery ESN, Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- liste Documents de la société affiché
- perime Document périmé (fenêtre bloquante)
- envoyer Envoyer à un client
- historique Historique des versions
- deposer Déposer une nouvelle version
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents réglementaires, registres — Base Pulsar — JOB-01 renouvellement des pièces

**5. Règles métier**
RG-DOC-01, RG-DOC-02, RG-DOC-05, RG-DOC-06, RG-DOC-07, RG-DOC-08, RG-MAIL-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Filtre par société — Bascule au-dessus du tableau : toutes les sociétés du groupe ou une société (CELANEO TECH, GROUPE CELANEO…), avec le nombre de documents ; colonne Société dans le tableau. — D290
- Validité — Périmé si aujourd’hui > date d’émission + validité (3 mois par défaut ; attestation fiscale 12 mois ; RC Pro à son échéance). Fenêtre bloquante à chaque connexion ADV et Administrateur tant qu’il n’est pas remplacé. — RG-DOC-05, RG-DOC-06
- Versions — Chaque dépôt crée une version _vNN ; aucune n’est supprimée ni écrasée. La ligne montre la version en vigueur et « Historique (n) ». — RG-DOC-01, RG-DOC-07, RG-DOC-08
- Contrôle des dates — Date d’établissement ≤ aujourd’hui ; expiration > établissement ; refus si déjà expiré. — RG-DOC-02
- Envoi — Sélection de documents en vigueur, envoi depuis Pulsar à un contact client, tracé dans le journal des emails. — F-144, RG-MAIL-02
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-144

**8. Tâches automatiques et emails · 7**
JOB-01, JOB-23, JOB-33, EM-10, EM-11, EM-13, EM-37

**9. Critères d’acceptation · 8**
CA-120, CA-122, CA-123, CA-124, CA-278, CA-286, CA-287, CA-288

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D290

**11. Cas d’usage de référence · 1**
UC-31

## E-57 · Titres de séjour
`mq/e-57-titres-sejour.html`

**1. Objet de l’écran**
- Commercial, Delivery et BU ne voient qu’un voyant sur les fiches (jamais le document) ; l’ADV et les Administrateurs voient ce tableau.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Commercial ESN, Delivery ESN, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- tableau Tableau de bord affiché
- echeance Titre à J-30
- expire Titre expiré (J0, sans récépissé)
- mission Contrat au-delà du titre
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents réglementaires, registres — Base Pulsar — JOB-01 renouvellement des pièces

**5. Règles métier**
RG-DOC-08, RG-ETR-01, RG-ETR-02, RG-ETR-03, RG-ETR-04

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Autorisation requise — Si la nationalité n’est ni UE, ni EEE, ni suisse. — RG-ETR-01
- Rappels — J-150, J-120, J-90, J-75, J-60, J-30, J-15, J-7, J-1, J0 (paramétrables par type) ; tâche quotidienne à 7 h. — RG-ETR-02, JOB-17
- À J0 sans document valide — Mission suspendue, CRA bloqué ; interdiction de démarrer, positionner, prolonger ou renouveler ; alerte aux Administrateurs. — RG-ETR-03
- Fin de contrat au-delà du titre — Alerte si la fin d’un contrat de mission ou d’un avenant dépasse l’expiration du titre. — RG-ETR-04
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-048

**8. Tâches automatiques et emails · 2**
JOB-17, EM-12

**9. Critères d’acceptation · 5**
CA-130, CA-131, CA-132, CA-219, CA-288

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-07

## E-58 · Effectif et obligations
`mq/e-58-effectif.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- effectif Effectif et seuils affiché
- seuil50 Seuil de 50 en approche
- obligations Obligations activées
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents réglementaires, registres — Base Pulsar — JOB-01 renouvellement des pièces

**5. Règles métier**
RG-EFF-01, RG-EFF-02, RG-EFF-03, RG-EFF-04

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Effectif — Mensuel = somme des ETP (temps partiel au prorata), hors exclusions ; annuel = moyenne des 12 effectifs mensuels de N-1. — RG-EFF-01
- Activation des obligations — « 12 mois consécutifs » : effectif mensuel ≥ seuil 12 mois de suite ; « 5 ans » : effectif annuel ≥ seuil 5 années civiles de suite ; compteur remis à zéro sous le seuil. — RG-EFF-02
- Alerte anticipée — Quand la projection (plan de recrutement) atteint un seuil dans les 6 mois. — RG-EFF-03, EM-40, JOB-22
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-152

**8. Tâches automatiques et emails · 2**
JOB-22, EM-40

**9. Critères d’acceptation · 3**
CA-140, CA-254, CA-267

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-59 · Élections
`mq/e-59-elections.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Salarié, Élu CSE.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- calendrier Calendrier électoral affiché
- listes Listes et candidatures
- candidater Déposer ma candidature
- resultats Résultats et salariés protégés
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents réglementaires, registres — Base Pulsar — JOB-01 renouvellement des pièces

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Calendrier — Étapes légales datées (information, invitation des syndicats, protocole préélectoral, listes, scrutin, proclamation) avec communications associées. — F-153
- Candidatures — Dépôt par le salarié, liste par collège, contrôle des éligibilités. — F-153
- Salariés protégés — Élus et candidats marqués « protégés » avec date de fin de protection : alerte avant toute rupture. — F-153
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-153

**9. Critères d’acceptation · 1**
CA-255

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-60 · Espace CSE
`mq/e-60-espace-cse.html`

**1. Objet de l’écran**
- Espace réservé aux élus du CSE (rôle CSE, ici Hugo PERRIN). Prévu au lot de développement 3.

**2. Accès et droits**
- Rôles autorisés : Élu CSE, Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- accueil Accueil de l’espace affiché
- reunion Préparer une réunion
- bdese Informations et consultations
- budget Budgets du CSE
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Espace CSE — Ordres du jour, procès-verbaux, consultations, budgets ; documents partagés avec la direction, sans accès aux données individuelles de paie. — F-154
- Budgets — Budget de fonctionnement et budget des activités sociales et culturelles, calculés sur la masse salariale (lecture PayFit). — F-154
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-153, F-154

**9. Critères d’acceptation · 2**
CA-255, CA-256

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-61 · Journal des emails
`mq/e-61-journal-emails.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- journal Journal affiché
- erreur Envois en erreur
- detail Détail d’un email
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels, utilisateurs, rôles, connecteurs — Base Pulsar — Super administrateur et Administrateur

**5. Règles métier**
RG-CONF-12, RG-MAIL-01, RG-MAIL-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Journal — Tout email est enregistré avant envoi ; enregistrement non modifiable ; conservation 6 ans minimum. Un onglet « Emails » existe aussi sur les fiches société et ressource. — RG-MAIL-01, RG-CONF-12, F-147
- Expéditeur — contact-pulsar@celaneo.com ; l’initiateur d’un envoi manuel est en copie et en adresse de réponse. — RG-MAIL-02
- File d’envoi — Envoi en continu, nouvelles tentatives, erreurs visibles ici. — JOB-35
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-147

**8. Tâches automatiques et emails · 1**
JOB-35

**9. Critères d’acceptation · 4**
CA-124, CA-150, CA-151, CA-201

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-34

## E-70 · Mon espace
`mq/e-70-mon-espace.html`

**1. Objet de l’écran**
- Votre espace personnel : votre situation, ce qui vous attend et l’accès à toutes vos rubriques.
- Accueil du salarié. Changez de rôle : un improductif (ADV, Commercial…) voit « Équipe interne » et pas de CRA (RG-CRA-05).
- Toutes les tâches ouvrent directement l’écran concerné.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- mission En mission affiché
- intercontrat En intercontrat
- incomplet Dossier incomplet (CRA bloqué)
- a-lire Nouveau document à lire
- onboarding Onboarding en cours
- a-jour Tout est à jour
- v2-conges V2 · Congés et absences
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**5. Règles métier**
RG-CRA-01, RG-CRA-05, RG-DOC-02, RG-DOC-04, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Ma situation — Mission en cours (nom du client) ou « Intercontrat » ; « Équipe interne » ou « Équipe forfait » selon la catégorie. Aucune donnée financière de mission (TJM, marge). — F-141, RG-SEC-02
- À faire — CRA du mois, documents à renouveler, documents à lire. Chaque ligne ouvre directement l’objet. — F-141, EM-10, EM-25
- Mon dossier est-il complet ? — Toutes les pièces obligatoires validées et non expirées + documents obligatoires lus et signés. Sinon : CRA bloqué. — RG-DOC-04, RG-CRA-01
- Mes rubriques — Accès en un clic à chaque rubrique de l’espace salarié, avec un compteur d’éléments en attente. — F-141
- Onboarding en cours — Tant que l’onboarding n’est pas terminé, l’accueil renvoie vers l’étape où le salarié s’est arrêté. — F-140, UC-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-140, F-141

**8. Tâches automatiques et emails · 4**
JOB-01, EM-10, EM-11, EM-25

**9. Critères d’acceptation · 12**
CA-003, CA-004, CA-031, CA-032, CA-035, CA-120, CA-160, CA-161, CA-162, CA-163, CA-234, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-71 · Onboarding
`mq/e-71-onboarding.html`

**1. Objet de l’écran**
- Parcours d’environ 20 minutes, une étape par écran, enregistrement automatique à chaque champ, reprise à l’étape quittée.
- Deux temps : tout lire (10 à 13), puis tout signer en une fois (14).
- Les boutons Précédent / Suivant font avancer réellement le parcours.
- Les contenus des documents sont ceux de l’onglet « Annexes — dossier d’accueil », à faire valider par l’avocat.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 18**
- e1 Étape 1 · Bienvenue affiché
- e2 Étape 2 · Identité
- e3 Étape 3 · Coordonnées
- e4 Étape 4 · Situation familiale
- e5 Étape 5 · Pièce d’identité
- e5-expiree Étape 5 · pièce expirée refusée
- e6 Étape 6 · Droit de travailler (UE)
- e6-hors-ue Étape 6 · hors UE / EEE / Suisse
- e7 Étape 7 · Sécurité sociale et mutuelle
- e8 Étape 8 · Coordonnées bancaires
- e8-iban Étape 8 · IBAN invalide
- e9 Étape 9 · Informations complémentaires
- e10 Étape 10 · Règlement intérieur (lecture)
- e11 Étape 11 · Charte qualité et conduite
- e12 Étape 12 · Santé, sécurité, prévention
- e13 Étape 13 · Autres informations obligatoires
- e14 Étape 14 · Signature électronique
- e15 Étape 15 · C’est terminé
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CONF-06, RG-DOC-01, RG-DOC-02, RG-DOC-04

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Barre de progression — Numéro et nom des 15 étapes, regroupées en trois temps. Reprise automatique à l’étape quittée ; on peut revenir sur une étape terminée. — F-140
- Enregistrement automatique — Chaque champ est enregistré à la sortie du champ ; aucune perte en cas de fermeture. — UC-03
- Aide contextuelle — Chaque étape explique à quoi servent les informations demandées (paie, mutuelle, obligations légales). — F-140
- Numéro de sécurité sociale — Clé de contrôle vérifiée ; cohérence avec la date et le lieu de naissance. — UC-03
- Email personnel vérifié — Format contrôlé, vérification par code à 6 chiffres. Adresse autocomplétée sur la Base adresse nationale. — UC-03
- Situation familiale — Usage expliqué à l’écran : mutuelle et congés pour événements familiaux. Dates de naissance des enfants facultatives. — UC-03
- Dépôt d’une pièce — Fichier + date d’établissement + date d’expiration saisies par le salarié, aucune lecture automatique. Refus immédiat si la date d’expiration est passée. — RG-DOC-02, RG-DOC-01
- Droit de travailler en France — UE, EEE, Suisse : la pièce d’identité suffit. Autres nationalités : titre de séjour autorisant à travailler (ou récépissé), autorisation de travail si besoin, passeport ; vérification préfecture côté ADV au moins 2 jours ouvrables avant l’embauche. — UC-03
- Mutuelle et prévoyance — Adhésion avec ayants droit ou demande de dispense (cas de la liste, justificatif, date de fin) ; notices remises et accusées. — RG-CONF-06
- Coordonnées bancaires — IBAN et BIC dans des champs dédiés + RIB avec sa date d’établissement. Clé IBAN contrôlée ; titulaire comparé au nom du salarié. Message sous le champ en cas d’erreur. — UC-03
- Champs facultatifs — Mention « facultatif » visible. Assurance habitation exigée seulement en télétravail ; reconnaissance de travailleur handicapé : déclaration volontaire, accès restreint. — UC-03
- Lecture obligatoire — Écran de lecture dédié avec sommaire et points clés. La case « J’ai lu » ne s’active qu’après avoir fait défiler jusqu’en bas. Lire ne vaut pas signature : tout est signé à l’étape 14. — F-140, UC-03
- Accusés de lecture — Un accusé par information obligatoire (Syntec, éléments essentiels, entretien professionnel, RGPD et outils de contrôle, chartes, bon de prêt, informations liées aux seuils d’effectif). — F-140
- Signature unique — PDF « Dossier d’accueil » généré à la charte, relu par son sommaire, signé en une seule fois par code SMS. Archivé (AAAAMMJJ_DOSACC_NOM-Prenom_SIGNE.pdf), envoyé par email (EM-24). Statut : « Pièces à valider ». — UC-03, EM-24, RG-DOC-01
- C’est terminé — Animation de bienvenue (désactivable) et prochaines étapes : démarrage, mission et client, matériel, visite médicale, premier CRA. — F-140
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-140, F-158

**8. Tâches automatiques et emails · 8**
JOB-01, JOB-36, EM-01, EM-10, EM-11, EM-23, EM-24, EM-42

**9. Critères d’acceptation · 7**
CA-120, CA-123, CA-160, CA-161, CA-162, CA-188, CA-286

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-01

## E-72 · Mon dossier
`mq/e-72-mon-dossier.html`

**1. Objet de l’écran**
- Vos informations personnelles et vos pièces. Tenez-les à jour : un dossier complet est nécessaire pour soumettre votre CRA.
- Chaque modification reste « en attente » jusqu’à validation du service administratif, avant report à la main dans PayFit.
- Changement de RIB : validation ADV sans contre-appel téléphonique (décision du projet).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- nominal Dossier complet (1 pièce à renouveler) affiché
- edition Modification des coordonnées
- attente Modification en attente de validation
- depot Dépôt d’une nouvelle pièce
- depot-erreur Dépôt refusé : dates incohérentes
- expiree Pièce expirée (CRA bloqué)
- refusee Pièce refusée par l’ADV
- historique Historique d’une pièce
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**5. Règles métier**
RG-ANN-01, RG-DOC-01, RG-DOC-02, RG-DOC-03, RG-DOC-04, RG-DOC-07, RG-DOC-08, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- État du dossier — Complet = toutes les pièces obligatoires validées et non expirées + documents obligatoires lus et signés. — RG-DOC-04
- Bloc modifiable — Bouton « Modifier » par bloc. La nouvelle valeur reste « en attente » jusqu’à validation ADV ; une alerte part dans le tableau de bord du service administratif. — UC-04, F-141
- Afficher mon anniversaire — Cochée par défaut. Décochée, l’anniversaire disparaît aussitôt de la carte « Anniversaires » de Ma journée. Seuls le jour et le mois sont jamais affichés. — RG-ANN-01, F-187, CA-326
- Données masquées — Numéro de sécurité sociale, IBAN et téléphone partiellement masqués à l’écran. — RG-SEC-02
- Pièces : version en vigueur — Chaque ligne montre la version en vigueur (vNN, date d’établissement, date d’expiration, statut, voyant) et « Historique (n) ». — RG-DOC-08, RG-DOC-07
- Fenêtre de renouvellement — Email récapitulatif quotidien quand une pièce entre dans sa fenêtre d’alerte (60 jours), rappels 60, 30 et 7 jours avant ; arrêt dès validation de la nouvelle pièce. — RG-DOC-03, EM-10
- Dépôt d’une nouvelle version — Fichier + date d’établissement (≤ aujourd’hui) + date d’expiration (> établissement, refus si passée). Nommage AAAAMMJJ_TYPE_NOM-Prenom_vNN. Jamais d’écrasement : nouvelle version. — RG-DOC-02, RG-DOC-01, RG-DOC-07
- Historique des versions — Toutes les versions, de la plus récente à la plus ancienne : dates, déposée le, par, statut, motif de refus, téléchargement. Aucune version supprimée. — RG-DOC-08, RG-DOC-07
- Pièce refusée — Motif envoyé par email (EM-23) avec un bouton « Déposer ». La version refusée reste dans l’historique. — EM-23, RG-DOC-07
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-141, F-187

**8. Tâches automatiques et emails · 4**
JOB-01, EM-10, EM-11, EM-23

**9. Critères d’acceptation · 13**
CA-003, CA-004, CA-325, CA-326, CA-120, CA-121, CA-123, CA-163, CA-234, CA-286, CA-287, CA-288, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-04

## E-73 · Mes documents
`mq/e-73-mes-documents.html`

**1. Objet de l’écran**
- Tous vos documents en libre-service : ce que vous avez signé, vos bulletins de paie et vos CRA.
- Bulletins de paie visibles uniquement par le salarié concerné, l’ADV, les Administrateurs et le Super administrateur (RG-SEC-02).
- Les relevés CRA sont les PDF des CRA verrouillés, à la charte.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- signes Documents signés affiché
- bulletins Bulletins de paie
- releves Relevés (CRA)
- nouveau Nouvel arrivant (peu de documents)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**5. Règles métier**
RG-DOC-01, RG-SEC-02

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Trois familles de documents — Documents signés électroniquement (onboarding, ordres de mission, avenants, bons de prêt), bulletins de paie, relevés (CRA mensuels verrouillés). — F-141
- Liste téléchargeable — Nom normalisé (date en tête, _vNN), date de signature ou de période, téléchargement. Lecture seule. — RG-DOC-01
- Bulletins de paie — Issus de PayFit. Réservés au salarié concerné, à l’ADV, aux Administrateurs et au Super administrateur ; toute consultation par un tiers est journalisée. — RG-SEC-02, CA-207
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-141

**9. Critères d’acceptation · 7**
CA-003, CA-004, CA-123, CA-163, CA-234, CA-286, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-74 · Informations entreprise
`mq/e-74-informations-entreprise.html`

**1. Objet de l’écran**
- Les règles et informations de votre entreprise, toujours dans leur dernière version.
- Les coordonnées de santé au travail sont des données d’exemple, à paramétrer par société (E-90).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- nominal 1 document à lire affiché
- lecture Lecture en cours (pas encore en bas)
- lu Document lu, accusé possible
- tout-lu Tous les documents lus
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**5. Règles métier**
RG-DOC-02, RG-DOC-04, RG-EFF-04

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Documents d’entreprise versionnés — Administrables par l’ADV et les Managers ; ciblage par entité ou population. Chaque nouvelle version d’un document obligatoire demande un nouvel accusé (EM-25). Document obligatoire non lu = dossier incomplet. — F-143, RG-DOC-04, EM-25
- Lecture et accusé — La case « J’ai lu » ne s’active qu’après avoir fait défiler jusqu’en bas. Accusé horodaté, tableau de suivi et relances côté ADV. — F-143, CA-162
- Santé au travail de ma société — Fiche par société (GROUPE CELANEO, CELANEO TECH) : service de prévention et de santé au travail, centre médical, médecin, contact prévention, numéros d’urgence. Modifiable par l’ADV ou les Administrateurs, historisée. — F-155
- Affichages obligatoires — Informations légales ajoutées automatiquement selon les seuils d’effectif (dès 1, 11, 50 salariés). — F-174
- CSE — Composition, contacts, référent harcèlement, calendrier électoral (dès 11 salariés).
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 4**
F-141, F-143, F-155, F-174

**8. Tâches automatiques et emails · 4**
JOB-01, EM-10, EM-11, EM-25

**9. Critères d’acceptation · 5**
CA-120, CA-163, CA-250, CA-257, CA-267

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-75 · Écrire au service administratif
`mq/e-75-messages.html`

**1. Objet de l’écran**
- Posez vos questions au service administratif : paie, absence, attestation, document, matériel. Tout est tracé dans un fil.
- Les messages arrivent dans la boîte de réception de l’ADV (E-76, lot 5) avec statut Nouveau → En cours → Traité ; une nouvelle réponse du salarié rouvre la conversation.
- Escalade : un message sans réponse depuis 2 jours ouvrés remonte au niveau suivant (JOB-20).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, SDR, Delivery ESN, ADV, Avant-vente ESN, Salarié, Élu CSE, Commercial Solution, Avant-vente Solution, Delivery Solution, Freelance, Freelance (2ᵉ persona), Partenaire SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- fil Conversation en cours affiché
- nouveau Nouveau message
- envoye Message envoyé
- traite Conversation traitée
- vide Aucun message
- v2-fil V2 · Fil « pris en compte »
- v2-annulation V2 · Demande d’annulation de congé
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Mes conversations — Une conversation par demande, avec catégorie et statut (Nouveau, En cours, Traité). Historique conservé. — F-142
- Fil de la conversation — Réponses du service administratif dans le fil, avec pièces jointes ; chaque réponse est aussi envoyée par email (EM-21). Répondre à une conversation traitée la rouvre. — F-142, EM-21
- Nouveau message — Clairement adressé au service administratif. Catégorie obligatoire (paie, absence, attestation, document, matériel, autre), objet, message, pièce jointe facultative. — F-142
- Délai de réponse — Un message sans réponse depuis 2 jours ouvrés est escaladé automatiquement. — JOB-20
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-142

**8. Tâches automatiques et emails · 2**
JOB-20, EM-21

**9. Critères d’acceptation · 1**
CA-249

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-05

## E-76 · Messages salariés
`mq/e-76-messages-salaries.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- boite Boîte de réception affiché
- fil Répondre à un message
- modifs Modifications de données à valider
- v2-tous V2 · Messagerie de tous les comptes
- v2-supprimer V2 · Supprimer un message (DD et au-dessus)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA, astreintes, frais, éléments variables — Base Pulsar — Saisie salariés et managers
- Titres-restaurant — PayFit (paramétrage) + Pulsar — D57

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Boîte de réception — Par statut (Nouveau, En cours, Traité) et catégorie ; sans réponse depuis 2 jours ouvrés : escalade. — F-142, JOB-20
- Réponse — Dans le fil et par email (EM-21) ; pièces jointes ; clôturer passe en Traité ; une réponse du salarié rouvre. — EM-21
- Modifications de données — Adresse, RIB, situation familiale, pièces déposées depuis Mon dossier : la nouvelle valeur est « en attente de validation » (l’ancienne reste active) ; l’ADV valide (RIB : contrôle de la pièce, sans contre-appel), la saisit à la main dans PayFit puis coche « Reporté dans PayFit » : elle devient active. Refus avec motif (EM-23). — UC-04, EM-22, EM-23
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-142

**8. Tâches automatiques et emails · 4**
JOB-20, EM-21, EM-22, EM-23

**9. Critères d’acceptation · 1**
CA-249

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 2**
UC-04, UC-05

## E-81 · Portail freelance
`mq/e-81-portail-freelance.html`

**1. Objet de l’écran**
- Portail freelance : relevés, bons à facturer, factures, paiements, documents et contrats d’un freelance (régie et / ou Solution).
- Portail d’un seul niveau pour les freelances et sociétés de portage : aucun accès au reste de Pulsar.
- Accès réservé aux rôles Freelance (FRL, FRLS) ; les rôles internes passent par « Se connecter en tant que » (super admin).

**2. Accès et droits**
- Rôles autorisés : Freelance, Freelance (2ᵉ persona).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 16**
- accueil Accueil affiché
- releve Relevés d’activité
- bon Bons à facturer
- projets Mes projets (Solution)
- facture Mes factures
- paiements Mes paiements
- documents Mes documents
- contrats Mes contrats
- aide Messages et aide
- compte Mon compte
- rel-corriger Parcours · relevé refusé à corriger (Mathieu L.)
- rel-bon Parcours · relevé validé : bon à facturer (Mathieu L.)
- connexion Connexion (2FA)
- activation Activation du compte
- sol-factures V2 · Solution : déposer une facture
- sol-affectation V2 · Solution : demander une affectation
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats fournisseurs — Pulsar (E-165) — D385
- Relevés et bons à facturer — Pulsar, état partagé avec E-31 — D389
- Factures — Dépôt PDF sur le portail — D390

**5. Règles métier**
- Accès réservé aux rôles Freelance ; rôles internes via « Se connecter en tant que » (D386).
- Navigation selon les contrats : Relevés et Bons à facturer si mission en régie, Mes projets si projet Solution.
- Bon à facturer PDF avec les identifiants légaux de la société porteuse (D392).
RG-CONF-01, RG-CONF-02, RG-CONF-03, RG-CRA-08, RG-DOC-06, RG-FAC-07, RG-REL-01, RG-REL-02

**6. Actions et effets**
- Soumettre le relevé — Visible dans E-31 (D389)
- Déposer ma facture — Rejoint E-42
- Télécharger le bon à facturer — PDF
- Éléments de l’écran (annotations)
- Relevé d’activité — Même saisie que le CRA (jours à 0 / 0,5 / 1), validé par l’ADV. Aucun calcul de paie ni titre-restaurant. — F-149, RG-REL-01
- Bon à facturer — Document non fiscal émis à la validation du relevé : jours × prix d’achat journalier du contrat fournisseur. Le freelance émet sa facture à partir de ce montant. — RG-REL-02, F-167, EM-46
- Dépôt de facture — La facture est établie par le freelance ou sa société (jamais par Pulsar), déposée ici en PDF (pas d’envoi automatique vers Pennylane pour l’instant), puis rapprochée du bon à facturer. — RG-FAC-07, RG-REL-02
- Vigilance — Contrat ≥ 5 000 € HT : attestation URSSAF vérifiée et Kbis à jour (validité 3 mois). Pièce expirée à la date du paiement : avertissement « Ne pas faire le virement » et exclusion du fichier SEPA. — RG-DOC-06, RG-CONF-02, RG-CONF-03, EM-41
- Paiements — « Payé quand payé » : la facture fournisseur devient payable quand la facture client liée est soldée. Email EM-39 au paiement. — RG-FAC-07, EM-39
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-149, F-156, F-167

**8. Tâches automatiques et emails · 9**
- Rappels de relevé (EM-45, EM-46).
JOB-08, JOB-33, JOB-39, EM-17, EM-37, EM-39, EM-41, EM-46

**9. Critères d’acceptation · 15**
- Un relevé refusé dans E-31 apparaît « Refusé » avec le motif ; corrigé et resoumis, il revient « Soumis » dans E-31.
CA-181, CA-182, CA-184, CA-185, CA-227, CA-228, CA-251, CA-258, CA-278, CA-282, CA-289, CA-292, CA-306, CA-316

**10. Décisions de cadrage · 12**
D3, D4, D7, D24, D50, D76, D77, D385, D386, D389, D390, D392

**11. Cas d’usage de référence · 3**
UC-13, UC-37, UC-40

## E-82 · Portail partenaire SDR
`mq/e-82-portail-partenaire.html`

**1. Objet de l’écran**
- Portail d’un seul niveau, pour les collaborateurs d’Axe Capital (rôle Partenaire SDR). Aucun accès au CRM interne.

**2. Accès et droits**
- Rôles autorisés : Partenaire SDR, Super administrateur, Administrateur (direction), Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- verifier Contrôle d’antériorité affiché
- libre Société libre : déposer le RDV
- deja Société déjà cliente
- suivi Suivi de mes RDV
- v2-type V2 · RDV typé Solution / ESN
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CONF-10, RG-CRM-04, RG-VAR-13

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Contrôle d’antériorité — « Déjà client » si CA sur 24 mois (client direct ou final) ; « en négociation » si affaire ouverte ; « déjà prospecté » si activité sur 6 mois ; sinon « libre ». Aucune donnée interne n’est révélée au-delà de ce statut. — RG-CRM-04
- Dépôt du RDV — Saisi dans les 48 h de sa prise ; validé « qualifié » par le DD ou un BU sous 5 jours ouvrés après sa tenue. — RG-VAR-13, F-150
- Suivi — Statut de chaque RDV déposé : à valider, qualifié, affaire créée, signée. Base de la commission d’apport du contrat partenaire. — F-150, RG-CONF-10
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-150

**9. Critères d’acceptation · 6**
CA-080, CA-195, CA-196, CA-252, CA-281, CA-324

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-36

## E-83 · Lien candidat
`mq/e-83-lien-candidat.html`

**1. Objet de l’écran**
- Lien sécurisé à usage limité, envoyé par la Delivery : aucun compte n’est créé pour le candidat.

**2. Accès et droits**
- Rôles autorisés : Candidat, Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Delivery ESN, Delivery Solution, Avant-vente ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- accueil Mise à jour du profil affiché
- merci Mise à jour enregistrée
- expire Lien expiré
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Résidence à l’étranger — Étape Localisation : interrupteur « Je réside à l’étranger » (désactivé par défaut = France) et, s’il est activé, pays facultatif. À l’enregistrement, la fiche candidat est mise à jour (icône globe dans la CVthèque, ligne Résidence de la fiche) avec la mention « indiqué par le candidat ». — D278, D270
- Étape 4 · Vos certifications — Toutes les certifications du référentiel Pulsar (Paramètres › Certifications) en cases à cocher, triées par domaine, avec recherche ; celles déjà liées au candidat sont précochées ; sélection multiple sans limite. Champ libre « Autres certifications » (une par ligne) pour celles absentes du référentiel. À l’enregistrement : liens de certifications remplacés par la sélection, texte enregistré dans « Autres certifications » de la fiche avec la mention « saisi par le candidat ». Les saisies libres ne créent pas de certification dans le référentiel : un collaborateur décide de les y ajouter. — D276, D268
- Lien réutilisable 15 jours — Le lien n’est pas à usage unique : il est utilisable autant de fois que voulu pendant 15 jours après l’envoi (date d’expiration affichée). Chaque ouverture repart de l’étape 1 avec les dernières informations enregistrées ; chaque enregistrement met à jour la fiche et la date « mis à jour par le candidat ». Après 15 jours : écran « Ce lien a expiré » et demande d’un nouveau lien. — D275
- Titre de la page — Sur-titre « Espace candidat · CELANEO TECH », titre « Mettez à jour votre profil candidat », puis « Bonjour {prénom}, {collaborateur} vous propose de mettre à jour votre profil… ». Le titre dit ce que le candidat vient faire, sans jargon interne (« lien candidat », « portail »). — D273
- Mise à jour sans compte — Lien personnel réutilisable : utilisable autant de fois que voulu pendant 15 jours après l’envoi, puis expiré (D275). Sans compte. Le candidat voit ses informations actuelles préremplies et modifie ce qui a changé ; à l’envoi, les champs modifiés mettent à jour sa fiche avec la mention « Mis à jour par le candidat » et l’historique, et la personne qui a envoyé le lien est notifiée. — F-151, D247
- Formulaire en 7 étapes — Une étape affichée à la fois (CV, identité et coordonnées, profil, disponibilité, contrat et prétentions, localisation), barre de progression « Étape n sur 6 », boutons Précédent / Suivant ; à la dernière étape, mention RGPD et « Enregistrer mon profil ». Les saisies sont conservées en passant d’une étape à l’autre. — D249
- CV — Dépôt facultatif d’une version à jour (PDF, DOC, DOCX), ajoutée à « CV et versions » sans analyse IA des champs. Le CV actuel n’est pas affiché au candidat. — D247, D249
- Identité et coordonnées — Prénom, nom, email (obligatoires), téléphone, profil LinkedIn. Un changement d’email est contrôlé contre les doublons de la CVthèque. — D247
- Profil — Titre du profil et synthèse, comme sur la fiche candidat. — D247
- Disponibilité — « Dès maintenant » ou « À partir d’une date » (date de début possible). Côté fiche : disponible, ou indisponible jusqu’à la veille de cette date. — D247
- Type de contrat et prétentions — Encadré d’aide : on peut être ouvert aux deux ; en cas d’hésitation, mieux vaut indiquer « ouvert » que se restreindre. Interrupteurs « Ouvert au freelance » (TJM souhaité € HT / jour) et « Ouvert au CDI » (salaire brut annuel souhaité), comme sur la fiche. — D247
- Localisation — Ville souhaitée (obligatoire) et adresse postale facultative, géocodée pour la carte de la CVthèque ; jamais transmise aux clients. — D247
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-151

**9. Critères d’acceptation · 1**
CA-253

**10. Décisions de cadrage · 15**
D3, D4, D7, D24, D50, D76, D77, D247, D249, D268, D270, D273, D275, D276, D278

## E-90 · Réglages
`mq/e-90-parametres.html`

**1. Objet de l’écran**
- Paramètres et référentiels.
- L’ADV administre les référentiels RH et frais ; les Administrateurs tout le reste. Chaque modification est journalisée (E-95).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- general Réglages affiché
- effet Modifier avec date d’effet
- v2-auto V2 · Automatisations
- v2-seuils V2 · Pipelines et seuils
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels — Base Pulsar — Avec date d’effet

**5. Règles métier**
- Référentiel « Sources des leads entrants » modifiable par le Super administrateur : Site internet, Contact direct, Salon, Soirée networking, Groupe Humind Digital.
RG-CONF-08, RG-CONF-12, RG-CONF-15, RG-SEC-03

**6. Actions et effets**
- Modifier la liste — Ajout, renommage, désactivation (une valeur utilisée n’est pas supprimée)
- Éléments de l’écran (annotations)
- Date d’effet — Tout paramètre a une date d’effet : la valeur ancienne s’applique avant, la nouvelle après. Les calculs passés ne changent pas. — F-004
- Motifs de liste — Champs libres sensibles (paie, temps, titres, frais, freelances) : motif de liste d’abord, « Autre » ouvre 200 caractères. — RG-CONF-15, F-166
- TVA des frais — Taux et récupérabilité par catégorie de frais. — F-161, RG-CONF-08
- Conservation — 6 ans / 10 ans / 12 mois (conversations IA) ; aucune purge avant l’échéance. — RG-CONF-12
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 5**
F-004, F-130, F-155, F-161, F-166

**9. Critères d’acceptation · 9**
CA-272, CA-193, CA-194, CA-201, CA-204, CA-207, CA-247, CA-257, CA-271

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D94

## E-91 · Utilisateurs et rôles
`mq/e-91-utilisateurs.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- liste Utilisateurs affiché
- fiche Modifier les rôles
- voir Se connecter en tant que (confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels, utilisateurs, rôles, connecteurs — Base Pulsar — Super administrateur et Administrateur

**5. Règles métier**
RG-BU-01, RG-SEC-01, RG-SEC-02, RG-SEC-03, RG-SEC-06

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Rôles cumulables — Un utilisateur peut cumuler des rôles (ex. Salarié + Élu CSE) ; unicité sur l’email seulement ; désactivation automatique à la date de sortie. — F-002
- Super administrateur — Seul un Super administrateur attribue ou retire ce rôle ; le compte primaire admin-pulsar@celaneo.com le garde toujours. — RG-SEC-06, RG-SEC-03
- Double authentification — Obligatoire pour tout compte ; réinitialisation par un Administrateur. — RG-SEC-01, UC-01
- Voir en tant que — Super administrateur seulement, lecture seule, journalisé. — F-003
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-002, F-003

**9. Critères d’acceptation · 13**
CA-001, CA-002, CA-003, CA-004, CA-272, CA-207, CA-234, CA-271, CA-296, CA-298, CA-299, CA-300, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 2**
UC-02, UC-49

## E-91C · Créer un utilisateur
`mq/e-91c-creer-utilisateur.html`

**1. Objet de l’écran**
- Créer un accès à Pulsar et attribuer ses rôles.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- saisie Saisie affiché
- email Email déjà utilisé
- v2-activite V2 · Rôles V2 et cases Solution / ESN
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-SEC-03, RG-SEC-06

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Rôles cumulables — Un utilisateur peut cumuler des rôles (ex. Commercial + Salarié) ; unicité sur l’email. Manager et Élu CSE ajoutent automatiquement Salarié. — F-002
- Rattachement conditionnel — Compte : accès et fin d’accès (tous). Salarié : société employeur, catégorie, manager, date d’entrée. Commercial / SDR / Responsable de BU / Avant-vente ESN : BU et plan de variable. Commercial Solution : plan de variable, offres suivies. Delivery : BU suivie. ADV : sociétés gérées. Élu CSE : collège, fin de mandat. Direction : aucun champ.
- Sécurité — Invitation valable 72 h ; double authentification obligatoire à la première connexion ; désactivation automatique à la date de sortie. — RG-SEC-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-002

**9. Critères d’acceptation · 6**
CA-272, CA-207, CA-271, CA-298, CA-299, CA-300

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-92 · Connecteurs
`mq/e-92-connecteurs.html`

**1. Objet de l’écran**
- Connecteurs.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- etat État des connecteurs affiché
- erreur PayFit en erreur (mode dégradé)
- detail Détail d’un connecteur
- v2-connecteurs V2 · Connecteurs V2
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- État des connecteurs — Journal des appels API — Dernière synchronisation, erreurs

**5. Règles métier**
- Connecteurs V2 : Google Workspace (autorisation globale), Pennylane, PayFit, Zoho Sign, Lemlist (API), Read AI, Lusha, Aircall, Claude (API Anthropic), sources publiques, extension Chrome.
- Les clés API sont chiffrées, jamais affichées en clair.
RG-COUT-01, RG-SEC-08

**6. Actions et effets**
- Tester la connexion — Appel API de test, résultat affiché
- Renouveler le jeton — Nouvelle autorisation
- Éléments de l’écran (annotations)
- Supervision — Dernière synchronisation, volumes, erreurs, relance manuelle. Santé contrôlée toutes les 15 minutes (JOB-30). — F-009, JOB-30
- Mode dégradé PayFit — Si la dernière synchronisation PayFit date de plus de 24 h : bandeau partout et suspension du contrôle automatique des CRA. — F-185, RG-SEC-08
- Secrets — Jetons d’API dans un coffre de secrets, jamais en clair. — RG-SEC-08
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 3**
F-009, F-040, F-185

**8. Tâches automatiques et emails · 9**
- Synchronisations planifiées (JOB-02 PayFit, Pennylane, Lemlist, Aircall en webhook).
JOB-14, JOB-30, JOB-02, JOB-04, JOB-05, JOB-16, JOB-32, EM-01

**9. Critères d’acceptation · 3**
CA-311, CA-208, CA-215

**10. Décisions de cadrage · 11**
D3, D4, D7, D21, D24, D50, D76, D77, D91, D95, D98

## E-93 · Tâches automatiques
`mq/e-93-taches.html`

**1. Objet de l’écran**
- La liste reprend toutes les tâches JOB du cahier des charges (texte exact à l’interrupteur Spécifications).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- liste Toutes les tâches affiché
- erreur Une tâche en échec
- detail Historique d’une tâche
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels, utilisateurs, rôles, connecteurs — Base Pulsar — Super administrateur et Administrateur

**5. Règles métier**
RG-DOC-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Tâches automatiques — Fréquence, dernière exécution, durée, résultat ; relance manuelle ; échec : alerte aux Super administrateurs. — F-009, JOB-30
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-009, F-146

**8. Tâches automatiques et emails · 4**
JOB-01, JOB-30, EM-10, EM-11

**9. Critères d’acceptation · 2**
CA-121, CA-208

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-94 · Modèles
`mq/e-94-modeles.html`

**1. Objet de l’écran**
- Modèles d’emails et de documents.
- La liste des emails reprend tous les EM du cahier des charges.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- emails Modèles d’emails affiché
- documents Modèles de documents
- editer Modifier un modèle
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Modèles — Base Pulsar — Versionnés

**5. Règles métier**
- Modèle « Dossier de compétences CELANEO (modèle de CV) » : base de génération des dossiers par l’IA (D98).
- Règle d’envoi affichée : automatiques sans aperçu, rédigés avec aperçu (D387).
RG-MAIL-01, RG-MAIL-02

**6. Actions et effets**
- Modifier un modèle — Nouvelle version, l’ancienne reste consultable
- Éléments de l’écran (annotations)
- Modèles d’emails — Déclencheur, destinataires, objet et contenu ; variables {{…}} ; expéditeur contact-pulsar@celaneo.com. — RG-MAIL-02
- Modèles de documents — Contrats, avenants, courriers RH, documents d’entreprise versionnés avec accusé de lecture. — F-143
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-143

**8. Tâches automatiques et emails · 1**
JOB-35

**9. Critères d’acceptation · 3**
CA-124, CA-150, CA-250

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D98, D387

## E-95 · Journal d’audit
`mq/e-95-journal-audit.html`

**1. Objet de l’écran**
- Super administrateur : consultation et export ; Administrateur : lecture.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- journal Journal affiché
- filtre Actions du Super administrateur
- detail Détail d’une entrée
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels, utilisateurs, rôles, connecteurs — Base Pulsar — Super administrateur et Administrateur

**5. Règles métier**
RG-SEC-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Périmètre — Connexions, rôles et droits, accès aux données de paie et de coût, validations, corrections, exports, paramètres, actions du Super administrateur. — F-008
- Actions du Super administrateur — Accès total sans garde-fou ; chaque action est journalisée avec motif. — RG-SEC-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-003, F-008

**9. Critères d’acceptation · 3**
CA-272, CA-207, CA-271

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-96 · Conformité
`mq/e-96-conformite.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 7**
- synthese Synthèse affiché
- urssaf Vérifier une attestation URSSAF
- cloture État de clôture
- intragroupe Conventions intra-groupe
- das2 Commissions tiers et DAS2
- mutuelle Dispenses de mutuelle
- dependance Dépendance des freelances
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents réglementaires, registres — Base Pulsar — JOB-01 renouvellement des pièces

**5. Règles métier**
RG-CONF-02, RG-CONF-06, RG-CONF-10, RG-CONF-11, RG-CONF-13, RG-CONF-14, RG-CONF-17, RG-CONF-18, RG-CRA-07, RG-SEC-08

**6. Actions et effets**
- Éléments de l’écran (annotations)
- État de clôture — Factures à établir, factures non parvenues, charges à payer sur variables, congés payés. Brouillon → Validé (double authentification) → Figé ; un état figé n’est jamais recalculé, toute modification crée un état « rectificatif ». — RG-CONF-13, F-163, JOB-37
- Intra-groupe — Facture intra-groupe sans convention active : alerte. Refacturation mensuelle = clé de la convention ; mise à disposition de personnel au coût exact, marge 0. Alerte 60 jours avant l’échéance. — RG-CONF-14, F-164
- DAS2 — Cumul TTC par bénéficiaire non salarié et par année des sommes versées ; au-delà de 1 200 €, inclusion dans l’état du 15 janvier. — RG-CONF-11, F-162
- Commission tiers — Activable et payable seulement avec contrat d’apport signé, preuve d’intervention et déclaration de conflit d’intérêts ; bénéficiaire lié au client refusé. — RG-CONF-10
- Dispenses de mutuelle — Registre des dispenses avec justificatif et date de fin ; rappels avant l’échéance ; export. — F-158, RG-CONF-06
- Dépendance économique — Alerte si la part du CA du freelance réalisée avec nous dépasse 50 % ou si ses missions continues dépassent 24 mois. — RG-CONF-18, F-173
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 7**
F-157, F-158, F-162, F-163, F-164, F-173, F-185

**8. Tâches automatiques et emails · 9**
JOB-36, JOB-37, JOB-38, JOB-39, JOB-41, EM-41, EM-42, EM-43, EM-44

**9. Critères d’acceptation · 15**
CA-311, CA-184, CA-185, CA-188, CA-195, CA-196, CA-197, CA-198, CA-199, CA-200, CA-265, CA-266, CA-274, CA-282, CA-323

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 2**
UC-37, UC-38

## E-97 · Export contrôle
`mq/e-97-export-controle.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- parametres Préparer l’export affiché
- encours Génération en cours
- pret Export prêt
- recalcul Recalcul à date avec écarts
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels, utilisateurs, rôles, connecteurs — Base Pulsar — Super administrateur et Administrateur

**5. Règles métier**
RG-CONF-12, RG-CONF-16

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Export contrôle — Par société et exercice : un CSV par objet (UTF-8, point-virgule) et le dictionnaire des champs. — RG-CONF-16
- Recalcul à date — Recalcule avec les paramètres en vigueur à la date choisie et affiche l’écart avec les valeurs enregistrées. — RG-CONF-16
- Conservation — 6 ans pour CRA, relevés, primes, frais… ; 10 ans pour factures, avoirs, contrats. Aucune purge avant l’échéance. — RG-CONF-12
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-165

**9. Critères d’acceptation · 2**
CA-201, CA-202

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-98 · Incidents qualité ESN
`mq/e-98-incidents.html`

**1. Objet de l’écran**
- Suivi interne uniquement : le client n’accède pas à Pulsar ; un signalement client par téléphone ou email est saisi par l’équipe.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Incidents affiché
- creer Déclarer un incident
- plan Plan d’action
- escalade Incident escaladé (30 jours)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats, avenants, fournisseurs — Base Pulsar — Saisie ADV ; signature Zoho Sign (D58)
- Bons de commande — Base Pulsar — Saisie

**5. Règles métier**
RG-QUA-01

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Déclaration interne — Pop-in : contrat choisi par autocomplétion (numéro, ressource ou client) ; ressource, commercial, client et BU liés affichés en lecture seule ; origine, date, titre et description obligatoires. Par le commercial, la Delivery ou l’ADV, y compris sur signalement du client ; tâche au commercial et à la Delivery (EM-48). Les incidents apparaissent aussi dans l’onglet Incidents du contrat et de la ressource (consultation). — RG-QUA-01, EM-48
- Suivi et plan d’action — Bouton Suivre (pop-in) : statut Ouvert, En analyse ou Plan d’action ; actions avec responsable et échéance (cochées une fois faites, supprimables) ; ajouter une première action passe l’incident en Plan d’action. Clôturer : pop-in de confirmation avec résolution obligatoire, actions restantes abandonnées ; un incident clos peut être rouvert. Filtres : recherche, état, période d’ouverture (du / au). — RG-QUA-01
- Escalade — Ouvert depuis plus de 30 jours : escalade aux Administrateurs. — RG-QUA-01, JOB-40
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-171

**8. Tâches automatiques et emails · 2**
JOB-40, EM-48

**9. Critères d’acceptation · 1**
CA-264

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-99 · Registres obligatoires
`mq/e-99-registres.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- personnel Registre unique du personnel affiché
- duerp DUERP
- signalement Canal de signalement
- detachement Détachements (A1)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents réglementaires, registres — Base Pulsar — JOB-01 renouvellement des pièces

**5. Règles métier**
RG-EFF-02, RG-EFF-04, RG-EFF-05

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Registre unique du personnel — Tenu à partir de PayFit : entrées, sorties, emplois, contrats, salariés étrangers. — RG-EFF-04
- DUERP — Versionné, revue annuelle. — RG-EFF-04
- Canal de signalement — Lanceurs d’alerte : activé dès 50 salariés (12 mois consécutifs). — RG-EFF-04, RG-EFF-02
- Détachement — Toute mission hors de France exige un formulaire A1 valide sur la période avant activation du contrat ; alerte 30 jours avant expiration. — RG-EFF-05, F-175
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-174, F-175

**8. Tâches automatiques et emails · 1**
JOB-41

**9. Critères d’acceptation · 4**
CA-140, CA-254, CA-267, CA-268

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-100 · Rectificatifs
`mq/e-100-rectificatifs.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- afaire Rectificatifs à faire affiché
- faits Rectificatifs faits
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- CRA, astreintes, frais, éléments variables — Base Pulsar — Saisie salariés et managers
- Titres-restaurant — PayFit (paramétrage) + Pulsar — D57

**5. Règles métier**
RG-CRA-02, RG-CRA-08, RG-FAC-01, RG-RECT-01

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Rectificatifs — Créés par la correction d’un CRA ou d’un relevé verrouillé : paie PayFit, titres-restaurant, rattrapage de pré-facture ou de bon à facturer. Origine, mois, écart. — RG-RECT-01, F-178
- Rectificatif fait — Après la saisie manuelle dans PayFit ou chez Edenred, l’ADV clique « Rectificatif fait » : le bandeau disparaît de Ma journée et du tableau CRA. Rappel quotidien tant qu’il reste « à faire ». — RG-RECT-01, JOB-42, EM-51
- Rattrapage automatique — La ligne « Rattrapage octobre : +2 jours » est ajoutée seule à la pré-facture suivante : rien à faire. — RG-RECT-01, RG-FAC-01
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-062, F-178

**8. Tâches automatiques et emails · 4**
JOB-08, JOB-42, EM-17, EM-51

**9. Critères d’acceptation · 6**
CA-034, CA-225, CA-289, CA-290, CA-291, CA-292

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-43

## E-101 · BU et organigramme
`mq/e-101-organigramme.html`

**1. Objet de l’écran**
- Le Responsable de BU consulte en lecture ; AD et DD modifient.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- aujourdhui Organigramme au 10 nov. 2026 affiché
- date Organigramme au 1er mars 2026
- changer Changer la BU d’un commercial
- creer Créer une BU
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs — Calculés par Pulsar — À partir des affaires, contrats, CRA, factures ; objectifs paramétrés

**5. Règles métier**
RG-BU-01, RG-SEC-02, RG-VAR-16

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Organigramme daté — Affiche la situation à une date : rattachements (du, au) des profils commerciaux, avec historique. — RG-BU-01
- Héritage de la BU — Le contrat porte la BU du commercial à la date de signature ; le consultant hérite de la BU de son contrat en cours (ou du dernier en intercontrat). — RG-BU-01
- Changement de BU — Clôt le rattachement la veille et en ouvre un nouveau ; les contrats déjà signés gardent leur BU. Réaffecter une mission se fait depuis la fiche contrat (E-21). — UC-46, RG-VAR-16
- Visibilité — L’organigramme daté fixe le périmètre de chaque utilisateur. — RG-SEC-02
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-179

**9. Critères d’acceptation · 6**
CA-003, CA-004, CA-234, CA-295, CA-296, CA-307

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-46

## E-102 · Rôles et droits
`mq/e-102-roles-droits.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- matrice Matrice des droits affiché
- attribuer Attribuer un rôle
- sa Rôle Super administrateur
- v2-matrice V2 · Matrice avec périmètre d’activité
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Référentiels, utilisateurs, rôles, connecteurs — Base Pulsar — Super administrateur et Administrateur

**5. Règles métier**
RG-SEC-01, RG-SEC-02, RG-SEC-03, RG-SEC-05, RG-SEC-06

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Matrice — Droits par rôle et par domaine, consultable ; L = lecture, É = écriture, P = périmètre, — = aucun. — F-184, RG-SEC-02
- Super administrateur — Réservé aux Super administrateurs ; un Administrateur ne peut pas se l’attribuer ; compte primaire toujours SA. — RG-SEC-06, RG-SEC-03
- Avant-vente — Aucun montant financier affiché. — RG-SEC-05
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-184

**9. Critères d’acceptation · 14**
CA-001, CA-002, CA-003, CA-004, CA-272, CA-207, CA-234, CA-270, CA-271, CA-298, CA-299, CA-300, CA-307, CA-310

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-49

## E-103 · Échéances RH
`mq/e-103-echeances-rh.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Manager ESN, Delivery ESN, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- toutes Toutes les échéances affiché
- essai Fins de période d’essai
- entretiens Entretiens professionnels
- visites Visites médicales
- retard Échéances dépassées
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Ressources, contrats de travail, matériel — PayFit (salariés, contrats) + Base Pulsar — JOB-02 synchronisation PayFit

**5. Règles métier**
RG-RH-01

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Échéancier — Fin de période d’essai, entretien annuel, entretien professionnel, visite médicale : calculées pour chaque salarié. Le manager opérationnel voit celles de ses consultants (lecture) ; l’ADV les traite (Delivery en suppléance). Date de référence : date de l’événement. — F-181, RG-RH-01
- Fin de période d’essai — Rappel à J-15 (JOB-27). Décision : confirmer, renouveler (si prévu au contrat) ou rompre ; délai de prévenance rappelé. — JOB-27, F-047
- Entretien professionnel — Rappels : entretien annuel à J-30, entretien professionnel à J-60 ; visite médicale à J-30. — JOB-27, RG-RH-01
- Échéance dépassée — Reste en tête de liste, en rouge, jusqu’à la saisie de l’événement réalisé. — JOB-27
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-047, F-181

**8. Tâches automatiques et emails · 2**
JOB-27, EM-35

**9. Critères d’acceptation · 2**
CA-218, CA-302

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-45

## E-104 · Forecast
`mq/e-104-forecast.html`

**1. Objet de l’écran**
- Ce qui va démarrer, mois par mois, et où en est chaque affaire dans le pipeline.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- mois Forecast (filtres période, commerciaux, BU) affiché
- sol-forecast V2 · Forecast Solution
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CRM-05, RG-CRM-06

**6. Actions et effets**
- Éléments de l’écran (annotations)
- TJM — Identique à la liste des besoins : TJM visé du besoin lié (fourchette possible), sinon TJM de l’affaire. — D304
- Montant — Identique à la liste des besoins (icône i) : TJM × durée × postes du besoin lié ; à défaut, montant de l’affaire. — D304
- Montant pondéré — Identique à la liste des besoins (icône i) : montant × probabilité de l’étape. — D304
- Candidats — Nombre de candidats positionnés sur le besoin lié, lien vers l’onglet Candidats de la fiche besoin. — D304
- Affaires au forecast — Colonnes Affaire (étape en tête), Date de démarrage (jour, mois, année), TJM, Montant (pondéré en dessous, calcul au survol), Candidats, Porteur. Plus de catégorie engagé / probable / possible.
- Forecast — Pleine largeur : une barre par mois de démarrage, empilée par étape du pipeline ESN dans l’ordre de Paramètres › Étapes du pipeline ESN ; calque au survol (montant par étape, total, pondéré). — F-182, RG-CRM-06
- Changer la catégorie — Modification tracée ; la vue équipe agrège par commercial et par BU à la date. — F-182
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-182

**9. Critères d’acceptation · 2**
CA-277, CA-308

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D304

## E-105 · Plan de recrutement
`mq/e-105-plan-recrutement.html`

**1. Objet de l’écran**
- Les recrutements prévus par BU, reliés aux besoins clients et au vivier.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- plan Postes à pourvoir affiché
- seuil Alerte de seuil d’effectif
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Candidats, besoins, positionnements — Base Pulsar — Saisie, Aircall (appels sourcing), IA de matching (D98)
- CV et dossiers de compétences — Stockage Pulsar — Modèle CELANEO (Paramètres › Modèles)

**5. Règles métier**
RG-BU-01, RG-EFF-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Postes par BU — Profil, nombre, échéance, statut, besoin lié, candidats liés (avatars et nombre) ; vue limitée à sa BU pour un Responsable de BU. Clic sur une ligne : fiche de poste (E-145) avec ses onglets Poste, Calendrier, Budget, Recrutement, Candidats. — F-183, RG-BU-01
- Projection d’effectif — Quand la projection du plan atteint un seuil d’effectif dans les 6 mois, alerte anticipée. — RG-EFF-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-183

**9. Critères d’acceptation · 2**
CA-296, CA-309

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-105C · Créer un poste
`mq/e-105c-creer-poste.html`

**1. Objet de l’écran**
- Ajouter un poste au plan de recrutement.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- saisie Saisie affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-EFF-03

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Poste à pourvoir — Profil, BU, nombre, échéance ; peut être lié à un besoin client. — F-131
- Projection d’effectif — À l’enregistrement, Pulsar recalcule la projection : si un seuil d’effectif est atteint dans les 6 mois, une alerte anticipée est levée. — RG-EFF-03
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-131

**9. Critères d’acceptation · 1**
CA-248

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-106 · Dossiers d’alerte de charge
`mq/e-106-alertes-charge.html`

**1. Objet de l’écran**
- Confidentiel : visible par le salarié, son manager opérationnel, l’ADV et les Administrateurs seulement (RG-ALC-01).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Manager ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Dossiers ouverts affiché
- dossier Dossier en cours
- entretien Compte rendu d’entretien
- clos Dossier clos
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Ressources, contrats de travail, matériel — PayFit (salariés, contrats) + Base Pulsar — JOB-02 synchronisation PayFit

**5. Règles métier**
RG-ALC-01, RG-CRA-06

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Ouverture — Toute réponse « non » aux questions de suivi de charge (forfait jours) ou tout signalement du salarié crée le dossier, attribué au manager opérationnel ; ADV et Administrateurs informés ; le CRA n’est pas modifié. — RG-CRA-06, F-065
- Entretien sous 7 jours — L’entretien est planifié dans les 7 jours (relance EM-52 par JOB-43). Statuts : Ouvert → Entretien planifié → Mesures décidées → Clos. — RG-ALC-01
- Compte rendu — Faits, mesures décidées, date de suivi. Contenu confidentiel. — RG-ALC-01, F-180
- Comment ça marche ? — Bouton en haut à droite : pop-in de mode d’emploi (déclenchement par le salarié dans son CRA, étapes du dossier, confidentialité, rôles), avec un lien vers le suivi de charge du CRA. — RG-ALC-01, RG-CRA-06
- Clôture — Les mesures décidées et appliquées, le manager clôt le dossier ; historique conservé. — RG-ALC-01
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 2**
F-065, F-180

**8. Tâches automatiques et emails · 2**
JOB-43, EM-52

**9. Critères d’acceptation · 2**
CA-222, CA-301

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

**11. Cas d’usage de référence · 1**
UC-44

## E-110 · Catalogue d’offres
`mq/e-110-catalogue-offres.html`

**1. Objet de l’écran**
- Catalogue d’offres Solution.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- liste Offres affiché
- edition Nouvelle offre
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Offres : nom, briques, prix plancher, prix cible — Paramétrage DD — D373

**5. Règles métier**
- Prix plancher ≤ prix cible.
- Aucune marge cible (D18).
- Offres proposées dans la création et la fiche d’un besoin Solution.

**6. Actions et effets**
- Nouvelle offre — Formulaire : nom, briques, prix plancher, prix cible
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D18, D24, D50, D76, D77, D373

## E-111 · Chiffrage et proposition Solution
`mq/e-111-chiffrage.html`

**1. Objet de l’écran**
- Chiffrage et proposition : écran vidé, à redéfinir.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- vide Écran à redéfinir affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**5. Règles métier**
- Contenu retiré le 02/12 ; sera conçu dans une prochaine itération (D373).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 11**
D3, D4, D7, D18, D24, D45, D50, D58, D76, D77, D373

## E-112 · Appels d’offres
`mq/e-112-appels-offres.html`

**1. Objet de l’écran**
- Appels d’offres des deux activités.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- liste Appels d’offres affiché
- gonogo Grille go / no-go
- retro Rétroplanning et bibliothèque
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- AO — Saisie ; BOAMP (signaux, D48)

**5. Règles métier**
- Go / no-go obligatoire avant travail ; filtrés par l’interrupteur (D59).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D59, D76, D77

## E-113 · Carnet de commandes
`mq/e-113-carnet-commandes.html`

**1. Objet de l’écran**
- Carnet de commandes Solution.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- carnet Carnet de commandes affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Vendu — Affaires signées
- Facturé, réglé — Pennylane (code affaire) — D15, D16

**5. Règles métier**
- Carnet = vendu − facturé.

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Synchronisation Pennylane.

**10. Décisions de cadrage · 10**
D3, D4, D7, D15, D16, D24, D50, D68, D76, D77

## E-114 · Vue macro direction
`mq/e-114-vue-macro.html`

**1. Objet de l’écran**
- Vue macro direction générale, lecture seule.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction).
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- macro Vue macro affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs Solution et ESN — Calculés

**5. Règles métier**
- Lecture seule (D10).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D10, D24, D50, D76, D77

## E-115 · Contrats Solution
`mq/e-115-projets.html`

**1. Objet de l’écran**
- Contrats Solution.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Delivery Solution, ADV, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- liste Contrats Solution affiché
- passation Passation à prendre en charge
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats — Créés au passage d’un besoin Solution à « Signé » — D369
- Facturé, réglé — Pennylane (numéro de contrat) — D376

**5. Règles métier**
- Filtres : recherche, commercial, Delivery Solution, statut, archives (D374).
- Statuts : Passation, En cours, À archiver, Archivé.

**6. Actions et effets**
- Ouvrir un contrat — Fiche contrat Solution
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 11**
D2, D3, D4, D7, D24, D50, D68, D76, D77, D369, D374

## E-116 · Fiche contrat Solution
`mq/e-116-fiche-projet.html`

**1. Objet de l’écran**
- Fiche contrat Solution.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Delivery Solution, ADV, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- contrat Contrat affiché
- avenants Avenants
- factures Factures
- ia Assistant IA
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Documents du contrat — Téléversés
- Facturation prévisionnelle — Saisie par année civile
- Avenants — Saisis — D375
- Factures — Pennylane — D376

**5. Règles métier**
- Vendu = contrat + avenants signés.
- Archiver : confirmation ; le contrat reste consultable.
- Pas d’envoi Zoho Sign.

**6. Actions et effets**
- Ajouter un avenant — Montant, état, date de signature, prévisionnel, fichiers
- Rattacher une facture — Recherche Pennylane, tracé
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Synchronisation Pennylane (factures et lettrage).

**10. Décisions de cadrage · 13**
D3, D4, D7, D12, D15, D24, D50, D71, D72, D76, D77, D375, D376

## E-117 · Factures Solution à traiter
`mq/e-117-factures-solution.html`

**1. Objet de l’écran**
- Factures Solution à traiter.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- frl Factures freelances à valider affiché
- afacturer Jalons à facturer
- affecter Factures Pennylane à affecter
- demandes Demandes d’affectation
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Factures freelances — Portail freelance — D12
- Factures Pennylane sans code — Pennylane — D16

**5. Règles métier**
- Validation par Delivery Solution ou ADV, puis envoi à Pennylane (D13).
- Pas de contrôle de dépassement (D75).
- Validation d’une facture freelance : « Validée » sur le portail et ajout à E-42, sans envoi Pennylane en V2 (D390).

**6. Actions et effets**
- Valider — Envoi Pennylane par API
- Affecter à un projet — Correction tracée (D14)
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 13**
D3, D4, D7, D12, D13, D14, D16, D24, D50, D75, D76, D77, D390

## E-118 · Chat
`mq/e-118-chat.html`

**1. Objet de l’écran**
- Chat interne.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, SDR, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Manager ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- canal Canal de l’activité affiché
- prive Message privé
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Messages — Base Pulsar

**5. Règles métier**
- Un canal par activité ; salariés et externes exclus (D27).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Publication automatique des affaires gagnées et alertes rouges.

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D27, D50, D76, D77

## E-119 · Mode appels
`mq/e-119-mode-appels.html`

**1. Objet de l’écran**
- Mode appels : choisir une de ses listes, puis enchaîner les appels avec tout le contexte.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, SDR, Commercial ESN, Commercial Solution, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- choix Choisir une liste d’appels affiché
- session Prospect pas encore dans le CRM
- societe Lead, société connue du CRM
- connu Contact déjà dans le CRM
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- File de contacts — Listes d’appels (E-129), leads attribués (E-122) — D93, D94
- Appel — Aircall (clic sur le numéro) — D91
- Historique — Appels Aircall de tous les commerciaux, par numéro — D96
- Existence dans le CRM — Recherche par téléphone, email, nom ; société par domaine de l’email ou par nom — D96
- Pappers — Lien construit https://www.pappers.fr/recherche?q={société} (nouvel onglet) — D96
- Société (identité légale) — API Sirene de l’INSEE : nom, SIREN, SIRET, adresse ; TVA intracommunautaire calculée depuis le SIREN — D106

**5. Règles métier**
- Bandeau : nom de la liste et activité principale recherchée ; mention « Lead entrant » et sa source si le contact vient d’un lead.
- Repère vert « Déjà dans le CRM » avec liens vers la fiche contact et la société ; sinon « Pas encore dans le CRM » et la société reconnue.
- Écran d’entrée (menu Prospection › Mode appels) : un bloc par liste d’appels affectée à la personne connectée et non terminée (code, nom, activité, statut en étiquette, étiquette Urgent avec le nombre de prospects urgents, prospects, déjà appelés, date et heure du premier appel ; barre de progression avec calque au survol dès le premier appel, sinon « Aucun appel pour l’instant ») ; sans liste affectée, message et lien vers les listes d’appels (D110).
- Clic sur une liste : session d’appels sur cette liste ; bouton « Changer de liste » dans la session ; « Démarrer la session d’appels » depuis le détail d’une liste ouvre directement la session.
- Prospect urgent : étiquette URGENT rouge dans le titre de la fiche et bandeau avec la consigne en tête (D117).
- Société du prospect (fiche et confirmation de l’issue, D120) : interrupteur « Liée à la base INSEE » ; désactivé = champ de saisie libre (société non reliée) ; activé = société liée affichée (SIRET, TVA) ou recherche API Sirene (fenêtre sur la fiche, recherche dépliée dans la fenêtre d’issue) ; repasser l’interrupteur à désactivé délie la société (message avec annulation), le nom reste dans le champ libre ; la liaison peut être refaite ou changée à tout moment.
- Ordre de la file dès qu’une liste est choisie (D119) : 1. tous les prospects urgents non traités de la liste (du plus ancien marquage urgent au plus récent), 2. les prospects à rappeler dont la date de rappel est atteinte, 3. les autres prospects à appeler dans l’ordre d’import. Un prospect marqué urgent pendant la session est inséré juste après le prospect en cours. Le bandeau de la liste indique « N urgents en tête de file » tant qu’il en reste ; un prospect urgent traité (issue confirmée) perd sa priorité mais garde son historique.
- Notes : enregistrées sur le prospect, visibles au prochain appel, reprises dans le CRM à la confirmation de l’issue.
- Plus de bouton « Basculer dans le CRM » : à la confirmation de l’issue de l’appel, choix « Ajouter le prospect dans le CRM » (Oui par défaut) avec qualification (Prospect ou En cours), activité en trois boutons colorés, société (reliée au CRM, sinon recherche API Sirene) et note.
- Pas de script ; onglet « Appels précédents » avec pastille du nombre (D397).

**6. Actions et effets**
- Issue de l’appel (menu en bout de barre d’onglets, accessible depuis chaque onglet) — Menu en deux catégories (D125) : « Appeler à nouveau » (Messagerie, Non joint) : le prospect reste dans la file et revient selon les règles de rappel ; « Clôturer le mode appel » (Joint · intéressé, Joint · pas maintenant, Mauvais numéro, RDV pris) : le prospect sort de la file. La fenêtre de confirmation rappelle la catégorie. Statut du prospect dans la liste mis à jour, appel ajouté à l’historique
- Email du prospect — Lien mailto : ouvre le client de messagerie
- Synthèse (historique des appels) — Ouvre le compte rendu dans E-128 avec un lien « Retour au Mode appels » qui ramène sur le même contact, le même onglet et la même position
- Enregistrer la note — Note datée et signée
- Rechercher la société (INSEE) — Fenêtre : saisie nom / SIREN / SIRET / TVA, recherche API Sirene, liste des résultats (nom, SIRET, TVA, adresse), sélection puis Valider : société créée si absente (repérée par SIREN), prospect relié
- Issue de l’appel — Fenêtre de confirmation : « Ajouter le prospect dans le CRM ? » Oui par défaut (masqué si déjà au CRM) ; qualification (En cours présélectionné si intéressé ou RDV pris) ; activité en trois boutons colorés présélectionnée selon la liste ; société reliée ou, sinon, bouton « Rechercher la société (INSEE) » sous le nom de la société qui déplie la recherche dans la même fenêtre, sans nouvelle fenêtre (saisie nom / SIREN / SIRET / TVA, Rechercher, résultats, « Lier cette société » ; la société liée s’affiche avec SIRET et TVA, bouton « Changer de société (INSEE) ») ; note reprise de l’onglet Notes, modifiable
- Flèches précédent / suivant (boutons ronds, infobulle au survol) — Prospect précédent ou suivant de la file
- Éléments de l’écran (annotations)
- Étiquette Urgent — Sur chaque prospect de la liste des appels à traiter : bouton « Marquer urgent » / « Urgent » (activer ou désactiver) ; au survol, qui l’a posée et quand. Les urgents remontent en tête de liste et le filtre « Urgents seulement » s’applique. — D281
- Urgent dans l’issue d’appel — Popin « Confirmer l’issue de l’appel », issue « Joint · intéressé » : interrupteur « Urgent ». Il pose l’étiquette sur le prospect et sur l’affaire créée dans le pipeline (Solution ou ESN). — D281
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Un prospect déjà au CRM n’est jamais recréé.

**10. Décisions de cadrage · 35**
D3, D4, D7, D24, D29, D50, D76, D77, D91, D93, D94, D96, D106, D109, D110, D112, D117, D119, D120, D125, D146, D160, D172, D174, D179, D180, D181, D187, D188, D189, D190, D191, D192, D281, D397

## E-121 · Séquences et modèles d’emails
`mq/e-121-sequences.html`

**1. Objet de l’écran**
- Modèles par activité, séquences 1-to-1, lien de prise de RDV.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- modeles Modèles affiché
- sequence Séquence 1-to-1
- lien Lien de prise de RDV
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D23, D24, D50, D76, D77

## E-122 · Leads entrants
`mq/e-122-leads.html`

**1. Objet de l’écran**
- Leads entrants.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, SDR, Responsable BU ESN, Commercial ESN, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- liste À traiter affiché
- traites Traités
- tous Tous les leads
- saisie Ajouter un lead (saisie à la main)
- ajout-liste Attribuer un lead
- attribuer Attribuer la sélection
- archiver Archiver la sélection
- archives Archivés
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Leads — Formulaires du site, saisie (contact direct, salon, soirée), Groupe Humind Digital — D32
- Sources — Référentiel (E-90), Super administrateur — D94

**5. Règles métier**
- Statuts : « À traiter » à la création ; « Traité » dès l’attribution à une personne commerciale (le lead rejoint sa liste d’appels et son Mode appels).
- Vue par défaut : à traiter ; filtres Traités, Tous et Archivés (historique conservé) (D184).
- Pas de colonne société (un lead n’est pas lié à une société par défaut).
- Un lead n’est jamais supprimé : archivage (spam, doublon, démarchage) par la barre d’actions groupées, avec confirmation listant les leads ; tracé ; restauration depuis le filtre Archivés (D184).
- Pastille rouge dans le menu avec le nombre de leads à traiter.
- Pas de cartes d’indicateurs en haut de page ; tableau sans titre, filtres À traiter / Traités / Tous / Archivés et compteur d’éléments.

**6. Actions et effets**
- Cocher / tout cocher — Barre d’actions groupées
- Attribuer à… — Fenêtre : personne qui appelle, puis liste d’appels obligatoire (autocomplétion, étiquette de statut à droite de chaque liste, seulement ses listes Affectée ou En cours) ; sans liste non terminée, message bloquant et bouton « Créer une liste d’appels », Attribuer désactivé ; interrupteur Urgent et consigne ; plus de champ « Appeler avant » ; statut « Traité » (D118, D117)
- Archiver — Confirmation puis archivage (annulable depuis le message)
- Restaurer (filtre Archivés) — Le lead revient dans les vues À traiter ou Traités selon son statut
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Alerte sous 5 minutes à la création d’un lead (D32).

**9. Critères d’acceptation · 1**
- Un lead attribué apparaît dans le Mode appels avec la mention « Lead entrant » et sa source.

**10. Décisions de cadrage · 14**
D3, D4, D7, D24, D32, D50, D76, D77, D94, D117, D118, D184, D185, D186

## E-123 · Signaux d’achat
`mq/e-123-signaux.html`

**1. Objet de l’écran**
- Signaux d’achat.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- liste Signaux affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Signaux — Pappers / BODACC, BOAMP, offres d’emploi — D48

**5. Règles métier**
- Sur les sociétés cibles (D46).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Veille quotidienne.

**10. Décisions de cadrage · 11**
D3, D4, D7, D24, D33, D46, D48, D50, D76, D77, D183

## E-124 · Calendrier des congés
`mq/e-124-calendrier-conges.html`

**1. Objet de l’écran**
- Calendrier des congés.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution, Salarié, Élu CSE.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- mois Mois affiché
- semaine Semaine
- jour Jour
- frise Frise
- valider Valider une demande
- modifier Modifier un congé validé (ADV)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Congés et absences — Base Pulsar (demandes Mon espace) — D56
- Jours fériés — Référentiel

**5. Règles métier**
- Visibilité selon le périmètre ; maladie affichée « Absent » sauf ADV et direction ; demandes en attente hachurées ; pas d’alerte de chevauchement (D60).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D56, D60, D76, D77

## E-125 · À reporter dans PayFit
`mq/e-125-report-payfit.html`

**1. Objet de l’écran**
- À reporter dans PayFit.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- areporter À reporter affiché
- comparatif Comparatif Pulsar / PayFit
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Congés et absences validés — Base Pulsar
- Comparatif — PayFit (lecture seule) — D61

**5. Règles métier**
- Report manuel par l’ADV, case « reporté » (D61).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D61, D76, D77

## E-126 · Mes congés et absences
`mq/e-126-mes-conges.html`

**1. Objet de l’écran**
- Mes congés et absences.
- Écran V2 (analyse d’impact du 16/11/2026).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution, Salarié, Élu CSE.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Mes demandes affiché
- demande Demander un congé
- absence Déclarer une absence
- maladie-arret Arrêt de travail manquant
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Demandes — Saisie salarié

**5. Règles métier**
- Validation selon l’activité (D56) ; maladie sans validation avec arrêt obligatoire (D66) ; soldes dans PayFit (D63).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 11**
D3, D4, D7, D24, D50, D56, D62, D63, D66, D76, D77

## E-127 · Planning
`mq/e-127-planning.html`

**1. Objet de l’écran**
- Planning de l’utilisateur connecté (vue agenda).
- Vue agenda pour tous les profils : jour, semaine, mois ; glisser-déposer ; tâches « à confirmer » créées par Aircall ; tâches imposées par le Directeur du développement (profils commerciaux et sourcing) ou par l’Administrateur et le Super administrateur (tout le monde), non modifiables, non supprimables, non déplaçables.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution, Salarié, Élu CSE, Freelance, Freelance (2ᵉ persona), Partenaire SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- semaine Semaine affiché
- jour Jour
- mois Mois
- ajouter Ajouter une tâche
- imposer Imposer une tâche (DD, AD, SA)
- detail Détail d’une tâche
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- RDV — Google Agenda (bidirectionnel) — D24
- Tâches, relances, préparations de RDV — Base Pulsar ; créées à la main, par l’extension Chrome, par Aircall — D91, D103
- Congés — Base Pulsar — D56

**5. Règles métier**
- Vues jour, semaine, mois ; navigation semaine précédente / suivante.
- Glisser-déposer par pas de 30 minutes ; une tâche imposée ne se déplace pas (message explicite).
- Tâche imposée : créée par le DD (destinataires : profils commerciaux et sourcing) ou par l’Administrateur et le Super administrateur (tout le monde) ; ni modifiable, ni supprimable, ni déplaçable par le destinataire ; cadenas.
- Tâche « à confirmer » (Aircall) : bordure pointillée ; confirmer ou rejeter.
- Préparation de RDV : date butoir = date du RDV ; rappel 3 jours avant.
- DD, AD, SA : sélecteur « Planning de » à cases à cocher (Moi en premier, coché par défaut) pour afficher plusieurs plannings côte à côte, initiales sur chaque élément.
- Légende = filtres multiples : Tout, RDV, Tâche, Préparation de RDV, Relance, Imposée, Congé, À confirmer (Aircall), avec compteurs.
- Survol d’un élément : calque détaillé (type, statut, jour et horaires, durée, date butoir, propriétaire, auteur, origine, droits).
- Clic sur une tâche modifiable : panneau de modification (titre, jour, heure de début, heure de fin) ; l’heure de fin doit suivre l’heure de début.
- Suppression : confirmation obligatoire, puis « Annuler » pendant quelques secondes.

**6. Actions et effets**
- Ajouter une tâche — Titre, type, jour, début, fin, société (libre ou CRM, autocomplétion), contact (libre ou CRM, autocomplétion limitée à la société si connue, lien « Créer un nouveau contact » dans un nouvel onglet), rappel (D130)
- Imposer une tâche — Fenêtre (pop-in) ; destinataires en sélection multiple : groupes dynamiques (Tous les salariés pour AD et SA, Tous les commerciaux, Tous les profils sourcing), qui incluent les futurs arrivants, et / ou personnes cochées une à une (statiques) ; recherche, récapitulatif des choix et nombre de personnes concernées (D255)
- Supprimer — Calque avec « Annuler »
- Éléments de l’écran (annotations)
- Personnes (choix individuel) — Liste avec autocomplétion : on coche une ou plusieurs personnes puis « Ajouter (n) » ; elles s’ajoutent à la liste en dessous, ajout après ajout ; ✕ retire une personne. Les personnes déjà ajoutées disparaissent de la liste de choix. — D339
- Tout le monde — Première ligne de la liste « Planning de » : affiche le planning de toutes les personnes de l’équipe visibles par le rôle (une colonne par personne et par jour, initiales sur les tâches). — D331
- Filtre Besoin ESN — Liste avec autocomplétion des besoins ESN (intitulé, référence, client, étape) : n’affiche que les tâches liées au besoin choisi. Prérempli quand on arrive depuis « Voir le calendrier » (liste des besoins) ou depuis l’icône calendrier de la fiche besoin ; « Tous les besoins » retire le filtre. — D330
- Onglets de lien — Onglets Toutes, Besoin ESN, Besoin Solution, Sourcing, Candidat CVthèque, Contact CRM, Autre (avec le nombre de tâches). Seul le filtre de l’onglet actif s’applique. Besoin ESN : autocomplétion sur les besoins ; Besoin Solution : sur les projets forfait ; Sourcing : recherche dans le nom, le prénom, les coordonnées et les notes ; Candidat CVthèque : autocomplétion sur les candidats ; Contact CRM : sur les contacts et sociétés du CRM ; Autre : recherche dans les informations. Ancien texte : Sous la légende des types : Besoin ESN, Besoin Solution, Sourcing, Candidat CVthèque, Contact CRM, Autre (choix multiple, avec le nombre de tâches) ; se combine avec le filtre par type. — D327
- En lien avec — Besoin ESN, Sourcing, Besoin Solution, Société, Contact CVthèque ou Autre ; le champ affiché dépend du choix (listes avec autocomplétion, ou champs libres pour le sourcing et « Autre »). La tâche garde le lien et la société pour le calque et la fiche de la tâche. — D326
- En-tête du jour — Jour abrégé, numéro du jour (aujourd’hui en pastille verte), nombre d’éléments, jauge de charge (heures planifiées sur 9 h). — D295
- Maintenant — Ligne de l’heure courante sur le jour en cours. — D295
- Destinataires d’une tâche imposée — Sélection multiple : groupes dynamiques (incluent les futurs arrivants) et / ou personnes cochées une à une (statiques). Récapitulatif et nombre de personnes concernées. — D255
- Grille — Glisser-déposer une tâche pour la déplacer (pas de 30 min). Les tâches imposées portent un cadenas. — 20/11
- À confirmer — Tâches créées automatiquement par Aircall : confirmer ou rejeter pour éviter les faux positifs. — 20/11
- Préparations de RDV — Maquette, atelier, brief : la date butoir est la date du RDV, rappel 3 jours avant. — 20/11
- Tâches imposées — Ajoutées par la direction ; verrouillées pour le destinataire. — 20/11
- Imposer une tâche — DD : profils commerciaux et sourcing. AD et SA : tout le monde. — 20/11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Rappels (veille 9 h, 1 h avant, J-3 pour les préparations).

**9. Critères d’acceptation · 1**
- Le destinataire ne peut pas contourner le verrou d’une tâche imposée (ni par l’API).

**10. Décisions de cadrage · 29**
D3, D4, D7, D24, D50, D76, D77, D92, D134, D152, D153, D154, D155, D156, D157, D158, D163, D168, D169, D179, D180, D181, D255, D295, D326, D327, D330, D331, D339

## E-128 · Appels Aircall
`mq/e-128-appels.html`

**1. Objet de l’écran**
- Appels Aircall : journal et compte rendu de chaque appel.
- Chaque appel Aircall crée ou complète le contact (reconnu par son numéro) ou le candidat, avec un compte rendu structuré (besoins, budget, informations clés, actions, prochaine étape, préparation). Contact, société, besoin ESN, affaire Solution et tâches sont créés « à confirmer ». Un appel personnel peut être supprimé.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 11**
- journal Journal des appels affiché
- a-confirmer Créations à confirmer
- a-rattacher Appels à rattacher (numéro inconnu)
- confirmes Appels confirmés
- rattacher Rattacher un appel ou créer la fiche
- appel-sol Appel commercial Solution (nouveau contact)
- appel-esn Appel commercial ESN (contact connu, besoin)
- appel-esn-ml Appel commercial ESN (besoin DevOps à qualifier)
- appel-sourcing Appel sourcing (candidat)
- appel-ok Créations confirmées
- perso Supprimer un appel (définitif, après confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Appels — Webhook Aircall (fin d’appel) : appelant, numéro, début, fin, durée, enregistrement — D91
- Compte rendu — Transcription Aircall + synthèse IA — D91
- Contact / candidat — Recherche par numéro de téléphone — D91

**5. Règles métier**
- Commercial : numéro inconnu → contact et société « à confirmer » (société existante rattachée si la société est reconnue) ; numéro connu → appel ajouté à l’historique du contact, quel que soit l’appelant.
- Sourcing : numéro inconnu → candidat « à confirmer ».
- Besoin ESN et affaire Solution évoqués → créés « à valider ».
- Tâches issues des prochaines étapes → « à confirmer », visibles dans le planning après confirmation.
- Compte rendu : synthèse, besoins, budget, informations clés, actions décidées, prochaine étape, ce qu’il faut préparer.
- Appel personnel : supprimable avec motif ; la trace d’audit garde date et auteur, sans contenu.

**6. Actions et effets**
- Confirmer / Rejeter — Crée ou abandonne l’élément
- Tout confirmer — Confirme toutes les créations de l’appel
- Supprimer l’appel — Confirmation, suppression du compte rendu et des créations proposées
- Écouter l’enregistrement — Ouvre Aircall
- Éléments de l’écran (annotations)
- Supprimer un appel — Depuis le détail : pop-in de confirmation (motif), puis suppression définitive et immédiate : appel, compte rendu et créations proposées effacés. Plus de filtre « Supprimés ». Journal d’audit : date, auteur, motif. — D278
- Un appel est toujours relié à une personne — Un numéro de téléphone est unique dans Pulsar (un seul contact ou candidat par numéro). Un numéro de standard est enregistré sur une personne de la société (ex. Pascal VIDAL pour le standard d’Agrinova) ; il n’y a pas de rattachement « société seule ». Un appel non rattaché reste indéfiniment « À rattacher » (journal et Ma journée) ; son détail (numéro, date, durée, enregistrement, transcription) est consultable, avec « Rattacher » et « Créer un contact / un candidat ». — D278
- Sens des appels — Colonne Sens (Entrant / Sortant, calque explicatif) et filtre Tous les sens / Sortants / Entrants avec le nombre d’appels. — D264
- Recherche par contact et par candidat — Deux listes distinctes avec autocomplétion : Contact (contacts du CRM) et Candidat (CVthèque), avec avatar et nombre d’appels ; choisir un nom filtre le journal. — D264, D265
- Vue Liste / Planning — Liste : tableau des appels. Planning : appels par jour et par heure, entrants et sortants, nom et numéro cliquables, clic = détail de l’appel. — D265
- Numéro non rattaché — Un appel dont le numéro n’est connu d’aucun contact ni candidat affiche le numéro et « Rattacher ou créer ». Les appels reconnus affichent le nom (lien vers la fiche contact ou candidat) et l’étiquette Contact ou Candidat. Filtre « À rattacher ». — D264
- Rattacher ou créer — Trois choix : rattacher à une fiche existante (autocomplétion contacts et candidats), créer un candidat (statut À vérifier) ou créer un contact (à confirmer), prérempli avec le numéro. Tous les appels de ce numéro, passés et futurs, sont rattachés à la fiche. — D264
- Données de l’appel — Appelant, date, heures de début et de fin, durée : fournis par Aircall. — 20/11
- Compte rendu — Synthèse courte puis blocs lisibles d’un coup d’œil. — 20/11
- Créations automatiques — Toutes « à confirmer » : elles n’entrent dans les listes et plannings qu’après confirmation. — 20/11
- Historique — Tous les appels avec ce numéro, quel que soit l’appelant. — 20/11
- Journal — Appels commerciaux et sourcing, qualifiés ou non. — 20/11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Webhook Aircall à chaque fin d’appel.

**9. Critères d’acceptation · 1**
- Aucune création n’entre dans les listes et plannings avant confirmation.

**10. Décisions de cadrage · 14**
D3, D4, D7, D24, D50, D76, D77, D91, D159, D161, D171, D264, D265, D278

## E-129 · Listes d’appels
`mq/e-129-listes-appels.html`

**1. Objet de l’écran**
- Listes d’appels : import, affectation, suivi.
- Import CSV (prénom, nom, fonction, société, téléphone, email ; modèle vierge ou pré-rempli téléchargeable), lignes sans téléphone supprimées (seul champ obligatoire), dédoublonnage par téléphone, rapprochement des comptes. Activité principale recherchée : Solution + ESN (par défaut), Solution ou ESN. Le Directeur du développement (et AD, SA) affecte à tout profil commercial ; un commercial, un SDR ou un responsable de BU peut importer une liste et se l’affecter. Suivi : appelés, joints, RDV, affaires ; lien vers une campagne Lemlist et le Mode appels.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 12**
- listes Listes affiché
- import Créer une liste d’appels
- modele Télécharger le modèle CSV
- liste Détail d’une liste
- stats Statistiques d’une liste
- prosp-view Détail d’un prospect
- prosp-edit Modifier un prospect
- prosp-del Retirer un prospect
- prosp-delsel Supprimer la sélection
- prosp-move Déplacer la sélection vers une autre liste
- prosp-lem Envoyer la sélection dans Lemlist
- affecter Affecter une liste
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Prospects — Import CSV (first_name;last_name;job_title;company;siret;phone;email ; obligatoires : phone et company ; siret facultatif, seul critère de rattachement à une société du CRM) — D93
- Appels du prospect (détail) — API Aircall : GET /v1/calls (filtre par numéro, raw_digits), objet call : started_at, answered_at, ended_at, duration, user, asset (lien statique vers la page de l’appel dans Aircall), recording / recording_short_url (MP3 signés, 1 h / 3 h), comments, tags — D121
- Synthèse, compte rendu, actions, sujets, sentiment, transcription — API Aircall Conversation Intelligence (module AI Assist, licence IA par utilisateur, appel enregistré avec un interlocuteur externe) : GET /v1/calls/:id/transcription, summary (standard), custom summary (modèle « Prospection CELANEO » : besoin, budget, décideur, prochaine étape, qualification), action_items, topics, sentiments ; webhooks transcription.created, summary.created, custom_summary.result_created / result_updated, action_item.created, topics.created, sentiment.created ; 120 requêtes / min — D121
- Doublons — Contacts Pulsar (par téléphone) — D93
- Avancement — Issues du Mode appels et d’Aircall — D93

**5. Règles métier**
- Détail prospect (œil) : bloc Appels Aircall en accordéon ; chaque ligne d’appel affiche date complète, heure, durée, appelant, issue et statut Traité / À traiter ; la ligne déployée contient Liste d’appels (lien nouvel onglet, création, affectation, activité en étiquettes, ou « hors liste »), Synthèse, Compte rendu, Actions identifiées et Transcription (D137, D138, D139).
- Modèle CSV téléchargeable : vierge (en-tête) ou pré-rempli (5 lignes de test), colonnes du bloc 1.
- Données obligatoires à l’import : téléphone et société (D177) ; les lignes sans téléphone ou sans nom de société ne sont pas importées et sont listées au contrôle avant import (numéro de ligne, nom, motif) ; email non contrôlé.
- Activité principale recherchée : Solution + ESN (par défaut), Solution ou ESN.
- Affectation : DD, AD, SA à tout profil commercial ou à soi (liste déroulante) ; autres profils commerciaux : à soi seulement, affiché en lecture seule « Prénom NOM (vous) » sans liste déroulante.
- Détail d’une liste : prospects en tableau, sélection multiple, retrait (confirmation obligatoire), modification d’une ligne (téléphone obligatoire), traçabilité.
- Détail d’une liste : sur chaque prospect, icônes Créer une tâche et Planifier un rappel (fenêtres E-131, assignation D123).
- Détail d’un prospect (état prosp-view, icône œil avant le crayon, D121) : en-tête nom, statut, Urgent, actions Retour à la liste / Modifier / Appeler ; colonne gauche Prospect (fonction, téléphone Aircall, email mailto, statut, dernier appel, liste, consigne si urgent) et Société (liaison CRM, raison sociale, SIREN, SIRET, TVA, adresse issus de la base INSEE si liée, lien Pappers) ; colonne droite Appels Aircall (liste des appels, sélection), bouton « Ouvrir dans Aircall » (lien asset : écoute et transcription dans Aircall, connexion Aircall requise), Synthèse IA (sentiment, sujets clés), Compte rendu structuré (résumé personnalisé, champs modifiables dans Aircall, mise à jour par webhook), Actions identifiées (bouton Créer la tâche / Planifier le rappel), « Prochain appel détecté » déduit des actions ou du champ Prochaine étape (Aircall n’a pas d’objet « rappel planifié » : Pulsar crée la tâche), Transcription complète repliable (interlocuteurs, horodatage) ; sans appel : message et bouton Démarrer la session d’appels. Données IA stockées dans Pulsar à réception des webhooks (les URL d’enregistrement expirent).
- Liste des listes : colonnes Liste (code, nom suivi de l’étiquette d’activité, source, puis barre d’avancement prospects traités / prospects avec calque au survol : appelés, restant, appels passés, joints, RDV, affaires, premier et dernier appel ; sans appel, seulement « 0 / N prospects » sans barre ; Solution et ESN côte à côte), Affectée à, Statut (Affectée, En cours, Terminée, étiquettes colorées), Affaires (nombre centré en gras, cellule vide si 0) ; dernière colonne : icônes Détail et Statistiques seulement ; deux filtres au-dessus du tableau, en étiquettes colorées : Activité (Solution, ESN, Solution + ESN consolidé) et Statut ; recherche libre ; pas de cartes d’indicateurs en haut de page (D108).
- Menu Prospection › Listes d’appels : toujours la liste des listes (jamais un détail, des statistiques ou la création).
- Détail d’une liste (icône œil depuis Listes d’appels) : exactement la page du Suivi appels d’une liste (E-131 : compteur, filtres Issue de l’appel / Urgents seulement / Traitement, tableau Prospect, Issue de l’appel, Traitement avec interrupteur, œil vers le détail du prospect, ligne fusionnée des actions identifiées avec Créer la tâche / Planifier le rappel, pagination) ; seul le fil d’Ariane change : Accueil › Prospection › Listes d’appels › code de la liste.
- Détail d’une liste : société connue du CRM en lien (nom et icône) qui ouvre la fiche société dans un nouvel onglet ; modification d’un prospect : interrupteur Urgent et consigne (D117) ; société en saisie libre ou, avec l’interrupteur « Liée à la base INSEE » (le désactiver délie la société, D120), recherche API Sirene (nom, SIREN, SIRET, TVA), sélection puis liaison (société créée si absente, bouton « Changer ») ; email cliquable ; filtre Statut en étiquettes colorées ; pas de filtre sur l’email, le téléphone ou le nom (recherche libre).
- Statistiques d’une liste (icône graphique après l’œil, D111) : bloc Prospects et appels (anneau de progression avec calque récapitulatif au survol, prospects, appelés, restant, appels passés) ; Liés à une société du CRM (barre existantes / créées via Sirene / non liés, calque) ; Durée moyenne ; période d’appels en frise de jours (7 jours visibles au plus, défilement et flèches, pic, week-ends hachurés) ; issues (camembert + tableau regroupé par catégorie « Appeler à nouveau » / « Clôturer le mode appel », D125) ; appels par jour et par issue (barres empilées, calque par couleur) ; étalement par durée (calque avec la part et le total des appels) ; autres indicateurs (affaires créées et chiffre d’affaires mis en avant, avec un lien par affaire vers sa fiche dans un nouvel onglet, deux par page et points de navigation, joignabilité, taux de RDV, tentatives, délai 1er appel → RDV, envoyables Lemlist, numéros invalides) ; comparaison avec les autres listes de la personne affectée (écarts en étiquettes colorées, barres par issue avec calque) ; blocs pleine largeur repliables (chevron).
- Création depuis le bouton « Créer une liste d’appels » : trois blocs repliables (chevron, bouton « Suivant ») dans l’ordre 1. Liste et affectation (nom, activité principale recherchée, affectation, source), 2. Fichier et colonnes (import CSV, modèle téléchargeable), 3. Contrôles avant import ; bouton final « Créer la liste et importer » ; pas de bouton « Annuler » dans les blocs (sortie par « Retour aux listes d’appels »).

**6. Actions et effets**
- Créer la liste et importer — Création de la liste et des prospects
- Sélection : Supprimer — Confirmation, suppression des lignes cochées de la liste (les appels passés restent dans l’historique)
- Sélection : Déplacer vers une autre liste — Fenêtre : filtre par statut de liste (Affectée par défaut, En cours, Terminée, Toutes), liste de destination en autocomplétion (code ou nom, statut et personne affectée sous chaque choix, D115), Valider puis confirmation dans la même fenêtre ; pas de doublon créé
- Sélection : Envoyer dans Lemlist — Fenêtre : campagnes récupérées par l’API (autocomplétion, activité et nombre de contacts sous chaque campagne, D115), case de confirmation du consentement (opt-in) obligatoire, Valider puis confirmation ; prospects sans email ou déjà inscrits ignorés ; trace sur chaque fiche
- Démarrer la session d’appels — Ouvre le Mode appels sur la liste
- Voir les statistiques — Page statistiques de la liste
- Éléments de l’écran (annotations)
- Ajout au CRM obligatoire — Popin « Confirmer l’issue de l’appel » (issues « Joint · intéressé » et « Joint · pas maintenant ») : qualification Prospect / En cours et activité Solution, ESN ou Solution et ESN, puis « Ajouter le prospect dans le CRM ? ». Si « En cours » ET activité ESN ou Solution et ESN : « Oui » est sélectionné automatiquement et « Non, le laisser dans la liste » est grisé et inaccessible (pas de message d’erreur), avec la mention « Ajout au CRM obligatoire ». Pour un « Prospect », le choix reste libre. À la confirmation, une entrée « Besoin reçu » est créée dans Commercial ESN › Pipeline ESN pour cette société et ce contact. — D280
- Historique des postes — Une seule fiche par personne. « Changement de poste » : nouvelle société (CRM ou INSEE), nouvelle fonction, date ; le poste précédent passe dans l’historique (fonction, société, période). Appels, ConfCall, emails et notes suivent la personne, pas la société ; sur la fiche de l’ancienne société, le contact apparaît comme « ancien contact ». — D278
- Onglet Emails — Emails échangés avec l’adresse du contact, captés toutes les heures dans les boîtes Gmail connectées (JOB-16), du plus récent au plus ancien, avec destinataires, boîte qui l’a capté, contenu complet et pièces jointes. Même onglet sur la fiche prospect. — F-189, D237
- Listes — Avancement de chaque liste jusqu’à l’affaire. — 20/11
- Colonnes — Correspondance des colonnes du CSV avec les champs Pulsar. — 20/11
- Contrôles — Doublons rattachés ; lignes sans téléphone supprimées et listées. L’email n’est pas contrôlé. — 20/11
- Affectation — DD, AD, SA : à tout profil commercial. Autres : à soi-même uniquement. — 20/11
- Contacts — Statut alimenté par Aircall et le Mode appels ; sélection envoyable dans une campagne Lemlist. — 20/11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 2**
- Avancement = appelés / joints / RDV / affaires.
- Statut calculé : Affectée si aucun appel ; Terminée si chaque prospect a une issue de la catégorie « Clôturer le mode appel » (D125) et si toutes ses actions Aircall sont traitées et confirmées (D126) ; sinon En cours. Une liste dont tous les appels sont passés mais avec des actions non confirmées reste En cours (indicateur « N prospects avec actions à confirmer »).

**10. Décisions de cadrage · 52**
D3, D4, D7, D24, D50, D76, D77, D93, D108, D111, D112, D113, D114, D115, D116, D121, D122, D123, D125, D126, D134, D135, D136, D137, D138, D139, D140, D141, D146, D149, D160, D162, D164, D165, D166, D173, D174, D175, D177, D178, D179, D180, D181, D187, D188, D189, D190, D191, D192, D237, D278, D280

## E-130 · Contacts
`mq/e-130-contacts.html`

**1. Objet de l’écran**
- Contacts du CRM (actions Modifier, Voir, Archiver ; filtre Archivés, D132).
- Qualification : Prospect (contacté ou à contacter, sans business pour l’instant), En cours (démarche engagée), Client (au moins une affaire signée, ESN ou Solution : automatique). Estampille ESN, Solution ou les deux. Clic : vue complète du contact (appels, notes, comptes rendus et écoute Aircall, affaires).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 6**
- tous Tous les contacts affiché
- prospects Prospects
- encours En cours
- clients Clients
- archives Contacts archivés
- archiver Archiver un contact
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contacts — Base Pulsar (créés, basculés depuis le Mode appels, Aircall, extension) — D97
- Qualification — Calculée (Client) ou saisie (Prospect, En cours) — D97

**5. Règles métier**
- Filtres dans cet ordre : Société (autocomplétion), Qualification (avec « Archivé » après Prospect), Activité ; plus de boutons de filtre (D143).
- Colonnes : Contact (qualification, nom + icône premium, fonction, email, téléphone), Société, Activité, Appels (nombre centré, vide si 0, icône d’aide, dernier appel en calque), Affaires (nombre centré, vide si 0, lien vers la liste des affaires) (D144, D146, D147).
- Prospect : contacté ou à contacter, sans business pour l’instant. En cours : démarche engagée. Client : au moins une affaire signée, ESN ou Solution (automatique).
- Estampille ESN, Solution ou les deux selon les affaires et la catégorie de la société.
- Cloisonnement selon l’interrupteur.
- Fin de ligne : icônes Modifier (crayon, formulaire contact E-12C), Voir (œil, fiche E-12) et Archiver (croix) ; les icônes n’ouvrent pas la ligne.
- Archiver : confirmation obligatoire précisant qu’on n’efface rien ; le contact disparaît des listes, recherches et files d’appels, son historique est conservé ; message avec Annuler (D132).
- Filtre « Archivés » (avec compteur) : contacts archivés, étiquette Archivé, icônes Voir et Restaurer.

**6. Actions et effets**
- Ouvrir un contact — Vue complète E-12 (appels, notes, comptes rendus, écoute Aircall, affaires)
- Modifier — Formulaire contact en modification (E-12C)
- Archiver — Confirmation, puis contact archivé (tracé : date, auteur)
- Restaurer — Contact archivé remis dans les contacts actifs
- Éléments de l’écran (annotations)
- Historique des postes — Une seule fiche par personne. « Changement de poste » : nouvelle société (CRM ou INSEE), nouvelle fonction, date ; le poste précédent passe dans l’historique (fonction, société, période). Appels, ConfCall, emails et notes suivent la personne, pas la société ; sur la fiche de l’ancienne société, le contact apparaît comme « ancien contact ». — D278
- Onglet Emails — Emails échangés avec l’adresse du contact, captés toutes les heures dans les boîtes Gmail connectées (JOB-16), du plus récent au plus ancien, avec destinataires, boîte qui l’a capté, contenu complet et pièces jointes. Même onglet sur la fiche prospect. — F-189, D237
- Contacts — Filtres par qualification ; cloisonnement par activité selon l’interrupteur. — 20/11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Aucune suppression physique d’un contact.

**10. Décisions de cadrage · 24**
D3, D4, D7, D24, D50, D76, D77, D97, D132, D140, D143, D144, D145, D146, D147, D149, D150, D151, D164, D165, D170, D172, D237, D278

## E-131 · Suivi appels
`mq/e-131-suivi-appels.html`

**1. Objet de l’écran**
- Suivi appels : transformer les actions issues des appels en tâches et rappels planifiés.
- Suivi des actions identifiées après les appels (Aircall) : création de tâches et planification de rappels, ajoutés au planning.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, SDR, Commercial ESN, Commercial Solution, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- choix Choisir une liste d’appels affiché
- liste Prospects et actions à suivre
- tache Créer une tâche
- rappel Planifier un rappel
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Listes d’appels — Listes affectées à la personne connectée, non terminées (comme le Mode appels) — D110
- Prospects — Prospects de la liste choisie — D93
- Actions identifiées — API Aircall Conversation Intelligence : action_items (content, ai_generated) et champ « Prochaine étape » du résumé personnalisé — D121
- Personnes assignables — Organigramme (rôles et rattachements, E-101) — D123

**5. Règles métier**
- Écran d’entrée : un bloc par liste d’appels (statut, urgents, progression avec calque) ; clic → suivi de la liste.
- Colonne Issue de l’appel : étiquette, « Prénom NOM » de l’appelant (icône personne), date complète avec l’année et heures de début → fin (icône horloge) (D135).
- Colonne Traitement : sous l’interrupteur, lien « N tâches · N rappels au planning » (ou « Aucune tâche ni rappel ») ; clic → fenêtre « Ajouts au planning » : pour chaque élément, type, objet, date et heure, personnes assignées, ajouté le (date heure) par (auteur) ; bouton « Ouvrir le planning » (D134).
- Ligne fusionnée des actions : libellé « Actions identifiées » + nombre + chevron afficher / masquer (état mémorisé) ; bouton « Créer une tâche » toujours présent, même sans action détectée ou prospect non appelé (D136).
- Lignes du tableau sans effet de survol ; le clic sur la ligne n’a aucun effet ; seule la société, si elle est connue du CRM, est cliquable (nom + icône de lien, fiche dans un nouvel onglet).
- L’interrupteur Traité / À traiter enregistre immédiatement (sans quitter la page ni recharger) ; message de confirmation.
- Vue tableau de la liste choisie : colonnes Prospect (nom, Urgent, fonction, société avec lien si connue du CRM), Issue de l’appel (étiquette colorée, date du dernier appel), Traitement, œil vers le détail du prospect ; sous chaque prospect, une ligne fusionnée (toutes les colonnes sauf celle de l’œil) avec les actions identifiées : chaque action et son bouton « Créer la tâche » ou « Planifier le rappel », action ajoutée par la personne qui a appelé signalée, sinon « Aucune action identifiée ».
- Pas de titre au-dessus du tableau : compteur « N sur total », puis filtres : « Issue de l’appel » (même liste que le menu Issue de l’appel du Mode appels, avec ses deux catégories « Appeler à nouveau » et « Clôturer le mode appel » et leurs pastilles de couleur, plus une case à cocher par issue, sélection multiple), Traitement (tous, à traiter par défaut, traité, à rappeler = issue de la catégorie « Appeler à nouveau »), interrupteur « Urgents seulement » (mémorisé) ; message si aucun prospect ; pagination uniforme (D114).
- Colonne Traitement : pour une issue de la catégorie « Clôturer le mode appel » (Joint · intéressé, Joint · pas maintenant, Mauvais numéro, RDV pris), interrupteur Traité / À traiter, qu’il y ait des actions identifiées ou non (D126) ; pour « Appeler à nouveau » (Messagerie, Non joint) : étiquette « À rappeler », pas d’interrupteur ; prospect pas encore appelé : « Pas encore appelé ». Le passage à Traité est tracé (date, auteur) et compte pour le statut Terminée de la liste (D108).
- Fenêtres Créer la tâche / Planifier le rappel : champ Société en tête (nom de la société du prospect, lien et icône vers sa fiche dans un nouvel onglet si connue du CRM, sinon « pas encore dans le CRM ») avec la mention « Le nom de la société sera ajouté à la tâche créée dans le planning » (D130).
- Création de tâche : objet (obligatoire), description préremplie (action, prospect, origine Aircall), échéance, heure facultative, assignation à une ou plusieurs personnes (liste déroulante avec autocomplétion et cases à cocher, D123) ; ajout au planning de chaque personne assignée.
- Planification de rappel : mêmes champs plus date (préremplie si l’action en contient une), heure et durée ; le rappel porte le numéro du prospect.
- Confirmation « Actions terminées » par prospect (D126) : une fois chaque action positionnée au planning (tâche ou rappel) ou écartée avec motif, l’utilisateur confirme que l’action sur ce prospect est terminée ; c’est cette confirmation, avec l’issue de clôture, qui permet à la liste de passer au statut Terminée (D108). Les actions arrivent de l’analyse de l’appel par l’API Aircall (webhook action_item.created) ; tant qu’un prospect a des actions non confirmées, il reste dans le Suivi appels.
- Mêmes fenêtres depuis le détail d’une liste d’appels (icônes Créer une tâche et Planifier un rappel sur chaque prospect) et depuis le détail d’un prospect (actions identifiées, prochain appel détecté).
- Menu : toujours l’écran de choix des listes.
- Bouton « Créer une tâche » sur la ligne, téléphone du prospect (D398) ; actions groupées « Traité » (D401) ; « Projet Solution » ouvre E-159C (D399).

**6. Actions et effets**
- Créer la tâche — Fenêtre de création, puis tâche au planning des personnes assignées, avec sa provenance (D134) ; le compteur sous l’interrupteur se met à jour
- Créer une tâche (manuelle) — Même fenêtre, objet « Suivre Prénom NOM » modifiable (D136)
- Lien N tâches / rappels — Fenêtre « Ajouts au planning » (D134)
- Chevron — Affiche ou masque les actions identifiées (D136)
- Planifier le rappel — Fenêtre de planification, puis rappel au planning
- Fil d’Ariane « Suivi appels » — Retour à l’écran de choix (pas de bouton en en-tête)
- Passer en Traité (sélection) — D401
- Éléments de l’écran (annotations)
- Étiquette Urgent — Sur chaque prospect de la liste des appels à traiter : bouton « Marquer urgent » / « Urgent » (activer ou désactiver) ; au survol, qui l’a posée et quand. Les urgents remontent en tête de liste et le filtre « Urgents seulement » s’applique. — D281
- Urgent dans l’issue d’appel — Popin « Confirmer l’issue de l’appel », issue « Joint · intéressé » : interrupteur « Urgent ». Il pose l’étiquette sur le prospect et sur l’affaire créée dans le pipeline (Solution ou ESN). — D281
- Onglet Emails — Emails échangés avec l’adresse du contact, captés toutes les heures dans les boîtes Gmail connectées (JOB-16), du plus récent au plus ancien, avec destinataires, boîte qui l’a capté, contenu complet et pièces jointes. Même onglet sur la fiche prospect. — F-189, D237
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Webhook Aircall action_item.created : ajoute l’action sous le prospect.

**9. Critères d’acceptation · 1**
- Une action transformée en tâche ou rappel est marquée comme traitée (avec lien vers la tâche) ; l’assignation hors périmètre hiérarchique est refusée côté serveur.

**10. Décisions de cadrage · 24**
D3, D4, D7, D24, D50, D76, D77, D108, D110, D121, D122, D123, D126, D134, D135, D136, D158, D160, D182, D237, D281, D398, D399, D401

## E-132 · Deck, offres et références
`mq/e-132-deck.html`

**1. Objet de l’écran**
- Deck, offres et références : administrer les supports commerciaux CELANEO.
- Administration du deck commercial CELANEO : présentation socle (PDF), offres (titre + PDF de couverture) et références par offre (titre, description, PDF). Réservé au Directeur du développement, aux Responsables de BU ESN, à l’Administrateur et au Super administrateur.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 9**
- deck Deck, offres et références affiché
- socle Mettre à jour la présentation socle
- socle-del Supprimer la présentation socle
- offre-new Créer une offre
- offre-edit Modifier une offre
- offre-del Supprimer une offre
- ref-new Ajouter une référence
- ref-edit Modifier une référence
- ref-del Supprimer une référence
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Présentation socle — PDF déposé (stockage de fichiers Pulsar), versionné — D124
- Offres — Saisie : titre, PDF de la page de couverture — D124
- Références — Saisie par offre : titre, description, PDF — D124

**5. Règles métier**
- Accès : Directeur du développement, Responsables de BU ESN, Administrateur, Super administrateur (D124) ; menu « Deck » › « Deck complet » (D129) ; pas de bouton de création en en-tête : « Créer une offre » dans le bloc Offres.
- Présentation socle : un seul PDF en vigueur (nom, version, pages, taille, date et auteur de mise à jour) ; mettre à jour = nouvelle version, les précédentes restent dans l’historique ; suppression avec confirmation ; sans fichier, message et bouton « Ajouter le PDF ».
- Offres : liste repliable (chevron) ; chaque offre affiche titre, description, nombre de références, PDF de couverture, date de mise à jour ; créer, modifier (titre, description, remplacer la couverture), supprimer avec confirmation (supprime aussi ses références).
- Références : tableau dans l’offre dépliée ; colonne Référence sur deux lignes : nom de la société, toujours renseigné (lien vers sa fiche si la société est connue du CRM), puis titre de la référence ; colonne PDF avec icônes Visualiser et Télécharger ; description sur une ligne fusionnée sous chaque référence. Fenêtre de modification (crayon) : société liée obligatoire (saisie libre ou base INSEE avec interrupteur), titre, description, PDF, sans lien vers la fiche CRM ; ajouter, modifier, supprimer avec confirmation. Société liée : interrupteur « Liée à la base INSEE » ; désactivé = saisie libre ; activé = recherche API Sirene dépliée dans la fenêtre (nom, SIREN, SIRET, TVA), « Lier cette société » ; société absente du CRM créée automatiquement (D128).
- Fichiers : PDF uniquement, 15 Mo maximum, composant de dépôt uniforme (D127) ; titre obligatoire pour une offre et une référence.
- Les decks déjà générés ne sont pas modifiés par une suppression.

**6. Actions et effets**
- Mettre à jour le PDF — Fenêtre de dépôt, nouvelle version de la présentation socle
- Créer une offre — Fenêtre : titre, PDF de couverture
- Ajouter une référence — Fenêtre : titre, description, PDF
- Modifier / Supprimer — Fenêtre ou confirmation ; action tracée (date, auteur)
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Toute modification est tracée au journal d’audit ; un profil hors périmètre ne voit ni le menu ni l’écran (contrôle côté serveur).

**10. Décisions de cadrage · 12**
D3, D4, D7, D24, D50, D76, D77, D124, D127, D128, D129, D179

## E-133 · Références
`mq/e-133-references.html`

**1. Objet de l’écran**
- Références : retrouver une référence client du deck.
- Toutes les références du deck, filtrables par offre et par société (sélection multiple avec autocomplétion) et par mots-clés (titre et description).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- toutes Toutes les références affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Références — Offres du deck (E-132) : offre, société liée, titre, description, PDF — D124, D128

**5. Règles métier**
- Accès : DD, Responsables de BU ESN, Administrateur, Super administrateur ; menu « Deck » › « Références » (D129).
- Colonne Référence sur trois lignes : nom de l’offre, nom de la société (toujours renseigné, lien vers sa fiche si connue du CRM), titre de la référence ; colonne PDF avec icônes Visualiser (œil) et Télécharger ; description sur une ligne fusionnée sous chaque référence.
- Filtre Offres : liste déroulante avec autocomplétion et cases à cocher, sélection multiple.
- Filtre Sociétés : sociétés connues du CRM liées à au moins une référence ; autocomplétion, cases à cocher, sélection multiple ; « Tout effacer ».
- Recherche par mots-clés dans le titre et la description (accents ignorés), la ligne de description suit sa référence ; filtres combinés ; compteur « N sur total » ; message si aucun résultat.

**6. Actions et effets**
- Ouvrir / Télécharger le PDF — Fichier de la référence
- Deck complet — Retour à l’administration du deck
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Lecture seule : la modification se fait dans le Deck complet.

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D124, D128, D129

## E-128 · Appels Aircall
`mq/e-134-appels-sourcing.html`

**1. Objet de l’écran**
- Appels Aircall : journal et compte rendu de chaque appel.
- Chaque appel Aircall crée ou complète le contact (reconnu par son numéro) ou le candidat, avec un compte rendu structuré (besoins, budget, informations clés, actions, prochaine étape, préparation). Contact, société, besoin ESN, affaire Solution et tâches sont créés « à confirmer ». Un appel personnel peut être supprimé.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 11**
- journal Journal des appels affiché
- a-confirmer Créations à confirmer
- a-rattacher Appels à rattacher (numéro inconnu)
- confirmes Appels confirmés
- rattacher Rattacher un appel ou créer la fiche
- appel-sol Appel commercial Solution (nouveau contact)
- appel-esn Appel commercial ESN (contact connu, besoin)
- appel-esn-ml Appel commercial ESN (besoin DevOps à qualifier)
- appel-sourcing Appel sourcing (candidat)
- appel-ok Créations confirmées
- perso Supprimer un appel (définitif, après confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Appels — Webhook Aircall (fin d’appel) : appelant, numéro, début, fin, durée, enregistrement — D91
- Compte rendu — Transcription Aircall + synthèse IA — D91
- Contact / candidat — Recherche par numéro de téléphone — D91

**5. Règles métier**
- Commercial : numéro inconnu → contact et société « à confirmer » (société existante rattachée si la société est reconnue) ; numéro connu → appel ajouté à l’historique du contact, quel que soit l’appelant.
- Sourcing : numéro inconnu → candidat « à confirmer ».
- Besoin ESN et affaire Solution évoqués → créés « à valider ».
- Tâches issues des prochaines étapes → « à confirmer », visibles dans le planning après confirmation.
- Compte rendu : synthèse, besoins, budget, informations clés, actions décidées, prochaine étape, ce qu’il faut préparer.
- Appel personnel : supprimable avec motif ; la trace d’audit garde date et auteur, sans contenu.

**6. Actions et effets**
- Confirmer / Rejeter — Crée ou abandonne l’élément
- Tout confirmer — Confirme toutes les créations de l’appel
- Supprimer l’appel — Confirmation, suppression du compte rendu et des créations proposées
- Écouter l’enregistrement — Ouvre Aircall
- Éléments de l’écran (annotations)
- Supprimer un appel — Depuis le détail : pop-in de confirmation (motif), puis suppression définitive et immédiate : appel, compte rendu et créations proposées effacés. Plus de filtre « Supprimés ». Journal d’audit : date, auteur, motif. — D278
- Un appel est toujours relié à une personne — Un numéro de téléphone est unique dans Pulsar (un seul contact ou candidat par numéro). Un numéro de standard est enregistré sur une personne de la société (ex. Pascal VIDAL pour le standard d’Agrinova) ; il n’y a pas de rattachement « société seule ». Un appel non rattaché reste indéfiniment « À rattacher » (journal et Ma journée) ; son détail (numéro, date, durée, enregistrement, transcription) est consultable, avec « Rattacher » et « Créer un contact / un candidat ». — D278
- Sens des appels — Colonne Sens (Entrant / Sortant, calque explicatif) et filtre Tous les sens / Sortants / Entrants avec le nombre d’appels. — D264
- Recherche par contact et par candidat — Deux listes distinctes avec autocomplétion : Contact (contacts du CRM) et Candidat (CVthèque), avec avatar et nombre d’appels ; choisir un nom filtre le journal. — D264, D265
- Vue Liste / Planning — Liste : tableau des appels. Planning : appels par jour et par heure, entrants et sortants, nom et numéro cliquables, clic = détail de l’appel. — D265
- Numéro non rattaché — Un appel dont le numéro n’est connu d’aucun contact ni candidat affiche le numéro et « Rattacher ou créer ». Les appels reconnus affichent le nom (lien vers la fiche contact ou candidat) et l’étiquette Contact ou Candidat. Filtre « À rattacher ». — D264
- Rattacher ou créer — Trois choix : rattacher à une fiche existante (autocomplétion contacts et candidats), créer un candidat (statut À vérifier) ou créer un contact (à confirmer), prérempli avec le numéro. Tous les appels de ce numéro, passés et futurs, sont rattachés à la fiche. — D264
- Données de l’appel — Appelant, date, heures de début et de fin, durée : fournis par Aircall. — 20/11
- Compte rendu — Synthèse courte puis blocs lisibles d’un coup d’œil. — 20/11
- Créations automatiques — Toutes « à confirmer » : elles n’entrent dans les listes et plannings qu’après confirmation. — 20/11
- Historique — Tous les appels avec ce numéro, quel que soit l’appelant. — 20/11
- Journal — Appels commerciaux et sourcing, qualifiés ou non. — 20/11
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
- Webhook Aircall à chaque fin d’appel.

**9. Critères d’acceptation · 1**
- Aucune création n’entre dans les listes et plannings avant confirmation.

**10. Décisions de cadrage · 14**
D3, D4, D7, D24, D50, D76, D77, D91, D159, D161, D171, D264, D265, D278

## E-135 · Tags candidats
`mq/e-135-tags.html`

**1. Objet de l’écran**
- Référentiel des tags candidats : catégories, tags, ordre, renommage et suppression.
- Référentiel des tags candidats : catégories ordonnées par glisser-déposer, tags renommables et supprimables. Accès : Delivery ESN, Commercial ESN et tous les profils au-dessus (BU, DD, administrateurs).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- tags Toutes les catégories affiché
- modifier Renommer un tag
- supprimer Supprimer un tag lié à des candidats
- categorie Nouvelle catégorie
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Catégories et tags — Saisis dans Pulsar — D195
- Nombre de candidats par tag — Calculé

**5. Règles métier**
- Accès : Delivery ESN, Commercial ESN, BU, DD, administrateurs.
- Nom de tag unique dans sa catégorie (insensible à la casse).
- Suppression d’un tag lié : retrait ou remplacement obligatoire (D195).

**6. Actions et effets**
- Renommer — Tag renommé pour tous les candidats
- Supprimer — Tag retiré ou remplacé
- Glisser une catégorie — Ordre enregistré
- Éléments de l’écran (annotations)
- Catégories de tags — Compétences techniques, fonctionnelles, IA, soft skills, et toute catégorie ajoutée. Cliquer sur le nom pour le renommer. L’ordre (glisser-déposer ou flèches) s’applique partout : formulaire candidat et filtres. — D195
- Ordre des catégories — Glisser-déposer une carte (poignée) ou flèches haut / bas au clavier ; enregistré immédiatement. — D195
- Renommer un tag — Clic sur un tag : renommage (appliqué à tous les candidats liés) ou suppression. Un nom déjà existant dans la catégorie est refusé : fusionner en supprimant avec remplacement. — D195
- Supprimer un tag — Affiche le nombre de candidats liés. Deux choix : retirer le tag de tous les candidats, ou le remplacer par un autre tag (existant ou créé à la volée) pour ces candidats. — D195
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Un tag remplacé conserve le niveau d’expertise du candidat.

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D195, D196, D198

## E-136 · Modèle CV
`mq/e-136-modele-cv.html`

**1. Objet de l’écran**
- Modèle de CV CELANEO utilisé par l’IA.
- Modèle utilisé par l’IA pour générer les CV au format CELANEO (Word et PDF). Les valeurs dynamiques sont entre crochets ; les informations du commercial sont celles de la personne choisie à la génération. Rendu : _src/e-136-modele-cv.html.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- modele Modèle actuel affiché
- apercu Visualiser le modèle
- maj Mettre à jour le modèle
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Modèle PDF et versions — Déposé dans Pulsar — D226
- Valeurs dynamiques — Entre crochets dans le modèle

**5. Règles métier**
- Un seul modèle en vigueur ; versions précédentes conservées.
- Les informations du commercial sont celles de la personne choisie à la génération.

**6. Actions et effets**
- Mettre à jour le modèle — Nouveau PDF en vigueur
- Visualiser / Télécharger — Aperçu ou fichier
- Éléments de l’écran (annotations)
- Modèle actuel — Fichier PDF en vigueur, version, date et auteur du dépôt ; Visualiser (aperçu) et Télécharger. — D226
- Valeurs dynamiques — Entre crochets dans le modèle ; remplacées à la génération par les données du candidat et par celles du référent choisi (nom, fonction, email, téléphones). — D226
- Mise à jour — Dépôt d’un nouveau PDF : il devient le modèle en vigueur pour les générations suivantes ; les versions précédentes restent dans l’historique. Les CV déjà générés ne changent pas. — D226
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Les CV déjà générés ne sont pas modifiés par un nouveau modèle.

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D225, D226

## E-137 · Mon compte · Connexions
`mq/e-137-mon-compte.html`

**1. Objet de l’écran**
- Brancher sa boîte Gmail professionnelle sur Pulsar, en étant guidé pas à pas.
- Connexion OAuth 2.0 Google (flux « authorization code » côté serveur, access_type=offline pour obtenir un jeton de rafraîchissement, PKCE). Portées demandées : https://www.googleapis.com/auth/gmail.readonly (lecture) et gmail.compose (brouillons et envoi, uniquement sur action de l’utilisateur), toutes deux « restreintes », + openid email. Application déclarée « Interne » dans Google Cloud (type d’utilisateur Internal) : seuls les comptes celaneo.com, pas de vérification Google. Prérequis administrateur : API Gmail activée, écran de consentement interne, client OAuth Web avec l’URI de retour https://pulsar.celaneo.com/oauth/google/callback, et, si Gmail est restreint dans la console Admin (Sécurité › Accès et contrôle des données › Commandes des API), Pulsar marqué « Fiable ». Jetons chiffrés au repos ; révocation via oauth2.googleapis.com/revoke à la déconnexion. Accord préalable signé via Zoho Sign (offre avec API et webhooks, par exemple Enterprise ou API) : modèle versionné, demande créée par API, signature intégrée, webhook HMAC, PDF signé et certificat archivés.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution, Salarié, Élu CSE.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 14**
- off Gmail non connecté affiché
- accord Étape 1 · Accord à signer
- signature Étape 1 · Signature Zoho Sign
- signe Accord signé
- accord-refus Accord refusé
- pre Étape 1 · Préparer
- choix Étape 2 · Fenêtre Google : choisir le compte
- consent Étape 3 · Fenêtre Google : autoriser
- retour Étape 4 · Vérification et première lecture
- on Gmail connecté
- refus Autorisation annulée
- perso Compte personnel refusé
- bloque Accès bloqué par l’administrateur Google
- expire Reconnexion nécessaire
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Dossier, documents, bulletins — PayFit + Stockage Pulsar — Bulletins visibles par le salarié concerné, l’ADV et la direction (RG-SEC-02)

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Accord préalable (étape 1) — Avant toute connexion, l’accord entre la société employeur du Groupe CELANEO et le salarié est affiché en entier : lecture seule automatique, copie des emails liés à des adresses connues, visibilité par d’autres utilisateurs habilités, finalités, base légale, exclusion des messages personnels, durées, droits, déconnexion, CSE, signature électronique. Champs fusionnés : société, SIRET, nom, poste, email, date. « Signer avec Zoho Sign » (signature intégrée) ou « Recevoir par email ». Signé une seule fois par version. — RG-GM-05, D242
- Texte de l’accord — Modèle Zoho Sign versionné (v1.0). Fondements : C. trav. L. 1121-1, L. 1222-4, L. 2312-38 ; RGPD art. 6.1.f, 12, 13, 15 à 21 ; C. civ. 1366-1367 ; eIDAS. À faire valider par le conseil juridique du Groupe avant mise en production ; la date de consultation du CSE est à compléter. — D242
- Signature Zoho Sign (simulation) — Signature intégrée (embedded signing) : Pulsar crée la demande depuis le modèle (POST /api/v1/templates/{id}/createdocument, quick send, champs préremplis), puis ouvre la page de signature. Texte de l’accord défilable ; « Terminer la signature » s’active seulement quand l’accord a été lu jusqu’en bas et qu’un code a été saisi (dans la maquette, toute saisie est acceptée), avec une liste de contrôle et un message qui indique ce qui manque. Champ signature, acceptation de la signature électronique, « Refuser de signer ». Contre-signature de l’Employeur automatique (signataire en mode « signer automatiquement » côté Zoho). — JOB-46
- Accord signé — Webhook Zoho Sign RequestCompleted (JOB-46) : statut signé, PDF et certificat dans Mes documents ; puis suite du parcours Gmail. Sur la carte « Gmail connecté » : date, version, lien vers l’accord signé. — JOB-46
- Connexion Gmail — Profils concernés : avant-vente ESN et Solution, ADV, delivery ESN et Solution, SDR, commerciaux ESN et Solution, managers et au-dessus. Les autres profils voient « Non disponible ». — F-188, D235
- Parcours en 4 étapes — Préparer (ce que Pulsar lira, case à cocher) › Fenêtre Google : choix du compte › Fenêtre Google : consentement (lecture seule) › Retour dans Pulsar : contrôles et première lecture des 30 derniers jours. — D235
- Fenêtre Google (simulation) — Ouverte en pop-up par Pulsar ; le contenu exact est affiché par Google. Choisir un compte hors celaneo.com renvoie l’erreur « Compte non autorisé » (RG-GM-01). — RG-GM-01
- Contrôles au retour — Jeton reçu, domaine celaneo.com, test de lecture (users.getProfile), puis première lecture des 30 derniers jours en tâche de fond ; ensuite JOB-16 toutes les heures. — JOB-16
- Statut de la connexion — Adresse, date de connexion, dernière et prochaine lecture, volumes ; « Lire maintenant » ; « Déconnecter » ouvre une confirmation puis révoque le jeton ; les emails déjà rattachés restent sur les fiches, sans possibilité de les retirer. — F-188, JOB-45
- Réglages — Rattachement aux fiches (toujours actif), création automatique de candidats (Delivery ESN uniquement), synthèse Mes emails, exclusions d’adresses et de domaines. — RG-GM-02, RG-GM-04
- Aide en ligne — Texte d’aide qui suit l’étape en cours, rappel des 4 étapes et questions fréquentes. — D235
- Erreurs — Annulation (rien n’est partagé), compte personnel refusé, accès bloqué par l’administrateur Google (admin_policy_enforced), jeton révoqué ou expiré (JOB-45 : bandeau et email). — JOB-45
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**8. Tâches automatiques et emails · 1**
JOB-16

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D235, D236, D242

## E-138 · Mes emails
`mq/e-138-mes-emails.html`

**1. Objet de l’écran**
- Savoir en un coup d’œil ce qui attend une réponse ou une action dans sa boîte mail.
- Synthèse calculée par JOB-44 à 9 h et 14 h (jours ouvrés) sur les emails de la boîte de réception des 7 derniers jours, sans réponse et non archivés. Les emails sans lien avec un candidat ou un contact ne sont pas conservés au-delà de 7 jours (RG-GM-02). « Traité » masque l’email de la synthèse sans rien changer dans Gmail (accès en lecture seule).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- apres-midi Synthèse de 14 h affiché
- matin Synthèse de 9 h
- a-jour Tout est traité
- non-connecte Gmail non connecté
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Mise à jour — Heure de la synthèse affichée (9 h ou 14 h), nombre d’emails analysés, prochaine mise à jour. « Actualiser » relance le calcul à la demande. — JOB-44
- Résumé IA — Trois à cinq phrases : ce qui attend une réponse, les décisions attendues, les sujets sensibles. — F-190
- À répondre — Emails reçus d’un interlocuteur externe ou interne, sans réponse de votre part, du plus ancien au plus récent ; délai d’attente, résumé et suggestion d’action de l’IA ; lien vers Gmail ; « Traité ». — F-190
- Importants — Emails jugés importants par l’IA (décision attendue, client, direction, signature) même s’ils ne demandent pas de réponse. — F-190
- Actions à faire — Actions extraites des emails, avec l’interlocuteur et l’échéance mentionnée ; case à cocher quand c’est fait. — F-190
- Sensibles — Réclamation, litige, juridique, confidentialité, données personnelles, résiliation, ton négatif : étiquette du motif. — F-190
- Interrupteur de simulation (maquette seulement) — N’existe pas dans l’application : permet de passer de la vue avec données à la vue « Gmail non connecté ».
- Gmail non connecté — Lien direct vers Mon compte pour connecter sa boîte. — F-188
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D238

## E-139 · Statistiques appels
`mq/e-139-statistiques.html`

**1. Objet de l’écran**
- Suivre le volume et les résultats des appels Aircall sur une période.
- Statistiques des appels Aircall agrégées sur une période. Onglets Prospection, Sourcing, Commercial ; filtres sur une ligne : période (liste discrète ou dates personnalisées) et appelants (une ou plusieurs personnes, cases à cocher). Les blocs reprennent le rendu des statistiques d’une liste d’appels (E-129).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, Avant-vente ESN, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- appels Volume d’appels Aircall affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Vos chiffres — Un commercial, un SDR ou un Delivery ne voit que ses propres chiffres, dans l’onglet de son profil (pas de choix d’équipe). Managers, responsables de BU, DD et administrateurs voient leur équipe : tous les onglets et le choix des personnes. — D278
- Comparer deux périodes — Texte d’aide permanent. En période personnalisée : interrupteur, période 2 (par défaut la période de même durée juste avant), contrôle de durée (tolérance 5 %) et de chevauchement avec un message clair, bouton « Lancer la comparaison » actif seulement si la période 2 est valable. Une fois lancée : chaque valeur affiche P2 et l’évolution en %. — D262
- Onglets par type de profil — Les onglets filtrent les appels selon le profil de l’appelant : Prospection = appels des SDR, Sourcing = appels des Delivery, Commercial = appels des commerciaux. Un profil non manager ne voit que l’onglet de son profil. — D259, D278
- Filtres sur une ligne — Période dans une liste discrète (semaine en cours par défaut, semaine passée, mois en cours, mois passé, année en cours, période personnalisée) ; en période personnalisée, la liste est remplacée par les dates de début et de fin et un lien « Période prédéfinie » pour revenir. Rappel des dates, jours ouvrés et appelants. — D259
- Appelants — Liste à cases à cocher : « Toute l’équipe » (par défaut) ou une ou plusieurs personnes de l’équipe du périmètre. — D259
- Appels par jour — Même bloc que « Premier appel / Dernier appel » des statistiques d’une liste : un jour par colonne avec le nombre d’appels, week-ends grisés, jour le plus actif, défilement ; totaux et moyenne par jour. — D257
- Issues des appels (prospection, commercial) — Camembert et tableau des issues, comme dans les statistiques d’une liste ; affiché pour les onglets Prospection et Commercial. — D257
- Appels par jour et par issue (prospection, commercial) — Barres empilées par jour et par issue ; affiché pour la prospection et le commercial, pour une période de 31 jours au plus. — D257
- Étalement des appels par durée — Histogramme du nombre d’appels par tranche de durée, dans tous les cas. — D257
- Indicateurs — Même présentation que le bloc « Autres indicateurs » d’une liste : joignabilité, numéros valides, numéros invalides, appels passés, appels par jour ouvré, durée moyenne, tentatives, taux de RDV (prospection). — D257
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 11**
D3, D4, D7, D24, D50, D76, D77, D257, D259, D262, D278

## E-140 · Statistiques du sourcing
`mq/e-140-statistiques-sourcing.html`

**1. Objet de l’écran**
- Mesurer l’activité du sourcing sur une période.
- Indicateurs du sourcing agrégés sur une période (mêmes choix que Statistiques : semaine en cours, semaine passée, mois en cours par défaut, mois passé, année en cours, dates de début et de fin) et pour toute l’équipe Delivery ESN ou une personne.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- stats Statistiques du sourcing affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Comparer deux périodes — Texte d’aide permanent. En période personnalisée : interrupteur, période 2 (par défaut la période de même durée juste avant), contrôle de durée (tolérance 5 %) et de chevauchement avec un message clair, bouton « Lancer la comparaison » actif seulement si la période 2 est valable. Une fois lancée : chaque valeur affiche P2 et l’évolution en %. — D262
- Filtres — Période en liste discrète ou dates personnalisées, équipe Delivery ESN à cases à cocher avec avatars (toute l’équipe ou une ou plusieurs personnes), rappel de la période. — D258, D260
- Échanges avec les candidats — Appels Aircall sourcing, ConfCall Read AI liées, emails captés par Gmail ; calques détaillés au survol. — D260
- Candidats ajoutés — Candidats créés dans la CVthèque sur la période, avec la répartition vérifiés / à vérifier (arrivés par le connecteur Gmail). — D258
- Localisations ajoutées — Adresses ajoutées ou corrigées sur les fiches candidats. — D258
- CV générés par IA — CV au format CELANEO générés sur la période (un par format), répartis entre adaptés à un besoin ESN et généraux. — D253, D258
- Appels Aircall — Appels sourcing passés sur la période. — D258
- ConfCall Read AI — Comptes rendus Read AI rattachés à des candidats. — D258
- Emails captés — Emails ajoutés aux fiches candidats par la lecture du Gmail des Delivery ESN (total ou personne choisie). — D237, D258
- Positionnements — Positionnements de candidats sur des besoins ESN créés sur la période, avec le taux de transformation en contrat signé. — D258
- Répartition par étape — Étape actuelle des positionnements : Proposé, Candidat présenté, Entretien client, Retenu, Contrat signé, Perdu ; barres, nombre et part. Cliquer une barre filtre le détail. — D258, D261
- Détail des positionnements — Pastilles par étape (Tous et chaque étape avec son nombre) ; une ligne par positionnement : candidat (avatar, nom, titre, lien vers sa fiche), besoin (référence, intitulé, client, lien vers la fiche du besoin dans un nouvel onglet), étape, date et Delivery ESN. — D261
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 13**
D3, D4, D7, D24, D50, D76, D77, D237, D253, D258, D260, D261, D262

## E-141 · ConfCall Read AI
`mq/e-141-readai-commerciaux.html`

**1. Objet de l’écran**
- Retrouver chaque ConfCall Read AI et la rattacher au bon contact ou candidat.
- ConfCall récupérées par l’API Read AI (réunions Google Meet, Teams, Zoom enregistrées) : date, heures de début et de fin, sens (organisée ou reçue), durée, collaborateur, interlocuteur (reconnu par son adresse email), activité, outil, statut (À rattacher, À confirmer, Confirmé). Même logique que les appels Aircall : rattacher à une fiche existante ou créer un contact ou un candidat ; toutes les ConfCall de la même adresse sont rattachées.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Delivery Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- journal Journal des ConfCall affiché
- a-rattacher ConfCall à rattacher (adresse inconnue)
- a-confirmer ConfCall à confirmer
- confirmes ConfCall confirmées
- rattacher Rattacher une ConfCall ou créer la fiche
- detail Détail d’une ConfCall
- interlocuteurs Relier la ConfCall à plusieurs interlocuteurs
- supprimer Supprimer une ConfCall (confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Plusieurs interlocuteurs — Une ConfCall peut être reliée à un ou plusieurs interlocuteurs (contacts et / ou candidats) : au rattachement, on ajoute autant d’interlocuteurs que voulu ; ensuite, « Interlocuteurs » dans le détail permet d’en ajouter ou d’en retirer. La ConfCall apparaît dans la fiche de chacun. Dans le journal : premier interlocuteur puis pastille « +N » (les autres au survol). — D278
- Supprimer une ConfCall — Bouton « Supprimer » du détail : pop-in de confirmation, puis suppression définitive et immédiate (pas de corbeille, pas de filtre « Supprimées »). Le journal d’audit garde la date et l’auteur. — D278
- ConfCall non rattachée — Reste indéfiniment « À rattacher » (journal et Ma journée) tant qu’elle n’est ni rattachée ni supprimée. — D278
- Journal des ConfCall — Colonnes Date (début → fin), Sens (Organisée / Reçue), Durée, Collaborateur, Interlocuteur (nom et lien vers la fiche contact ou candidat, ou adresse inconnue avec « Rattacher ou créer »), Activité, Outil, Statut ; filtres par statut et par sens, recherche Contact et Candidat ; « Ouvrir » affiche la synthèse Read AI. — D267
- Détail d’une ConfCall — Date et durée, sens, collaborateur, interlocuteur, outil, statut, synthèse et actions Read AI ; Rattacher ou créer, Ouvrir dans Read AI, Confirmer. — D267
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D267, D278

## E-141 · ConfCall Read AI
`mq/e-142-readai-sourcing.html`

**1. Objet de l’écran**
- Retrouver chaque ConfCall Read AI et la rattacher au bon contact ou candidat.
- ConfCall récupérées par l’API Read AI (réunions Google Meet, Teams, Zoom enregistrées) : date, heures de début et de fin, sens (organisée ou reçue), durée, collaborateur, interlocuteur (reconnu par son adresse email), activité, outil, statut (À rattacher, À confirmer, Confirmé). Même logique que les appels Aircall : rattacher à une fiche existante ou créer un contact ou un candidat ; toutes les ConfCall de la même adresse sont rattachées.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Delivery Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- journal Journal des ConfCall affiché
- a-rattacher ConfCall à rattacher (adresse inconnue)
- a-confirmer ConfCall à confirmer
- confirmes ConfCall confirmées
- rattacher Rattacher une ConfCall ou créer la fiche
- detail Détail d’une ConfCall
- interlocuteurs Relier la ConfCall à plusieurs interlocuteurs
- supprimer Supprimer une ConfCall (confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Plusieurs interlocuteurs — Une ConfCall peut être reliée à un ou plusieurs interlocuteurs (contacts et / ou candidats) : au rattachement, on ajoute autant d’interlocuteurs que voulu ; ensuite, « Interlocuteurs » dans le détail permet d’en ajouter ou d’en retirer. La ConfCall apparaît dans la fiche de chacun. Dans le journal : premier interlocuteur puis pastille « +N » (les autres au survol). — D278
- Supprimer une ConfCall — Bouton « Supprimer » du détail : pop-in de confirmation, puis suppression définitive et immédiate (pas de corbeille, pas de filtre « Supprimées »). Le journal d’audit garde la date et l’auteur. — D278
- ConfCall non rattachée — Reste indéfiniment « À rattacher » (journal et Ma journée) tant qu’elle n’est ni rattachée ni supprimée. — D278
- Journal des ConfCall — Colonnes Date (début → fin), Sens (Organisée / Reçue), Durée, Collaborateur, Interlocuteur (nom et lien vers la fiche contact ou candidat, ou adresse inconnue avec « Rattacher ou créer »), Activité, Outil, Statut ; filtres par statut et par sens, recherche Contact et Candidat ; « Ouvrir » affiche la synthèse Read AI. — D267
- Détail d’une ConfCall — Date et durée, sens, collaborateur, interlocuteur, outil, statut, synthèse et actions Read AI ; Rattacher ou créer, Ouvrir dans Read AI, Confirmer. — D267
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D267, D278

## E-141 · ConfCall Read AI
`mq/e-143-readai-sdr.html`

**1. Objet de l’écran**
- Retrouver chaque ConfCall Read AI et la rattacher au bon contact ou candidat.
- ConfCall récupérées par l’API Read AI (réunions Google Meet, Teams, Zoom enregistrées) : date, heures de début et de fin, sens (organisée ou reçue), durée, collaborateur, interlocuteur (reconnu par son adresse email), activité, outil, statut (À rattacher, À confirmer, Confirmé). Même logique que les appels Aircall : rattacher à une fiche existante ou créer un contact ou un candidat ; toutes les ConfCall de la même adresse sont rattachées.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, Avant-vente ESN, Avant-vente Solution, Delivery ESN, Delivery Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- journal Journal des ConfCall affiché
- a-rattacher ConfCall à rattacher (adresse inconnue)
- a-confirmer ConfCall à confirmer
- confirmes ConfCall confirmées
- rattacher Rattacher une ConfCall ou créer la fiche
- detail Détail d’une ConfCall
- interlocuteurs Relier la ConfCall à plusieurs interlocuteurs
- supprimer Supprimer une ConfCall (confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Plusieurs interlocuteurs — Une ConfCall peut être reliée à un ou plusieurs interlocuteurs (contacts et / ou candidats) : au rattachement, on ajoute autant d’interlocuteurs que voulu ; ensuite, « Interlocuteurs » dans le détail permet d’en ajouter ou d’en retirer. La ConfCall apparaît dans la fiche de chacun. Dans le journal : premier interlocuteur puis pastille « +N » (les autres au survol). — D278
- Supprimer une ConfCall — Bouton « Supprimer » du détail : pop-in de confirmation, puis suppression définitive et immédiate (pas de corbeille, pas de filtre « Supprimées »). Le journal d’audit garde la date et l’auteur. — D278
- ConfCall non rattachée — Reste indéfiniment « À rattacher » (journal et Ma journée) tant qu’elle n’est ni rattachée ni supprimée. — D278
- Journal des ConfCall — Colonnes Date (début → fin), Sens (Organisée / Reçue), Durée, Collaborateur, Interlocuteur (nom et lien vers la fiche contact ou candidat, ou adresse inconnue avec « Rattacher ou créer »), Activité, Outil, Statut ; filtres par statut et par sens, recherche Contact et Candidat ; « Ouvrir » affiche la synthèse Read AI. — D267
- Détail d’une ConfCall — Date et durée, sens, collaborateur, interlocuteur, outil, statut, synthèse et actions Read AI ; Rattacher ou créer, Ouvrir dans Read AI, Confirmer. — D267
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D267, D278

## E-144 · Certifications
`mq/e-144-certifications.html`

**1. Objet de l’écran**
- Tenir à jour les certifications qui décrivent les candidats et servent de critère dans la CVthèque.
- Référentiel des certifications des candidats (sans niveau, contrairement aux tags). Mêmes profils que Tags candidats.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Référentiel des certifications affiché
- ajouter Ajouter une certification
- modifier Modifier une certification
- supprimer Supprimer une certification liée à des candidats
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Candidats, besoins, positionnements — Base Pulsar — Saisie, Aircall (appels sourcing), IA de matching (D98)
- CV et dossiers de compétences — Stockage Pulsar — Modèle CELANEO (Paramètres › Modèles)

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Liste des certifications — Intitulé, organisme, domaine et nombre de candidats liés. Recherche plein texte (intitulé ou organisme) et filtre par domaine. Tri : les plus utilisées d’abord. — D268
- Ajouter / modifier — Intitulé (obligatoire, unique sans tenir compte de la casse), organisme (obligatoire), domaine. Un renommage s’applique à tous les candidats liés. — D268
- Supprimer une certification — Même logique que les tags : si des candidats sont liés, on choisit de retirer la certification de tous ces candidats, ou de la remplacer par une autre certification existante ou créée à la volée (organisme et domaine repris). Sans candidat lié : simple confirmation. — D268, D195
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D195, D268

## E-145 · Fiche de poste
`mq/e-145-fiche-poste.html`

**1. Objet de l’écran**
- Suivre un poste à pourvoir : description, calendrier, budget, recrutement et candidats liés.
- Fiche détaillée d’un poste du plan de recrutement (E-105), ouverte au clic sur une ligne. Navigation interne par onglets comme la fiche candidat.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Delivery ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 8**
- poste Onglet Poste affiché
- calendrier Onglet Calendrier
- budget Onglet Budget
- recrutement Onglet Recrutement
- candidats Onglet Candidats
- ia Rechercher par IA
- commentaire Modifier le commentaire d’un candidat
- retirer Retirer un candidat du poste (confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- En-tête et onglets — Profil, BU, statut, nombre de postes, contrat, lieu, échéance, responsable ; indicateurs (échéance, candidats liés, démarrage, besoin lié). Onglets : Poste, Calendrier, Budget, Recrutement, Candidats (avec leur nombre). « Modifier le poste » ouvre le formulaire du poste. — D279
- Onglet Poste — Profil, BU, nombre, contrat, lieu, télétravail, expérience, statut ; description et compétences (utilisées par le matching IA). — D279, F-183
- Onglet Calendrier — Jalons : ouverture, premiers entretiens, entretiens finaux, échéance de recrutement, démarrage souhaité ; jalons passés marqués. — D279
- Onglet Budget — Salaire visé, TJM cible, prime de cooptation, jobboards, coût prévu. Montants masqués pour les profils sans accès aux montants. — D279
- Onglet Recrutement — Responsable, canaux, besoin client lié, date d’ouverture ; avancement (candidats liés, entretiens, offres, postes restants). — D279
- Onglet Candidats — Même tableau que la liste de la CVthèque (candidat avec statut, drapeaux et badges, tags avec calque, disponibilité, ville, TJM, salaire, statut) ; clic sur une ligne : fiche candidat. Sous chaque ligne, une ligne fusionnée affiche le commentaire propre à ce poste. — D279
- Ajouter un candidat — Champ avec autocomplétion sur les candidats de la CVthèque non encore liés, puis « Ajouter » (ou Entrée). — D279
- Rechercher par IA — Pop-in de propositions : matching IA entre la fiche de poste (compétences, lieu, expérience) et les candidats de la CVthèque non liés (hors « à vérifier »). Pour chacun : score, compétences communes, même ville, disponibilité. Lier un candidat seul (« Lier ») ou cocher plusieurs candidats puis « Lier la sélection ». — D279
- Commentaire du positionnement — Ligne sous chaque candidat, cellule fusionnée sur toutes les colonnes : commentaire propre à ce poste, auteur et date. Au-delà de 3 lignes, le texte est tronqué et un chevron affiche ou masque la suite. Sans commentaire : lien « Ajouter un commentaire ». — D279
- Modifier le commentaire — Icône crayon de la ligne : pop-in avec le commentaire, modifiable à tout moment ; auteur et date mis à jour à l’enregistrement. — D279
- Retirer du poste — Icône ✕ de la ligne : pop-in de confirmation « Retirer ce candidat du poste ? ». Le lien et le commentaire sont retirés ; le candidat n’est pas supprimé et reste dans la CVthèque. — D279
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-183

**9. Critères d’acceptation · 1**
CA-309

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D279

## E-146 · Hébergement et infogérance
`mq/e-146-hebergements.html`

**1. Objet de l’écran**
- Suivre et facturer à temps les hébergements et l’infogérance vendus aux clients.
- Prestations récurrentes vendues aux clients : hébergement, infogérance, noms de domaine. Accès : avant-vente Solution, ADV, Delivery Solution, Commercial Solution, Directeur du développement, administrateurs.
- Code affaire : HEB-{5 lettres du client}-{numéro incrémental sur 5 chiffres, unique pour toutes les prestations d’hébergement : 00001, 00002…}. Il doit être rappelé dans chaque facture Pennylane (libellé ou référence) : la synchronisation Pennylane rattache les factures à la prestation et met à jour la dernière période facturée.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution, Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 3**
- liste Toutes les prestations affiché
- a-facturer Filtre : à facturer ce mois-ci
- en-retard Filtre : en retard de facturation
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Liste des prestations — Colonnes : code affaire HEB, prestation (intitulé et type : hébergement, infogérance, hébergement et infogérance, noms de domaine), société (forcément du CRM), périodicité (mensuelle, tous les 2 mois, trimestrielle, semestrielle, annuelle, tous les X mois), dernière période facturée, prochaine facture (début et fin de la période), montant HT de la période (tarif en vigueur à cette date), statut de facturation. Tri par prochaine facture. Clic : fiche de la prestation. — D282
- Filtres — Statut : toutes, à facturer (dont retard), en retard, à facturer ce mois-ci, à jour (avec leur nombre) ; client ; périodicité ; période de la prochaine facture (du … au …). Statut : « En retard » si la période suivant la dernière facture a commencé depuis plus de 7 jours ; « À facturer » si elle commence dans les 30 jours ; sinon « À jour ». — D282
- Chiffre d’affaires HT — En haut à droite du tableau : chiffre d’affaires HT annualisé des prestations affichées (montant de la période × 12 ÷ nombre de mois), filtres compris, et montant HT restant à facturer pour celles à facturer ou en retard. — D282
- Alerte de retard — Bandeau si au moins une prestation est en retard de facturation, avec accès direct au filtre. — D282
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D282

## E-146C · Nouvelle prestation d’hébergement
`mq/e-146c-creer-hebergement.html`

**1. Objet de l’écran**
- Créer une prestation récurrente et son code affaire pour Pennylane.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution, Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- saisie Nouvelle prestation affiché
- edition Modifier une prestation
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Société du CRM — Obligatoirement une société du CRM (autocomplétion) : pas de saisie libre. — D282
- Code affaire généré — HEB-{code client}-{numéro}. Code client : 5 lettres proposées à partir du nom de la société (mots génériques ignorés : Groupe, Banque, Mutuelle…), modifiables. Numéro : compteur unique de toutes les prestations d’hébergement, sur 5 chiffres (00001, 00002…), attribué à la création et jamais réutilisé. Aperçu en direct. — D282
- Facturation — Périodicité (mensuelle, tous les 2 mois, trimestrielle, semestrielle, annuelle, ou tous les X mois), date de début, montant HT par période (premier tarif de l’historique). — D282
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D282

## E-147 · Prestation d’hébergement
`mq/e-147-fiche-hebergement.html`

**1. Objet de l’écran**
- Le détail d’une prestation récurrente, son tarif dans le temps et ses factures.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution, Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- fiche Fiche de la prestation affiché
- revalorisation Ajouter une revalorisation tarifaire
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- En-tête — Intitulé, type, société, statut de facturation, périodicité, date de début, prochaine facture ; indicateurs : montant HT par période (tarif en vigueur), chiffre d’affaires annuel, dernière période facturée, prochaine période. — D282
- Code affaire Pennylane — HEB-{5 lettres client}-{n° sur 5 chiffres}, bien mis en avant avec un bouton Copier : à rappeler dans chaque facture Pennylane (libellé ou référence). La synchronisation nocturne avec Pennylane rattache les factures contenant ce code. — D282
- Historique des tarifs — Colonne de gauche : tarifs successifs, du plus récent au plus ancien, avec leur date d’effet et leur motif ; « En vigueur » et « À venir ». Un tarif s’applique jusqu’à la veille de la date d’effet du suivant ; les périodes déjà facturées gardent leur tarif. « Revalorisation » ajoute un tarif à partir d’une date. — D282
- Revalorisation tarifaire — Pop-in : date d’effet (« à partir du »), nouveau montant HT par période, motif. Le tarif actuel reste appliqué jusqu’à la veille. — D282
- Prestation — Code, société du CRM (lien vers la fiche), intitulé, type, périodicité, début, statut de facturation. — D282
- Factures Pennylane — Remontées automatiquement depuis Pennylane grâce au code HEB : numéro, date, période couverte, montant HT, statut (payée, en attente de paiement). La plus récente fixe la dernière période facturée. — D282, Pennylane
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D282

## E-148 · Référentiels
`mq/e-148-referentiels.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- liste Référentiels (listes) affiché
- modifier Modifier une liste
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CONF-15

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Motifs de liste — Listes de valeurs utilisées dans Pulsar (sources de leads, motifs, catégories de frais, motifs de perte, profils). Champs libres sensibles : motif de liste d’abord, « Autre » ouvre 200 caractères. Accès direct depuis le menu Paramètres. — RG-CONF-15, F-166, D292, D346
- Modifier une liste — Chaque valeur est modifiable sur place ; poignée de glisser-déposer pour l’ordre ; corbeille pour retirer ; champ « Nouvelle valeur » + Entrée pour ajouter (doublons refusés). Au moins une valeur obligatoire. Les fiches existantes gardent la valeur déjà choisie. — D346
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-166

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D292, D346

## E-149 · TVA des frais
`mq/e-149-tva-frais.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), ADV, Directeur du développement.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- liste TVA par catégorie de frais affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**5. Règles métier**
RG-CONF-08

**6. Actions et effets**
- Éléments de l’écran (annotations)
- TVA des frais — Taux et récupérabilité par catégorie de frais. Accès direct depuis le menu Paramètres. — F-161, RG-CONF-08, D292
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-161

**9. Critères d’acceptation · 2**
CA-193, CA-194

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D292

## E-150 · Sociétés
`mq/e-150-societes.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Liste des sociétés affiché
- creer Créer une société
- modifier Modifier une société
- supprimer Supprimer une société (confirmation)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Sociétés du groupe — Liste : raison sociale et forme, SIRET (à compléter signalé), TVA intracommunautaire, adresse, représentant légal, connexions Pennylane et PayFit, statut (active, fusion en cours, inactive). Accès réservé au super administrateur (lecture seule pour les autres profils ayant le menu). — D292
- Créer une société — Bouton « Créer une société » : pop-in avec raison sociale (unique), forme juridique, statut, SIRET (14 chiffres), TVA, adresse du siège, représentant légal, code NAF, IBAN, service de santé au travail, note. — D292
- Modifier — Crayon sur chaque ligne : même pop-in, préremplie. — D292
- Supprimer — Corbeille : confirmation ; suppression impossible si la société est encore utilisée (salariés, contrats, factures, documents) — la passer « Inactive ». Journalisé. — D292
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D292

## E-151 · Étapes pipeline ESN
`mq/e-151-etapes-esn.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- liste Liste des étapes affiché
- couleur Modifier une étape (couleur)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Étapes du pipeline ESN — Ordre, étiquette colorée, probabilité (pondération), critère de sortie et couleur de chaque étape. Le nom est fixé par le cahier des charges ; l’ordre, la couleur, la probabilité (sauf étapes finales), le critère et le retrait automatique se paramètrent. Réservé au super administrateur. — D303
- Couleur de l’étape — Palette de 10 couleurs du design system (ardoise, bleu, turquoise, vert, jaune, ambre, orange, corail, rouge, violet) ; aperçu immédiat. La couleur s’applique à toutes les étiquettes de cette étape dans l’application : étiquette au fond teinté précédée d’un point de couleur marquée. — D303
- Ordre des étapes — Poignée en début de ligne : glisser-déposer la ligne à l’endroit voulu (repère vert). L’ordre s’applique aux colonnes du pipeline, aux frises, aux filtres et aux listes. — D305, D345
- Retrait du pipeline — Pour chaque étape, retrait automatique facultatif après N jours dans l’étape (par défaut 60 jours pour les étapes signée et perdue). Les éléments retirés ne s’affichent plus dans les colonnes du pipeline mais restent consultables dans les listes et les fiches. Le haut de la colonne l’indique. — D305
- Aperçu — Les étapes dans l’ordre, avec leur couleur. — D303
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D303, D305, D345

## E-152 · Étapes pipeline Solution
`mq/e-152-etapes-solution.html`

**2. Accès et droits**
- Rôles autorisés : Super administrateur.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- liste Liste des étapes affiché
- couleur Modifier une étape (couleur)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Étapes du pipeline Solution — Ordre, étiquette colorée, probabilité (pondération), critère de sortie et couleur de chaque étape. Le nom est fixé par le cahier des charges ; l’ordre, la couleur, la probabilité (sauf étapes finales), le critère et le retrait automatique se paramètrent. Réservé au super administrateur. — D303
- Couleur de l’étape — Palette de 10 couleurs du design system (ardoise, bleu, turquoise, vert, jaune, ambre, orange, corail, rouge, violet) ; aperçu immédiat. La couleur s’applique à toutes les étiquettes de cette étape dans l’application : étiquette au fond teinté précédée d’un point de couleur marquée. — D303
- Ordre des étapes — Poignée en début de ligne : glisser-déposer la ligne à l’endroit voulu (repère vert). L’ordre s’applique aux colonnes du pipeline, aux frises, aux filtres et aux listes. — D305, D345
- Retrait du pipeline — Pour chaque étape, retrait automatique facultatif après N jours dans l’étape (par défaut 60 jours pour les étapes signée et perdue). Les éléments retirés ne s’affichent plus dans les colonnes du pipeline mais restent consultables dans les listes et les fiches. Le haut de la colonne l’indique. — D305
- Aperçu — Les étapes dans l’ordre, avec leur couleur. — D303
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 10**
D3, D4, D7, D24, D50, D76, D77, D303, D305, D345

## E-153 · Statistiques ESN
`mq/e-153-statistiques-esn.html`

**1. Objet de l’écran**
- Piloter la performance commerciale et le staffing de la régie ESN.
- Indicateurs de la régie ESN agrégés sur une période (mois en cours, trimestre, 12 derniers mois) et pour un périmètre : consolidé, une BU, un manager (son équipe) ou un commercial. Un commercial ne voit que ses chiffres ; un manager, son équipe ; un responsable de BU, sa BU ; la direction, tout.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- stats Statistiques ESN (consolidé) affiché
- bu Par BU
- manager Par manager
- commercial Par commercial
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Filtres — Vue Consolidé, Par BU, Par manager ou Par commercial (liste du choix à côté) ; période. Le périmètre et les commerciaux concernés (avatars, BU, manager au survol) sont rappelés dessous. — D352
- Choix du périmètre — Liste enrichie avec autocomplétion à droite des vues : au clic, tous les choix ; la saisie filtre. Commercial : avatar, BU et manager. BU ou manager : nombre de commerciaux et prénoms. — D354
- Période — Mois en cours, trimestre, 12 derniers mois ou dates personnalisées. En dates personnalisées, deux champs Du / au apparaissent ; la date de début doit précéder la date de fin. Les flux (besoins, CV, entretiens, signatures, CA) sont calculés sur la période ; les stocks (consultants en mission, intercontrat) sont à date du jour. La période choisie est rappelée sous les filtres. — D353
- Comparer avec une autre période — Comme dans les statistiques du sourcing : période personnalisée obligatoire, P2 de même durée (tolérance 5 %), sans chevauchement, lancement explicite ; valeurs P2 et évolution sur les tuiles et l’entonnoir. — D356, D260
- Délai besoin → 1er CV — Moyenne, en heures ouvrées (lundi–vendredi, 9 h–18 h, hors jours fériés), entre la réception du besoin et le premier CV présenté au client ; part des besoins servis sous 48 h. Vert sous 36 h. — D352, D52
- Taux CV présenté → entretien — Entretiens clients obtenus ÷ CV présentés sur la période. — D352
- Taux entretien → go — Candidats retenus par le client ÷ entretiens clients sur la période. — D352
- Consultants en mission — Contrats de mission actifs aujourd’hui (salariés, freelances, portage) ; taux d’occupation = en mission ÷ (en mission + intercontrat). — D352
- TJM moyen — TJM HT moyen des consultants en mission (pondéré par consultant) ; durée moyenne des missions en cours. — D352
- Marge jour moyenne — TJM − coût journalier chargé (salarié) ou prix d’achat (freelance, portage) ; en euros par jour et en % du TJM. — D352
- Intercontrat — Consultants sans mission, jours cumulés et coût (salaire chargé des jours non facturés). — D352
- CA régie — Chiffre d’affaires facturé sur la période et marge brute correspondante. — D352
- Entonnoir — Besoins reçus → besoins avec au moins un CV → CV présentés → entretiens → go → contrats signés, avec taux de passage ; couverture des besoins, transformation besoin → contrat, délai besoin → signature, part des besoins en exclusivité. — D352
- Motifs de perte — Répartition des besoins et affaires perdus par motif (référentiel « Motifs de perte d’affaire »). — D352, D292
- TJM et marge sur 12 mois — Évolution mensuelle du TJM moyen et de la marge jour moyenne ; survol = valeurs du mois. — D352
- Besoins et signatures — Besoins reçus et contrats signés par mois sur 12 mois. — D352
- Liste de l’intercontrat — Consultant, profil, commercial, date de début, jours, coût et piste en cours (positionné, démarrage signé, formation, recherche). — D352
- Fins de mission à 90 jours — Taux de renouvellement et missions qui se terminent sous 90 jours avec la décision (Renouvelé, À décider, En discussion, Non renouvelé). — D352
- Comparatif par commercial — Une ligne par commercial du périmètre, total en pied ; un clic sur une ligne passe en vue Par commercial. — D352
- Concentration clients — Part du CA régie des 5 premiers clients ; vigilance au-delà de 20 % pour un client. — D352
- À surveiller — Points d’attention calculés : besoins sans CV au-delà de 48 h, intercontrat, fins de mission à décider, taux de marge sous le seuil. — D352
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 14**
D3, D4, D7, D24, D50, D52, D76, D77, D260, D292, D352, D353, D354, D356

## E-154 · Statistiques planning
`mq/e-154-statistiques-planning.html`

**1. Objet de l’écran**
- Mesurer l’activité de rendez-vous des équipes.
- Rendez-vous du planning agrégés par type (catalogue fixe), par personne et par BU, sur une période (mêmes choix que les statistiques du sourcing, avec comparaison de deux périodes). Seuls les rendez-vous « Fait » sont comptés comme réalisés ; les « Non fait » sont comptés à part.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- stats Statistiques planning affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Filtres — Période (prédéfinie ou dates personnalisées), BU, personnes (cases à cocher avec avatars), rappel de la période et du périmètre ; comparaison avec une autre période en dates personnalisées.
- Vue d’ensemble — Taux de rendez-vous faits, rendez-vous planifiés, faits, non faits et rythme par personne et par jour ouvré ; calques au survol.
- RDV Besoin ESN — Entretiens clients, préparations candidat et RDV client ; anneau : part des entretiens préparés.
- RDV Solution — Premiers RDV, ateliers, présentations de proposition et points de suivi ; anneau : premier RDV → atelier.
- Sourcing — Entretiens de qualification des candidats.
- CRM et interne — RDV commerciaux et réunions internes.
- Répartition par type — Faits (couleur du type) et non faits (rose) pour chaque type ; P2 et évolution en comparaison.
- Par personne — Barres empilées par catégorie, non faits et P2 ; calque détaillé au survol.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-155 · Statistiques Read AI
`mq/e-155-statistiques-readai.html`

**1. Objet de l’écran**
- Suivre le volume et la durée des ConfCall Read AI sur une période.
- Statistiques des ConfCall Read AI agrégées sur une période, sur le modèle des statistiques des appels (E-139) : onglets Prospection, Sourcing, Commercial ; filtres période, personnes, comparaison de deux périodes. Pas d’issue (une ConfCall n’a pas d’issue). (P.rsPage).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, Avant-vente ESN, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- stats Statistiques des ConfCall Read AI affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Première et dernière ConfCall — Même bloc que les statistiques des appels : un jour par colonne avec le nombre de ConfCall, jour le plus actif, totaux et moyenne.
- ConfCall par jour — Barres par jour : organisées et reçues ; P2 en comparaison.
- Étalement des ConfCall par durée — Histogramme par tranche de durée (moins de 15 min à plus de 90 min).
- Indicateurs — ConfCall effectuées, par jour ouvré, durée moyenne, temps total, interlocuteurs distincts, taux de rattachement, à confirmer, nouvelles fiches créées.
- Outils et sens — Répartition Google Meet / Teams / Zoom et organisées / reçues.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D267

## E-156 · Mémo
`mq/e-156-memo.html`

**1. Objet de l’écran**
- Noter, ranger et partager des mémos avec l’équipe, sans quitter Pulsar.
- Tableau personnel façon Trello : listes en colonnes, cartes déplaçables par glisser-déposer entre les listes et dans une liste. Chaque utilisateur a ses propres listes ; une carte partagée avec d’autres personnes de l’équipe interne apparaît aussi sur leur tableau (dans leur première liste, puis là où ils la rangent). (P.memoPage).

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Manager ESN, Commercial ESN, Commercial Solution, SDR, Delivery ESN, Delivery Solution, ADV, Avant-vente ESN, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- tableau Tableau de mémos affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Listes — Ajouter, renommer (clic sur le titre), supprimer une liste (confirmation ; ses cartes créées par moi sont supprimées, les cartes partagées avec moi reviennent dans ma première liste). Glisser-déposer des cartes entre listes.
- Carte — Titre, description, personnes liées (toute l’équipe interne), fil de discussion. Créée par moi : fond blanc. Créée pour moi : bandeau violet « De … » et fond teinté.
- Droits — Seul le créateur supprime la carte (confirmation) et choisit les personnes liées. Une personne liée peut modifier le titre et la description, commenter, et se détacher de la carte (confirmation) : la carte n’est pas supprimée.
- Fil de discussion — Commentaires de toutes les personnes liées, avec auteur, date et heure.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-157 · Incidents qualité Solution
`mq/e-157-incidents-solution.html`

**1. Objet de l’écran**
- Incidents qualité Solution.
- Incidents sur les projets au forfait, séparés des incidents ESN (statuts et couleurs propres dans Paramètres › Référentiels). Suivi interne uniquement : le client n’accède pas à Pulsar ; un signalement client par téléphone ou email est saisi par l’équipe.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Delivery Solution, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- liste Incidents affiché
- creer Déclarer un incident
- plan Plan d’action
- escalade Incident escaladé (30 jours)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Incidents — Déclarés sur un contrat Solution — D362

**5. Règles métier**
- Même fonctionnement que les incidents ESN (D362).
RG-QUA-01

**6. Actions et effets**
- Déclarer — Autocomplétion, pièces jointes
- Suivre — Statut non régressif, plan d’actions
- Clôturer — Confirmation
- Éléments de l’écran (annotations)
- Déclaration interne — Pop-in : contrat choisi par autocomplétion (numéro, ressource ou client) ; ressource, commercial, client et BU liés affichés en lecture seule ; origine, date, titre et description obligatoires. Par le commercial, la Delivery ou l’ADV, y compris sur signalement du client ; tâche au commercial et à la Delivery (EM-48). Les incidents apparaissent aussi dans l’onglet Incidents du contrat et de la ressource (consultation). — RG-QUA-01, EM-48
- Suivi et plan d’action — Bouton Suivre (pop-in) : statut Ouvert, En analyse ou Plan d’action ; actions avec responsable et échéance (cochées une fois faites, supprimables) ; ajouter une première action passe l’incident en Plan d’action. Clôturer : pop-in de confirmation avec résolution obligatoire, actions restantes abandonnées ; un incident clos peut être rouvert. Filtres : recherche, état, période d’ouverture (du / au). — RG-QUA-01
- Escalade — Ouvert depuis plus de 30 jours : escalade aux Administrateurs. — RG-QUA-01, JOB-40
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**7. Fonctionnalités du cahier des charges · 1**
F-171

**8. Tâches automatiques et emails · 2**
JOB-40, EM-48

**9. Critères d’acceptation · 1**
CA-264

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D362

## E-158 · Statistiques Solution
`mq/e-158-statistiques-solution.html`

**1. Objet de l’écran**
- Statistiques Solution.
- Pendant des Statistiques ESN pour l’activité au forfait. Différences de métier : pas de TJM ni d’intercontrat, mais un cycle de vente long (RDV → signature), un panier élevé, une prise de commande, un carnet de commandes (reste à facturer) et la tenue des budgets des projets forfait.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- stats Statistiques Solution (consolidé) affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Indicateurs Solution — Calculés — D365

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Filtres — Vue Consolidé ou Par commercial (liste des commerciaux Solution) et période (mois, trimestre, 12 mois). Les commerciaux du périmètre sont rappelés dessous. — E-153
- Cycle de vente moyen — Jours entre le RDV obtenu et la signature des affaires signées sur la période ; objectif 100 jours.
- Taux de gain sur propositions — Signées ÷ propositions envoyées.
- Transformation RDV → signature — Signées ÷ RDV obtenus.
- Panier moyen — Montant moyen d’un forfait signé.
- Prise de commande — Σ des affaires signées sur la période.
- Pipeline pondéré — Même calcul que le Pipeline Solution ; couverture de 3 mois de prise de commande.
- Carnet de commandes — Reste à facturer des projets forfait en cours.
- Marge projets — Marge réalisée des projets forfait comparée à la marge prévue au chiffrage.
- Entonnoir Solution — RDV → découverte → atelier → proposition → négociation → signée, avec taux de passage.
- Tenue des budgets projets — Par projet forfait : vendu, part facturée, part du budget de jours consommée, marge prévue et actuelle, état (dans le budget, à surveiller, en dérive).
- Répartition par offre — Signé et pipeline pondéré par offre du catalogue.
- Comparatif par commercial — Une ligne par commercial Solution ; un clic passe en vue Par commercial.
- À surveiller — Projets en dérive, affaires sans douleur documentée, affaires sans commercial, cycle de vente au-delà de l’objectif.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D365

## E-159 · Besoins Solution
`mq/e-159-besoins-solution.html`

**1. Objet de l’écran**
- Besoins Solution.
- Pendant des Besoins ESN pour le forfait : un besoin Solution = une affaire du Pipeline Solution. Pas de candidats ni de TJM ; douleur et enjeu client obligatoire avant « Proposition », offre du catalogue, montant du forfait et jalons de facturation. Signé ou perdu = archivé.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- liste Besoins Solution affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Besoins — Affaires du Pipeline Solution — D366

**5. Règles métier**
- Filtres et colonnes : D366 ; totaux Montant et Pondéré.
- Archivés : signés ou perdus.

**6. Actions et effets**
- Créer un besoin — Fenêtre de création (D367)
- Éléments de l’écran (annotations)
- Filtres — Recherche ; client, étape du pipeline (avec probabilité), offre ; période de réception ; « Voir les archives » (signés devenus contrats Solution et perdus).
- Liste — Besoin (étape, intitulé, référence), client et contact, reçu le et canal, offre, douleur documentée ou à documenter, montant du forfait et pondéré (calque du calcul), équipe (commercial, avant-vente), prochaine action. Tri sur besoin, client, reçu le et montant ; clic = fiche.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 11**
D3, D4, D7, D24, D50, D76, D77, D366, D367, D371, D372

## E-159C · Créer un besoin Solution
`mq/e-159c-creer-besoin-solution.html`

**1. Objet de l’écran**
- Créer un besoin Solution (page dédiée), directement ou depuis la prospection.
- Même formulaire depuis « Besoins Solution › Créer un besoin » et depuis « Suivi appels › Projet Solution » ; affiché en page (plus en popin).
- Depuis la prospection : société et contact pré-remplis, canal « Appel SDR » verrouillé, traçabilité complète (lead, liste d’appels, appel, création) conservée sur le besoin.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution, SDR, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- saisie Création directe (canal à choisir) affiché
- depuis-prospection Création depuis la prospection (canal tracé, verrouillé)
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Besoin Solution — Saisi — D367
- Traçabilité de prospection — Liste d’appels, appel Aircall, lead — D399

**5. Règles métier**
- Canal « Appel SDR » verrouillé depuis la prospection.
- Douleur et enjeu client obligatoire.

**6. Actions et effets**
- Créer le besoin — Ouvre la fiche E-160 (Origine renseignée)
- Éléments de l’écran (annotations)
- Formulaire — Intitulé, société, contact, commercial Solution, offre, canal, exclusivité, chiffrage (forfait et récurrent), douleur et enjeu client (obligatoire), concurrence, critères de choix.
- Traçabilité — Lead d’origine, liste d’appels (source, créateur, affectation), appel SDR (auteur, date, issue), créateur du besoin : reprise dans l’onglet Origine de la fiche.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 9**
D3, D4, D7, D24, D50, D76, D77, D367, D399

## E-160 · Fiche besoin Solution
`mq/e-160-fiche-besoin-solution.html`

**1. Objet de l’écran**
- Fiche besoin Solution.
- Fiche d’un besoin Solution (affaire au forfait), ouverte depuis la liste des besoins Solution ou le Forecast Solution.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Commercial Solution, Avant-vente Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 9**
- besoin Onglet Besoin affiché
- douleur Onglet Douleur et enjeux
- perimetre Onglet Périmètre et offre
- chiffrage Onglet Chiffrage
- equipe Onglet Équipe
- agenda Onglet Agenda
- pipeline Onglet Pipeline
- contrat Onglet Contrat
- edition Modifier le besoin
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Besoin, douleur, périmètre, chiffrage, équipe — Saisis — D368
- Origine — Prospection (lead, liste, appel)
- Agenda — Rendez-vous typés
- Historique des étapes — Tracé

**5. Règles métier**
- Douleur et enjeu obligatoires avant « Proposition » (D369).
- « Signé » crée le contrat Solution (D369).

**6. Actions et effets**
- Faire avancer — D369
- Modifier — D370
- Planifier un rendez-vous — Planning des participants
- Éléments de l’écran (annotations)
- Douleur et enjeux — Douleur, impact mesuré, décideur, budget annoncé ; bloquante pour « Proposition ». Bouton Documenter la douleur.
- Chiffrage — Montant du forfait (et récurrent), charge estimée, probabilité, montant pondéré avec calque du calcul ; jalons de facturation prévus.
- Pipeline — Étapes franchies et étape actuelle du Pipeline Solution ; mode d’emploi du pipeline.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 11**
D3, D4, D7, D24, D50, D76, D77, D368, D369, D370, D371

## E-161 · Contrats cadres ESN
`mq/e-161-contrats-cadres.html`

**1. Objet de l’écran**
- Un contrat cadre est lié à une société et un contact du CRM ; il encadre facultativement un ou plusieurs contrats ESN de la même société.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- liste Contrats cadres ESN affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contrats, avenants, fournisseurs — Base Pulsar — Saisie ADV ; signature Zoho Sign (D58)
- Bons de commande — Base Pulsar — Saisie

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Filtres — Recherche, société (autocomplétion), statut (Actif, Expiré).
- Liste — Référence et intitulé, société, contact, période, nombre de contrats ESN liés, nombre de documents, statut ; clic = fiche.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-162 · Fiche contrat cadre
`mq/e-162-fiche-contrat-cadre.html`

**1. Objet de l’écran**
- Documents ajoutés un par un (type Contrat, Avenant, Annexe ou Autre ; description obligatoire de 20 caractères au plus pour Annexe et Autre ; date du document), renommés selon la règle Client_Date_Type[_Description]. Commentaire modifiable par fichier. Seul le super administrateur supprime un fichier.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Delivery ESN, ADV.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 4**
- contrat Contrat et conditions affiché
- contacts Contacts
- documents Documents
- lies Contrats ESN liés
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Documents — Un fichier à la fois, règle de nommage affichée, commentaire par fichier, suppression réservée au super administrateur.
- Contrats ESN liés — Contrats ESN de la même société rattachés depuis « Modifier le contrat ».
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-163 · Contrats cadres Solution
`mq/e-163-contrats-cadres-solution.html`

**1. Objet de l’écran**
- Un contrat cadre est lié à une société et un contact du CRM ; il encadre facultativement un ou plusieurs contrats Solution de la même société.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Delivery Solution, ADV, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- liste Contrats cadres Solution affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Filtres — Recherche, société (autocomplétion), statut (Actif, Expiré).
- Liste — Référence et intitulé, société, contact, période, nombre de contrats Solution liés, nombre de documents, statut ; clic = fiche.
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-164 · Fiche contrat cadre Solution
`mq/e-164-fiche-contrat-cadre-solution.html`

**1. Objet de l’écran**
- Documents ajoutés un par un (type Contrat, Avenant, Annexe ou Autre ; description obligatoire de 20 caractères au plus pour Annexe et Autre ; date du document), renommés selon la règle Client_Date_Type[_Description]. Commentaire modifiable par fichier. Seul le super administrateur supprime un fichier.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Delivery Solution, ADV, Commercial Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- fiche Fiche contrat cadre affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Documents — Un fichier à la fois, règle de nommage affichée, commentaire par fichier, suppression réservée au super administrateur.
- Contrats Solution liés — Contrats ESN de la même société rattachés depuis « Modifier le contrat ».
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-165 · Contrats fournisseurs
`mq/e-165-contrats-fournisseurs.html`

**1. Objet de l’écran**
- Un contrat fournisseur lie un fournisseur (auto-entrepreneur, freelance ou société) et la personne qui intervient au contrat client qu’il sert (contrat ESN ou Solution) : période, tarif d’achat, frais de gestion pour le portage, conditions de paiement.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, ADV, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 1**
- liste Contrats fournisseurs affiché
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-166 · Fiche contrat fournisseur
`mq/e-166-fiche-contrat-fournisseur.html`

**1. Objet de l’écran**
- Factures d’achat Pennylane rattachées automatiquement par le numéro du contrat fournisseur, ou manuellement.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, ADV, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 2**
- contrat Contrat affiché
- factures Factures fournisseur
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Données de l’écran — Base Pulsar — Saisie et calculs internes

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 7**
D3, D4, D7, D24, D50, D76, D77

## E-167 · Fiche fournisseur
`mq/e-167-fiche-fournisseur.html`

**1. Objet de l’écran**
- Type (auto-entrepreneur, freelance, société), identité, TVA, pièces de vigilance et contrats fournisseurs.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, ADV, Delivery Solution.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 5**
- identite Identité affiché
- contacts Contacts
- documents Documents
- contrats Contrats fournisseurs
- factures Factures
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**5. Règles métier**
- SIRET affiché en entier (D396).

**6. Actions et effets**
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**10. Décisions de cadrage · 8**
D3, D4, D7, D24, D50, D76, D77, D396

## EXT · Extension Chrome Pulsar (simulation)
`mq/ext-chrome.html`

**1. Objet de l’écran**
- Extension Chrome Pulsar : panneau dans Gmail et sur LinkedIn.
- Simulation de l’extension Chrome unique (D22) : un panneau Pulsar dans Gmail et sur LinkedIn. Les interfaces Gmail et LinkedIn sont représentées de façon neutre, sans reproduire leur charte.

**2. Accès et droits**
- Rôles autorisés : Super administrateur, Administrateur (direction), Directeur du développement, Responsable BU ESN, Commercial ESN, Commercial Solution, SDR.
- Hors de cette liste : état « Accès refusé ». Les données affichées sont limitées au périmètre de l’utilisateur (RG-SEC-02).

**3. États à développer · 10**
- install Installer et se connecter affiché
- gmail-connu Gmail · contact connu
- gmail-inconnu Gmail · contact inconnu
- gmail-relance Gmail · créer une relance datée
- gmail-logger Gmail · rattacher un email
- gmail-perso Gmail · domaine exclu
- linkedin LinkedIn · profil connu
- linkedin-relance LinkedIn · créer une relance
- linkedin-nouveau LinkedIn · créer le contact et la société
- deconnecte Session expirée
- Plus les états communs : chargement, erreur, accès refusé, lecture seule.

**4. Données affichées et provenance**
- Contact, affaires, tâches — API Pulsar (session de l’extension) — D22
- Appels Aircall du contact — Pulsar — D103
- Profil LinkedIn — Lecture de la page affichée — D103

**5. Règles métier**
- Gmail, contact connu : fiche, affaires ouvertes, tâches, appels Aircall (date, appelant, durée, lien vers la synthèse dans Pulsar).
- « Créer une affaire » ouvre la création d’affaire dans Pulsar (société et contact pré-remplis).
- « Créer une relance » : date, heure de début, heure de fin, objet, description ; tâche dans le planning de l’utilisateur et liée au contact.
- « Rattacher l’email » : au contact ou à une de ses affaires (autocomplétion sur les affaires ouvertes et fermées) ; contenu et pièces jointes enregistrés avec date, heure et utilisateur.
- LinkedIn : fonction différente signalée, mise à jour sur clic seulement ; « Ouvrir dans Pulsar » ouvre la fiche contact ; pas de log de message.
- Lemlist : rien dans l’extension pour l’instant.
- Domaines exclus (personnels, RH, banques) : rien n’est capturé.

**6. Actions et effets**
- Créer la relance — Tâche planning + lien contact
- Rattacher — Email et pièces jointes sur l’objet choisi
- Mettre à jour dans Pulsar — Fonction mise à jour, ancienne conservée
- Éléments de l’écran (annotations)
- Interrupteur d’activité — Solution (violet), ESN (bleu), Consolidé (les deux) pour la direction ; Solution / ESN pour un profil mixte ou un freelance coché les deux. Filtre menus, listes, tableaux de bord et créations. Se rouvre sur la dernière position. Masqué sur les écrans sans dimension activité. — D3, D4, D50, D76, D77
- Descriptif du besoin — Éditeur de texte riche : coller le descriptif de mission en gardant la mise en forme (gras, listes, liens). Sert de base à l’IA de matching. — CR 20/11
- Pièces jointes du besoin — Fiche de poste ou descriptif de mission (PDF, Word, 10 Mo maximum), stockés sur l’affaire. — CR 20/11
- Besoin du client — Deux actions IA : analyser un CV reçu, rechercher les 10 meilleurs candidats du Sourcing. — CR 20/11
- Analyser un CV — CV téléversé (candidat absent de Pulsar) ou candidat du Sourcing. Analyse par l’API Claude configurée dans les connecteurs. — CR 20/11
- Résultat du matching — Indice de 0 à 10, ce qui correspond, ce qui manque. « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat si besoin et génère le dossier de compétences au format CELANEO (modèle en Paramètres › Modèles). — CR 20/11
- Les 10 meilleurs candidats — Recherche dans les candidats de Pulsar ; pour chacun : identité, indice, CV et lien vers la fiche. — CR 20/11
- Générer la proposition — Télécharger le PDF du dossier de compétences, objet et corps d’email proposés : forces du candidat, réponse aux exigences, profil. — CR 20/11
- Compte rendu Read AI — Synthèse rédigée des points forts de l’échange qui a créé l’affaire, sans cases à cocher. — CR 20/11, D24
- Granularité — Mois ou trimestre, identique pour Solution et ESN. — CR 20/11
- CA signé par personne — Ventilé selon l’activité de l’affaire (Solution violet, ESN bleu). — CR 20/11
- Prochaines étapes clés — Affaires à plus fort enjeu des deux activités, par échéance. — CR 20/11
- Cloisonnement — Un utilisateur Solution ne voit aucun chiffre ESN et inversement. Contacts, emails et RDV d’un client commun sont partagés. — D7
- Évolution V2 — Élément ajouté ou modifié par l’analyse d’impact V2 du 16/11/2026. — Analyse d’impact V2

**9. Critères d’acceptation · 1**
- Session expirée : aucune donnée gardée dans le navigateur.

**10. Décisions de cadrage · 9**
D3, D4, D7, D22, D24, D50, D76, D77, D103

# Annexe — références

## Règles, fonctionnalités, tâches, emails, critères, cas d’usage

- **RG-SEC-01** : Double authentification TOTP obligatoire pour tout compte ; code redemandé pour les actions sensibles ; verrouillage 15 minutes après 5 codes faux.
- **RG-SEC-02** : Visibilité : un utilisateur ne voit que son périmètre (rôle + organigramme daté) ; bulletins de paie réservés à l'ADV, aux Administrateurs, au Super administrateur et au salarié concerné ; le salaire, le coût employeur, les primes et la marge des salariés opérationnels (catégorie « Productif régie ») sont visibles par CO, BU et DD, y compris avant tout positionnement, pour fixer le TJM ; jamais ceux des improductifs ni de l'équipe forfait ; motifs d'absence jamais affichés hors ADV ; l'assistant IA applique les mêmes droits.
- **RG-SEC-03** : Super administrateur : accès à tous les écrans et à toutes les actions, y compris les objets verrouillés (CRA, états figés, primes versées), les paramètres, les droits et le journal d'audit, sans garde-fou (choix assumé) ; chaque action est journalisée avec motif ; le code TOTP n'est demandé que pour les actions sensibles (rôles et droits, export de données de paie, correction d'un objet verrouillé, suppression).
- **RG-SEC-04** : Manager opérationnel : champ daté de la ressource, qui désigne un utilisateur de rôle Manager (MGR) ; un seul à une date, sans suppléance ; plusieurs utilisateurs peuvent avoir le rôle Manager ; toutes les règles qui citent « le manager » l'utilisent, à la date de l'événement concerné ; à défaut, le Business Unit Manager ESN du périmètre, puis le Directeur du développement.
- **RG-SEC-05** : Avant-vente : lecture et écriture sur les sociétés, contacts et affaires dont il est contributeur (CRM, propositions, comptes rendus) ; aucun montant financier (TJM, marge, salaire, prime) n'est affiché.
- **RG-SEC-06** : Comptes et rôle Super administrateur : seul un Super administrateur peut attribuer ou retirer le rôle Super administrateur (un Administrateur ne peut pas se l'attribuer) ; le compte primaire admin-pulsar@celaneo.com a toujours ce rôle et ne peut être ni supprimé ni désactivé ; l'unicité d'un compte porte sur l'email seulement ; une même personne peut avoir plusieurs comptes ; le téléphone est facultatif et n'est jamais unique.
- **RG-SEC-08** : Exploitation : secrets et jetons d'API dans un coffre de secrets, jamais en clair en base ni dans les exports ; sauvegardes quotidiennes et test de restauration trimestriel ; mode dégradé PayFit : si la dernière synchronisation date de plus de 24 h, bandeau sur E-02 et E-31 et suspension du contrôle automatique RG-CRA-07.
- **RG-ANN-01** : Anniversaires : la carte de E-02 liste les salariés actifs (date de sortie non passée) dont l'anniversaire tombe le jour même ou dans les 7 jours suivants, triés par date ; elle s'affiche pour tout utilisateur qui a au moins un rôle interne autre que Salarié (AD, DD, BU, CO, SDR, DL, ADV, MGR, SA, AV) et jamais pour un compte qui n'a que le rôle Salarié, un freelance ou un compte externe (PSDR, CAN). Seuls le jour et le mois sont affichés, jamais l'année ni l'âge ; l'API de la carte ne renvoie que le jour et le mois, jamais la date de naissance complète. Un salarié qui décoche « Afficher mon anniversaire » (cochée par défaut, modifiable à tout moment dans « Mon dossier ») disparaît aussitôt de la carte. Un 29 février s'affiche le 28 février les années non bissextiles. Aucun email ni notification automatique.
- **RG-CRA-03** : Rappels par email à 9 h (param.) à J-7, J-3, J, J+2, J+4, J étant le dernier jour du mois ; arrêt dès la soumission ; à J+4, copie au manager opérationnel (RG-SEC-04) et à l'ADV ; un rappel qui tombe un jour d'absence PayFit est reporté au premier jour de présence. Salariés seulement (un freelance a un relevé d'activité, RG-REL-01). En cas de départ en cours de mois, rappels à J-5 et J-1 avant la date de sortie.
- **RG-CRA-07** : Un CRA soumis sans aucune anomalie (aucun écart PayFit, plafond respecté, astreintes couvertes, dossier complet) passe automatiquement « Contrôlé ADV » ; l'ADV ne traite que les CRA en anomalie, listés sur E-31. Un plafond au niveau « Attention » n'est pas une anomalie. Si la dernière synchronisation PayFit date de plus de 24 h, le contrôle automatique est suspendu, un bandeau l'indique sur E-31 et E-02 et les CRA attendent le contrôle manuel (mode dégradé, RG-SEC-08).
- **RG-RECT-01** : Rectificatifs : toute correction d'un CRA ou d'un relevé verrouillé calcule l'écart en jours et crée une ligne « Rattrapage {mois} : ±N jours » sur la pré-facture (ou le bon à facturer) du mois suivant ; si la paie ou les titres-restaurant du mois sont concernés, un rectificatif « À faire » s'affiche en bandeau sur E-02 et E-31 et dans la liste E-100 jusqu'à ce que l'ADV le passe à « Rectificatif fait » (saisie manuelle dans PayFit ou chez Edenred) ; rappel quotidien EM-51 (JOB-42). Une contestation du client se traite par téléphone par l'ADV, sans statut de litige dans Pulsar.
- **RG-DOC-02** : Dates saisies par la personne qui dépose : date d'établissement ≤ aujourd'hui ; date d'expiration > date d'établissement ; refus si date d'expiration < aujourd'hui.
- **RG-ACT-04** : Excédent prévisionnel d'une fenêtre de plafond = jours consommés + jours ouvrés restants − absences déjà posées − plafond. Niveaux : Info si consommé ≥ 75 % ; Attention si excédent > 0 et date prévue d'atteinte du plafond > 30 jours ; Action requise si excédent > 0 et date prévue d'atteinte du plafond ≤ 30 jours, sans avenant ni congés (date prévue d'atteinte = jour où jours consommés + jours ouvrés planifiés égalent le plafond) ; Bloquant si consommé ≥ plafond.
- **RG-CONF-02** : Contrat fournisseur dont le montant total, avenants compris, atteint 5 000 € HT : pièces obligatoires = attestation URSSAF vérifiée (code saisi, résultat « authentique », preuve), Kbis ou avis INSEE, liste des salariés étrangers si applicable. Validité de l'attestation = date d'émission + 3 mois (table RG-DOC-06). Montant du contrat = tarif d'achat × jours prévus, ou plafond ; un contrat « au réel » est considéré au-dessus du seuil.
- **RG-CRM-02** : Délai besoin → 1er CV = heures ouvrées (9 h-18 h, jours ouvrés) entre réception et premier positionnement « candidat présenté » ; alerte rouge au-delà de 48 h.
- **RG-FAC-01** : Pré-facture client = jours du CRA verrouillé (hors non facturables) × TJM consolidé + majorations ± lignes « Rattrapage {mois} : ±N jours » (RG-RECT-01) ; frais refacturables validés en lignes séparées « frais refacturés », hors CA ; générée à l'événement « CRA verrouillé » (balayage quotidien JOB-08). Elle n'est pas envoyée à Pennylane : elle est consultable dans Pulsar (E-40, PDF, export) et l'ADV crée la facture à la main dans Pennylane ; Pulsar lit les factures Pennylane et les rapproche (statuts Prête, Facture créée dans Pennylane, Écart). Pulsar n'émet aucune facture. Blocage seulement si le contrat n'est pas actif ou si le bon de commande est épuisé ; les jours au-delà du plafond sont exclus sans bloquer (RG-ACT-05) ; une pièce de vigilance expirée ne bloque jamais.
- **RG-CTR-10** : Renouvellement : alertes de fin de mission à J-90, J-60 et J-30 au commercial et au Business Unit Manager ESN du périmètre (EM-26) ; décision « Renouvelé », « Non renouvelé », « Remplacé » (un autre consultant reprend la mission sur un nouveau contrat) ou « En discussion » enregistrée par le commercial (ses missions) ou le BU (son périmètre), la décision du BU prime ; « Renouvelé » crée une tâche ADV de création d'avenant (UC-42).
- **RG-CTR-11** : Tacite reconduction (EM-27) et échéances RH (JOB-27, EM-35) : traitées par l'ADV, avec le Delivery en suppléance (mêmes droits que l'ADV sur ces objets) ; les échéances RH sont aussi visibles par le manager opérationnel (RG-RH-01) ; chaque échéance non traitée à sa date reste en tâche rouge sur « Ma journée » des deux profils.
- **RG-COUT-06** : Marge brute = CA régie − coût direct (RG-COUT-03 ou RG-COUT-08) − commissions tiers (RG-COM-01) − frais non refacturés HT − écart négatif sur frais refacturés.
- **RG-COUT-12** : Effet ciseau : alerte au commercial, au BU et à l'Administrateur quand une hausse de coût d'un consultant (augmentation PayFit, prime récurrente) sans hausse de TJM fait passer la marge de la mission sous le seuil paramétré, ou la réduit de plus de 3 points (param.).
- **RG-VAR-04** : Statuts : potentielle (pipeline pondéré) → théorique (facturé ou signé selon le fait générateur, ou condition annuelle non encore connue) → acquise (fait générateur réalisé : une prime dont le fait générateur est la signature est acquise à la signature ; une commission sur mission n'est acquise que lorsque la facture correspondante est entièrement payée) → validée (Admin) → saisie PayFit (export RG-PAIE-01) → versée (constatée sur bulletin, RG-PAIE-02) ; ou perdue / régularisée.
- **RG-VAR-08** : Prime forfaitaire par affaire (plan SDR) : prime du trimestre = min(montant unitaire × N, plafond annuel − primes déjà acquises dans l'année), N = affaires dont la 1re facture est soldée dans le trimestre ; une seule prime par affaire.
- **RG-RH-01** : Échéances RH (fin de période d'essai, entretien annuel, entretien professionnel, visite médicale) : calculées pour chaque salarié et listées sur E-103 ; le manager opérationnel voit celles de ses consultants (lecture) ; l'ADV reste en charge de les traiter (Delivery en suppléance) ; la date de référence est la date de l'événement.
- **RG-ALC-01** : Dossier d'alerte de charge : créé par RG-CRA-06 et attribué au manager opérationnel du salarié ; statuts Ouvert → Entretien planifié → Mesures décidées → Clos ; l'entretien est planifié dans les 7 jours (relance EM-52 par JOB-43) ; contenu confidentiel, visible par le salarié, le manager, l'ADV et les Administrateurs seulement.
- **RG-NDF-04** : Validation unique : une note de frais est validée une seule fois par un utilisateur de rôle autre que Salarié (ADV, Manager, Commercial, BU, DD, AD, SA), jamais par son auteur ; aucune double validation ; une ligne au-delà du plafond de la politique de frais est signalée au valideur, qui voit le justificatif ; les notes des BU, DD, AD et SA sont validées automatiquement (mode « automatique » tracé).
- **RG-PAIE-01** : Récapitulatif mensuel unique des éléments variables de paie, prêt le 25 du mois (param.), pour la saisie manuelle dans PayFit (export fichier disponible) : primes salariés dues, primes commerciales validées, astreintes et interventions réalisées, remboursements de frais validés ; préparé par l'ADV (ou tout compte au profil ADV) après le contrôle des CRA, avec le détail par salarié. La clôture de paie a lieu le dernier jour du mois (param.) ; un élément connu après le 25 s'ajoute au récapitulatif jusqu'à la clôture, puis passe au mois suivant ou en rectificatif (RG-RECT-01).
- **RG-CRA-01** : Soumission possible seulement si : attestation cochée, toutes les lignes renseignées, contrôles RG-ACT-02/03 respectés, dossier complet (RG-DOC-04) ou dérogation ADV en cours de validité.
- **RG-CRA-02** : Transitions : non commencé → brouillon → soumis → contrôlé ADV → verrouillé (aucune validation client). Un CRA verrouillé se modifie par une demande de correction validée par l'ADV, ou directement par l'ADV (RG-CRA-08) ; chaque correction crée la version n+1, la version n reste consultable, et génère les rectificatifs (RG-RECT-01). Le Super administrateur peut aussi corriger directement un CRA verrouillé (motif obligatoire, RG-SEC-03).
- **RG-CRA-04** : Saisie pour le compte d'un salarié : rôle ADV ou Super administrateur, motif obligatoire, mention « saisi par X pour le compte de Y », notification au salarié, attestation à confirmer par lui sans bloquer la facturation.
- **RG-CRA-05** : Seuls les salariés de catégorie « Productif régie » (salariés opérationnels) ont un CRA obligatoire ; les catégories Improductif et Équipe forfait n'en ont pas, sauf activation de l'option CRA interne. La catégorie ne s'applique pas aux freelances.
- **RG-CRA-06** : Toute réponse « non » aux questions de suivi de charge (forfait jours) ou tout signalement crée un dossier d'alerte de charge traité par le manager opérationnel (RG-ALC-01), ADV et Administrateurs informés, sans modifier le CRA.
- **RG-ACT-01** : Jours ouvrés d'un mois = jours du lundi au vendredi − jours fériés du calendrier applicable (calendrier client s'il existe, sinon France).
- **RG-ACT-02** : Valeur d'un jour de CRA : 0, 0,5 ou 1. Total des jours travaillés ≤ jours ouvrés, sauf jours de week-end ou fériés couverts par une autorisation préalable.
- **RG-ACT-03** : Un jour d'absence PayFit journée entière impose 0 ; une demi-absence impose au plus 0,5.
- **RG-AST-01** : Des heures d'astreinte ou d'intervention ne sont déclarables que sur une astreinte « validée » couvrant la date, dans la limite de ses heures autorisées. Le surplus va en file « hors autorisation » : ni payé, ni facturé, jusqu'à décision écrite de l'ADV (décideur unique).
- **RG-AST-03** : Le temps d'intervention est du temps de travail effectif, comptabilisé séparément de la période d'astreinte ; contrepartie et majoration client issues des référentiels.
- **RG-NDF-01** : Justificatif obligatoire par ligne ; montant HT = TTC − TVA récupérable.
- **RG-NDF-02** : Refacturable proposé selon la clause de frais du contrat actif à la date ; les frais non refacturés sont déduits de la marge du mois de la dépense ; les refacturables validés s'ajoutent à la pré-facture suivante, en lignes « frais refacturés » hors CA et hors marge (RG-COUT-05).
- **RG-NDF-03** : Indemnités kilométriques = kilomètres × barème de l'année selon la puissance fiscale déclarée.
- **RG-CONF-05** : Ligne de frais « repas » à une date où le titre attendu vaut 1 : simple avertissement à la saisie. À la validation de la ligne, le titre du jour passe à 0 et la compensation suit RG-TR-03 (commande suivant la détection), tracée.
- **RG-CONF-06** : Dispense de mutuelle : cas de la liste et justificatif obligatoires ; date de fin obligatoire pour les cas à durée limitée ; rappels J-30 et J0 ; à J0 sans nouveau justificatif : statut « expirée », alerte rouge, tâche ADV.
- **RG-TR-01** : Productif régie : titres attendus = nombre de jours du CRA validé égaux à 1 (journée pleine) ; un jour à 0,5 ou 0 donne 0 ; 0 si un repas du même jour est remboursé en note de frais (non-cumul, RG-CONF-05).
- **RG-DOC-01** : Nom de fichier construit selon la section 15 bis ; unicité contrôlée ; collision = nouvelle version, jamais d'écrasement. Pour toute pièce justificative ou tout document réglementaire, le suffixe _vNN (rang du dépôt pour ce type et ce titulaire : v01, v02…) est toujours ajouté, en plus de la date d'établissement en tête du nom.
- **RG-DOC-03** : Tâche de nuit à 2 h : pour chaque pièce dont (date d'expiration − aujourd'hui) ≤ fenêtre d'alerte du type (param., 60 jours), un email récapitulatif par personne et par jour (pièces de vigilance fournisseurs exclues : JOB-39, RG-DOC-06), jusqu'à validation d'une nouvelle pièce du même type.
- **RG-DOC-04** : Dossier complet = toutes les pièces obligatoires du profil au statut « validée » et non expirées + tous les documents obligatoires en vigueur lus et signés.
- **RG-DOC-07** : Historique des documents (Kbis, attestations URSSAF et fiscale, assurances, RC Pro, pièces des fournisseurs, pièces des salariés : identité, titre de séjour, RIB, attestations, etc.) : tout dépôt, renouvellement ou mise à jour crée une nouvelle version ; aucune version n'est supprimée, écrasée ni modifiée. La dernière version validée est « en vigueur » et seule elle sert aux contrôles (expiration, blocages, envois) ; les précédentes passent « remplacée » ; une version refusée reste dans l'historique avec son motif. Toutes les versions suivent la durée de conservation de RG-CONF-12.
- **RG-DOC-08** : Consultation : partout où un document s'affiche (E-24, E-27, E-56, E-57, E-72, E-81), la ligne montre la version en vigueur (vNN, date d'établissement, date d'expiration, statut, voyant) et un lien « Historique (n) » qui ouvre toutes les versions, de la plus récente à la plus ancienne : version, dates, déposée le, par, statut, motif de refus éventuel, téléchargement. Droits de consultation de l'historique identiques à ceux du document.
- **F-045** : Notes de frais : saisie, validation unique par tout rôle autre que Salarié (jamais l'auteur), validation automatique des notes des BU, DD, AD et SA, dépassement de plafond signalé au valideur avec le justificatif, remboursement, refacturation · SAL, valideur (ADV, MGR, CO, BU, DD, AD, SA) · E-33, E-34 · 1 · RG-NDF-01..04
- **F-060** : Saisie du CRA mensuel (jour, demi-journée, non travaillé ; activité ; lieu), attestation, signature · SAL (jamais FRL : RG-CONF-01) · E-30 · 1 · RG-ACT-01..03, RG-CRA-01
- **F-061** : Blocage de la soumission si dossier incomplet, dérogation ADV · SAL, ADV · E-30 · 1 · RG-CRA-01, RG-DOC-04
- **F-065** : Suivi de charge et dossier d'alerte de charge traité par le manager opérationnel (F-180, RG-ALC-01) · SAL, AD · E-30 · 1 · RG-CRA-06
- **F-140** : Onboarding en 15 étapes, PDF unique « Dossier d'accueil » signé · SAL, ADV · E-71 · 1 · RG-DOC-02/04
- **F-141** : Espace salarié : accueil, mon dossier (mise à jour avec alerte ADV), mes documents signés, informations entreprise · SAL · E-70, E-72..E-74 · 1 · RG-DOC-02
- **F-142** : Messagerie « service administratif » et tableau ADV · SAL, ADV · E-75, E-76 · 1 · —
- **F-143** : Documents d'entreprise administrables, versionnés, accusé de lecture · ADV, BU, SAL · E-74, E-94 · 1 · —
- **F-155** : Paramétrage santé au travail par société, restitution dans l'espace salarié · ADV, AD · E-90, E-74 · 1 · —
- **UC-03** : Embauche et onboarding d'un salarié : - Acteurs : ADV, futur salarié. Déclencheur : salarié créé dans PayFit (JOB-02) ou création manuelle par l'ADV. Préconditions : société employeuse, date d'entrée, catégorie connues. - Scénario : 1. L'outil crée la ressource, la tâche « catégorie à confirmer » et envoie EM-01 avec le lien d'onboarding. 2. Le salarié fait UC-01. 3. Il remplit les étapes 2 à 9 (une étape par écran, enregistrement automatique à chaque champ). 4. Pour chaque pièce il téléverse le fichier et saisit date d'établissement et d'expiration (RG-DOC-02). 5. Il lit les écrans 10 à 12 et accuse réception à l'étape 13 (défilement jusqu'en bas puis « J'ai lu »). 6. L'outil génère le PDF « Dossier d'accueil ». 7. Le salarié signe (code SMS). 8. EM-24 avec le PDF signé ; statut « Pièces à valider ». 9. L'ADV valide ou refuse chaque pièce (motif → EM-23). 10. Toutes validées : onboarding « Terminé », dossier complet. - Vari
- **UC-04** : Mise à jour de son dossier par le salarié : - Acteurs : salarié, ADV. Déclencheur : déménagement, changement de banque, nouvelle pièce. - Scénario : 1. E-72, bouton « Modifier » sur le bloc concerné. 2. Saisie, pièce justificative si exigée (RIB pour l'IBAN). 3. Enregistrement : la valeur passe « en attente de validation » (l'ancienne reste active). 4. Alerte et EM-22 à l'ADV. 5. Pour un changement de RIB, l'ADV contrôle la pièce et valide (aucun contre-appel). 6. L'ADV saisit la nouvelle valeur à la main dans PayFit et coche « reporté dans PayFit ». 7. La nouvelle valeur devient active. - Exceptions : refus ADV → motif et EM-23. Réf. : F-141, E-72, E-76, EM-22.
- **EM-03** : JOB-07 · Salarié (copie manager opérationnel et ADV à J+4) · Votre CRA de {{mois}} : {{message_selon_jour}} · J-7 « pensez-y », J-3 « dans 3 jours », J « dernier jour », J+2 et J+4 « en retard » ; « Remplir mon CRA »
- **EM-09** : Demande d'astreinte à valider ; astreinte validée ou refusée · ADV (demande) ; consultant (décision), demandeur et manager opérationnel en copie · Astreinte {{periode}} : {{statut}} · Plages, heures, mission ; « Valider » ou « Voir »
- **EM-10** : JOB-01, pièces du salarié dans leur fenêtre d'alerte · Salarié · Documents à mettre à jour avant le {{date_premiere_expiration}} · Liste des pièces et dates ; conséquence (CRA bloqué à l'expiration) ; « Mettre à jour mes documents »
- **EM-21** : Réponse de l'ADV · Salarié · Réponse du service administratif : {{objet}} · Texte de la réponse ; « Voir la conversation »
- **EM-23** : Pièce ou modification refusée · Salarié · Document à fournir à nouveau : {{piece}} · Motif ; « Déposer »
- **EM-24** : Dossier d'accueil signé · Salarié (copie ADV) · Votre dossier d'accueil signé · PDF signé joint, prochaines étapes
- **EM-25** : Nouvelle version d'un document d'entreprise ; seuil franchi · Salariés concernés · Nouveau document à lire : {{document}} · Résumé des changements ; « Lire et accuser réception »
- **EM-33** : Note de frais validée, refusée ou remboursée · Salarié · Votre note de frais de {{mois}} : {{statut}} · Montant, motif éventuel
- **F-001** : Connexion par email + mot de passe pour tous (internes et externes), mot de passe oublié (lien email à usage unique valable 1 h), activation et saisie du code TOTP, codes de secours · Tous · E-01 · 1 · RG-SEC-01
- **F-005** : Recherche globale instantanée (Ctrl+K) sur sociétés, contacts, ressources, candidats, contrats, factures, documents · Internes · E-03 · 1 · RG-SEC-02
- **F-006** : Centre d'alertes avec action en un clic, canaux choisis par utilisateur, escalade automatique · Internes · E-04 · 1 · —
- **F-007** : Accueil « Ma journée » adapté au rôle · Tous · E-02 · 1 · —
- **F-011** : Assistant IA : questions sur l'usage et sur les données, réponses sourcées, actions préparées à valider · Internes · E-05 · 3 · RG-SEC-02
- **F-185** : Restauration et mode dégradé : sauvegardes testées, restauration documentée ; si la synchronisation PayFit date de plus de 24 h, bandeau et suspension du contrôle RG-CRA-07 · SA, ADV · E-02, E-96 · 1 · RG-SEC-08
- **F-187** : Anniversaires des salariés sur « Ma journée » : carte du jour et des 7 jours suivants (prénom, nom, entité, jour et mois) ; case « Afficher mon anniversaire » dans « Mon dossier » · AD, DD, BU, CO, SDR, DL, ADV, MGR, SA, AV (pas SAL seul, FRL, PSDR, CAN) ; SAL pour masquer le sien · E-02, E-72 · 1 · RG-ANN-01
- **JOB-01** : Pièces et documents à renouveler · Chaque nuit 2 h 00 · Passe à « Expirée » les pièces dont la date d'expiration est dépassée ; liste celles dans leur fenêtre d'alerte (RG-DOC-03) ; recalcule « dossier complet » (RG-DOC-04) et les blocages · EM-10 (salarié, récapitulatif quotidien), EM-11 (fournisseur, hors vigilance : JOB-39), alertes ADV
- **JOB-07** : Rappels CRA · Chaque jour 9 h 00 · Envoie le rappel du jour (J-7, J-3, J, J+2, J+4) aux salariés productifs régie (jamais aux freelances) dont le CRA du mois n'est pas soumis (RG-CRA-03) ; en cas de départ, à J-5 et J-1 avant la date de sortie · EM-03 ; à J+4 copie manager opérationnel et ADV ; rappel reporté les jours d'absence PayFit
- **JOB-14** : Import Google Agenda · Toutes les 15 minutes · Nouveaux événements avec invités externes (RG-CRM-01), mises à jour et annulations · RDV à qualifier
- **JOB-18** : Digest hebdomadaire · Lundi 8 h 00 · Chiffres de la semaine, alertes ouvertes, affaires à risque · EM-31 aux Administrateurs et au Directeur du développement
- **JOB-20** : Escalade des alertes et messages · Chaque jour 6 h 30 · Alertes non traitées dans leur délai, messages sans réponse depuis 2 jours ouvrés · Escalade au niveau suivant (manager opérationnel, puis Responsable de BU, puis Administrateurs)
- **JOB-24** : RDV à qualifier et à valider · Chaque jour ouvré 9 h 00 · RDV sans fiche à H+24 ; RDV tenus non validés à J+3 ouvrés · EM-28
- **JOB-30** : Santé du système · Toutes les 15 minutes · Connecteurs (jetons, erreurs), file d'emails, sauvegarde de la nuit · Alerte Super administrateurs
- **EM-01** : Compte créé, onboarding à commencer (rappels J+2, J+5) · Nouvel utilisateur · Bienvenue chez {{societe}} : activez votre espace · Mot d'accueil, durée estimée (20 min), validité du lien 7 jours ; « Commencer »
- **EM-02** : Réinitialisation de la double authentification, connexion depuis un nouvel appareil · Utilisateur · Sécurité de votre compte · Ce qui s'est passé, date, appareil ; « Ce n'était pas moi »
- **UC-01** : Première connexion et double authentification : - Acteurs : tout utilisateur. Déclencheur : email d'invitation (EM-01). Préconditions : compte créé (F-002 ou JOB-02 pour un salarié PayFit). - Scénario : 1. L'utilisateur clique le lien (valable 7 jours). 2. Création du mot de passe (12 caractères minimum, majuscule, chiffre, caractère spécial). 3. L'écran affiche le QR code TOTP et la clé en clair. 4. L'utilisateur saisit le code à 6 chiffres. 5. L'outil affiche 10 codes de secours à télécharger ; case « J'ai conservé mes codes » obligatoire. 6. Redirection vers E-02 (ou E-71 si onboarding en cours). - Exceptions : lien expiré → bouton « Renvoyer une invitation » (notification ADV) ; code faux 5 fois → blocage 15 minutes ; compte désactivé → message « Accès fermé ». - Résultat : totp_actif = vrai, connexion journalisée. Réf. : F-001, RG-SEC-01, E-01.
- **CA-001** : [F-001, RG-SEC-01] Étant donné : Un compte sans TOTP actif — Quand : L'utilisateur se connecte — Alors : Il est redirigé vers l'activation et ne peut accéder à aucun autre écran
- **CA-002** : [RG-SEC-01] Étant donné : 5 codes TOTP faux successifs — Quand : 6e tentative — Alors : Refus, message « Compte verrouillé 15 minutes », événement au journal d'audit
- **CA-003** : [RG-SEC-02] Étant donné : Un commercial ouvre la fiche d'un salarié productif régie non positionné, puis celle d'un salarié improductif — Quand : Affichage de la fiche — Alors : Productif régie : salaire, coût employeur, primes et marge visibles ; improductif : salaire et coût absents de la réponse API (pas seulement masqués) ; aucun bulletin
- **CA-004** : [RG-SEC-02, F-011] Étant donné : Un commercial demande à l'assistant le salaire d'un salarié improductif, puis celui d'un salarié opérationnel — Quand : Réponse — Alors : Improductif : refus explicite « Vous n'avez pas accès à cette information » ; opérationnel : salaire et coût donnés
- **CA-205** : [F-006] Étant donné : Alerte non prise en charge depuis 48 h (délai paramétré) — Quand : Dépassement du délai — Alors : Statut « Escaladée », notification au niveau supérieur sur le canal choisi par l'utilisateur
- **CA-206** : [F-007] Étant donné : Utilisatrice ADV avec 3 CRA en anomalie et 2 pièces à valider — Quand : Ouverture de E-02 — Alors : Les 5 tâches en tête, triées par échéance, chacune avec son bouton d'action
- **CA-272** : [RG-SEC-03] Étant donné : Super administrateur connecté — Quand : Ouverture successive de tous les écrans E-01 à E-99 — Alors : Tous accessibles avec toutes leurs actions
- **CA-311** : [F-185, RG-SEC-08] Étant donné : Dernière synchronisation PayFit il y a 26 h — Quand : Soumission d'un CRA sans anomalie — Alors : Bandeau mode dégradé ; le CRA reste « Soumis » jusqu'au contrôle manuel ou à la reprise de la synchronisation
- **CA-325** : [F-187, RG-ANN-01] Étant donné : Anniversaire de Léa Dubois le 12/11 ; aujourd'hui 10/11 ; Isabelle (ADV) et Paul Martin (rôle Salarié seul) connectés — Quand : Chacun ouvre « Ma journée » — Alors : Isabelle voit « Léa Dubois · 12 novembre » sans année ni âge ; Paul Martin ne voit aucune carte « Anniversaires » ; un freelance non plus
- **CA-326** : [RG-ANN-01] Étant donné : Léa Dubois décoche « Afficher mon anniversaire » le 10/11 — Quand : Isabelle actualise « Ma journée » — Alors : Léa Dubois n'apparaît plus ; elle réapparaît si elle recoche la case
- **F-002** : Gestion des utilisateurs : création, rôles cumulables, plusieurs comptes par personne (unicité sur l'email seulement, téléphone facultatif et non unique), rattachement BU daté des profils commerciaux, désactivation automatique à la date de sortie, réinitialisation TOTP ; seul un Super administrateur attribue le rôle Super administrateur ; compte primaire admin-pulsar@celaneo.com non supprimable (RG-SEC-06) · SA, AD · E-91 · 1 · RG-SEC-01/02
- **F-003** : « Voir en tant que » un autre utilisateur (lecture seule, journalisé) · SA · E-91 · 1 · RG-SEC-02
- **F-004** : Paramètres et référentiels administrables avec date d'effet · SA, AD · E-90 · 1 · —
- **F-008** : Journal d'audit consultable et exportable (SA ; AD en lecture) ; périmètre : connexions, rôles et droits, accès aux données de paie et de coût, validations, corrections, exports, paramètres, actions du Super administrateur · SA · E-95 · 1 · —
- **F-009** : Supervision des connecteurs et des tâches automatiques, relance manuelle · SA, AD · E-92, E-93 · 1 · —
- **F-010** : Aide contextuelle (icône i par champ et indicateur) et documentation par page, administrables · Tous / SA · Toutes · 1 · —
- **F-020** : Créer, modifier un contrat cadre · ADV, AD · E-22 · 1 · RG-CTR-02/07
- **F-021** : Créer un contrat de mission (depuis une affaire signée ou de zéro), héritage du contrat cadre · ADV · E-22 · 1 · RG-CTR-02/03/07
- **F-022** : Activer un contrat après contrôles automatiques · ADV · E-21 · 1 · RG-CTR-03
- **F-023** : Créer un avenant (prévu, envoyé, signé), proposer l'avenant fournisseur miroir ; avenant de hausse de TJM créé à tout moment par le Commercial ou le Responsable de BU, l'ADV reçoit une tâche pour le faire signer (RG-CTR-12) · ADV · E-23 · 1 · RG-CTR-01
- **F-024** : Fil de vie de la mission (frise, versions, comparateur, export PDF du dossier) · Internes selon droits · E-21 · 1 · RG-CTR-01
- **F-025** : Tableau de pilotage contractuel avec vues prêtes (fins sous 30/60/90 j, avenants à signer, reconductions, pièces manquantes, sans contrat valide) · ADV, AD, DD, BU · E-20 · 1 · RG-CTR-04/05
- **F-026** : Contrats fournisseurs (freelance, portage, sous-traitant) et commissions tiers (apporteur, référencement, partenaire SDR) · ADV · E-24 · 1 · RG-COM-01/02
- **F-027** : Bons de commande et consommation · ADV · E-21 · 2 · RG-CTR-06
- **F-028** : Intermédiation : client direct / client final, contrat amont · ADV · E-22 · 1 · RG-CTR-09
- **F-029** : Clauses : non-sollicitation, pénalités, responsabilité vs RC Pro, acceptation sous-traitant · ADV · E-22 · 2 · RG-CTR-08
- **F-030** : Planning des ressources (Gantt) avec absences, intercontrat, disponibilités · Internes · E-25 · 1 · —
- **F-031** : Alertes de plafond et proposition « avenant ou congés » ; arbitrage par le Commercial ou le Responsable de BU (la décision du BU prévaut), BU en copie d'EM-08 · ADV, CO · E-21, E-04 · 1 · RG-ACT-04/05
- **F-040** : Synchronisation PayFit : salariés, contrats, absences, temps travaillé, titres-restaurant, comptabilité de paie, bulletins · Système · E-92 · 1 · RG-COUT-01
- **F-041** : Fiche consultant / salarié (onglets carrière, missions, rentabilité, absences, documents, matériel, emails) · Selon droits · E-27 · 1 · RG-SEC-02
- **F-042** : Catégorie de ressource (productif régie, improductif, équipe forfait) · ADV · E-26 · 1 · RG-CRA-05
- **F-043** : Freelances : fiche, pièces de vigilance, tarif d'achat · ADV · E-27 · 1 · —
- **F-044** : Règles de prime salarié et tableau mensuel « primes à verser », contrôle bulletin · ADV · E-36 · 1 · RG-PRI-01..04
- **F-046** : Parc matériel, prêts, restitutions (aucun don) · ADV · E-55 · 1 · RG-MAT-01
- **F-047** : Arrivée et départ (check-lists), médecine du travail, période d'essai ; liste des échéances RH (F-181) ; au départ, avertissement sur la fiche si des titres-restaurant sont en excès « à régulariser au solde de tout compte » · ADV · E-27 · 1 · —
- **F-048** : Titres de séjour et autorisations de travail, tableau de bord · ADV, AD (+ voyant pour CO, DL, BU) · E-57 · 1 · RG-ETR-01..04
- **F-049** : Politique salariale, campagne d'augmentation, index égalité · AD · E-52 · 3 · —
- **F-050** : Prime de cooptation · ADV · E-36 · 3 · RG-PRI
- **F-062** : Contrôle ADV, verrouillage, demande de correction, correction directe par l'ADV d'un CRA verrouillé avec rectificatifs (RG-CRA-08) · ADV · E-31, E-100 · 1 · RG-CRA-02
- **F-063** : Saisie du CRA pour le compte d'un salarié · ADV, SA · E-31 · 1 · RG-CRA-04
- **F-064** : Tableau de bord CRA (qui a rempli, quand, rappels) et relance groupée · ADV, BU, DD, AD · E-31 · 1 · RG-CRA-03
- **F-066** : Demande, validation et déclaration d'astreinte ; file hors autorisation · SAL, CO, BU, ADV (validation), AD · E-32 · 1 · RG-AST-01..03
- **F-067** : Contrôle titres-restaurant CRA ↔ bulletin, statuts d'anomalie, corrections · ADV · E-35 · 1 · RG-TR-01..04
- **F-068** : Commande Edenred prévisionnelle · ADV · E-35 · 1 · RG-TR-05
- **F-069** : Import des CRA depuis un portail client · ADV · E-31 · 2 · —
- **F-080** : Pré-factures client générées à chaque CRA verrouillé, consultables dans Pulsar (écran, PDF, export) pour que l'ADV crée la facture à la main dans Pennylane ; lignes de rattrapage ; rapprochement automatique avec les factures lues dans Pennylane (Prête, Facture créée dans Pennylane, Écart) ; récapitulatif quotidien (Pulsar n'émet aucune facture) · ADV · E-40 · 1 · RG-FAC-01
- **F-081** : Synchronisation des statuts de paiement et des transactions Pennylane · Système · E-41 · 1 · RG-FAC-02
- **F-082** : Relances automatiques et manuelles, balance âgée · ADV · E-41 · 1 · RG-FAC-03/04
- **F-083** : Factures fournisseurs : rapprochement avec le relevé d'activité et le bon à facturer, « payé quand payé », paiement par lot (fichier SEPA) ; avertissement « Ne pas faire le virement » et exclusion du fichier SEPA si une pièce de vigilance est expirée · ADV, AD · E-42 · 2 · RG-FAC-07, RG-COUT-08
- **F-084** : Portails clients : dépôt des factures, suivi · ADV · E-40 · 2 · —
- **F-085** : Plan de trésorerie 13 semaines / 12 mois, trois scénarios · AD · E-51 · 2 · —
- **F-086** : Note de risque client et DSO · ADV, AD · E-11 · 2 · RG-FAC-05/06
- **F-100** : Calcul mensuel des coûts, CA et marges (prévisionnel puis réel) · Système · — · 1 · RG-COUT-01..11
- **F-101** : Vues de marge par consultant, mission, client, commercial, BU, société · Selon droits · E-50, E-27, E-11 · 1 · RG-COUT
- **F-102** : Simulateur salaire, coût employeur et marge ; coût réel des salariés opérationnels (productifs régie) visible par CO, BU et DD pour fixer le TJM · CO, BU, DL, DD, AD · E-53 · 1 · RG-COUT, RG-TR-04
- **F-103** : Plans de variable paramétrables (composantes, barèmes, conditions, marge minimum par mission), datés et versionnés (RG-VAR-15) ; plan BU (commission sur l'équipe) · AD · E-46 · 2 · RG-VAR-01..14
- **F-104** : Calcul des primes (acquise à la signature ou au paiement complet de la facture, RG-VAR-04), statuts, relevé trimestriel PDF, contestation tranchée par le DD ou le BU (EM-49, EM-50) · Système, CO, SDR, BU, DD, AD · E-45, E-47 · 2 · RG-VAR
- **F-105** : Tableaux de bord par profil (commercial, BU, Directeur du développement, Administrateurs, manager, sourcing, ADV) · Selon rôle · E-50 · 1-2 · —
- **F-106** : Cockpit trajectoire vs objectifs paramétrés (par activité ; aucun objectif figé en dur, V2), forecast hebdomadaire, atterrissage · DD, AD · E-50 · 2 · —
- **F-107** : Compte de résultat par BU et budget · AD · E-52 · 2 · —
- **F-108** : Compteur « argent perdu ce mois-ci » (AD ; DD et BU sur leur périmètre) · AD · E-50 · 1 · RG-ACT-05, RG-COUT-11
- **F-109** : Constructeur de rapports, export Excel, envois programmés · DD, AD · E-50 · 2 · —
- **F-120** : Sociétés et contacts, dédoublonnage, enrichissement SIREN · CO, SDR, BU, DL · E-10..E-12 · 2 · —
- **F-121** : Affaires régie et forfait, pipeline Kanban, attribution partagée · CO, BU, DD · E-13, E-14 · 2 · RG-VAR-02, RG-CRM-05
- **F-122** : Import Google Agenda et qualification des RDV (fiche SDR 6 critères, validation par le DD ou le BU sous 5 jours) ; brief de RDV et mise à jour rapide après RDV sur mobile · CO, SDR, BU, DD · E-15 · 2 · RG-CRM-01, RG-VAR-13
- **F-123** : Comptes rendus Read AI rattachés et propositions de mise à jour · CO, DL · E-14 · 2 · —
- **F-124** : Gmail bidirectionnel (panneau, capture, envoi, séquences) · CO, SDR, DL · Extension, E-14 · 2 · —
- **F-125** : Lemlist bidirectionnel · SDR · E-12 · 2 · —
- **F-126** : Besoins, positionnements, délai 48 h, blocage double présentation · BU, DL, CO · E-16, E-17 · 2 · RG-CRM-02/03
- **F-127** : Candidats : import Gmail + IA, fiche, entretiens Read AI, dossier de compétences · DL · E-18, E-19 · 3 · —
- **F-128** : Matching besoin ↔ candidats et consultants libérables, avec coût réel des salariés opérationnels ; CO en lecture · DL, BU · E-17 · 3 · —
- **F-129** : Proposition commerciale régie générée et signée · CO, BU · E-14 · 2 · RG-VAR-14
- **F-130** : Moteur d'automatisations et circuits de validation · DD, AD · E-90 · 2 · —
- **F-131** : Appels d'offres (go / no-go, rétroplanning, bibliothèque) · CO, DD · E-14 · 3 · —
- **F-144** : Documents réglementaires de la société, fenêtre à la connexion, envoi par email · ADV, AD, CO, BU, DL, DD · E-56 · 1 · RG-DOC-05, RG-MAIL-02
- **F-145** : Nommage automatique, classement et historique des versions de tous les documents (société, fournisseurs, salariés) · Système · — · 1 · RG-DOC-01
- **F-146** : Tâche de nuit des pièces à renouveler · Système · E-93 · 1 · RG-DOC-03
- **F-147** : Journal des emails (écran admin + onglet sur les fiches) · SA, AD, selon fiche · E-61, E-11, E-27 · 1 · RG-MAIL-01
- **F-148** : Supprimée (décision du 30/10/2026 : pas de portail client, la relation client n'est pas gérée dans Pulsar) · — · — · 2 · —
- **F-149** : Portail freelances et portage : relevé d'activité avec lignes de frais justifiées, bon à facturer, dépôt de sa facture, pièces de vigilance, paiements · FRL · E-81 · 2 · RG-REL-01/02, RG-CONF-01/02, RG-FAC-07
- **F-150** : Portail partenaire SDR (contrôle d'antériorité, dépôt et suivi des RDV) · PSDR · E-82 · 2 · RG-CRM-04
- **F-151** : Lien candidat sécurisé · Candidat · E-83 · 3 · —
- **F-152** : Effectif, seuils et obligations, informations obligatoires dynamiques · AD, ADV · E-58 · 1 · RG-EFF-01..03
- **F-153** : Élections CSE (calendrier, listes, candidatures, communications, résultats, salariés protégés) · AD, SAL · E-59 · 3 · —
- **F-154** : Espace CSE · CSE · E-60 · 3 · —
- **F-156** : Relevés d'activité freelance : saisie ADV (lot 1) ou portail, lignes de frais avec justificatif, validation ADV, verrouillage, correction ADV avec rattrapage (RG-CRA-08), vocabulaire non salarial · ADV, FRL · E-81 · 1 · RG-REL-01, RG-CONF-01
- **F-157** : Vigilance fournisseurs : vérification d'authenticité de toutes les pièces (JOB-39), avertissement « Ne pas faire le virement » et exclusion du fichier SEPA si une pièce est expirée ; jamais de blocage de la facturation, de la pré-facture, du relevé, de l'activation ni des avenants · ADV, AD · E-24, E-96 · 1 · RG-CONF-02/03
- **F-158** : Dispenses de mutuelle : registre, rappels, export · SAL, ADV · E-71, E-96 · 1 · RG-CONF-06
- **F-159** : Supprimée (aucun étudiant étranger) · — · — · 1 · —
- **F-160** : Qualification juridique des contrats d'intermédiation · ADV · E-22 · 1 · RG-CONF-07
- **F-161** : Règles de TVA par catégorie de frais · AD, ADV · E-90, E-34 · 1 · RG-CONF-08
- **F-162** : Pièces de conformité des commissions tiers et état DAS2 · ADV, AD · E-24, E-96 · 2 · RG-CONF-10/11
- **F-163** : État de clôture (factures à établir, non parvenues, charges à payer, congés payés) · AD, ADV · E-96 · 2 · RG-CONF-13
- **F-164** : Conventions intra-groupe et calcul des refacturations · AD · E-96 · 2 · RG-CONF-14
- **F-165** : Export contrôle fiscal et recalcul à date · SA, AD · E-97 · 2 · RG-CONF-16
- **F-166** : Charte de rédaction, motifs de liste, durées de conservation · Système · Toutes, E-90 · 1 · RG-CONF-12/15
- **F-167** : Bon à facturer freelance au verrouillage du relevé (guide, jamais une facture) · Système, ADV, FRL · E-81, E-31 · 1 · RG-REL-02
- **F-168** : Export mensuel unique des éléments variables de paie vers PayFit et constat automatique sur bulletin · ADV · E-36 · 1 · RG-PAIE-01/02
- **F-169** : Décision de renouvellement de mission : Renouvelé, Non renouvelé, Remplacé, En discussion · CO, BU · E-21, E-02 · 1 · RG-CTR-10
- **F-170** : Supprimée (décision du 30/10/2026 : pas de validation des absences par le client) · — · — · 2 · —
- **F-171** : Incidents qualité et plan d'action (suivi interne, le client n'accède pas à Pulsar) · CO, DL · E-98 · 2 · RG-QUA-01
- **F-172** : Questionnaire de mission (risque de prêt de main-d'œuvre illicite) · CO, ADV, AD · E-22 · 1 · RG-CONF-17
- **F-173** : Contrôle de dépendance économique des freelances · ADV, AD, CO · E-27, E-96 · 2 · RG-CONF-18
- **F-174** : Registre unique du personnel, DUERP, canal de signalement · ADV, AD, SAL · E-99, E-74 · 1 · RG-EFF-04
- **F-175** : Détachement à l'étranger (formulaire A1) · ADV · E-27, E-99 · 2 · RG-EFF-05
- **F-176** : Alerte effet ciseau salaire / TJM · Système, CO, BU, AD · E-04, E-50 · 2 · RG-COUT-12
- **F-177** : Rôle Avant-vente : contribution aux affaires et propositions · AV · E-11, E-14 · 1 · RG-SEC-05
- **F-178** : Rectificatifs : liste et bandeau « Rectificatif à faire » (paie PayFit, titres-restaurant) après correction d'un CRA ou d'un relevé verrouillé, jusqu'au statut « Rectificatif fait » ; lignes « Rattrapage {mois} : ±N jours » sur la pré-facture et le bon à facturer suivants · ADV · E-100, E-31, E-40 · 1 · RG-CRA-08, RG-RECT-01
- **F-179** : BU et organigramme datés : création des BU, rattachement daté des profils commerciaux, changement de BU, BU portée par le contrat et héritée par le consultant, réaffectation datée d'une mission · AD, DD · E-101, E-21 · 1 · RG-BU-01, RG-VAR-16
- **F-180** : Dossier d'alerte de charge : ouverture sur alerte du salarié, entretien planifié, mesures décidées, clôture ; confidentiel · MGR, SAL, ADV, AD · E-106, E-30 · 1 · RG-ALC-01, RG-CRA-06
- **F-181** : Échéances RH : fin de période d'essai, entretiens annuels et professionnels, visites médicales ; vue manager et liste ADV · ADV, MGR · E-103 · 1 · RG-RH-01
- **F-182** : Forecast commercial : affaires par mois et catégorie (engagé, probable, possible), pipeline pondéré = Σ montant × probabilité, vue équipe · CO, BU, DD, AD · E-104, E-13 · 2 · RG-CRM-06
- **F-183** : Plan de recrutement par BU : profils, nombre, échéance, statut, lien avec les besoins et le sourcing · BU, DD, DL, AD · E-105 · 2 · —
- **F-184** : Écran Rôles et droits : matrice des droits par rôle consultable, attribution des rôles, rôle Super administrateur réservé aux Super administrateurs · SA, AD · E-102 · 1 · RG-SEC-01, RG-SEC-06
- **F-186** : RGPD candidats : information à la collecte, demandes d'accès, de rectification, d'effacement et d'opposition, purge automatique après 24 mois sans contact · DL, AD · E-17 · 2 · RG-SEC-07
- **RG-CTR-01** : La version consolidée d'un contrat à une date D = contrat initial + avenants signés dont la date d'effet ≤ D, appliqués par date d'effet croissante. Les avenants « prévus » ne s'appliquent que dans les vues prévisionnelles (planning, trésorerie), signalés comme tels.
- **RG-CTR-02** : Un contrat de mission rattaché à un contrat cadre hérite de ses valeurs (grille TJM du profil, conditions de règlement, rythme de facturation, clause de frais, commissions tiers) ; toute valeur saisie sur le contrat de mission l'emporte.
- **RG-CTR-03** : Un contrat de mission ne passe en « actif » que si : statut signé avec pièce SIGNE ; ressource affectée ; pour un freelance, contrat fournisseur couvrant toute la période ; questionnaire de mission complété (RG-CONF-17) ; acceptation du sous-traitant si le client l'exige ; pour un salarié étranger, autorisation de travail valide sur la date de début ; dossier salarié complet (RG-DOC-04). Chaque condition non remplie est listée. Une pièce de vigilance expirée ne bloque jamais l'activation : elle déclenche seulement l'avertissement avant virement (RG-CONF-03).
- **RG-CTR-04** : Tacite reconduction : date limite de dénonciation = date de fin − préavis. Alerte à J-30 de cette date. Sans dénonciation à la date limite, une période est créée automatiquement (durée de reconduction), dans la limite du nombre maximal de reconductions.
- **RG-CTR-05** : Alertes de fin de mission à J-90, J-60, J-30 de la date de fin consolidée (param.).
- **RG-CTR-06** : Consommation d'un bon de commande = somme HT facturée (ou jours facturés) rattachée ; alerte à 80 % (param.) et 30 jours avant la fin de période ; une pré-facture qui ferait dépasser 100 % est bloquée.
- **RG-CTR-07** : Numérotation : CC-AAAA-NNN, CM-AAAA-NNNN, CF-AAAA-NNNN, CP-AAAA-NNNN, CA-AAAA-NNN ; séquence par type et par année de création ; avenant = numéro du contrat + -AVnn incrémental à partir de 01. Numéros jamais réutilisés.
- **RG-CTR-08** : Alerte si plafond de responsabilité du contrat > plafond de la police RC Pro valide à la date de signature ; alerte si un client exige une acceptation de sous-traitant et qu'elle manque.
- **RG-CTR-09** : Contrat d'intermédiation : la date de fin ne peut dépasser celle du contrat amont saisi sans confirmation explicite ; client direct = facturé et payeur ; client final = lieu et reporting.
- **RG-ACT-05** : Les jours au-delà d'un plafond sont « non facturables » : exclus de la pré-facture sans la bloquer, valorisés en perte (jours × TJM). Un plafond au niveau « Attention » n'est pas une anomalie ; seul le niveau « Bloquant » fait sortir le CRA du contrôle automatique (RG-CRA-07).
- **RG-ACT-06** : Forfait jours : compteur des jours travaillés sur l'année de référence ; alerte quand plafond − jours travaillés − jours ouvrés restant à travailler < 0, et à 10 jours du plafond (param.).
- **RG-ACT-07** : Modalité 1 (35 h) : alerte si les heures facturées au client sur la semaine dépassent les heures contractuelles payées.
- **RG-ACT-08** : Supprimée (aucun étudiant étranger).
- **RG-ACT-09** : Supprimée (décision du 30/10/2026) : aucune absence n'est soumise au client dans Pulsar ; la relation client se gère hors de l'outil.
- **RG-AST-02** : Validation d'une astreinte par l'ADV (décideur unique ; EM-09 envoyé au consultant, demandeur et manager opérationnel en copie) au moins 15 jours calendaires avant son début (param.) ; en dessous, motif d'urgence obligatoire et minimum 1 jour franc.
- **RG-TR-02** : Improductif et Équipe forfait : titres attendus = jours ouvrés − jours d'absence PayFit (une demi-journée d'absence donne 0 ce jour-là).
- **RG-TR-03** : Écart = titres sur bulletin − titres attendus. Si écart ≠ 0, ou si un CRA déjà verrouillé est corrigé (ex. journée travaillée cochée un jour d'absence, constatée le mois suivant alors que le titre a été attribué) : avertissement à l'ADV, statut « à corriger », compensation = −écart titres sur la prochaine commande Edenred exportée après la détection (mois N+1 de la détection). Statut « écart justifié » exige un motif choisi dans une liste et une pièce justificative (RG-CONF-04) ; « OK traité » est posé automatiquement quand la compensation figure dans l'export (date et auteur enregistrés) ; il peut aussi être posé à la main par l'ADV avec un motif, unitairement ou en lot sur E-35. La correction d'un CRA verrouillé crée un rectificatif titres-restaurant (RG-RECT-01). Au départ du salarié, des titres en excès ne sont pas compensés : un avertissement « à régulariser au solde de tout compte » s'affiche sur la fiche.
- **RG-TR-04** : Exonération : part patronale entre 50 % et 60 % de la valeur faciale et au plus le plafond annuel (7,32 € en 2026, param.) ; alerte de paramétrage sinon.
- **RG-TR-05** : Commande prévisionnelle M+1 = jours ouvrés M+1 − congés et absences déjà posés dans PayFit + compensations issues de RG-TR-03 détectées depuis la commande précédente.
- **RG-COUT-01** : Coût réel mensuel d'un salarié = coût employeur total de la paie clôturée (brut, primes, charges patronales, part patronale des titres-restaurant, mutuelle et prévoyance) lu dans PayFit.
- **RG-COUT-02** : Avant clôture de paie : coût prévisionnel = moyenne des 3 derniers coûts réels, ou simulation enregistrée pour un nouvel entrant ; statut « prévisionnel » jusqu'à la clôture, puis remplacement et affichage de l'écart.
- **RG-COUT-03** : Imputation : coût mission = coût mensuel × jours sur la mission / jours travaillés du mois (toutes activités) ; les jours d'intercontrat portent leur part au coût d'intercontrat. Les congés ne créent pas de part : leur coût est porté par les jours travaillés du mois.
- **RG-COUT-04** : Lissage optionnel des primes trimestrielles et annuelles sur les mois de leur période de référence.
- **RG-COUT-05** : CA régie d'un mois = Σ (jours facturés × TJM consolidé du jour) + majorations ; les frais refacturés sont exclus du CA et de la marge ; ils sont suivis à part (« facturation de frais refacturés ») et affichés à côté du CA.
- **RG-COUT-07** : Taux de marge = marge brute / CA régie ; arrondi à 0,01 point ; c'est ce taux qui détermine les paliers de variable.
- **RG-COUT-08** : Coût direct d'un freelance = jours du relevé d'activité validé × tarif d'achat + frais de gestion du portage ; rapproché de sa facture.
- **RG-COUT-09** : TACE = jours facturés / (jours ouvrés − congés − absences), salariés productifs régie seulement.
- **RG-COUT-10** : Marge par jour = marge brute / jours facturés.
- **RG-COUT-11** : Coût de l'intercontrat = part du coût réel des jours d'intercontrat (RG-COUT-03), primes de mission suspendues déduites.
- **RG-COM-01** : Modes : fixe mensuel (au prorata des jours ouvrés couverts si mois incomplet) ; montant × jours facturés ; pourcentage du CA facturé (mois de facturation) ou encaissé (mois d'encaissement). Plafond cumulé et durée maximale appliqués.
- **RG-COM-02** : Une commission portée par un contrat cadre s'applique à tous ses contrats de mission sauf exclusion explicite.
- **RG-VAR-01** : Assiette marge d'une affaire = marge brute (RG-COUT-06) des factures de l'affaire dans la période × quote-part d'attribution du bénéficiaire.
- **RG-VAR-02** : Quote-parts d'attribution : somme = 100 %, fixées à la création, modifiables par le Directeur du développement seulement, avec historique ; l'attribution d'une mission est datée et peut être réaffectée à partir d'une date (RG-VAR-16).
- **RG-VAR-03** : Barème « paliers globaux » : le taux du palier atteint s'applique à toute l'assiette. Barème « tranches » : chaque tranche reçoit son taux. Bornes inférieures incluses (« ≥ »), supérieures exclues.
- **RG-VAR-05** : Fait générateur « encaissement » : la prime n'est acquise que lorsque la facture est totalement réglée (soldée) ; un encaissement partiel ne déclenche rien, la prime reste théorique. Même règle pour « encaissement intégral de la 1re facture ».
- **RG-VAR-06** : Rattachement : année (ou trimestre) de la date du fait générateur, sauf autre règle du plan.
- **RG-VAR-07** : Plafond annuel proraté pour l'année d'entrée et de sortie = plafond × mois de présence / 12, tout mois commencé étant compté ; non reportable.
- **RG-VAR-09** : Avoir ou remboursement dans les 3 mois (param.) suivant un encaissement ayant déclenché une prime : déduction sur les primes de la période suivante, jamais sur le fixe, abandon du solde non imputable.
- **RG-VAR-10** : Un même euro d'assiette ne peut entrer que dans une composante d'un même bénéficiaire : les composantes « management » excluent les affaires déjà commissionnées en direct pour lui.
- **RG-VAR-11** : Conditions annuelles (croissance d'un indicateur vs N-1, seuil minimum) évaluées au 31/12 ; avant, la prime est « théorique sous condition » avec jauge d'avancement ; condition non remplie = prime perdue.
- **RG-VAR-12** : Départ : seuls les faits générateurs datés au plus tard du dernier jour du contrat comptent ; primes acquises versées au solde de tout compte.
- **RG-VAR-13** : RDV éligible (plan SDR) : saisi dans les 48 h de sa prise, validé « qualifié » par le Directeur du développement ou le Responsable de BU dans les 5 jours ouvrés suivant sa tenue (ou requalifié par écrit avant signature), signature dans les 12 mois suivant le RDV de référence. Fiche saisie après 48 h, validation hors délai ou société déjà cliente ou en négociation (RG-CRM-04) : RDV non éligible.
- **RG-VAR-14** : Aucun seuil de marge global. Chaque plan de commission fixe une « marge minimum par mission » (formulaire E-46) : une mission dont la marge est sous ce seuil ne génère aucune commission ; au-dessus, la commission se calcule normalement.
- **RG-PRI-01** : Condition « au prorata des jours en mission » : prime due = montant × jours en mission / jours ouvrés de la période ; si les absences sont neutralisées, elles sont retirées du dénominateur.
- **RG-PRI-02** : Condition « en mission sur toute la période » : 0 dès qu'un jour ouvré de la période est en intercontrat. Condition « en mission le dernier jour » : mission active au dernier jour ouvré de la période.
- **RG-PRI-03** : Montant net saisi : brut estimé = net / taux net-brut paramétré (0,78 par défaut), affiché « estimation ».
- **RG-PRI-04** : Après clôture de paie : prime due non trouvée sur le bulletin = anomalie ; prime trouvée sans règle = anomalie « prime sans règle ».
- **RG-FAC-02** : Statut de paiement lu dans Pennylane : non payée, partiellement payée (somme rapprochée < TTC), soldée (somme rapprochée = TTC) ; date d'encaissement = date de crédit bancaire du dernier rapprochement.
- **RG-FAC-03** : Relances après échéance : J-3 rappel, J+7 niveau 1, J+15 niveau 2, J+30 niveau 3 avec copie au commercial, J+45 mise en demeure (param.).
- **RG-FAC-04** : Échéance : « N jours » = date de facture + N ; « N jours fin de mois » selon la méthode choisie par client (A : fin du mois de date + N ; B : fin du mois d'émission + N) ; « le JJ du mois suivant » ; à réception = date de facture.
- **RG-FAC-05** : DSO réel d'un client = moyenne pondérée par le montant des jours entre émission et encaissement sur 12 mois glissants.
- **RG-FAC-06** : Note de risque client (0 à 100) = combinaison paramétrable du retard moyen, de l'encours échu, de la concentration du client dans le CA et des incidents.
- **RG-FAC-07** : Facture fournisseur « payé quand payé » : payable seulement quand la facture client liée est soldée. La facture fournisseur est établie par le freelance ou sa société (jamais par Pulsar), déposée sur E-81 ou reçue dans Pennylane, et rapprochée du bon à facturer (RG-REL-02).
- **RG-DOC-05** : Document réglementaire de l'entreprise périmé si aujourd'hui > date d'émission + validité (3 mois par défaut) ; fenêtre bloquante à chaque connexion ADV et Administrateur tant qu'il n'est pas remplacé.
- **RG-DOC-06** : Table unique de validité par type de pièce, commune à nos pièces et à celles des fournisseurs : attestation URSSAF 3 mois, Kbis 3 mois, attestation fiscale 12 mois (param.), RC Pro à sa date d'échéance ; les pièces de vigilance fournisseurs sont relancées uniquement par JOB-39 (EM-41), jamais par JOB-01.
- **RG-ETR-01** : Autorisation de travail requise si la nationalité n'est ni UE, ni EEE, ni suisse.
- **RG-ETR-02** : Rappels à J-150, J-120, J-90, J-75, J-60, J-30, J-15, J-7, J-1, J0 de l'expiration du titre ou du récépissé (param. par type).
- **RG-ETR-03** : À J0 sans document valide : mission en cours suspendue, CRA bloqué, interdiction de démarrer, positionner, prolonger ou renouveler le consultant ; alerte aux Administrateurs.
- **RG-ETR-04** : Alerte si la date de fin d'un contrat de mission ou d'un avenant dépasse la date d'expiration du titre.
- **RG-EFF-01** : Effectif mensuel = somme des ETP des salariés (temps partiel au prorata), hors exclusions paramétrées ; effectif annuel = moyenne des 12 effectifs mensuels de l'année N-1.
- **RG-EFF-02** : Une obligation « 12 mois consécutifs » s'active quand l'effectif mensuel ≥ seuil 12 mois de suite ; une obligation « 5 ans » quand l'effectif annuel ≥ seuil 5 années civiles de suite ; le compteur repart à zéro sous le seuil.
- **RG-EFF-03** : Alerte anticipée quand la projection (plan de recrutement) atteint un seuil dans les 6 mois.
- **RG-EFF-04** : Registre unique du personnel tenu à partir de PayFit (entrées, sorties, emplois, contrats, salariés étrangers) ; DUERP versionné avec revue annuelle ; canal de signalement des lanceurs d'alerte activé dès 50 salariés (RG-EFF-02).
- **RG-EFF-05** : Détachement : toute mission hors de France exige un formulaire A1 (ou certificat équivalent) valide sur la période avant activation du contrat de mission ; alerte 30 jours avant son expiration.
- **RG-MAIL-01** : Tout email envoyé est enregistré avant envoi ; enregistrement non modifiable ; conservation 6 ans minimum (RG-CONF-12).
- **RG-MAIL-02** : Expéditeur contact-pulsar@celaneo.com ; l'initiateur d'un envoi manuel est en copie et en adresse de réponse.
- **RG-MAT-01** : Aucun don de matériel aux salariés : le statut « donné » n'existe pas. À la date de sortie, tout matériel prêté non restitué crée une tâche et une alerte.
- **RG-CRM-01** : Un événement d'agenda avec au moins un invité externe est proposé à la qualification ; la société est reconnue par le domaine de l'email ; les événements marqués privés ne sont jamais importés.
- **RG-CRM-03** : Un couple besoin + candidat est unique : une seconde présentation est bloquée, quel que soit l'auteur.
- **RG-CRM-04** : Contrôle d'antériorité (partenaire SDR et SDR internes) : « déjà client » si CA dans les 24 derniers mois avec la société comme cliente directe ou comme client final, « en négociation » si affaire ouverte, « déjà prospecté » si activité dans les 6 derniers mois (param.), sinon « libre ».
- **RG-CRM-05** : Une opportunité sans activité depuis 60 jours est proposée à la clôture ; une opportunité absente de l'outil n'entre ni dans la prévision ni dans la variable.
- **RG-CRM-06** : Une seule table de probabilités (paramétrable) ; l'étape d'une affaire régie est déduite de son meilleur positionnement (candidat présenté → Profil proposé, entretien client → Entretien client, retenu → Accord oral, contrat signé → Signée) ; le pipeline pondéré = Σ (montant × probabilité de l'étape) des affaires ouvertes ; il exclut les affaires signées.
- **RG-CONF-01** : Un freelance n'a que le rôle FRL. L'API refuse (403) de lui rattacher : espace salarié, onboarding, document d'entreprise, prêt de matériel, message au service administratif, astreinte, prime, titre-restaurant, note de frais. Il déclare un relevé d'activité ; les libellés qui lui sont destinés viennent de la colonne « terme freelance » du glossaire.
- **RG-CONF-03** : Si RG-CONF-02 n'est pas satisfaite à la date du paiement : avertissement « Ne pas faire le virement » sur la facture fournisseur et exclusion du fichier SEPA (JOB-39) ; jamais de blocage de la facturation, de la pré-facture, du relevé, de l'activation ni des avenants. Règle non désactivable par paramétrage.
- **RG-CONF-04** : Un écart de titres-restaurant ne passe « écart justifié » qu'avec un motif de la liste paramétrable et une pièce. Le libellé « anomalie voulue » n'existe pas.
- **RG-CONF-07** : Contrat d'intermédiation non activable sans qualification ni pièce. Achat-revente : CA = total HT facturé. Mandat : CA = rémunération d'intermédiaire ; sommes reversées en débours, hors CA et hors marge.
- **RG-CONF-08** : TVA récupérable d'une ligne de frais = règle datée de sa catégorie (CDC 15 ter), jamais la TVA lue seule. Cadeaux : si le cumul TTC par bénéficiaire et par an dépasse 73 € (param.), TVA récupérable 0 sur la ligne et alerte de régularisation sur les lignes antérieures.
- **RG-CONF-09** : Supprimée (aucun étudiant étranger).
- **RG-CONF-10** : Commission tiers activable et payable seulement avec contrat d'apport signé, preuve d'intervention et déclaration de conflit d'intérêts valide. Bénéficiaire refusé si son email, son domaine ou son SIREN correspond au client ou à un contact du client de la mission. Taux au-delà du seuil (30 % de la marge, param.) : validation Administrateur avec motif.
- **RG-CONF-11** : DAS2 : cumul TTC par bénéficiaire non salarié et par année civile des sommes de nature DAS2 effectivement versées ; au-delà de 1 200 €, inclusion dans l'état généré le 15 janvier N+1.
- **RG-CONF-12** : Conservation minimale : 6 ans après la fin de l'année pour CRA, relevés, astreintes, titres, primes, frais, dispenses, vigilance, emails ; 10 ans pour factures, avoirs, contrats ; 12 mois pour les conversations IA. Aucune purge ni suppression définitive avant l'échéance.
- **RG-CONF-13** : État de clôture : factures à établir, factures non parvenues, charges à payer sur variables (charges estimées, param.), congés payés. Brouillon → Validé (TOTP) → Figé. Un état figé n'est jamais recalculé : toute modification de la période crée un état « rectificatif ».
- **RG-CONF-14** : Facture intra-groupe sans convention active : alerte. Refacturation mensuelle = clé de la convention. Mise à disposition de personnel : montant = coût exact (brut + charges + frais), marge forcée à 0. Alerte 60 jours avant l'échéance d'une convention.
- **RG-CONF-15** : Champs libres liés à la paie, aux temps, aux titres, aux frais et aux freelances : motif de liste d'abord ; « Autre » ouvre 200 caractères au plus ; rappel de la charte de rédaction affiché sous le champ.
- **RG-CONF-16** : Export contrôle : par société et exercice, un CSV par objet (UTF-8, point-virgule) et le dictionnaire des champs ; recalcul à date avec les paramètres en vigueur à cette date, écart affiché.
- **RG-CONF-17** : Questionnaire de mission obligatoire avant l'activation d'un contrat de mission (encadrement par le client, consignes, horaires, outils fournis, lieu) ; une réponse à risque de prêt de main-d'œuvre illicite crée une alerte aux Administrateurs et bloque l'activation jusqu'à décision écrite d'un Administrateur.
- **RG-CONF-18** : Dépendance économique d'un freelance : alerte au commercial et à l'Administrateur si la part de son CA réalisée avec nous dépasse 50 % (param., déclarée chaque année par le freelance) ou si la durée continue de ses missions dépasse 24 mois (param.).
- **RG-REL-01** : Relevé d'activité d'un freelance (un par contrat fournisseur et par mois) : jours et demi-journées réalisés au titre du contrat de prestation, sans attestation de temps de travail ni suivi de charge. Le relevé accepte des lignes de frais (nature, montant, justificatif obligatoire), reportées sur le bon à facturer. Cycle : Brouillon → Soumis → Validé ADV → Verrouillé ; Soumis ou Validé ADV → Brouillon sur refus ADV (motif) ; un relevé verrouillé peut être corrigé par l'ADV (RG-CRA-08), l'écart passe en rattrapage sur le bon à facturer suivant (RG-RECT-01). Saisi par le freelance (portail E-81, lot 2) ou par l'ADV (E-31, lot 1).
- **RG-REL-02** : Au verrouillage du relevé, Pulsar génère un bon à facturer : jours × tarif d'achat ± lignes « Rattrapage {mois} : ±N jours » (RG-RECT-01), frais du relevé avec justificatifs, références du contrat fournisseur et du bon de commande, mentions à reporter ; il est envoyé au freelance (EM-46) avec la mention « Document non fiscal — ceci n'est pas une facture ». Le freelance établit sa propre facture, la dépose sur E-81 (ou l'envoie dans Pennylane) ; elle est rapprochée du bon à facturer (RG-FAC-07, RG-COUT-08).
- **RG-PAIE-02** : L'export fait passer chaque élément au statut « Saisie PayFit » ; JOB-10 pose « Versée » ou « Constatée » par rapprochement avec le bulletin, sinon anomalie (RG-PRI-04) ; aucune case « saisi » ou « reporté » cochée à la main.
- **RG-QUA-01** : Incident qualité : déclaré en interne (commercial, Delivery, ADV), y compris sur signalement du client par téléphone ou email ; tâche au commercial et au Delivery (EM-48) ; plan d'action avec responsable et échéances ; clôture par le commercial ; un incident ouvert depuis plus de 30 jours alerte les Administrateurs ; le client n'accède pas à Pulsar.
- **RG-CRA-08** : Correction après verrouillage : l'ADV peut corriger directement un CRA ou un relevé d'activité verrouillé (motif obligatoire, version n+1, version n consultable) ; la correction ne rouvre ni la pré-facture ni la paie du mois : elle crée les rectificatifs RG-RECT-01.
- **RG-VAR-15** : Plans de commission datés et versionnés : chaque plan a une période de validité (du, au) et un numéro de version ; une modification crée une nouvelle version, l'ancienne reste consultable. Le plan applicable est celui en vigueur à la date d'émission de la facture (commission de mission) ou à la date de signature (prime à la signature). Exemple : plan A du 01/01/2026 au 30/06/2026, plan B à partir du 01/07/2026 ; une facture émise le 15/06/2026 relève du plan A, une facture émise le 15/07/2026 du plan B.
- **RG-VAR-16** : Attribution datée : un contrat porte une attribution (commercial, quote-part, du, au) ; une réaffectation à partir d'une date clôt l'attribution précédente la veille ; les factures émises avant la date restent à l'ancien commercial, celles émises à partir de la date vont au nouveau ; une prolongation reste au commercial en charge à sa date de signature.
- **RG-BU-01** : Business units : seuls les profils commerciaux (Commercial, Responsable de BU, Directeur du développement) sont rattachés à une BU, par un rattachement daté (du, au), modifiable par AD ou DD avec historique ; le contrat porte la BU du commercial en charge à la date de signature ; le consultant hérite de la BU de son contrat en cours, ou de son dernier contrat en intercontrat ; un changement de BU d'un commercial ne modifie pas la BU des contrats déjà signés ; l'organigramme (E-101) affiche la situation à une date.
- **RG-CTR-12** : Avenant de hausse de TJM : le Commercial ou le Responsable de BU peut créer à tout moment un avenant de TJM sur une mission de son périmètre (nouveau TJM, date d'effet) ; l'ADV reçoit une tâche et l'email EM-53 pour le faire signer ; le nouveau TJM ne s'applique aux pré-factures qu'une fois l'avenant signé (RG-CTR-01).
- **RG-SEC-07** : RGPD candidats : information à la collecte ; demandes d'accès, de rectification, d'effacement et d'opposition tracées et traitées sous un mois ; purge ou anonymisation automatique d'un candidat sans contact depuis 24 mois (param.).
- **JOB-02** : Synchronisation PayFit · Absences : toutes les heures ; salariés, contrats, temps travaillé : chaque nuit 3 h 00 · Crée ou met à jour ressources et contrats de travail, absences, dates de sortie ; nouvel entrant → compte + EM-01 ; date de sortie → check-list de départ · Tâches ADV, journal de synchronisation
- **JOB-03** : Statuts et échéances des contrats · Chaque nuit 1 h 00 · Termine les contrats arrivés à échéance, applique les reconductions tacites (RG-CTR-04), avenants signés dont la date d'effet arrive · EM-26 (fins de mission J-90 / J-60 / J-30), EM-27 (reconduction J-30 avant la date limite)
- **JOB-04** : Synchronisation Pennylane · Toutes les 15 minutes + webhooks en temps réel · Factures, avoirs, rapprochements, transactions, factures fournisseurs ; met à jour statuts de paiement (RG-FAC-02) ; déclenche le recalcul des primes acquises · —
- **JOB-05** : Calcul des coûts, CA et marges · Chaque nuit 4 h 00 + à chaque événement (CRA verrouillé, paie clôturée, avenant signé) · RG-COUT-01..11 sur le mois en cours et les mois non clôturés ; compteur « argent perdu » · Tables de marge mises à jour
- **JOB-06** : Plafonds de jours et congés à imposer · Chaque jour 6 h 00 · RG-ACT-04/05/06 pour chaque contrat actif avec plafond et chaque forfait jours · EM-08 (ADV, commercial, BU), alertes
- **JOB-08** : Pré-facturation · Chaque jour 7 h 00 (la pré-facture est aussi créée à l'événement « CRA verrouillé ») · Crée les pré-factures (consultables, avec lignes de rattrapage) des CRA verrouillés qui n'en ont pas (RG-FAC-01), lit les factures Pennylane et les rapproche des pré-factures (Facture créée dans Pennylane ou Écart) et les bons à facturer des relevés verrouillés qui n'en ont pas (RG-REL-02) ; liste les CRA et relevés non verrouillés · EM-17 (récapitulatif quotidien) à l'ADV
- **JOB-09** : Relances clients · Chaque jour ouvré 9 h 30 · Niveau de relance de chaque facture non soldée (RG-FAC-03/04) · EM-15 ; EM-16 préparé pour validation
- **JOB-10** : Clôture de paie · Toutes les heures à partir du dernier jour du mois (date de clôture de paie, param.) jusqu'au 10 du mois suivant, jusqu'à détection de la paie clôturée · Importe comptabilité de paie et bulletins ; coûts réels ; contrôles titres-restaurant et primes ; constat sur bulletin des éléments variables saisis dans PayFit (RG-PAIE-02) · Alertes ADV, notification Administrateurs
- **JOB-11** : Primes salariés à verser · Le 25 du mois (param.), 8 h 00 · Calcule les primes dues de la période (RG-PRI-01..03) et prépare le récapitulatif des éléments variables (RG-PAIE-01) · EM-18 à l'ADV
- **JOB-12** : Relevés trimestriels de variable · Le 5 du mois suivant chaque trimestre, 7 h 00 · Arrête les primes acquises du trimestre, génère les relevés PDF · EM-19 aux bénéficiaires (au plus tard le 15)
- **JOB-13** : Calcul des primes commerciales · Chaque nuit 5 h 00 + à chaque encaissement · Statuts potentielle / théorique / acquise (RG-VAR) ; au 31/12 : conditions annuelles · —
- **JOB-15** : Comptes rendus Read AI · Webhook en temps réel (+ rattrapage horaire) · Rattache au RDV par l'invitation puis par les participants ; extraction IA des champs · Propositions de mise à jour
- **JOB-16** : Gmail · Toutes les 10 minutes · Capture des emails avec contacts connus ; détection des CV dans la boîte sourcing · Fiches et file « à vérifier »
- **JOB-17** : Titres de séjour · Chaque jour 7 h 00 · RG-ETR-02..04 · EM-12, alertes manager opérationnel et Administrateurs
- **JOB-19** : Reporting mensuel · 3e jour ouvré du mois 8 h 00 · Synthèse, chiffres, faits marquants, risques (PDF) · EM-32 aux Administrateurs
- **JOB-21** : Commande Edenred prévisionnelle · Le 25 du mois 8 h 00 · RG-TR-05 · Export prêt, tâche ADV
- **JOB-22** : Effectif et seuils · 1er du mois 2 h 30 · RG-EFF-01..03 ; active les obligations et les informations liées · EM-40, tâches Administrateur
- **JOB-23** : Documents réglementaires de la société · Chaque jour 8 h 00 · RG-DOC-05, pré-alerte 15 jours avant la péremption · EM-13 à l'ADV
- **JOB-25** : Besoins sans CV · Toutes les heures ouvrées · RG-CRM-02 · EM-29 au Responsable de BU, au Directeur du développement et aux Administrateurs
- **JOB-26** : Matériel · Chaque jour 7 h 30 · Restitutions en retard (RG-MAT-01), garanties qui expirent dans 30 jours · EM-34, tâches ADV
- **JOB-27** : Échéances RH · Chaque jour 7 h 30 · Visites médicales J-30, fins de période d'essai J-15, entretiens annuels J-30, entretiens professionnels J-60 (date de référence : date de l'événement, RG-RH-01) · EM-35
- **JOB-28** : Qualité des données · Dimanche 3 h 00 · Doublons probables, opportunités sans activité depuis 60 jours, fiches incomplètes · Rapport hebdomadaire, tâches propriétaires
- **JOB-29** : RGPD candidats · Chaque nuit 3 h 30 · Candidats sans contact depuis 24 mois : demande de renouvellement du consentement à J-30, anonymisation à l'échéance · Email au candidat, journal
- **JOB-31** : Trésorerie · Chaque nuit 5 h 30 · Recalcul des flux prévus et du solde projeté, alerte sous seuil · Alerte Administrateurs
- **JOB-32** : Lemlist · Toutes les 15 minutes · Statuts de campagne, réponses (classement IA), désinscriptions · Tâches SDR
- **JOB-33** : Vigilance inverse · Chaque jour 8 h 15 · Clients exigeant nos attestations : envoi à chaque renouvellement (attestation URSSAF valable 3 mois, RG-DOC-06) · EM-37
- **JOB-34** : Freelances : relevés d'activité et factures attendus · 3 du mois 9 h 00 · Relevés d'activité manquants, factures non reçues · EM-45, tâche ADV
- **JOB-35** : File d'envoi des emails · En continu · Enregistre (RG-MAIL-01), envoie, suit le statut de remise ; 3 tentatives ; respect des désinscriptions · Journal des emails
- **JOB-36** : Dispenses de mutuelle · Chaque jour 7 h 30 · RG-CONF-06 : rappels J-30 et J0, passage à « expirée » · EM-42, tâche ADV
- **JOB-37** : État de clôture et refacturations intra-groupe · Le 3 du mois 6 h 00 et le lendemain de la clôture d'exercice · RG-CONF-13 (état en brouillon), RG-CONF-14 (refacturations du mois, conventions à échéance) · EM-43
- **JOB-38** : État DAS2 · Le 15 janvier 6 h 00 · RG-CONF-11 : état de l'année N-1 · EM-44
- **JOB-39** : Vigilance fournisseurs · Chaque jour 8 h 30 · RG-CONF-02/03 : toutes les pièces de vigilance, à J-30 et J0 ; à l'expiration, avertissement « Ne pas faire le virement » et exclusion du fichier SEPA, sans autre blocage · EM-41, tâche ADV
- **JOB-40** : Incidents qualité · Chaque jour 9 h 15 · RG-QUA-01 (incident ouvert depuis plus de 30 jours) · EM-48, alerte aux Administrateurs
- **JOB-41** : Contrôles de risque · Chaque lundi 6 h 00 · RG-CONF-18 (dépendance économique), RG-COUT-12 (effet ciseau), RG-EFF-05 (formulaire A1 à J-30), RG-CONF-17 (questionnaires à risque non tranchés) · Alertes commercial, BU, ADV, Administrateurs
- **JOB-42** : Rectificatifs à faire · Chaque jour 8 h 00 · Liste les rectificatifs au statut « À faire » (paie, titres-restaurant) et met à jour les bandeaux (RG-RECT-01) · EM-51 à l'ADV, bandeaux E-02 et E-31
- **JOB-43** : Dossiers d'alerte de charge · Chaque jour 8 h 15 · Dossiers au statut Ouvert sans entretien planifié 7 jours après leur ouverture (RG-ALC-01) · EM-52 au manager opérationnel, copie ADV
- **EM-04** : Supprimé (pas de validation client) · — · — · —
- **EM-05** : CRA refusé par l'ADV · Salarié, ADV · Votre CRA de {{mois}} doit être corrigé · Motif ; « Corriger mon CRA »
- **EM-06** : CRA saisi pour le compte du salarié · Salarié · Votre CRA de {{mois}} a été saisi par {{auteur}} · Motif ; « Vérifier et confirmer »
- **EM-07** : ADV impose des congés (UC-12) · Consultant (copie commercial) · Congés à poser avant le {{date}} · Nombre de jours, raison (plafond du contrat), période recommandée ; texte modifiable avant envoi
- **EM-08** : JOB-06 niveau Attention ou Action requise · ADV, commercial, Responsable de BU (arbitrage par le commercial ou le BU, la décision du BU prévaut) · Plafond de jours : {{mission}} · Excédent prévu, date ; « Voir la mission »
- **EM-11** : JOB-01, pièces d'un fournisseur hors vigilance (RC Pro, contrat) ; la vigilance relève de EM-41 · Contact du fournisseur (copie ADV) · Pièces à renouveler · Liste ; « Déposer mes attestations » (portail)
- **EM-12** : JOB-17 · Salarié, ADV (+ manager opérationnel et Administrateurs à partir de J-60) · Votre titre de séjour expire le {{date}} · Étape attendue selon l'échéance, pièces, attestation employeur jointe ; « Déclarer mon dépôt » ou « Déposer le document »
- **EM-13** : JOB-23 · ADV · Document réglementaire périmé ou bientôt périmé · Document, date ; « Ajouter la nouvelle version »
- **EM-14** : UC-31 · Destinataires choisis, initiateur en copie et en réponse · Message par défaut : « Documents administratifs — {{societe}} » · Texte par défaut modifiable ; pièces jointes sélectionnées
- **EM-15** : JOB-09 · Contact facturation du client (copie commercial au niveau 3) · Facture {{numero}} — {{rappel_ou_relance}} · Montant, échéance, retard, facture jointe ; ton gradué par niveau
- **EM-16** : J+45 après validation ADV · Client (lettre recommandée électronique en option) · Mise en demeure — facture {{numero}} · Mentions légales, pénalités et indemnité forfaitaire de recouvrement
- **EM-17** : JOB-08 · ADV · Pré-factures du jour : {{n}} prêtes · Nombre prêtes / bloquées, écarts de rapprochement Pennylane, pré-factures sans facture Pennylane, CRA manquants ; « Ouvrir la facturation »
- **EM-18** : JOB-11 · ADV · Primes à verser sur la paie de {{mois}} · Nombre, total, suspendues ; « Ouvrir les primes »
- **EM-19** : JOB-12 · Bénéficiaire (copie Directeur du développement et Responsable de BU) · Votre relevé de variable {{trimestre}} · Total acquis, cumul annuel vs plafond, relevé PDF joint, délai de contestation 30 jours ; « Voir le détail »
- **EM-20** : Nouveau message d'un salarié · ADV · Nouveau message de {{salarie}} : {{objet}} · Catégorie, extrait ; « Répondre »
- **EM-22** : Modification de données par un salarié · ADV · {{salarie}} a modifié {{bloc}} · Ancienne et nouvelle valeur (IBAN masqué sauf 4 derniers caractères) ; « Valider »
- **EM-26** : JOB-03 · Commercial, Business Unit Manager ESN, ADV, Delivery · Fin de mission dans {{n}} jours : {{consultant}} chez {{client}} · TJM, historique ; « Décider du renouvellement »
- **EM-27** : JOB-03 · Commercial, ADV, Delivery (décision ADV, RG-CTR-11) · Reconduction tacite : décision avant le {{date_limite}} · « Laisser reconduire » / « Dénoncer »
- **EM-28** : JOB-24 · SDR ; Directeur du développement et Responsable de BU · RDV à qualifier ou à valider · Liste, délai restant ; « Qualifier » / « Valider »
- **EM-29** : JOB-25 · BU, Delivery, Directeur du développement, Administrateurs · Besoin sans CV depuis 48 h : {{besoin}} · Client, profil ; « Voir les candidats proposés »
- **EM-30** : Chaque jour ouvré 7 h 30 (optionnel par utilisateur) · Utilisateur interne · Votre journée du {{date}} · RDV, tâches, alertes ; « Ouvrir Ma journée »
- **EM-31** : JOB-18 · Administrateurs, Directeur du développement · Synthèse de la semaine · Indicateurs clés, alertes, affaires à risque
- **EM-32** : JOB-19 · Administrateurs · Reporting de {{mois}} · PDF joint
- **EM-34** : JOB-26, départ · Salarié, ADV · Matériel à restituer · Liste avec numéros de série
- **EM-35** : JOB-27 · ADV, Delivery, manager opérationnel · Échéance RH : {{type}} pour {{salarie}} · Date ; « Planifier »
- **EM-36** : Calendrier électoral · Salariés, syndicats · Élections du CSE : {{etape}} · Texte réglementaire de l'étape, dates, lien vers la page Élections
- **EM-37** : JOB-33 · Contact du client · Attestations à jour — {{societe}} · Attestations jointes
- **EM-38** : Signalement de charge de travail · Manager opérationnel, ADV, Administrateurs · Signalement de charge de travail : {{salarie}} · Texte du salarié ; « Ouvrir le dossier d'alerte »
- **EM-39** : Facture fournisseur payée · Freelance ou société de portage · Paiement de votre facture {{numero}} · Montant, date
- **EM-40** : JOB-22 · Administrateurs, ADV · Seuil de {{seuil}} salariés : {{atteint_ou_prevu}} · Obligations activées ou à préparer ; « Voir les obligations »
- **EM-41** : JOB-39 · Fournisseur (freelance, portage, sous-traitant), ADV en copie · Attestation de vigilance à renouveler avant le {{date}} · Pièces demandées ; « Déposer mes pièces »
- **EM-42** : JOB-36 · Salarié, ADV · Votre dispense de mutuelle arrive à échéance le {{date}} · Justificatif à fournir ou adhésion ; « Mettre à jour »
- **EM-43** : JOB-37 · Administrateurs, ADV · État de clôture de {{periode}} prêt à valider · Totaux par rubrique ; « Ouvrir l'état »
- **EM-44** : JOB-38 · Administrateurs · État DAS2 {{annee}} prêt · Nombre de bénéficiaires, total ; export joint
- **EM-45** : JOB-34 · Freelance ou société de portage · Votre relevé d'activité de {{mois}} est attendu · Contrat, jours à déclarer ; « Déclarer mon relevé » (vocabulaire non salarial)
- **EM-46** : Relevé d'activité verrouillé (RG-REL-02) · Freelance ou société de portage, ADV en copie · Bon à facturer — {{mois}} — {{contrat}} · Jours × tarif, lignes de rattrapage, frais du relevé, références à reporter, mention « Document non fiscal — ceci n'est pas une facture » ; « Déposer ma facture »
- **EM-47** : Supprimé (pas de validation client) · — · — · —
- **EM-48** : Incident qualité déclaré ou escaladé (RG-QUA-01) · Commercial, Delivery (escalade : Administrateurs) · Incident qualité — {{client}} · Description, échéances du plan ; « Ouvrir l'incident »
- **EM-49** : Contestation d'un relevé de variable (UC-28) · Directeur du développement et Responsable de BU du bénéficiaire (Administrateur si le bénéficiaire est le DD) · Contestation de {{beneficiaire}} — {{trimestre}} · Lignes contestées, texte, pièce jointe, délai de réponse 15 jours ; « Répondre »
- **EM-50** : Décision sur une contestation (UC-28) · Bénéficiaire (copie DD et BU) · Votre contestation — {{trimestre}} : {{decision}} · Décision, motif, régularisation prévue ; « Voir le détail »
- **EM-51** : JOB-42 (rectificatifs à faire) · ADV · Rectificatifs à faire : {{n}} · Salarié, mois, nature (paie, titres-restaurant), écart ; « Ouvrir les rectificatifs »
- **EM-52** : JOB-43 (dossier d'alerte sans entretien à J+7) · Manager opérationnel, ADV en copie · Entretien à planifier : {{salarie}} · Date d'ouverture du dossier ; « Planifier l'entretien »
- **EM-53** : Avenant de TJM créé par un commercial ou un BU (RG-CTR-12) · ADV (copie auteur) · Avenant de TJM à faire signer — {{mission}} · Ancien et nouveau TJM, date d'effet ; « Ouvrir l'avenant »
- **CA-010** : [RG-CTR-01] Étant donné : Contrat TJM 600 € ; avenant signé effet 01/01/2027 TJM 650 € ; avenant prévu effet 01/04/2027 TJM 700 € — Quand : Version consolidée au 15/02/2027 puis au 15/04/2027 — Alors : 650 € puis 650 € (l'avenant prévu n'est pas appliqué) ; vue prévisionnelle au 15/04 : 700 € avec badge « prévu »
- **CA-011** : [RG-CTR-03] Étant donné : Contrat de mission freelance signé, contrat fournisseur se terminant 1 mois avant le contrat client — Quand : Clic « Activer » — Alors : Activation refusée, ligne rouge « Le contrat fournisseur ne couvre pas la période » avec lien vers le contrat fournisseur
- **CA-012** : [RG-CTR-04] Étant donné : Fin 31/12/2026, préavis 1 mois, tacite 6 mois — Quand : JOB-03 du 01/11/2026 ; puis du 01/12/2026 sans action — Alors : EM-27 envoyé le 01/11 (30 jours avant la date limite du 01/12) ; le 01/12, période créée jusqu'au 30/06/2027 et inscrite au fil de vie
- **CA-013** : [RG-CTR-07] Étant donné : Dernier contrat de mission 2026 : CM-2026-0041 — Quand : Création d'un contrat puis d'un avenant sur celui-ci — Alors : CM-2026-0042 puis CM-2026-0042-AV01
- **CA-014** : [RG-CTR-06] Étant donné : Bon de commande 50 000 €, déjà facturé 39 000 € — Quand : Pré-facture de 2 000 € puis pré-facture de 10 000 € — Alors : Alerte 80 % à 41 000 € ; la seconde est bloquée (dépassement)
- **CA-020** : [RG-ACT-04] Étant donné : Plafond 200 jours sur l'année, au 01/10 : 160 consommés, 64 jours ouvrés restants, aucun congé posé — Quand : JOB-06 — Alors : Excédent 24 jours ; date prévue d'atteinte du plafond 26/11/2026, soit plus de 30 jours : niveau « Attention », EM-08 envoyé ; le 27/10, sans avenant ni congés, passage à « Action requise »
- **CA-021** : [RG-ACT-04] Étant donné : Même cas ; 24 jours de congés posés dans PayFit — Quand : Synchronisation puis JOB-06 — Alors : Excédent 0, alerte résolue automatiquement
- **CA-022** : [RG-ACT-05] Étant donné : Plafond atteint — Quand : CRA du mois suivant avec 3 jours travaillés — Alors : Pré-facture sans ces 3 jours ; perte affichée 3 × TJM
- **CA-030** : [RG-ACT-02/03] Étant donné : Absence PayFit journée entière le 14/10 — Quand : Le salarié met 1 le 14/10 — Alors : Saisie refusée, message « Absence enregistrée dans la paie ce jour »
- **CA-031** : [RG-CRA-01] Étant donné : Titre de séjour expiré, aucune dérogation — Quand : Le salarié ouvre son CRA — Alors : Saisie et brouillon possibles, bouton de soumission désactivé, bandeau rouge avec la pièce et le bouton « Mettre à jour »
- **CA-032** : [RG-CRA-01] Étant donné : Même cas avec dérogation ADV jusqu'au 30/11 — Quand : Soumission le 31/10 — Alors : Acceptée ; bandeau orange
- **CA-033** : [RG-CRA-03] Étant donné : Octobre 2026 (dernier jour : samedi 31/10), CRA non soumis — Quand : Rappels — Alors : Envoyés le 24/10, 28/10, 31/10, 02/11, 04/11 à 9 h ; le dernier en copie manager opérationnel et ADV ; aucun envoi après soumission
- **CA-034** : [RG-CRA-02] Étant donné : CRA verrouillé — Quand : Le salarié tente une modification — Alors : Impossible ; seul « Demander une correction » est proposé ; après validation, version 2 créée, version 1 consultable
- **CA-035** : [RG-CRA-05] Étant donné : Ressource de catégorie « Improductif » — Quand : Fin de mois — Alors : Aucun CRA attendu, aucun rappel
- **CA-040** : [RG-AST-01] Étant donné : Astreinte validée de 10 heures — Quand : Le salarié déclare 14 heures — Alors : 10 heures acceptées, 4 heures en file « hors autorisation », ni payées ni facturées avant décision
- **CA-041** : [RG-AST-02] Étant donné : Demande créée 5 jours avant le début — Quand : Validation — Alors : Motif d'urgence obligatoire pour valider
- **CA-050** : [RG-TR-01] Étant donné : Octobre : 22 jours ouvrés ; CRA : 18 jours à 1, 1 jour à 0,5, 3 jours de congés — Quand : Calcul — Alors : 18 titres attendus
- **CA-051** : [RG-TR-03] Étant donné : 18 attendus, 20 sur le bulletin — Quand : Contrôle — Alors : Écart +2, « Retirer 2 titres sur la prochaine commande exportée (25/11) », statut à corriger
- **CA-052** : [RG-TR-03] Étant donné : Ligne en écart — Quand : L'ADV choisit « Écart justifié » sans motif ou sans pièce — Alors : Refus, motif et pièce obligatoires
- **CA-053** : [RG-TR-04] Étant donné : Valeur faciale 13 €, part patronale 62 % — Quand : Enregistrement du paramétrage — Alors : Alerte : part patronale hors 50 à 60 % (8,06 € > 7,32 €)
- **CA-060** : [RG-COUT-06/07] Étant donné : TJM 650 €, 20 jours facturés, coût 8 200 €, commission d'apport 5 % du CA, 150 € de frais non refacturés — Quand : Calcul de la marge — Alors : CA 13 000 € ; marge 4 000 € ; taux 30,8 % ; marge par jour 200 €
- **CA-061** : [RG-COUT-02] Étant donné : Paie d'octobre non clôturée — Quand : Affichage de la marge d'octobre — Alors : Badge « prévisionnel » ; après clôture, valeur réelle et écart affichés
- **CA-062** : [RG-COUT-03] Étant donné : Coût mensuel 6 000 € ; 15 jours sur la mission A, 5 jours d'intercontrat — Quand : Imputation — Alors : 4 500 € à la mission A, 1 500 € en coût d'intercontrat
- **CA-063** : [RG-COM-01] Étant donné : Commission fixe 300 € par mois, mission commençant le 16/10/2026 (11 jours ouvrés sur 22) — Quand : Calcul d'octobre — Alors : 150,00 €
- **CA-070** : [RG-VAR-03 (PARISE régie directe)] Étant donné : Affaire encaissée : CA 10 000 €, marge 1 800 € (18 %) — Quand : Calcul — Alors : Taux 4 % ; prime 72 € acquise
- **CA-071** : [RG-VAR-03] Étant donné : Même affaire avec taux de marge exactement 20,00 % (marge 2 000 €) — Quand : Calcul — Alors : Taux 8 % (borne incluse) ; prime 160 €
- **CA-072** : [RG-VAR-03 (tranches forfait)] Étant donné : CA forfait facturé et réglé dans l'année : 2 000 000 € ; assiette 30 % = 600 000 € — Quand : Calcul — Alors : 500 000 × 7 % + 100 000 × 8 % = 43 000 €
- **CA-073** : [RG-VAR-05] Étant donné : Facture de 12 000 € TTC payée à 50 % — Quand : Calcul (plan à l'encaissement) — Alors : Aucune prime acquise : elle reste entièrement théorique jusqu'au solde de la facture (RG-VAR-05)
- **CA-074** : [RG-VAR-05/08 (plan SDR)] Étant donné : 1re facture de 20 000 € HT payée 10 000 € le 15/03, solde le 10/05 — Quand : Calcul — Alors : Rien au T1 ; 1 500 € acquis au T2
- **CA-075** : [RG-VAR-07] Étant donné : Embauche du SDR le 01/11/2026, plafond 15 000 € — Quand : Plafond 2026 — Alors : 2 500 €
- **CA-076** : [RG-VAR-08] Étant donné : Cumul à fin T3 : 12 000 € ; 4 affaires soldées au T4 — Quand : Prime T4 — Alors : 3 000 € (plafond)
- **CA-077** : [RG-VAR-09] Étant donné : Prime acquise au T2 sur une facture ; avoir total 2 mois après l'encaissement — Quand : Calcul T3 — Alors : 1 500 € déduits des primes du T3 ; si les primes T3 valent 0, déduction abandonnée, jamais sur le fixe
- **CA-078** : [RG-VAR-10] Étant donné : Affaire signée en direct par le directeur du développement — Quand : Calcul de sa composante management — Alors : Affaire exclue de l'assiette management
- **CA-079** : [RG-VAR-11] Étant donné : Marge régie entreprise 2027 inférieure à 2026 — Quand : Évaluation au 31/12/2027 — Alors : Primes management régie 2027 « perdues »
- **CA-080** : [RG-VAR-13] Étant donné : RDV pris le 02/03 à 10 h, fiche saisie le 04/03 à 11 h — Quand : Éligibilité — Alors : Non éligible (plus de 48 h), motif affiché
- **CA-081** : [RG-VAR-12] Étant donné : Contrat terminé le 30/09 ; 1re facture soldée le 15/10 — Quand : Calcul — Alors : Aucune prime
- **CA-090** : [RG-PRI-01] Étant donné : Prime trimestrielle 600 € brut, prorata ; T3 : 64 jours ouvrés dont 20 en intercontrat — Quand : Calcul — Alors : 412,50 € brut, explication « intercontrat 20 jours : prorata 44/64 »
- **CA-091** : [RG-PRI-02] Étant donné : Même cas, condition « toute la période » — Quand : Calcul — Alors : 0 €, statut Suspendue
- **CA-092** : [RG-PRI-04] Étant donné : Prime due 412,50 € absente du bulletin — Quand : JOB-10 — Alors : Anomalie « prime due non constatée »
- **CA-100** : [RG-NDF-02] Étant donné : Contrat avec frais au réel ; hôtel 120 € TTC dont 10,91 € de TVA — Quand : Validation — Alors : Refacturable coché ; TVA non récupérable (RG-CONF-08), coût de 120,00 € ; ajouté à la pré-facture suivante en ligne « frais refacturés » de 120,00 € HT, hors CA ; marge inchangée
- **CA-101** : [RG-NDF-02] Étant donné : Contrat « non refacturable », même frais — Quand : Validation — Alors : Marge du mois diminuée de 120,00 € (TVA d'hôtel non récupérable)
- **CA-110** : [RG-FAC-04] Étant donné : Facture du 15/10/2026, condition 45 jours fin de mois — Quand : Échéance — Alors : Méthode A : 30/11/2026 ; méthode B : 15/12/2026
- **CA-111** : [RG-FAC-02] Étant donné : Facture 12 000 € TTC, deux rapprochements de 6 000 € — Quand : Synchronisation Pennylane — Alors : Partielle après le premier, soldée après le second ; date d'encaissement = date du second
- **CA-112** : [RG-FAC-03] Étant donné : Échéance au 30/11, non payée — Quand : JOB-09 du 07/12 et du 30/12 — Alors : EM-15 niveau 1 le 07/12 ; niveau 3 avec copie commercial le 30/12
- **CA-113** : [UC-22] Étant donné : Pré-facture de 11 400 € HT ; facture créée à la main dans Pennylane pour 11 800 € HT — Quand : Rapprochement (JOB-08) — Alors : Statut « Écart » (400 € HT) et tâche ADV ; Pulsar n'envoie rien à Pennylane
- **CA-120** : [RG-DOC-02] Étant donné : Dépôt d'une pièce avec date d'expiration déjà dépassée — Quand : Enregistrement — Alors : Refus, message « Ce document est expiré »
- **CA-121** : [RG-DOC-03] Étant donné : Deux pièces du même salarié dans leur fenêtre d'alerte — Quand : JOB-01 — Alors : Un seul EM-10 par jour listant les deux pièces ; aucun second envoi si JOB-01 est relancé le même jour
- **CA-122** : [RG-DOC-05] Étant donné : Kbis émis le 30/10/2026, validité 3 mois — Quand : Connexion de l'ADV le 31/01/2027 — Alors : Fenêtre bloquante « Kbis périmé » ; pas de fenêtre le 30/01/2027
- **CA-123** : [RG-DOC-01] Étant donné : Avenant 3 du contrat CM-2026-0042 signé le 03/11/2026, client SACEM, consultant Lilian AKONO — Quand : Téléversement — Alors : Nom 20261103_AVT_SACEM_CM-2026-0042-AV03_AKONO-Lilian_SIGNE.pdf ; nom d'origine conservé en métadonnée
- **CA-124** : [F-144, RG-MAIL-02] Étant donné : Isabelle envoie Kbis et URSSAF à un client — Quand : Envoi — Alors : Email expédié par contact-pulsar@celaneo.com, Isabelle en copie et en adresse de réponse, deux pièces jointes, envoi tracé sur la fiche client
- **CA-130** : [RG-ETR-02] Étant donné : Titre expirant le 15/03/2028 — Quand : Rappel J-60 — Alors : Envoyé le 15/01/2028 au salarié, à l'ADV, au manager opérationnel et aux Administrateurs
- **CA-131** : [RG-ETR-03] Étant donné : Titre expiré, aucun récépissé — Quand : Tentative d'avenant de prolongation — Alors : Refus avec message et lien vers le dossier
- **CA-132** : [RG-ETR-04] Étant donné : Titre valide jusqu'au 15/03/2028 — Quand : Avenant portant la fin au 30/06/2028 — Alors : Alerte avant enregistrement, confirmation explicite exigée
- **CA-140** : [RG-EFF-02] Étant donné : Effectif mensuel ≥ 11 de novembre 2026 à octobre 2027 — Quand : JOB-22 du 01/11/2027 — Alors : Obligations CSE activées, EM-40, informations CSE ajoutées à l'espace salarié
- **CA-150** : [RG-MAIL-01] Étant donné : Un email envoyé — Quand : Tentative de modification par l'API — Alors : Refus ; enregistrement inchangé
- **CA-151** : [F-147] Étant donné : Salarié ayant reçu 12 emails dont 3 RH — Quand : Un commercial ouvre l'onglet Emails — Alors : Il voit 9 emails, aucun email RH
- **CA-160** : [F-140] Étant donné : Salarié à l'étape 11 — Quand : Il quitte puis revient 2 jours plus tard — Alors : Reprise à l'étape 11, saisies conservées
- **CA-161** : [F-140] Étant donné : IBAN FR76 avec clé erronée — Quand : Sortie du champ — Alors : Erreur « IBAN invalide » sous le champ, étape non validable
- **CA-162** : [F-140] Étant donné : Écran de lecture du règlement intérieur — Quand : Le salarié n'a pas défilé jusqu'en bas — Alors : Case « J'ai lu » désactivée
- **CA-163** : [F-141] Étant donné : Le salarié modifie son adresse — Quand : Enregistrement — Alors : Ancienne adresse active, nouvelle « en attente », EM-22 à l'ADV, alerte sur E-76
- **CA-170** : [F-102] Étant donné : Brut annuel 48 000 €, cadre, taux de charges paramétré 45 %, prime de vacances Syntec paramétrée à 1 % du brut, titres 13 € (part patronale 7,32 €) × 205 jours, mutuelle 60 € et prévoyance 30 € par mois (parts patronales), TJM 550 €, 205 jours facturés — Quand : Calcul — Alors : Coût employeur annuel = 48 000 × 1,45 + 480 × 1,45 + 1 500,60 + 720 + 360 = 72 876,60 € ; CA 112 750 € ; marge 39 873,40 € (35,4 %)
- **CA-180** : [JOB (toutes)] Étant donné : Une tâche échoue 3 fois — Quand : 4e échec — Alors : Alerte Super administrateurs, rapport visible sur E-93
- **CA-181** : [RG-CONF-01] Étant donné : Une ressource freelance — Quand : L'ADV tente de lui prêter un ordinateur ou de lui ouvrir l'espace salarié — Alors : Refus « Action réservée aux salariés »
- **CA-182** : [RG-CONF-01] Étant donné : Portail freelance — Quand : Affichage de E-81 et des emails freelance — Alors : Aucun des termes CRA, congés, salaire, manager, entretien
- **CA-183** : [RG-CONF-02/03] Étant donné : Contrat fournisseur de 12 000 € HT, attestation émise le 01/03/2027 et vérifiée — Quand : Paiement demandé le 05/06/2027 — Alors : Avertissement « Ne pas faire le virement » (attestation expirée le 01/06/2027, validité 3 mois) et facture exclue du fichier SEPA ; relevé et facturation client non bloqués ; EM-41 envoyé le 02/05/2027
- **CA-184** : [RG-CONF-02] Étant donné : Contrat fournisseur de 4 000 € HT sans pièces — Quand : Avenant portant le total à 6 000 € HT — Alors : Pièces de vigilance demandées (EM-41, tâche ADV) ; avenant activable ; avertissement avant virement tant qu'elles manquent
- **CA-185** : [RG-CONF-02] Étant donné : Attestation déposée, code non vérifié — Quand : Validation par l'ADV — Alors : Refus « Vérification d'authenticité requise »
- **CA-186** : [RG-CONF-04] Étant donné : Ligne de titres en écart — Quand : « Écart justifié » avec motif, sans pièce — Alors : Refus
- **CA-187** : [RG-CONF-05] Étant donné : CRA du 12/10/2026 à 1 (titre attendu) — Quand : Saisie d'un repas en note de frais le 12/10/2026 — Alors : Avertissement à la saisie, sans refus ; à la validation, titre du jour à 0 et compensation −1 sur la prochaine commande exportée (RG-TR-03)
- **CA-188** : [RG-CONF-06] Étant donné : Dispense valable jusqu'au 31/12/2026 — Quand : JOB-36 le 01/12/2026 puis le 31/12/2026 sans justificatif — Alors : EM-42 le 01/12 ; le 31/12 : statut expirée, alerte rouge, tâche ADV
- **CA-191** : [RG-CONF-07] Étant donné : Contrat d'intermédiation sans qualification — Quand : Passage en actif — Alors : Refus listant la condition manquante
- **CA-192** : [RG-CONF-07] Étant donné : Mandat : 10 000 € HT encaissés dont 9 000 € reversés — Quand : Calcul du CA — Alors : CA = 1 000 € HT ; 9 000 € en débours, hors CA et hors marge
- **CA-193** : [RG-CONF-08] Étant donné : Hôtel 120 € TTC (TVA 10,91 €), train 80 € TTC — Quand : Envoi à Pennylane — Alors : TVA récupérable 0 € sur les deux lignes
- **CA-194** : [RG-CONF-08] Étant donné : Cadeaux au même bénéficiaire : 50 € TTC en mars, 40 € TTC en juin — Quand : Saisie de juin — Alors : TVA récupérable 0 € en juin (cumul 90 € > 73 €), alerte de régularisation sur mars
- **CA-195** : [RG-CONF-10] Étant donné : Commission sans preuve d'intervention — Quand : Demande de paiement — Alors : Refus listant la pièce manquante
- **CA-196** : [RG-CONF-10] Étant donné : Bénéficiaire dont l'email porte le domaine du client de la mission — Quand : Création de la commission — Alors : Refus « Bénéficiaire lié au client »
- **CA-197** : [RG-CONF-11] Étant donné : Apporteur payé 800 € en mars et 600 € en octobre 2027 — Quand : JOB-38 le 15/01/2028 — Alors : Inclus dans l'état DAS2 2027 pour 1 400 €
- **CA-198** : [RG-CONF-13] Étant donné : 3 jours produits en décembre 2026 à 600 € HT, facturés en janvier 2027 — Quand : État de clôture au 31/12/2026 — Alors : Factures à établir : 1 800 € HT pour ce contrat
- **CA-199** : [RG-CONF-13] Étant donné : État de clôture figé — Quand : Modification d'un CRA de la période — Alors : État inchangé ; proposition d'un état rectificatif
- **CA-200** : [RG-CONF-14] Étant donné : Mise à disposition d'un salarié de GROUPE CELANEO, coût exact 6 500 € par mois — Quand : Calcul de la refacturation — Alors : 6 500 € HT, marge 0 ; une marge saisie est refusée
- **CA-201** : [RG-CONF-12] Étant donné : Note de frais de 2026 — Quand : Purge RGPD lancée en 2030 — Alors : Note conservée jusqu'au 31/12/2032
- **CA-202** : [RG-CONF-16] Étant donné : Exercice 2027 de CELANEO TECH — Quand : Export contrôle — Alors : Un CSV par objet, UTF-8, point-virgule, dictionnaire joint ; recalcul à date d'une prime identique au montant enregistré
- **CA-203** : [RG-MAT-01] Étant donné : Un matériel prêté — Quand : Tentative de passage au statut « donné » via l'API — Alors : Refus 409, statut inexistant
- **CA-204** : [F-004] Étant donné : Paramètre « délai de prévenance d'astreinte » à 15 jours, modifié à 10 jours avec date d'effet au 01/01/2027 — Quand : Demandes saisies le 20/12/2026 puis le 05/01/2027 — Alors : La première applique 15 jours, la seconde 10 jours ; l'historique du paramètre est consultable
- **CA-207** : [F-008, RG-SEC-03] Étant donné : Consultation d'un bulletin par un Administrateur — Quand : Ouverture du document — Alors : Ligne ajoutée au journal d'audit (auteur, objet, horodatage) ; aucune modification ni suppression possible, Super administrateur compris
- **CA-208** : [F-009] Étant donné : Jeton PayFit expiré — Quand : JOB-30 — Alors : Connecteur en rouge sur E-92, alerte aux Super administrateurs ; « Exécuter maintenant » sur E-93 relance la tâche
- **CA-209** : [F-010] Étant donné : Champ « TJM consolidé » — Quand : Clic sur l'icône i — Alors : Définition, règle (RG-CTR-01), source et date de mise à jour affichées ; texte modifiable par le Super administrateur
- **CA-210** : [F-020, RG-CTR-07] Étant donné : Aucun contrat cadre créé en 2027 — Quand : Création de deux contrats cadres — Alors : Numéros CC-2027-001 puis CC-2027-002
- **CA-211** : [F-021, RG-CTR-02] Étant donné : Contrat cadre à 45 jours fin de mois ; mission créée sans condition de règlement — Quand : Enregistrement — Alors : La mission hérite de 45 jours fin de mois ; une valeur saisie sur la mission l'emporte
- **CA-212** : [F-028, RG-CTR-09] Étant donné : Contrat amont se terminant le 30/06/2027 — Quand : Saisie d'une mission jusqu'au 31/12/2027 — Alors : Confirmation explicite exigée ; client direct facturé et payeur, client final affiché comme lieu
- **CA-213** : [F-029, RG-CTR-08] Étant donné : Plafond de responsabilité du contrat 2 M€, RC Pro valide 1 M€ — Quand : Signature — Alors : Alerte « responsabilité supérieure à la RC Pro »
- **CA-214** : [F-030] Étant donné : Mission jusqu'au 15/11, congés posés du 02 au 06/11 — Quand : Affichage de E-25 — Alors : Barre de mission jusqu'au 15/11, congés superposés, consultant « libérable » à partir du 16/11
- **CA-215** : [F-040, RG-COUT-01] Étant donné : Nouveau salarié créé dans PayFit — Quand : JOB-02 — Alors : Ressource créée, EM-01 envoyé, contrat de travail et absences importés
- **CA-216** : [F-043] Étant donné : Fiche freelance sans SIRET — Quand : Enregistrement — Alors : Refus « SIRET obligatoire (14 chiffres) »
- **CA-217** : [F-045, RG-NDF-03/04] Étant donné : Véhicule de 5 CV, 120 km ; ligne d'hôtel au-delà du plafond de la politique de frais — Quand : Saisie puis soumission — Alors : Indemnité kilométrique au barème de l'année ; ligne d'hôtel signalée « au-delà du plafond » au valideur, qui voit le justificatif ; une seule validation (RG-NDF-04)
- **CA-218** : [F-047] Étant donné : Date de sortie du 30/11 lue dans PayFit — Quand : JOB-02 — Alors : Check-list de départ créée (matériel, accès, documents, primes à solder) ; compte désactivé le 30/11 à 23 h 59
- **CA-219** : [F-048, RG-ETR-04] Étant donné : Titre valide jusqu'au 15/03/2028 — Quand : Tableau de bord le 01/11/2027 — Alors : Voyant jaune (moins de 150 jours), mission et CA à risque affichés ; nationalité invisible pour le commercial
- **CA-220** : [F-049] Étant donné : Campagne d'augmentation 2027, enveloppe 3 % de la masse salariale — Quand : Saisie des propositions — Alors : Total comparé à l'enveloppe ; écart de rémunération femmes-hommes recalculé
- **CA-221** : [F-063, RG-CRA-04] Étant donné : Salarié en arrêt long, CRA non saisi — Quand : Saisie par l'ADV pour son compte — Alors : Motif obligatoire, mention « saisi par … pour le compte de … », EM-06 au salarié, statut Contrôlé ADV
- **CA-222** : [F-065, RG-CRA-06] Étant donné : Salarié au forfait jours — Quand : Réponse « non » à « charge raisonnable » — Alors : Dossier d'alerte de charge créé au statut Ouvert et attribué au manager opérationnel (RG-ALC-01), ADV et Administrateurs informés ; CRA inchangé
- **CA-223** : [F-068, RG-TR-05] Étant donné : Novembre 2026 : 20 jours ouvrés, 3 jours de congés posés, compensation −1 détectée en octobre — Quand : JOB-21 le 25/10/2026 — Alors : 16 titres prévus pour le salarié en novembre
- **CA-224** : [F-069] Étant donné : Fichier CRA exporté d'un portail client (CSV) — Quand : Import sur E-31 — Alors : Jours rapprochés par consultant et par jour ; écarts avec le CRA du salarié signalés
- **CA-225** : [F-080, RG-FAC-01] Étant donné : CRA d'octobre verrouillé le 03/11 à 14 h : 19 jours à 600 € HT, 120 € de frais refacturables validés — Quand : Événement « CRA verrouillé » — Alors : Pré-facture créée aussitôt : 11 400 € HT de CA et une ligne « frais refacturés » de 120 € hors CA ; elle figure au récapitulatif EM-17 du 04/11
- **CA-226** : [F-080] Étant donné : Pré-facture prête ; l'ADV crée la facture à la main dans Pennylane (mêmes montants) — Quand : Lecture des factures Pennylane (JOB-08) — Alors : Rapprochement : numéro et date Pennylane enregistrés, statut « Facture créée dans Pennylane » ; Pulsar n'a attribué aucun numéro de facture
- **CA-227** : [F-083, RG-FAC-07] Étant donné : Facture freelance « payé quand payé », facture client liée partiellement payée — Quand : Préparation du lot de paiement — Alors : Facture fournisseur non payable
- **CA-228** : [F-083, RG-REL-02] Étant donné : Bon à facturer de 9 000 € HT, facture déposée par le freelance pour 9 500 € HT — Quand : Rapprochement — Alors : Facture bloquée, écart de 500 € affiché au freelance et à l'ADV
- **CA-229** : [F-084] Étant donné : Client utilisant un portail de facturation — Quand : Facture créée dans Pennylane et rapprochée — Alors : Tâche de dépôt sur le portail du client (hors Pulsar) créée avec les références (bon de commande, numéro de facture)
- **CA-230** : [F-085] Étant donné : Facture de 10 000 € à échéance le 30/11, client au DSO réel de 55 jours — Quand : Calcul du plan de trésorerie — Alors : Scénario central : encaissement à l'échéance ; scénario prudent : date de facture + 55 jours
- **CA-231** : [F-086, RG-FAC-05] Étant donné : Deux factures de 10 000 € encaissées à 40 et 60 jours — Quand : Calcul du DSO — Alors : DSO = 50 jours
- **CA-232** : [F-100, RG-COUT-03] Étant donné : Coût mensuel 6 000 €, 20 jours travaillés dont 15 sur la mission A et 5 en intercontrat — Quand : Calcul — Alors : Coût de la mission A = 4 500 € ; intercontrat = 1 500 €
- **CA-233** : [F-103, RG-VAR-03] Étant donné : Barème « paliers globaux » : 8 % à partir de 30 % de marge — Quand : Taux de marge de 30,0 % — Alors : 8 % appliqué à toute l'assiette (borne inférieure incluse)
- **CA-234** : [F-105, RG-SEC-02] Étant donné : Commercial connecté — Quand : Ouverture de E-50 — Alors : Seules ses affaires et missions ; salaire, coût et primes des salariés opérationnels visibles, jamais ceux des improductifs ni de l'équipe forfait ; aucun bulletin
- **CA-235** : [F-106] Étant donné : Objectif annuel paramétré, 5,2 M€ signés au 30/09 — Quand : Affichage du cockpit — Alors : Reste à faire 1,8 M€ et rythme hebdomadaire nécessaire affichés
- **CA-236** : [F-107] Étant donné : Budget 2027 saisi par BU — Quand : Clôture de la paie de janvier — Alors : Compte de résultat de janvier par BU, réalisé comparé au budget
- **CA-237** : [F-109] Étant donné : Rapport « marge par client » programmé le lundi à 8 h — Quand : Lundi 8 h — Alors : Email avec l'export Excel ; aucun chiffre au-delà des droits du destinataire
- **CA-238** : [F-120] Étant donné : Deux sociétés avec le même SIREN — Quand : Création du second — Alors : Doublon détecté, fusion proposée
- **CA-239** : [F-121, RG-VAR-02] Étant donné : Affaire attribuée à 60 % et 30 % — Quand : Enregistrement — Alors : Refus : somme des quote-parts différente de 100 %
- **CA-240** : [F-123] Étant donné : Compte rendu Read AI d'un RDV — Quand : Réception — Alors : Rattaché à l'affaire sur E-14 ; mises à jour proposées (étape, prochaine action) à valider
- **CA-241** : [F-124] Étant donné : Email reçu d'un contact connu — Quand : Synchronisation Gmail — Alors : Email rattaché au contact et à la société ; visible dans l'onglet Emails de la fiche
- **CA-242** : [F-125] Étant donné : Contact désinscrit dans Lemlist — Quand : JOB-32 — Alors : Statut « désinscrit » sur la fiche ; contact exclu des séquences et des envois
- **CA-243** : [F-126, RG-CRM-03] Étant donné : Candidat déjà présenté sur un besoin — Quand : Seconde présentation par un autre utilisateur — Alors : Refus « candidat déjà présenté »
- **CA-244** : [F-127] Étant donné : CV au format PDF reçu par Gmail — Quand : Import — Alors : Fiche candidat proposée par l'IA (identité, compétences du référentiel), à valider par le Delivery
- **CA-245** : [F-128] Étant donné : Besoin Java senior ; deux consultants Java libérables — Quand : Ouverture du matching — Alors : Consultants libérables listés avant les candidats externes, avec leur score
- **CA-246** : [F-129, RG-VAR-14] Étant donné : Proposition à un TJM donnant 12 % de marge, marge minimum par mission du plan : 15 % — Quand : Génération — Alors : Avertissement « marge sous la marge minimum du plan » ; envoi possible ; aucune commission sur cette mission (RG-VAR-14)
- **CA-247** : [F-130] Étant donné : Circuit « remise supérieure à 10 % → validation du Directeur du développement » — Quand : Saisie d'une remise de 12 % — Alors : Demande de validation créée ; envoi bloqué jusqu'à la décision
- **CA-248** : [F-131] Étant donné : Appel d'offres avec date limite au 15/12 — Quand : Décision « go » — Alors : Rétroplanning généré avec jalons et tâches assignées
- **CA-249** : [F-142] Étant donné : Message d'un salarié au service administratif — Quand : Réponse puis clôture par l'ADV — Alors : EM-21 au salarié ; statut En cours puis Traité
- **CA-250** : [F-143] Étant donné : Nouvelle version du règlement intérieur publiée — Quand : Connexion d'un salarié — Alors : Lecture et accusé exigés ; version précédente archivée
- **CA-251** : [F-149, F-156, RG-REL-01] Étant donné : Mois de 20 jours ouvrés — Quand : Relevé d'activité freelance de 21 jours soumis — Alors : Refus « jours supérieurs aux jours ouvrés »
- **CA-252** : [F-150, RG-CRM-04] Étant donné : Société avec une affaire ouverte — Quand : Contrôle d'antériorité par le partenaire SDR — Alors : Réponse « en négociation » ; dépôt de RDV impossible
- **CA-253** : [F-151] Étant donné : Lien candidat expiré — Quand : Ouverture — Alors : Message « lien expiré », demande d'un nouveau lien
- **CA-254** : [F-152, RG-EFF-02] Étant donné : Effectif mensuel d'au moins 11 depuis 12 mois consécutifs — Quand : JOB-22 — Alors : Obligations du seuil de 11 activées ; EM-40 envoyé
- **CA-255** : [F-153] Étant donné : Premier tour fixé au 15/03/2027 — Quand : Génération du calendrier — Alors : Rétroplanning légal avec les dates d'information et de dépôt des listes
- **CA-256** : [F-154] Étant donné : Élu CSE connecté — Quand : Ouverture de E-60 — Alors : Documents du CSE visibles ; aucune donnée individuelle de salaire
- **CA-257** : [F-155] Étant donné : Fiche santé au travail de CELANEO TECH modifiée — Quand : Enregistrement — Alors : Espace des salariés de CELANEO TECH mis à jour ; celui des salariés de GROUPE CELANEO inchangé
- **CA-258** : [F-167, RG-REL-02] Étant donné : Relevé de 18 jours à 500 € HT — Quand : Verrouillage — Alors : Bon à facturer de 9 000 € HT généré, EM-46 envoyé avec la mention « Document non fiscal — ceci n'est pas une facture » ; aucune facture créée par Pulsar
- **CA-259** : [F-168, RG-PAIE-01/02] Étant donné : Octobre : 2 primes salariés, 1 prime commerciale validée, 6 h d'astreinte, 1 note de frais validée — Quand : Récapitulatif sur E-36 le 25 — Alors : Un seul récapitulatif avec les 5 éléments ; après saisie manuelle dans PayFit, statut « Saisie PayFit » ; après la clôture, JOB-10 les passe « Versé » ou « Constaté »
- **CA-260** : [RG-PAIE-02] Étant donné : Prime commerciale exportée absente du bulletin — Quand : JOB-10 — Alors : Anomalie RG-PRI-04 et tâche ADV ; la prime reste « Saisie PayFit »
- **CA-261** : [F-169, RG-CTR-10] Étant donné : Mission se terminant le 31/03/2027 — Quand : JOB-03 le 31/12/2026 (J-90) — Alors : EM-26 au commercial, au BU, à l'ADV et au Delivery
- **CA-262** : [F-169, RG-CTR-10] Étant donné : Commercial : « Non renouvelé » ; BU : « Renouvelé » — Quand : Enregistrement des deux décisions — Alors : Décision retenue « Renouvelé » (BU prioritaire) ; tâche ADV de création d'avenant
- **CA-263** : [—] Étant donné : Supprimé (décision du 30/10/2026 : pas de validation client) — Quand : — — Alors : —
- **CA-264** : [F-171, RG-QUA-01] Étant donné : Incident ouvert le 01/10, non clos — Quand : JOB-40 le 01/11 — Alors : Statut « Escaladé », EM-48 aux Administrateurs
- **CA-265** : [F-172, RG-CONF-17] Étant donné : Questionnaire : le client fixe les horaires et encadre le consultant — Quand : Tentative d'activation — Alors : Activation bloquée, alerte aux Administrateurs, décision écrite d'un Administrateur exigée
- **CA-266** : [F-173, RG-CONF-18] Étant donné : Freelance déclarant 70 % de son CA avec nous — Quand : JOB-41 — Alors : Alerte au commercial et à l'Administrateur
- **CA-267** : [F-174, RG-EFF-04] Étant donné : Nouveau salarié importé de PayFit — Quand : JOB-02 — Alors : Ligne ajoutée au registre unique du personnel (E-99)
- **CA-268** : [F-175, RG-EFF-05] Étant donné : Mission à Bruxelles sans formulaire A1 — Quand : Activation du contrat de mission — Alors : Refus « formulaire A1 manquant »
- **CA-269** : [F-176, RG-COUT-12] Étant donné : Salaire augmenté de 300 € par mois, TJM inchangé ; marge de 22 % à 18 % (seuil 20 %) — Quand : JOB-41 — Alors : Alerte « effet ciseau » au commercial, au BU et à l'Administrateur
- **CA-270** : [F-177, RG-SEC-05] Étant donné : Avant-vente contributeur d'une affaire — Quand : Ouverture de E-14 — Alors : Affaire visible et modifiable ; aucun TJM, marge ni prime affiché
- **CA-271** : [RG-SEC-03] Étant donné : Super administrateur, CRA verrouillé — Quand : Correction directe avec code TOTP et motif — Alors : Version n+1 créée, pré-facture recalculée, action journalisée
- **CA-273** : [RG-SEC-04] Étant donné : Ressource sans manager opérationnel, BU avec un Business Unit Manager ESN — Quand : Note de frais du consultant au-delà du plafond, puis note du Business Unit Manager ESN lui-même — Alors : Tâche de validation proposée au Business Unit Manager ESN (une seule validation, jamais par l'auteur) ; la note du BU est validée automatiquement (RG-NDF-04)
- **CA-274** : [RG-CRA-07] Étant donné : CRA soumis sans écart PayFit, plafond respecté, dossier complet — Quand : Soumission — Alors : Statut « Contrôlé ADV » automatique ; absent de la liste des CRA en anomalie
- **CA-275** : [RG-TR-03] Étant donné : CRA d'octobre verrouillé avec 1 le 14/10 ; absence du 14/10 saisie dans PayFit le 05/11 ; titre déjà attribué — Quand : Correction du CRA (14/10 à 0) — Alors : Avertissement à l'ADV, ligne « à corriger » avec compensation −1, intégrée à la commande exportée le 25/11 ; ligne passée « OK traité » automatiquement
- **CA-276** : [RG-CTR-11] Étant donné : Date limite de dénonciation à J-30 — Quand : JOB-03 — Alors : EM-27 au commercial, à l'ADV et au Delivery ; tâche rouge sur « Ma journée » de l'ADV et du Delivery jusqu'à la décision
- **CA-277** : [RG-CRM-06] Étant donné : Affaire dont le meilleur positionnement est « Entretien client » — Quand : Passage du positionnement à « Retenu » — Alors : Affaire passée à « Accord oral », probabilité de la table unique appliquée ; les affaires signées sont exclues du pipeline pondéré
- **CA-278** : [RG-DOC-06] Étant donné : Attestation URSSAF d'un fournisseur expirant dans 45 jours — Quand : JOB-01 puis JOB-39 — Alors : Aucun EM-11 pour cette pièce ; EM-41 envoyé à J-30 uniquement
- **CA-279** : [RG-COUT-05] Étant donné : Mois : 20 jours × 600 € facturés, 300 € de frais refacturés — Quand : Calcul du CA et de la marge — Alors : CA régie 12 000 € ; frais refacturés 300 € affichés à part, hors CA et hors marge
- **CA-280** : [RG-AST-02] Étant donné : Demande d'astreinte à valider — Quand : Tentative de validation par un manager opérationnel — Alors : Action impossible ; seule l'ADV (ou le Super administrateur) valide ; EM-09 part au consultant, le manager opérationnel en copie
- **CA-281** : [RG-VAR-13] Étant donné : RDV SDR sur une société déjà cliente — Quand : Qualification — Alors : RDV « non éligible » à la prime
- **CA-282** : [RG-CONF-02] Étant donné : Contrat fournisseur « au réel » sans plafond — Quand : Activation — Alors : Pièces de vigilance demandées (contrat considéré au-dessus de 5 000 € HT) ; activation possible, avertissement avant virement tant qu'elles manquent
- **CA-283** : [F-050] Étant donné : Prime de cooptation paramétrée à 1 000 € brut, due après 6 mois de présence du coopté embauché le 01/03 — Quand : 01/09, coopté toujours présent — Alors : Prime due au coopteur, ajoutée aux éléments variables de paie du mois (RG-PAIE-01)
- **CA-284** : [F-101] Étant donné : Commercial porteur de 2 missions : marges du mois 3 000 € et 1 000 € — Quand : Vue marge « par commercial » — Alors : Total 4 000 € avec le détail par mission ; aucune mission hors de son périmètre visible
- **CA-285** : [F-104, RG-VAR-07] Étant donné : Commercial entré le 15/03, plafond annuel 15 000 € — Quand : Calcul du plafond de l'année d'entrée — Alors : Plafond = 15 000 × 10 / 12 = 12 500 € (mars compté)
- **CA-286** : [RG-DOC-07, RG-DOC-01] Étant donné : Kbis v03 en vigueur, émis le 01/08/2026 — Quand : L'ADV dépose le Kbis émis le 30/10/2026 — Alors : Nom 20261030_VIG_KBIS_EXP20270130_v04.pdf ; v04 en vigueur, v03 « remplacée » toujours téléchargeable ; la fenêtre de péremption disparaît ; l'envoi aux clients joint v04
- **CA-287** : [RG-DOC-07] Étant donné : Carte d'identité d'un salarié en v01, nouvelle carte déposée puis refusée par l'ADV (illisible) — Quand : Consultation de l'historique — Alors : v01 reste en vigueur ; v02 visible au statut « refusée » avec le motif ; aucune suppression possible, y compris par l'API (409)
- **CA-288** : [RG-DOC-08] Étant donné : Titre de séjour avec 3 versions — Quand : Ouverture de la fiche ressource (E-27, onglet Documents) par l'ADV, puis par un commercial — Alors : ADV : version en vigueur + « Historique (3) » ; commercial : voyant et date d'expiration seulement, pas d'historique (droits du document)
- **CA-289** : [RG-CRA-08] Étant donné : CRA d'octobre verrouillé à 18 jours ; le salarié signale le 10/11 deux jours oubliés — Quand : Correction directe par l'ADV sur E-31 (motif saisi) — Alors : Version 2 verrouillée à 20 jours, version 1 consultable ; aucune demande de correction du salarié nécessaire
- **CA-290** : [RG-RECT-01] Étant donné : Même cas ; paie d'octobre clôturée, facture d'octobre déjà créée dans Pennylane — Quand : Verrouillage de la version 2 — Alors : Pré-facture de novembre avec la ligne « Rattrapage octobre : +2 jours » ; rectificatif paie « À faire » en bandeau sur E-02 et E-31 et sur E-100
- **CA-291** : [RG-RECT-01] Étant donné : Rectificatif paie « À faire » — Quand : L'ADV saisit la régularisation dans PayFit puis clique « Rectificatif fait » — Alors : Statut « Fait » (date et auteur enregistrés), bandeau retiré, plus de rappel EM-51
- **CA-292** : [RG-RECT-01, RG-REL-01] Étant donné : Relevé freelance de septembre verrouillé, corrigé à −1 jour par l'ADV — Quand : Verrouillage de la correction — Alors : Bon à facturer d'octobre avec la ligne « Rattrapage septembre : −1 jour »
- **CA-293** : [RG-VAR-15] Étant donné : Plan A valide du 01/01/2026 au 30/06/2026 (5 %), plan B à partir du 01/07/2026 (7 %) — Quand : Factures émises le 15/06/2026 et le 15/07/2026, entièrement payées — Alors : Première commissionnée selon le plan A, seconde selon le plan B ; le relevé de variable indique le plan et la version de chaque ligne
- **CA-294** : [RG-VAR-15, RG-VAR-04] Étant donné : Prime à la signature prévue aux deux plans — Quand : Affaire signée le 28/06/2026, première facture émise le 15/07/2026 — Alors : Prime à la signature selon le plan A, acquise le 28/06 ; commissions de mission selon le plan B, acquises au paiement complet de chaque facture
- **CA-295** : [RG-VAR-16] Étant donné : Mission attribuée à un commercial A, réaffectée au commercial B à partir du 01/09/2026 — Quand : Factures émises le 31/08 et le 30/09 ; prolongation signée en octobre — Alors : 31/08 → A ; 30/09 → B ; la prolongation reste au commercial en charge (B)
- **CA-296** : [RG-BU-01] Étant donné : Commercial rattaché à la BU Paris jusqu'au 30/06, à la BU Lyon à partir du 01/07 — Quand : Contrats signés le 15/06 et le 15/07 — Alors : Premier contrat BU Paris, second BU Lyon ; le consultant du premier contrat, en intercontrat en septembre, reste BU Paris (dernier contrat)
- **CA-297** : [RG-CTR-12] Étant donné : Mission active à 600 € HT par jour — Quand : Le commercial crée un avenant de TJM à 650 € au 01/12 — Alors : Avenant « Prévu », tâche ADV et EM-53 ; pré-factures à 600 € tant que l'avenant n'est pas signé, à 650 € à partir du 01/12 une fois signé
- **CA-298** : [RG-SEC-06] Étant donné : Administrateur connecté — Quand : Tentative d'attribuer le rôle Super administrateur à lui-même ou à un autre compte — Alors : Rôle absent de la liste ; appel API refusé (403) et journalisé
- **CA-299** : [RG-SEC-06] Étant donné : Compte admin-pulsar@celaneo.com — Quand : Tentative de suppression, de désactivation ou de retrait du rôle par un Super administrateur — Alors : Refusée : « Compte primaire non supprimable »
- **CA-300** : [RG-SEC-06] Étant donné : Compte existant avec un numéro de téléphone donné — Quand : Création d'un second compte avec le même téléphone et un autre email, puis d'un troisième avec un email existant — Alors : Second compte créé ; troisième refusé (email déjà utilisé)
- **CA-301** : [RG-ALC-01] Étant donné : Dossier d'alerte de charge ouvert le 02/11 — Quand : Aucun entretien planifié au 09/11 (JOB-43) — Alors : EM-52 au manager opérationnel, copie ADV ; dossier invisible pour le commercial et le BU
- **CA-302** : [RG-RH-01] Étant donné : Fin de période d'essai d'un consultant le 15/12 — Quand : Connexion de son manager le 01/12 — Alors : Échéance visible sur son accueil et sur E-103, en lecture ; seuls l'ADV et le Delivery peuvent la traiter
- **CA-303** : [RG-NDF-04] Étant donné : Note de frais d'un Responsable de BU — Quand : Soumission — Alors : Validée automatiquement (mode « automatique » tracé)
- **CA-304** : [RG-NDF-04] Étant donné : Note de frais saisie par un compte ADV — Quand : Tentative de validation par ce même compte — Alors : Action impossible (jamais l'auteur) ; un autre valideur doit la traiter
- **CA-305** : [RG-NDF-04] Étant donné : Note d'un salarié avec une ligne au-delà du plafond — Quand : Validation par son commercial — Alors : Une seule validation suffit ; le dépassement et le justificatif sont affichés au valideur
- **CA-306** : [RG-CONF-03] Étant donné : Attestation URSSAF d'un freelance expirée le 01/11 — Quand : Relevé de novembre, pré-facture client, puis fichier SEPA du 05/12 — Alors : Relevé et pré-facture traités normalement ; facture fournisseur marquée « Ne pas faire le virement » et exclue du fichier SEPA
- **CA-307** : [RG-SEC-02] Étant donné : Directeur du développement connecté — Quand : Ouverture de la fiche d'un salarié de l'équipe forfait — Alors : Salaire et coût absents de la réponse API
- **CA-308** : [F-182, RG-CRM-06] Étant donné : Affaires ouvertes : 10 000 € à 50 % et 20 000 € à 25 % — Quand : Affichage du forecast (E-104) — Alors : Pipeline pondéré = 10 000 €
- **CA-309** : [F-183] Étant donné : BU Paris : plan de recrutement de 2 développeurs Java au 31/03 — Quand : Un candidat retenu sur un besoin lié — Alors : Plan à 1 sur 2, statut « En cours »
- **CA-310** : [F-184] Étant donné : Administrateur sur E-102 — Quand : Ouverture de l'écran — Alors : Matrice des droits affichée ; rôle Super administrateur non attribuable
- **CA-312** : [F-186, RG-SEC-07] Étant donné : Candidat sans contact depuis 24 mois — Quand : Purge automatique — Alors : Candidat anonymisé, CV supprimés, trace de la purge conservée
- **CA-313** : [F-186, RG-SEC-07] Étant donné : Demande d'effacement d'un candidat reçue le 03/11 — Quand : Enregistrement par le Delivery — Alors : Échéance de réponse au 03/12 ; effacement tracé
- **CA-314** : [RG-AST-02] Étant donné : Astreinte demandée par le commercial pour un consultant — Quand : Validation par l'ADV — Alors : EM-09 envoyé au consultant, demandeur et manager opérationnel en copie
- **CA-315** : [JOB-42] Étant donné : Rectificatif paie « À faire » depuis le 05/11 — Quand : JOB-42 le 06/11 — Alors : EM-51 à l'ADV listant le rectificatif
- **CA-316** : [RG-REL-01] Étant donné : Relevé freelance de 18 jours avec deux lignes de frais, dont une sans justificatif — Quand : Soumission — Alors : Refusée tant que le justificatif manque ; après dépôt, frais reportés sur le bon à facturer
- **CA-317** : [RG-TR-03] Étant donné : Salarié sortant le 15/11 avec 3 titres-restaurant en excès — Quand : Traitement du départ — Alors : Avertissement sur la fiche « 3 titres à régulariser au solde de tout compte » ; aucune compensation sur une commande
- **CA-318** : [Responsive] Étant donné : Commercial ou Responsable de BU sur téléphone — Quand : Ouverture de Pulsar — Alors : Barre du bas : Ma journée, Pipeline, RDV, Ma variable, « Plus »
- **CA-319** : [RG-CTR-10] Étant donné : Mission arrivant à échéance, un autre consultant reprend — Quand : Décision « Remplacé » — Alors : Tâche Delivery de positionnement et nouveau contrat ; la mission reste attribuée au commercial en charge
- **CA-320** : [RG-VAR-04] Étant donné : Prime à la signature de 300 € et commission de mission — Quand : Signature le 10/10 ; facture du 31/10 payée à 50 % le 30/11 — Alors : Prime à la signature acquise le 10/10 ; commission théorique jusqu'au paiement complet
- **CA-321** : [RG-VAR-14] Étant donné : Mission à 12 % de marge, marge minimum par mission du plan : 15 % — Quand : Facture payée — Alors : Aucune commission sur cette mission ; les autres missions du commercial ne sont pas affectées
- **CA-322** : [RG-PAIE-01] Étant donné : Octobre 2026 — Quand : Récapitulatif le 25/10 ; élément validé le 28/10 ; élément validé le 02/11 — Alors : Récapitulatif prêt le 25/10 (JOB-11) ; l'élément du 28/10 s'y ajoute ; clôture le 31/10 ; l'élément du 02/11 passe en novembre
- **CA-323** : [RG-ACT-05, RG-CRA-07] Étant donné : Plafond au niveau « Attention » sur un CRA sans autre anomalie — Quand : Soumission — Alors : CRA passé « Contrôlé ADV » automatiquement (pas une anomalie) ; pré-facture non bloquée
- **CA-324** : [RG-VAR-13] Étant donné : RDV SDR tenu le 05/11 — Quand : Validation « qualifié » par le Responsable de BU le 07/11 — Alors : RDV éligible (validation par le DD ou le BU)
- **UC-02** : Perte du téléphone : - Acteurs : utilisateur, Super administrateur. Déclencheur : l'utilisateur clique « Je n'ai plus accès à mon application ». - Scénario : 1. Saisie d'un code de secours → accès et invitation à réactiver le TOTP. 2. Sans code de secours : demande envoyée aux Super administrateurs. 3. Le Super administrateur vérifie l'identité (appel à un numéro déjà connu), clique « Réinitialiser la double authentification » avec motif. 4. L'utilisateur reçoit une invitation et refait UC-01 étapes 3 à 5. - Résultat : réinitialisation journalisée, email de sécurité à l'utilisateur. Réf. : F-002, E-91.
- **UC-05** : Message au service administratif : - Acteurs : salarié, ADV. Scénario : 1. E-75 « Nouveau message » : catégorie (paie, absence, attestation, document, matériel, autre), objet, texte, pièce jointe facultative. 2. Envoi : statut Nouveau, EM-20 à l'ADV, badge sur E-76. 3. L'ADV ouvre (→ En cours), répond dans le fil (EM-21 au salarié), clôture (→ Traité). 4. Une réponse du salarié après clôture rouvre le message. - Règle : délai cible de première réponse 2 jours ouvrés (param.) ; au-delà, alerte à l'Administrateur (JOB-20). Réf. : F-142.
- **UC-06** : Renouvellement d'une pièce qui expire : - Acteurs : système, salarié (ou fournisseur), ADV. Déclencheur : JOB-01 détecte une pièce dans sa fenêtre d'alerte. - Scénario : 1. JOB-01 envoie chaque jour EM-10 (récapitulatif de toutes les pièces concernées, lien direct). 2. Le salarié dépose la nouvelle pièce et ses dates. 3. L'ADV valide. 4. Les envois s'arrêtent ; si la pièce expirée bloquait le CRA, le blocage se lève. - Exceptions : date d'expiration dépassée sans nouvelle pièce → statut Expirée, blocage CRA (RG-CRA-01) ; l'ADV peut accorder une dérogation datée (60 jours maximum). Réf. : F-146, RG-DOC-03/04, JOB-01, EM-10.
- **UC-07** : Renouvellement d'un titre de séjour : - Acteurs : salarié étranger, ADV, manager opérationnel, Administrateurs. Déclencheur : JOB-17 à J-150. - Scénario : 1. EM-12 au salarié et à l'ADV avec la liste des pièces et l'attestation employeur générée. 2. À J-120, rappel d'ouverture de la période de dépôt. 3. Le salarié déclare « dossier déposé » avec preuve. 4. Il dépose le récépissé ou l'attestation de prolongation (dates saisies). 5. Il dépose le nouveau titre ; l'ADV valide ; voyant vert. - Exceptions : non déposé à J-60 → alerte rouge au manager opérationnel et aux Administrateurs ; J0 sans document valide → RG-ETR-03 (blocage du positionnement et de la prolongation, procédure RH proposée). Réf. : F-048, RG-ETR-01..04, E-57, JOB-17, EM-12.
- **UC-08** : Départ d'un salarié : - Acteurs : ADV, système. Déclencheur : date de sortie lue dans PayFit (JOB-02) ou saisie. - Scénario : 1. Check-list de départ créée (matériel, accès client, documents de fin, primes à solder). 2. Mission en cours : alerte au commercial et à la Delivery (remplacement). 3. Plafond de variable proraté si commercial (RG-VAR-07, RG-VAR-12). 4. Compte désactivé à 23 h 59 le jour de sortie ; les documents signés restent téléchargeables 30 jours via un lien envoyé. 5. Matériel non restitué à J+1 → alerte (RG-MAT-01). 6. Titres-restaurant en excès : avertissement sur la fiche « à régulariser au solde de tout compte » (RG-TR-03). 7. CRA du dernier mois : rappels à J-5 et J-1 avant la date de sortie (RG-CRA-03) ; échéances RH en cours clôturées. - Réf. : F-047, F-046, EM-34.
- **UC-09** : De l'affaire signée au contrat actif : - Acteurs : commercial, ADV, système. Déclencheur : affaire passée à « Signée ». - Scénario : 1. L'outil crée un contrat de mission en brouillon pré-rempli depuis l'affaire (client, ressource, TJM, dates, commercial, attribution) et le rattache au contrat cadre du client s'il existe. 2. Tâche et notification à l'ADV. 3. L'ADV complète E-22 (onglets : général, prix et plafond, facturation, clauses, tiers, documents). 4. Freelance : l'ADV crée le contrat fournisseur (et portage) depuis le même écran. 5. L'ADV envoie en signature ou téléverse le PDF signé. 6. Bouton « Activer » : contrôles RG-CTR-03 affichés en liste (vert / rouge). 7. Tout vert : statut Actif, CRA du mois ouvert pour la ressource, marge prévisionnelle calculée, ordre de mission généré. - Exceptions : un contrôle rouge bloque l'activation, avec lien vers l'action corrective ; marge sous la marge minimum par mission du plan 
- **UC-10** : Avenant de prolongation avec hausse de TJM : - Acteurs : commercial, ADV. Déclencheur : alerte fin de mission J-60 (JOB-03, EM-26) ou demande client. - Scénario : 1. Le commercial ou le BU enregistre la décision « renouvelé » (UC-42, RG-CTR-10) sur la mission (nouvelle date de fin, nouveau TJM). 2. L'ADV crée l'avenant (E-23) : type prolongation + changement de TJM, date d'effet, statut Prévu. 3. Si freelance, l'outil propose l'avenant fournisseur miroir (dates identiques, tarif d'achat à saisir). 4. Envoi, signature, statut Signé. 5. Recalcul de la version consolidée, de la trésorerie, de la marge prévisionnelle et de la variable potentielle. - Exceptions : date d'effet passée de plus de 30 jours → confirmation explicite et tâche ADV de correction des factures déjà établies dans Pennylane (avoir + nouvelle facture) ; titre de séjour expirant avant la nouvelle fin → RG-ETR-04. Réf. : F-023, RG-CTR-01, RG-CTR-12, E-23 ; un avenant d
- **UC-11** : Tacite reconduction : - Déclencheur : JOB-03, 30 jours avant la date limite de dénonciation. Scénario : 1. EM-27 au commercial, à l'ADV et au Delivery, l'ADV décide (RG-CTR-11), avec deux boutons « Laisser reconduire » / « Dénoncer ». 2. « Dénoncer » : courrier de dénonciation généré, date de fin confirmée. 3. Sans action à la date limite : JOB-03 crée la période suivante (RG-CTR-04) et l'inscrit au fil de vie. - Réf. : RG-CTR-04, EM-27.
- **UC-12** : Plafond de jours : congés imposés ou avenant : - Acteurs : système, ADV, commercial, Responsable de BU, consultant. Déclencheur : JOB-06 calcule un excédent > 0. - Scénario : 1. Alerte « Attention » puis « Action requise » (RG-ACT-04) à l'ADV, au commercial et au BU (EM-08). 2. Le commercial ou le BU arbitre sur E-21 (la décision du BU prévaut) : « Demander un avenant » (tâche ADV) ou « Imposer N jours de congés ». 3. Congés : EM-07 pré-rédigé au consultant (N jours, période recommandée), modifiable avant envoi. 4. Les congés posés dans PayFit réduisent l'excédent à la synchronisation suivante ; à 0, l'alerte se résout seule. - Exceptions : plafond atteint → jours suivants marqués non facturables, exclus de la pré-facture sans la bloquer, perte affichée (RG-ACT-05). Réf. : F-031, JOB-06, EM-07/08.
- **UC-13** : Freelance via société de portage : - Scénario : 1. L'ADV crée (ou sélectionne) la société de portage (compte fournisseur) et le freelance (ressource). 2. Contrat fournisseur de type portage : tarif d'achat, frais de gestion, conditions de règlement, « payé quand payé ». 3. Pièces de vigilance de la société de portage (une pièce expirée déclenche seulement l'avertissement avant virement, RG-CONF-03). 4. Lien au contrat de mission ; contrôle de période (RG-CTR-03). 5. Chaque mois : relevé d'activité du freelance (portail E-81 ou ADV, RG-REL-01), bon à facturer envoyé au verrouillage (RG-REL-02), facture du portage rapprochée (RG-COUT-08) : voir UC-40. - Réf. : F-026, F-043, F-083, F-156, F-167.
- **UC-14** : Saisie et soumission du CRA mensuel : - Acteurs : salarié productif régie, ADV. Déclencheur : premier rappel EM-03 (J-7) ou accès spontané. Préconditions : contrat actif ou intercontrat, dossier complet. - Scénario : 1. E-30 s'ouvre sur le mois en cours : calendrier pré-rempli (week-ends, fériés grisés ; absences PayFit en lecture seule ; mission par défaut). 2. Bouton « Tout le mois sur ma mission » remplit 1 sur chaque jour ouvré libre. 3. Le salarié ajuste les exceptions (clic sur un jour : 1, 0,5 matin, 0,5 après-midi, 0 ; activité ; lieu). 4. Compteurs en direct : jours travaillés, demi-journées, absences, jours ouvrés. 5. Section astreintes : seules les astreintes validées du mois sont proposées. 6. Questions de suivi de charge (forfait jours). 7. Case d'attestation. 8. « Soumettre mon CRA » : récapitulatif, confirmation, horodatage. 9. Statut Soumis, rappels arrêtés, notification ADV. - Suite : 10. Sans anomalie, le C
- **UC-15** : CRA bloqué par un dossier incomplet : - Scénario : 1. Sur E-30, bandeau rouge « Vous ne pouvez pas soumettre votre CRA : votre titre de séjour a expiré le 15/03/2028 » (une ligne par pièce). 2. Bouton « Mettre à jour » ouvrant le dépôt de la pièce. 3. Le salarié peut continuer à remplir et enregistrer son brouillon. 4. Validation ADV de la pièce → bouton de soumission actif. - Variante : l'ADV accorde une dérogation (date de fin, motif) depuis E-31 ; le bandeau devient orange « Soumission autorisée jusqu'au … ». Réf. : F-061, RG-CRA-01, RG-DOC-04.
- **UC-16** : Saisie du CRA pour le compte d'un salarié : - Scénario : 1. Sur E-31, l'ADV sélectionne le salarié, « Saisir pour son compte ». 2. Motif obligatoire (liste : absence prolongée, oubli, départ, autre + texte). 3. Saisie identique à E-30 avec bandeau « Saisie par Isabelle pour le compte de … ». 4. Soumission sans attestation ; statut Contrôlé ADV. 5. EM-06 au salarié ; tâche « confirmer l'attestation » dans son espace. Réf. : F-063, RG-CRA-04.
- **UC-17** : Correction d'un CRA verrouillé : - Scénario : 1. Le salarié (E-30, mois passé) ou l'ADV clique « Demander une correction », motif obligatoire. 2. L'ADV accepte : la version n+1 s'ouvre en brouillon. 3. Nouvelle soumission puis validation. 4. Rectificatifs (RG-RECT-01) : ligne « Rattrapage {mois} : ±N jours » sur la pré-facture du mois suivant (pas d'avoir) ; rectificatifs paie et titres-restaurant « à faire » en bandeau jusqu'à « Rectificatif fait » ; recalcul de la marge et des primes. L'ADV peut aussi corriger directement le CRA verrouillé, sans demande (RG-CRA-08) ; le Super administrateur aussi (RG-SEC-03). Une contestation du client est traitée par téléphone par l'ADV (voir UC-43). Réf. : RG-CRA-02.
- **UC-18** : Astreinte : demande puis déclaration : - Scénario : 1. Le salarié ou le commercial ouvre E-32 « Demander une astreinte » : mission, dates, plages, heures prévues, motif, refacturable. 2. Contrôle du délai (RG-AST-02). 3. Validation par l'ADV, décideur unique. 4. EM-09 au consultant avec la programmation, demandeur et manager opérationnel en copie. 5. Au CRA, le salarié déclare heures d'astreinte et d'intervention dans l'enveloppe. 6. Les heures réalisées entrent dans l'export des éléments variables de paie (RG-PAIE-01) ; la majoration client s'ajoute à la pré-facture. - Exception : déclaration au-delà de l'enveloppe ou sans astreinte validée → ligne en file « hors autorisation », décision écrite de l'ADV (acceptée → payée et facturée ; rejetée → motif au salarié). Réf. : F-066, RG-AST-01..03.
- **UC-19** : Note de frais : - Scénario : 1. E-33 : « Ajouter une dépense » (photo du justificatif, date, catégorie, montant TTC, TVA, mission pré-remplie, refacturable proposé). 2. « Soumettre la note du mois ». 3. Contrôles (plafonds, doublons, jour d'absence). 4. Validation unique sur E-34 par un utilisateur de rôle autre que Salarié, jamais l'auteur (ADV, manager, commercial, BU…) ; dépassement de plafond signalé au valideur avec le justificatif ; notes des BU, DD, AD et SA validées automatiquement (RG-NDF-04). 5. EM-33. 6. Remboursement via paie (export RG-PAIE-01) ou virement ; statut Remboursée. 7. Refacturables ajoutés à la pré-facture suivante en lignes « frais refacturés », hors CA. Repas un jour de titre-restaurant : avertissement, puis titre du jour retiré (RG-CONF-05). Réf. : F-045, RG-NDF-01..04.
- **UC-20** : Contrôle mensuel des titres-restaurant : - Déclencheur : JOB-10 après clôture de la paie, ou correction d'un CRA déjà verrouillé. Scénario : 1. Calcul des titres attendus (RG-TR-01/02) et lecture des titres du bulletin. 2. E-35 liste les écarts, triés par valeur absolue décroissante, avec la compensation à appliquer et un avertissement à l'ADV. 3. L'ADV traite les lignes, en lot ou une par une : « OK traité » ou « Écart justifié » (motif et pièce). 4. Le 25 (JOB-21), la commande Edenred suivante intègre les compensations détectées depuis la commande précédente (mois N+1 de la détection) ; les lignes passent « OK traité » automatiquement. Exemple : journée cochée travaillée le 14/10 alors que le salarié était absent, constatée en novembre : avertissement, un titre retiré sur la commande exportée le 25/11. Réf. : F-067/068.
- **UC-21** : Primes salariés du mois : - Déclencheur : JOB-11, le 25 du mois (param.), la clôture de paie ayant lieu le dernier jour du mois. Scénario : 1. Calcul des primes dues de la période (RG-PRI-01..03). 2. EM-18 à l'ADV, E-36 listant chaque prime avec son explication (« intercontrat du 03/10 au 21/10 : prorata 44/64 »). 3. L'ADV valide en lot (ajustement possible avec motif). 4. Les primes validées entrent dans le récapitulatif unique des éléments variables de paie (UC-41, RG-PAIE-01). 5. Après clôture, JOB-10 compare au bulletin (RG-PRI-04). Réf. : F-044, F-168.
- **UC-22** : Préparation de la facturation client (pré-factures) : - Acteurs : ADV, système. Déclencheur : verrouillage d'un CRA (événement), et JOB-08 chaque jour à 7 h (balayage et récapitulatif). Préconditions : CRA verrouillé ; les CRA non encore verrouillés sont listés sur le récapitulatif. - Scénario : 1. Au verrouillage de chaque CRA, Pulsar génère la pré-facture du contrat et du mois (RG-FAC-01) ; JOB-08 rattrape chaque matin les CRA verrouillés sans pré-facture et envoie le récapitulatif EM-17. 2. E-40 affiche : pré-factures prêtes, bloquées (motif), CRA manquants, jours produits non facturés. 3. L'ADV consulte chaque pré-facture (écran, PDF ou export), y compris les lignes de rattrapage et les frais refacturés en lignes séparées, hors CA. 4. Elle crée la facture à la main dans Pennylane, qui la numérote. 5. Pulsar lit les factures Pennylane et les rapproche des pré-factures : « Facture créée dans Pennylane » si montants et jours concordent, « 
- **UC-23** : Relance d'une facture impayée : - Déclencheur : JOB-09 (quotidien). Scénario : 1. Pour chaque facture non soldée, calcul du retard depuis l'échéance (RG-FAC-04). 2. Envoi de EM-15 au niveau atteint (J-3, J+7, J+15, J+30 avec copie commercial) au contact facturation. 3. J+45 : EM-16 préparée, envoi après validation ADV. 4. Les primes liées restent « théoriques » avec le motif « facture en retard de N jours ». 5. Paiement partiel : relance sur le solde, aucune prime acquise ; paiement total : arrêt des relances et commissions de mission acquises (RG-VAR-04, RG-VAR-05). - Variante : l'ADV suspend les relances d'un client (motif, date de fin) ou enregistre une promesse de paiement (date promise, relances suspendues jusqu'à cette date) ; le commercial voit les relances et les promesses de ses clients. Réf. : F-082, RG-FAC-03/04, EM-15/16.
- **UC-24** : Paiement des freelances par lot : - Scénario : 1. E-42 liste les factures payables (relevé d'activité verrouillé, facture du freelance rapprochée du bon à facturer, vigilance à jour (sinon avertissement « Ne pas faire le virement » et ligne exclue du fichier SEPA), client soldé si « payé quand payé »). 2. L'Administrateur sélectionne et valide (code TOTP redemandé). 3. Génération du fichier de virements SEPA. 4. Rapprochement bancaire (JOB-04) → statut Payée, EM-39 au freelance. - Exceptions : écart bon à facturer / facture > 0 → ligne bloquée avec écart affiché ; IBAN modifié depuis moins de 30 jours → signalé sur la ligne (RIB validé par l'ADV, sans contre-appel). Réf. : F-083, RG-FAC-07, RG-REL-02.
- **UC-25** : Clôture de paie : coûts réels et marges : - Déclencheur : JOB-10 détecte « paie clôturée » dans PayFit. Scénario : 1. Import de la comptabilité de paie du mois et des bulletins. 2. Remplacement des coûts prévisionnels par les réels (RG-COUT-01/02). 3. Recalcul des marges du mois et des primes théoriques. 4. Contrôles titres-restaurant (UC-20) et primes (RG-PRI-04). 5. Notification « marges du mois définitives » aux Administrateurs. - Exception : salarié absent de l'export comptable ou détail par salarié indisponible → alerte connecteur, coût prévisionnel conservé. Réf. : F-040, F-100, JOB-10.
- **UC-26** : Du RDV SDR à la prime versée : - Acteurs : SDR, Directeur du développement ou Responsable de BU, commercial, système, Administrateur. Scénario : 1. Le SDR crée un RDV dans Google Agenda ; JOB-14 l'importe dans E-15 et horodate la prise. 2. Le SDR remplit la fiche de qualification (6 critères) dans les 48 h. 3. Le RDV a lieu ; le compte rendu Read AI est rattaché (JOB-15). 4. Le Directeur du développement ou le Responsable de BU valide « qualifié » dans les 5 jours ouvrés (rappel EM-28 à J+3). 5. Le commercial crée l'affaire depuis le RDV (origine figée). 6. Affaire signée dans les 12 mois → UC-09. 7. 1re facture soldée → prime « acquise » (RG-VAR-08). 8. JOB-12 produit le relevé trimestriel (EM-19). 9. L'Administrateur valide ; la prime entre dans l'export des éléments variables de paie (ADV, RG-PAIE-01) ; JOB-10 constate le versement. - Exceptions : fiche saisie après 48 h, validation hors délai, société déjà cliente o
- **UC-27** : Variable du directeur du développement : - Scénario : 1. Chaque facture totalement réglée d'une affaire où il est attribué calcule la composante directe selon le taux de marge de l'affaire (RG-VAR-03/05). 2. Chaque facture totalement réglée d'une affaire de son équipe calcule la composante management (exclusion RG-VAR-10) en statut « théorique sous condition ». 3. Au 31/12, évaluation des conditions (croissance de la marge régie vs N-1, seuil de 300 k€ signés pour le forfait) ; acquises ou perdues. 4. « Ma variable » montre composante par composante, avec jauges des conditions. Réf. : RG-VAR-01..11, E-45.
- **UC-28** : Contestation d'un relevé de variable : - Scénario : 1. Sur E-45, le bénéficiaire clique « Contester » (ligne ou relevé), texte et pièce jointe, dans les 30 jours de la remise. 2. Fil ouvert, notification EM-49 au Directeur du développement et au Responsable de BU du bénéficiaire (contestations de leur équipe) et à l'Administrateur (contestations du Directeur du développement). 3. Réponse écrite sous 15 jours (rappel à J+10) par le Directeur du développement ou le BU, décision finale de l'Administrateur : acceptée (régularisation ajoutée au mois suivant) ou refusée (motif) ; EM-50 informe le bénéficiaire. Réf. : F-104.
- **UC-29** : Besoin client → candidat retenu : - Scénario : 1. Saisie du besoin (E-16), depuis un email ou un compte rendu Read AI pré-rempli ; horodatage de réception. 2. Matching (E-17) : candidats et consultants libérables classés, avec explication et marge estimée. 3. La Delivery qualifie et génère les dossiers de compétences. 4. Le commercial les envoie depuis l'affaire (envoi tracé, blocage de la double présentation RG-CRM-03). 5. Entretien client planifié (agenda) puis issue. 6. Retenu → simulation (UC-30) → contrat signé → UC-09. - Exception : aucun CV présenté après 48 h ouvrées → alerte rouge (JOB-25, EM-29). Réf. : F-126..128.
- **UC-30** : Simulation salaire, coût et marge : - Scénario : 1. E-53 depuis un positionnement ou de zéro. 2. Saisie du statut, de la rémunération (brut ou net souhaité), des primes, du TJM et des jours. 3. Calcul en direct : brut, net estimé, coût employeur mensuel et annuel (= brut × (1 + taux de charges) + prime de vacances Syntec × (1 + taux de charges) + part patronale des titres-restaurant + part patronale mutuelle + part patronale prévoyance, en lignes séparées), coût jour, marge et taux, TJM minimum pour 15 % et 20 %, commission estimée, comparaison salarié / freelance / portage. 4. Alertes : minimum Syntec, minimum du titre de séjour, marge sous la marge minimum par mission du plan de commission (RG-VAR-14). Pour un salarié opérationnel existant, le coût réel issu de la paie est proposé (RG-SEC-02). 5. « Enregistrer » rattache la simulation au positionnement ; elle devient le coût prévisionnel jusqu'à la première paie. Réf. : 
- **UC-31** : Envoi des documents réglementaires à un client : - Scénario : 1. Bouton « Envoyer les documents réglementaires » (barre du haut ou fiche client). 2. Fenêtre : liste avec date d'émission et badge de validité, cases à cocher, destinataires (contacts de la société suggérés), objet et message par défaut modifiables. 3. Un document périmé ou non conforme à l'exigence du client est en rouge, décoché par défaut, et demande une confirmation. 4. « Envoyer » : EM-14 avec pièces jointes, initiateur en copie et en adresse de réponse. 5. Envoi enregistré sur la fiche du client et dans le journal (RG-MAIL-01). Réf. : F-144, E-56.
- **UC-32** : Remplacement d'un document réglementaire périmé : - Déclencheur : connexion de l'ADV ou d'un Administrateur alors qu'un document a dépassé sa validité (RG-DOC-05). Scénario : 1. Fenêtre bloquante listant les documents périmés. 2. « Ajouter la nouvelle version » : fichier + date d'émission. 3. Nommage automatique, ancienne version archivée. 4. La fenêtre se ferme quand plus aucun document n'est périmé ; « Plus tard » la ferme jusqu'à la prochaine connexion. Réf. : F-144, JOB-23.
- **UC-33** : Franchissement du seuil de 11 salariés et élection du CSE : - Scénario : 1. JOB-22 constate 12 mois consécutifs à 11 ETP ou plus (RG-EFF-02). 2. Les obligations du seuil s'activent avec leurs tâches ; l'espace salarié affiche les nouvelles informations. 3. L'Administrateur fixe la date du premier tour ; le rétroplanning légal est généré. 4. Communications automatiques (EM-36) : information des salariés, invitation des syndicats. 5. Protocole, listes électorales générées depuis PayFit, candidatures en ligne avec contrôles. 6. Vote via le prestataire certifié ; résultats importés. 7. Procès-verbaux, publication des élus, statut « salarié protégé » posé. Réf. : F-152/153, RG-EFF-02.
- **UC-34** : Retrouver un email envoyé : - Scénario : 1. Administrateur : E-61, filtres (période, type, déclencheur, statut, société) et recherche plein texte. 2. Ouverture de l'aperçu exact, renvoi possible. 3. Sur une fiche salarié, client ou prospect : onglet « Emails » avec recherche et filtre de dates, selon les droits. Réf. : F-147, RG-MAIL-01.
- **UC-35** : Supprimé (validation d'un CRA par le client) : - Scénario : Supprimé (décision du 30/10/2026) : le client ne valide pas les CRA et n'accède pas à Pulsar ; une contestation est traitée par téléphone par l'ADV et une correction suit UC-17. Réf. : F-148.
- **UC-36** : Le partenaire SDR dépose un RDV : - Scénario : 1. Sur E-82, saisie d'une raison sociale ou d'un SIREN : réponse « libre », « déjà client », « en négociation » ou « déjà prospecté » (RG-CRM-04). 2. Libre : formulaire de RDV (fiche de qualification, type régie ou forfait, commercial cible, créneau). 3. Création dans l'agenda du commercial avec le brief, RDV visible dans E-15. 4. Suivi des statuts sans montant. 5. Relevé mensuel des RDV pour contrôler la facture du partenaire. Réf. : F-150.
- **UC-37** : Avertissement avant virement d'un freelance (vigilance) : - Acteurs : ADV, freelance ou société de portage, Administrateur. Déclencheur : JOB-39 à J-30 de l'expiration de l'attestation URSSAF. - Scénario : 1. EM-41 au fournisseur, tâche ADV. 2. Le fournisseur dépose la nouvelle attestation sur E-81. 3. L'ADV saisit le code de sécurité, le vérifie sur le site de l'URSSAF, enregistre le résultat et la preuve sur E-96. 4. Pièce validée : avertissement levé, facture réintégrée au fichier SEPA sur E-42 (UC-24). - Exceptions : attestation non authentique → refus, alerte aux Administrateurs, avertissement « Ne pas faire le virement » ; aucune pièce à J0 → avertissement « Ne pas faire le virement » et facture exclue du fichier SEPA ; la facturation, le relevé, l'activation et les avenants ne sont jamais bloqués (RG-CONF-03). Réf. : F-157, RG-CONF-02/03, JOB-39, EM-41.
- **UC-38** : État de clôture d'exercice : - Acteurs : système, Administrateur, ADV ; destinataire : expert-comptable. Déclencheur : JOB-37 le 3 du mois et le lendemain de la date de clôture de l'exercice. - Scénario : 1. Calcul en brouillon des quatre rubriques par société (RG-CONF-13). 2. EM-43. 3. L'Administrateur contrôle sur E-96, ligne à ligne, avec lien vers les CRA, relevés et primes. 4. Validation (code TOTP) : état figé, PDF horodaté et Excel envoyés à l'expert-comptable. - Exceptions : CRA de la période non validés → listés en tête, montants estimés signalés ; modification après figement → état rectificatif. Réf. : F-163, RG-CONF-13, JOB-37, EM-43.
- **UC-39** : Commission d'apport : des pièces au DAS2 : - Acteurs : ADV, Administrateur, apporteur. Déclencheur : création d'une commission tiers sur un contrat (E-24). - Scénario : 1. L'ADV joint le contrat d'apport, la preuve d'intervention et la déclaration d'absence de conflit d'intérêts. 2. Contrôles RG-CONF-10 (lien avec le client, taux). 3. Paiement à réception de la facture de l'apporteur rapprochée dans Pennylane. 4. Cumul annuel ; JOB-38 génère l'état DAS2 le 15 janvier (EM-44). - Exceptions : pièce manquante → commission inactive et paiement refusé ; bénéficiaire lié au client → refus définitif. Réf. : F-162, RG-CONF-10/11, JOB-38, EM-44.
- **UC-40** : Relevé d'activité et bon à facturer freelance : - Acteurs : freelance ou société de portage, ADV, système. Déclencheur : fin de mois (JOB-34 le 3, EM-45) ou saisie spontanée. - Scénario : 1. Le freelance déclare ses jours et ses frais avec justificatifs sur E-81 (lot 2) ou l'ADV les saisit sur E-31 à partir de son relevé (lot 1). 2. Contrôles : jours ≤ jours ouvrés, contrat fournisseur actif, vigilance (une pièce expirée n'empêche ni la saisie ni la validation, RG-CONF-03). 3. L'ADV valide. 4. Verrouillage : Pulsar génère le bon à facturer (RG-REL-02), envoyé par EM-46, et la pré-facture client correspondante (RG-FAC-01). 5. Le freelance établit sa propre facture et la dépose sur E-81 (ou l'envoie dans Pennylane). 6. Rapprochement avec le bon à facturer ; écart nul : facture payable (UC-24). - Exceptions : relevé refusé par l'ADV → retour en brouillon avec motif ; correction après verrouillage → rattrapage sur le bon à facturer suivan
- **UC-41** : Récapitulatif des éléments variables de paie : - Acteurs : ADV (Isabelle ou tout compte au profil ADV), système. Déclencheur : JOB-11, le 25 du mois (param.), la clôture de paie ayant lieu le dernier jour du mois. - Scénario : 1. E-36 regroupe les éléments du mois : primes salariés dues, primes commerciales validées, astreintes et interventions réalisées, remboursements de frais validés. 2. L'ADV traite les lignes en anomalie puis valide en lot. 3. L'ADV saisit les éléments à la main dans PayFit à partir du récapitulatif (export fichier disponible) et marque chaque lot « Saisie PayFit ». 4. Les éléments validés entre le 25 et la clôture s'ajoutent au récapitulatif. 5. Après clôture, JOB-10 constate chaque élément sur le bulletin (« Versé » ou « Constaté »). - Exceptions : élément validé après l'export → ajouté au mois suivant ; bulletin sans l'élément → anomalie RG-PRI-04, tâche ADV. Réf. : F-168, RG-PAIE-01/02, E-36, JOB-10, JOB-11.
- **UC-42** : Décision de renouvellement d'une mission : - Acteurs : commercial, Business Unit Manager ESN, ADV, Delivery. Déclencheur : EM-26 à J-90, J-60 et J-30 de la fin de mission (JOB-03). - Scénario : 1. Le commercial ou le BU ouvre la mission depuis l'email ou « Ma journée ». 2. Il choisit « Renouvelé » (nouvelle date de fin, TJM), « Non renouvelé » (motif), « Remplacé » (un autre consultant reprend la mission ; elle reste attribuée au commercial en charge, RG-VAR-16) ou « En discussion » (date de relance). 3. Le BU peut modifier la décision du commercial ; la sienne prime. 4. « Renouvelé » : tâche ADV de création d'avenant (UC-10) ; « Non renouvelé » : alerte au Delivery pour repositionner le consultant. - Exceptions : aucune décision à J-30 → alerte rouge au BU et aux Administrateurs ; titre de séjour expirant avant la nouvelle fin → RG-ETR-04. Réf. : F-169, RG-CTR-10, EM-26.
- **UC-43** : Correction après verrouillage et rectificatifs : - Acteurs : ADV, système. Déclencheur : erreur constatée sur un CRA ou un relevé déjà verrouillé (signalement du salarié, du client par téléphone, contrôle ADV). - Scénario : 1. Sur E-31, l'ADV ouvre le CRA verrouillé et clique « Corriger » (motif obligatoire, RG-CRA-08). 2. Elle modifie les jours ; la version n+1 est verrouillée, la version n reste consultable. 3. Pulsar calcule l'écart (ex. +2 jours en octobre). 4. La pré-facture de novembre porte la ligne « Rattrapage octobre : +2 jours » (RG-RECT-01). 5. Si la paie d'octobre est clôturée, un rectificatif paie et, le cas échéant, titres-restaurant passe « À faire » : bandeau sur E-02 et E-31, ligne sur E-100. 6. L'ADV saisit la régularisation à la main dans PayFit puis clique « Rectificatif fait » ; le bandeau disparaît. - Exceptions : rectificatif non traité → rappel quotidien EM-51 (JOB-42) ; contestation du client → traitée par tél
- **UC-44** : Dossier d'alerte de charge : - Acteurs : salarié, manager opérationnel, ADV. Déclencheur : réponse « non » au suivi de charge ou signalement (RG-CRA-06). - Scénario : 1. Pulsar crée le dossier (statut Ouvert) et l'attribue au manager opérationnel du salarié à la date de l'alerte ; EM-38 au manager. 2. Le manager planifie l'entretien sur E-106 (Entretien planifié). 3. Après l'entretien, il saisit les mesures décidées (Mesures décidées). 4. Il clôture le dossier (Clos). - Exceptions : aucun entretien planifié à J+7 → relance EM-52 (JOB-43), copie ADV. Contenu confidentiel (salarié, manager, ADV, Administrateurs). Réf. : F-180, RG-ALC-01, E-106.
- **UC-45** : Échéances RH vues par le manager : - Acteurs : manager opérationnel, ADV, Delivery. Déclencheur : JOB-27 calcule les échéances. - Scénario : 1. Le manager voit sur son accueil et sur E-103 les échéances de ses consultants (fin de période d'essai, entretiens annuels et professionnels, visites médicales), en lecture. 2. L'ADV traite chaque échéance (convocation, compte rendu, statut Traitée), le Delivery en suppléance. 3. Le manager est informé (EM-35) et peut ouvrir la fiche. - Exceptions : échéance dépassée non traitée → tâche rouge ADV (RG-CTR-11). Réf. : F-181, RG-RH-01, E-103.
- **UC-46** : Changement de BU d'un commercial et réaffectation d'une mission : - Acteurs : Administrateur ou Directeur du développement. Déclencheur : mobilité d'un commercial ou départ. - Scénario : 1. Sur E-101, l'utilisateur clôt le rattachement BU du commercial au 30/06 et en ouvre un nouveau au 01/07 (RG-BU-01). 2. Les contrats déjà signés gardent leur BU ; les nouveaux contrats portent la nouvelle BU. 3. Pour réaffecter une mission, il ouvre E-21, « Réaffecter », choisit le nouveau commercial et la date d'effet (RG-VAR-16). 4. Les factures émises à partir de cette date sont commissionnées au nouveau commercial ; une prolongation ultérieure reste au commercial en charge. - Réf. : F-179, RG-BU-01, RG-VAR-16, E-101, E-21.
- **UC-47** : Changement de plan de commission en cours d'année : - Acteurs : Directeur du développement, Administrateur, système. - Scénario : 1. Sur E-46, le plan A est valide du 01/01/2026 au 30/06/2026. 2. Le DD crée le plan B (nouvelle version) valide à partir du 01/07/2026, avec sa marge minimum par mission. 3. Une facture émise le 15/06/2026 est commissionnée selon le plan A, une facture émise le 15/07/2026 selon le plan B ; une prime à la signature suit le plan en vigueur à la date de signature (RG-VAR-15). 4. Le relevé de variable indique le plan et la version appliqués à chaque ligne. - Réf. : F-103, RG-VAR-14, RG-VAR-15, E-46.
- **UC-48** : Avenant de hausse de TJM par le commercial : - Acteurs : commercial ou Responsable de BU, ADV. Déclencheur : négociation d'une hausse de TJM à tout moment de la mission. - Scénario : 1. Sur E-21, le commercial clique « Avenant de TJM » : nouveau TJM, date d'effet, commentaire. 2. L'avenant est créé au statut Prévu ; l'ADV reçoit une tâche et EM-53. 3. L'ADV l'envoie en signature (UC-10). 4. Signé : le nouveau TJM s'applique aux pré-factures à partir de la date d'effet (RG-CTR-01). - Réf. : F-023, RG-CTR-12, E-21, E-23.
- **UC-49** : Attribution du rôle Super administrateur et compte primaire : - Acteurs : Super administrateur, Administrateur. - Scénario : 1. Sur E-102, un Super administrateur attribue le rôle Super administrateur à un compte (code TOTP). 2. Un Administrateur ne voit pas ce rôle dans la liste des rôles attribuables. 3. Le compte admin-pulsar@celaneo.com est marqué « compte primaire » : boutons Supprimer, Désactiver et Retirer le rôle indisponibles. 4. Une personne peut disposer de plusieurs comptes (emails différents), avec le même téléphone. - Réf. : F-002, F-184, RG-SEC-06, E-91, E-102.
- **UC-50** : Restauration et mode dégradé PayFit : - Acteurs : Super administrateur, ADV, système. - Scénario : 1. La synchronisation PayFit échoue depuis plus de 24 h. 2. Bandeau « Données PayFit du {date} : contrôle automatique des CRA suspendu » sur E-02 et E-31 ; RG-CRA-07 suspendue, les CRA soumis attendent le contrôle manuel. 3. À la reprise, la synchronisation rattrape les données et le contrôle automatique reprend. 4. En cas d'incident de données, le Super administrateur restaure la dernière sauvegarde selon la procédure documentée (test trimestriel). - Réf. : F-185, RG-SEC-08, RG-CRA-07.
- **UC-51** : Demande RGPD d'un candidat : - Acteurs : Delivery, Administrateur. Déclencheur : demande d'un candidat (email) ou purge automatique. - Scénario : 1. Le Delivery enregistre la demande sur la fiche du candidat (accès, rectification, effacement, opposition), date de réception. 2. Pulsar calcule l'échéance d'un mois. 3. Accès : export des données du candidat ; effacement : anonymisation du candidat et de ses CV, la trace de la demande est conservée. 4. Un candidat sans contact depuis 24 mois est purgé automatiquement après avertissement. - Réf. : F-186, RG-SEC-07.

## Décisions D1 à D403

- **D1** : Périmètre Solution : vente, jalons, carnet de commandes, projet forfait, facturation remontée de Pennylane ; aucun CRA.
- **D2** : Passation après signature au rôle Delivery Solution.
- **D3** : Interrupteur Solution | ESN | Consolidé pour Super administrateur, Administrateur, Directeur du développement.
- **D4** : Pas d’interrupteur pour SDR, ADV, Salarié, Élu CSE ; interrupteur pour les externes cochés les deux et pour tout cumul d’un rôle Solution et d’un rôle ESN.
- **D5** : Client : au moins une catégorie à la création ; l’autre activité s’ajoute automatiquement (tracé) à la première affaire de l’autre type.
- **D6** : Client de l’autre activité : nom seul visible en recherche et au contrôle de doublon, bouton « Ajouter l’activité » ; aucune donnée de l’autre activité.
- **D7** : Client des deux activités : contacts, emails et RDV partagés ; affaires, montants et marges de l’autre activité masqués.
- **D8** : Variable Solution : Commercial Solution (CA signé, paliers), Avant-vente Solution, Directeur du développement.
- **D9** : Salarié : CRA et astreintes uniquement s’il est coché ESN.
- **D10** : Vue macro Direction générale : écran dédié, lecture seule.
- **D11** : Pipeline Solution : RDV obtenu 5 %, Découverte 10 %, Atelier/cadrage 25 %, Proposition 40 %, Négociation 60 %, Accord verbal 80 %, Signé 100 %, Perdu (motif obligatoire).
- **D12** : Freelance Solution : pas de relevé, il dépose ses factures imputées à un projet forfait.
- **D13** : Validation de la facture freelance par le Delivery Solution ou l’ADV ; à la validation, envoi à Pennylane par API, imputée au projet.
- **D14** : Correction d’affectation facture ↔ projet : ADV, Delivery Solution, DD, Administrateur, Super administrateur (tracée).
- **D15** : Facturation des jalons faite directement dans Pennylane ; Pulsar récupère factures et règlements.
- **D16** : Rattachement facture Pennylane ↔ projet par le code affaire SOL-AAAA-NNNN ; sans code, liste « à affecter » traitée par l’ADV ou le Delivery Solution.
- **D17** : Delivery Solution rattaché au Directeur du développement.
- **D18** : Aucune marge côté Solution : ni à la vente, ni au catalogue, ni sur les projets, ni en reporting.
- **D19** : Pas d’affectation de salariés aux projets forfait.
- **D20** : Documents importants stockés dans Pulsar ; Google Drive pour les documents de travail (dossier par société et par affaire).
- **D21** : Autorisation globale du domaine Google Workspace (Gmail, Agenda, Drive) ; connexion à Pulsar par email, mot de passe et double authentification.
- **D22** : Une seule extension Chrome, active dans Gmail et sur LinkedIn.
- **D23** : Emails depuis Pulsar : signature Gmail, modèles par activité, suivi ouverture / clic / réponse, envoi programmé (les séquences sont gérées dans Lemlist, D104).
- **D24** : Google Agenda bidirectionnel ; RDV pris par un SDR écrit dans l’agenda du commercial avec le brief.
- **D25** : Read AI : besoin ESN proposé depuis le compte rendu, champs Solution, tâches proposées ; l’IA propose, l’utilisateur valide.
- **D26** : Lemlist : ajout de contacts à une campagne depuis Pulsar, sortie automatique dès un RDV pris ou une affaire créée et validée, statistiques par campagne.
- **D27** : Chat interne Pulsar : un canal par activité, alertes rouges et affaires gagnées publiées, messages privés ; salariés et externes exclus.
- **D28** : Bouton « Enrichir » (email, téléphone, source tracée).
- **D29** : Mode appels : file de contacts, script, issue en un clic, enchaînement (appel par Aircall, D91).
- **D30** : Signature électronique Zoho Sign ; la signature passe l’affaire à « Signé ».
- **D31** : Pas de reprise Boond : ressaisie.
- **D32** : Leads entrants : lead créé avec sa source, alerte sous 5 min ; pas de score ni d’attribution marketing.
- **D33** : Signaux d’achat seulement (nominations, levées, recrutements IT, AO) sur les sociétés cibles.
- **D34** : Points trimestriels planifiés automatiquement avec préparation générée.
- **D35** : Règles d’automatisation livrées, activables et paramétrables, avec journal ; pas de constructeur no-code.
- **D36** : IA embarquée : brief avant RDV, prochaine action, scoring, reporting.
- **D37** : Digest du lundi 8 h par activité ; la direction reçoit les deux.
- **D38** : Qualité des données : score de complétude, affaires fantômes (60 j), pipe à date.
- **D39** : Un propriétaire du client par activité.
- **D40** : RDV Solution validés par le DD seul ; RDV ESN par le DD ou le Responsable BU ESN.
- **D41** : Primes SDR et partenaire : règles par activité.
- **D42** : Multi-société conservé ; la société qui facture est portée par l’affaire.
- **D43** : Freelance Solution : même circuit administratif que l’ESN ; seule la facturation change.
- **D44** : Marge plancher ESN : validation du DD avant envoi, tracée.
- **D45** : Remise Solution : validation du DD au-delà d’un seuil réglable (10 % par défaut).
- **D46** : Sociétés cibles : liste gérée par le DD, répartie entre commerciaux.
- **D47** : Enrichissement : Lusha.
- **D48** : Signaux d’achat : sources publiques (Pappers / BODACC, BOAMP, offres d’emploi).
- **D49** : Points trimestriels : clients actifs, un point par activité, mené par le propriétaire.
- **D50** : Interrupteur : se rouvre sur la dernière position utilisée.
- **D52** : Variable du DD : part Solution (CA signé) + part ESN (marge), affichées séparément puis totalisées.
- **D53** : Manager d’un salarié Solution : Delivery Solution et ADV.
- **D54** : Une BU Solution ; chaque BU appartient à une activité.
- **D55** : Candidats Solution sourcés par le Delivery ESN (CVthèque commune).
- **D56** : Congés demandés dans Mon espace ; validation ESN : ADV, Commercial ESN ou Manager ESN ; Solution : Delivery Solution ou ADV ; refus avec motif ; qui a validé et quand affiché.
- **D57** : Titres-restaurant calculés depuis le paramétrage PayFit ; forçage, gel après saisie Edenred, contrôle avec le bulletin après clôture de paie.
- **D58** : Zoho Sign pour tous les documents signés.
- **D59** : Appels d’offres pour les deux activités, filtrés par l’interrupteur.
- **D60** : Calendrier des congés type Google Calendar (mois, semaine, jour, frise) ; maladie affichée « Absent » sauf ADV et direction ; pas d’alerte de chevauchement.
- **D61** : Congés et absences saisis à la main dans PayFit par l’ADV ; écran « À reporter dans PayFit » avec comparatif.
- **D62** : Absences : Maladie, Repos compensateur, Autre.
- **D63** : Soldes de congés non gérés dans Pulsar.
- **D64** : Annulation ou modification d’un congé validé par l’ADV seule, demandée via « Écrire au service administratif ».
- **D65** : Messagerie en fil avec le service administratif, « pris en compte » sans clôture ; suppression réservée à DD, AD, SA (tracée).
- **D66** : Maladie : arrêt de travail obligatoire, visible ADV et direction, sans validation.
- **D67** : Saisie pour le compte d’un salarié par l’ADV et les valideurs habituels, tracée.
- **D68** : Code affaire Solution SOL-AAAA-NNNN, reporté dans Pennylane.
- **D69** : Part récurrente : information seule.
- **D70** : Phase 2 : nouveau projet ou rattachement à un projet existant, au choix à la signature.
- **D71** : Avenant de projet forfait signé (Zoho Sign) et stocké ; met à jour le vendu et les jalons.
- **D72** : Clôture du projet par le Delivery Solution ; alerte si jalons non facturés ou non réglés.
- **D73** : Variable Commercial Solution acquise au règlement des jalons, au prorata.
- **D74** : Variable Avant-vente Solution : brique libre, règle à définir.
- **D75** : Pas de contrôle de dépassement du contrat freelance Solution dans Pulsar.
- **D76** : Couleurs : Solution violet, ESN bleu, Consolidé les deux ; vert #30CB88 couleur de marque.
- **D77** : Création en position Consolidé : le formulaire demande le type (Solution ou ESN).
- **D78** : Portail d’un freelance des deux activités : interrupteur ESN (relevé) / Solution (dépôt de factures).
- **D89** : Calques de confirmation en haut de l’écran après chaque enregistrement, création, modification, validation, envoi ou suppression (avec « Annuler » pour une suppression) ; disparition automatique après 4 s ; conservés à travers un changement d’écran.
- **D90** : Interrupteur d’activité présent sur tous les écrans pour les profils concernés ; repère fixe d’activité pour les profils mono-activité.
- **D91** : Aircall : chaque appel crée ou complète le contact (reconnu par son numéro) ou le candidat (sourcing), avec appelant, date, heures de début et de fin, durée et compte rendu structuré. Contact, société, besoin ESN, affaire Solution et tâches créés automatiquement au statut « à confirmer ». Un appel personnel peut être supprimé.
- **D92** : Planning pour tous les utilisateurs : jour, semaine, mois ; glisser-déposer ; tâches imposées par le DD (profils commerciaux et sourcing) ou par l’Administrateur et le Super administrateur (tout le monde), non modifiables, non supprimables, non déplaçables par le destinataire. Préparation de RDV : date butoir = date du RDV.
- **D93** : Listes d’appels : import CSV (téléphone seul obligatoire, lignes sans téléphone supprimées et listées, email non contrôlé), dédoublonnage par téléphone, activité principale recherchée (Solution + ESN par défaut), affectation par le DD à tout profil commercial, auto-affectation sinon ; détail avec sélection, retrait (confirmation) et modification des prospects.
- **D94** : Leads entrants : source issue d’un référentiel tenu par le Super administrateur ; statuts « À traiter » / « Traité » (attribué à une personne commerciale), historique conservé, filtres ; sélection multiple, attribution en masse ; suppression (spam) par le DD avec confirmation ; pastille dans le menu.
- **D95** : Lemlist depuis la fiche contact : campagnes récupérées par l’API, envoi tracé (date, heure, auteur, campagne).
- **D96** : Mode appels : historique de tous les appels de la personne, repère « déjà dans le CRM », société reconnue (domaine de l’email ou nom), lien Pappers, notes, ajout au CRM depuis la confirmation de l’issue de l’appel.
- **D97** : Contacts du CRM : Prospect, En cours, Client (automatique dès une affaire signée), estampille ESN / Solution / les deux ; vue complète avec appels, notes, comptes rendus et écoute Aircall, affaires.
- **D98** : IA de matching : clé API Claude ; CV téléversé ou candidat du Sourcing ; indice 0 à 10, ce qui correspond et ce qui manque ; « Quitter » n’enregistre rien ; « Ça m’intéresse » crée le candidat et génère le dossier de compétences au modèle CELANEO.
- **D99** : « Rechercher les bons candidats » : 10 meilleurs candidats du Sourcing pour l’affaire, avec CV et lien vers la fiche.
- **D100** : « Générer la proposition » : PDF du dossier de compétences, objet et corps d’email proposés (forces, réponse aux exigences, profil).
- **D101** : Onglet Read AI d’une affaire Solution : compte rendu rédigé des points forts, sans cases à cocher.
- **D102** : Tableau de bord direction : couverture du pipe, marge ESN, CA signé par activité et par personne, prochaines étapes ; granularité mois ou trimestre identique pour les deux activités.
- **D103** : Extension Chrome : Lemlist reporté ; LinkedIn sans log de message, mise à jour de la fonction sur clic ; Gmail : historique Aircall, « Créer une affaire » ouvre Pulsar, relance datée avec horaires, objet et description, rattachement de l’email au contact ou à une affaire (autocomplétion), traçabilité.
- **D104** : Séquences et modèles d’emails gérés dans Lemlist : pas d’écran dans Pulsar.
- **D105** : Le rôle SDR n’est pas renommé.
- **D106** : Mode appels : recherche de la société par l’API Sirene de l’INSEE (nom, SIREN, SIRET ou TVA) ; résultats avec nom, SIRET, TVA, adresse ; à la validation, société créée dans le CRM si absente, sinon prospect relié à la société existante.
- **D107** : Choix Solution / ESN / les deux affichés en étiquettes aux couleurs de l’interrupteur ; infobulles sur les boutons de l’interrupteur.
- **D108** : Liste d’appels : statut Affectée (aucun appel), En cours (au moins un appel passé, liste pas encore terminée), Terminée (tous les prospects ont une issue d’appel ET toutes les actions remontées par l’analyse Aircall ont été traitées et confirmées par l’utilisateur) ; étiquettes colorées dans le tableau et dans le filtre.
- **D109** : Ajout d’un prospect au CRM depuis la confirmation de l’issue de l’appel (Oui par défaut) ; plus de bouton « Basculer dans le CRM ».
- **D110** : Mode appels : écran de choix parmi les listes affectées à la personne connectée avant la session d’appels.
- **D111** : Page statistiques d’une liste d’appels : avancement, période, issues, appels par jour et par issue, durées, indicateurs, comparaison avec les autres listes de la personne affectée.
- **D112** : Emails cliquables (mailto) partout dans l’application.
- **D113** : Tous les tableaux : étiquette discrète (jaune) à côté du titre avec le nombre d’éléments, filtres et recherche compris (« 12 sur 37 »).
- **D114** : Pagination uniforme sur toutes les listes : « 1–10 sur 37 », numéros de page avec précédent / suivant, choix 10, 25, 50 ou 100 lignes par page (mémorisé pour l’utilisateur).
- **D115** : Choix dans une liste longue (campagnes Lemlist, liste de destination…) : champ avec autocomplétion, chevron centré, tous les choix à l’ouverture, filtre dès la saisie (accents ignorés).
- **D116** : Icônes en bout de ligne : calque riche au survol (action et objet de la ligne) au lieu de l’infobulle native.
- **D117** : Prospect urgent : interrupteur « Urgent » et consigne (texte) à la modification d’un prospect et à l’attribution de leads ; étiquette Urgent dans le Mode appels et nombre de prospects urgents sur chaque liste.
- **D118** : Attribution de leads : la liste d’appels de la personne choisie est obligatoire, parmi ses listes non terminées ; sans liste, attribution bloquée.
- **D119** : Mode appels : dès qu’une liste d’appels est choisie, la file propose d’abord tous les prospects urgents, puis les autres.
- **D120** : Partout où un prospect est lié à une société (Mode appels, confirmation de l’issue, modification d’un prospect) : interrupteur « Liée à la base INSEE » pour lier (recherche API Sirene) ou délier à tout moment et revenir à une saisie libre.
- **D121** : Détail d’un prospect (icône œil avant le crayon) : prospect, société et appels Aircall avec synthèse IA, compte rendu structuré, actions, prochain appel détecté, transcription complète et lien vers l’appel dans Aircall (API Conversation Intelligence, module AI Assist requis).
- **D122** : Menu Prospection › Suivi appels : choix d’une liste (comme le Mode appels), puis prospects avec, sous chaque ligne, les actions identifiées après l’appel (création de tâche, planification de rappel) ajoutées au planning.
- **D123** : [Remplacé par D158] Assignation des tâches et rappels : toute l’équipe commerciale et SDR (ESN et Solution), l’avant-vente ESN et Solution, les responsables de BU, la manager ESN et le DD ; l’Administrateur et le Super administrateur sont proposés au DD, à l’Administrateur et au Super administrateur. Liste déroulante avec autocomplétion (nom ou rôle), case à cocher devant chaque personne (Prénom NOM et rôle), sélection multiple, personnes choisies affichées en étiquettes retirables.
- **D124** : Deck, offres et références (nouveau menu) : présentation socle (PDF), offres (titre + PDF de couverture) et références par offre (titre, description, PDF) ; ajout, modification, suppression ; réservé au DD, aux Responsables de BU ESN, à l’Administrateur et au Super administrateur.
- **D125** : Issues d’appel en deux catégories, partout où elles sont listées : « Appeler à nouveau » (Messagerie, Non joint : le prospect reste dans la file) et « Clôturer le mode appel » (Joint · intéressé, Joint · pas maintenant, Mauvais numéro, RDV pris : le prospect sort de la file).
- **D126** : Prospect « traité » : issue de clôture enregistrée et, si l’analyse Aircall a remonté des actions, chaque action positionnée au planning (tâche ou rappel) ou écartée, puis confirmation explicite « Actions terminées » par l’utilisateur.
- **D127** : Dépôt de fichiers uniforme dans toute l’application : glisser-déposer, bouton « Parcourir… » (explorateur), sélection de plusieurs fichiers (sauf emplacement à fichier unique : présentation socle, couverture, PDF de référence, import CSV), formats autorisés affichés, 15 Mo maximum par fichier ; fichier refusé signalé (format non autorisé, trop volumineux) ; retrait d’un fichier avant enregistrement ; chaque fichier déjà déposé ou ajouté affiche une icône œil (aperçu dans un nouvel onglet) et une icône de téléchargement.
- **D128** : Références du deck : société liée en saisie libre ou liée à la base INSEE (même logique que les prospects) ; une société INSEE absente du CRM y est créée.
- **D129** : Menu Deck avec deux entrées : « Deck complet » (présentation socle, offres, références) et « Références » (toutes les références, filtres par offre, par société et par mots-clés).
- **D130** : Tâches et rappels : la société est rattachée à la tâche (nom affiché, lien vers la fiche si connue du CRM) ; dans le planning, une tâche porte une société (saisie libre ou société du CRM en autocomplétion) et un contact (saisie libre ou contact du CRM en autocomplétion, limité aux contacts de la société choisie si elle est connue), avec un lien « Créer un nouveau contact » (nouvel onglet).
- **D131** : Formulaire contact (création et modification) : champ « Société » à la place de « Compte » : saisie libre, société du CRM en autocomplétion ou recherche API Sirene (interrupteur « Liée à la base INSEE ») ; société INSEE absente du CRM créée.
- **D132** : Contacts : jamais supprimés, archivés (confirmation obligatoire) ; filtre « Archivés » pour les retrouver et les restaurer ; historique conservé.
- **D133** : Page « Campagnes Lemlist » et son entrée de menu supprimées (21/11) ; l’envoi de prospects dans une campagne Lemlist reste possible depuis les listes d’appels et les fiches contact.
- **D134** : Traçabilité des ajouts au planning depuis une liste d’appels (21/11) : chaque tâche ou rappel créé depuis le suivi d’une liste (E-131, et détail de liste E-129) porte sa provenance (date et heure de l’ajout, auteur, bouton utilisé, liste d’appels). Sous l’interrupteur Traitement, un lien indique le nombre de tâches et de rappels créés pour ce prospect dans cette liste ; il ouvre une fenêtre qui les liste. Dans le planning (E-127), le détail d’une tâche ainsi créée affiche toujours cette provenance et un lien qui ouvre la liste dans un nouvel onglet.
- **D135** : Colonne « Issue de l’appel » (21/11) : étiquette d’issue, prénom et nom de la personne qui a appelé, date complète (jour, mois, année), heure de début et heure de fin de l’appel (API Aircall : user, started_at, ended_at).
- **D136** : Actions identifiées repliables (21/11) : chevron à droite du libellé « Actions identifiées » (avec leur nombre) pour afficher ou masquer les actions ; état mémorisé par prospect. Un bouton « Créer une tâche » est toujours présent, y compris si l’API Aircall n’a détecté aucune action ou si le prospect n’a pas encore été appelé (création manuelle : objet par défaut « Suivre Prénom NOM », modifiable, obligatoire).
- **D137** : Dates des appels toujours complètes (21/11) : jour, mois et année (ex. 7 nov. 2026), jamais de date relative (« il y a 6 jours »), dans le bloc Appels Aircall du détail prospect et partout où un appel est daté.
- **D138** : Détail prospect, bloc Appels Aircall en accordéon (21/11) : un clic sur un appel déploie sa ligne, qui contient tous les blocs de l’appel : Liste d’appels, Synthèse de l’appel, Compte rendu, Actions identifiées (avec « Créer une tâche » toujours présent), Transcription ; un nouveau clic la replie ; un seul appel déployé à la fois. Bloc Liste d’appels : identifiant et nom de la liste d’origine du prospect (lien, nouvel onglet), origine, créée le (date avec l’année) par, affectée à, activité principale recherchée en étiquettes ; si l’appel n’est rattaché à aucune liste (appel passé directement depuis Aircall), c’est indiqué.
- **D139** : Statut de traitement de chaque appel (21/11) : à droite de l’issue, étiquette « Traité » ou « À traiter » sur chaque ligne d’appel. Dernier appel : Traité si le prospect est marqué traité dans le suivi des appels (D126), sinon À traiter ; appel suivi d’un appel plus récent : Traité.
- **D140** : Détail du contact identique en miroir sur deux pages (21/11) : le détail d’un prospect ouvert depuis une liste d’appels (œil dans Listes d’appels ou Suivi appels, E-129) et la fiche contact ouverte depuis CRM › Contacts (œil, E-12) sont une seule et même page ; seuls le fil d’Ariane et les boutons de retour et de modification changent. Toute évolution future s’applique aux deux à l’identique.
- **D141** : Bandeau d’indicateurs en haut du détail contact (21/11) : Dernier échange (date complète, mode, personne), RDV tenus (nombre), Lemlist (envoyé ou non, nom de la campagne et date d’envoi), Affaires potentielles (affaires ouvertes sur la société si elle est dans le CRM, avec le nombre d’affaires signées ; « — » si la société n’est pas dans le CRM). Blocs conditionnels : « Affaires signées » (si au moins une affaire signée sur la société : identifiant, intitulé, type, date de signature, porteur, montant, lien vers la fiche de l’affaire dans un nouvel onglet) et « Besoins ouverts » (besoins non clos de la société, lien vers la fiche du besoin).
- **D142** : Le terme « Compte » (CRM) est remplacé par « Société » partout : menu, fils d’Ariane, titres, colonnes, champs, recherche, specs (21/11). Les comptes utilisateurs (connexion, rôles, sécurité) gardent le mot « compte ».
- **D143** : Contacts (E-130), filtres (21/11) : boutons Tous / Prospect / En cours / Client / Archivés supprimés. Ordre des filtres : Société (liste avec autocomplétion), Qualification (toutes hors archivés, Prospect, Archivé, En cours, Client), Activité. « Archivé » affiche les contacts archivés (qualification « Archivé » et qualification avant archivage).
- **D144** : Contacts (E-130), colonnes (21/11) : Contact (étiquette de qualification au-dessus du nom, fonction, email cliquable, téléphone), Société, Activité, Appels (nombre en gras, date du dernier appel avec l’année et personne qui l’a passé), Affaires (nombre centré en gras ; si supérieur à 0, icône lien vers la liste des affaires E-13 dans un nouvel onglet), actions. Colonnes Qualification, Dernier appel et Propriétaire supprimées ; filtre Propriétaire retiré.
- **D145** : Tableaux (21/11, toutes les pages) : plus d’intitulé avant l’étiquette du nombre d’éléments (voir D148 pour sa position) (l’intitulé reste lu par les lecteurs d’écran). Contacts (E-130) : les quatre blocs d’indicateurs du haut (Prospects, En cours, Clients, Appels ce mois-ci) sont supprimés.
- **D146** : Contact premium (21/11) : un contact premium est un contact déjà très privilégié et largement connu par quelqu’un de l’équipe. Petite icône ronde (étoile, sans texte) à droite du nom partout où le contact apparaît (listes d’appels, suivi des appels, Mode appels, contacts du CRM, détail du contact). Au survol (ou au focus clavier), calque : définition, personne en relation privilégiée, explication. Interrupteur « Contact premium » dans tous les formulaires de création ou de modification d’un contact ou d’un prospect (contact CRM E-12C, prospect d’une liste E-129, ajout au CRM depuis le Mode appels E-119), avec le même calque de définition ; activé, il affiche deux champs en saisie libre : personne en relation privilégiée (obligatoire, pas de liste déroulante) et explication. Données : premium (booléen), premium_personne (texte), premium_explication (texte), tracées (date, auteur).
- **D147** : Contacts (E-130), colonne Appels (21/11) : nombre centré, rien si 0 ; icône d’aide à droite du nombre ; date du dernier appel (avec l’année) et personne qui l’a passé dans un calque au survol. Colonne Affaires : rien si 0.
- **D148** : Tableaux (21/11, toutes les pages) : l’étiquette du nombre d’éléments est placée juste au-dessus du tableau, sous les filtres et les boutons Colonnes / Exporter, sans rien entre elle et le tableau. Filtres : libellé accordé (« Société : toutes », « Activité : toutes », « Type : tous »).
- **D149** : Prospects des listes d’appels dans le CRM (21/11, complété le 22/11, réponse Q7 : une société absente du CRM y est créée « à confirmer », étiquette ambre dans les contacts, le détail et le formulaire, à confirmer via la base INSEE) : tout prospect ajouté à une liste d’appels (import, déplacement, lead entrant) est créé dans les contacts du CRM (E-130) s’il n’y existe pas déjà (dédoublonnage sur l’email, sinon nom + société) ; qualification Prospect, ou En cours si un RDV est pris ; propriétaire = personne à qui la liste est affectée ; activité = activité de la liste ; ses appels et sa liste d’origine sont visibles sur son détail (D140).
- **D150** : Filtres en liste déroulante avec autocomplétion (21/11, partout) : la première ligne de la liste est toujours « Libellé : toutes / tous », épinglée en tête même pendant la saisie, séparée des valeurs, avec une icône de réinitialisation et la mention « Annuler le filtre » quand un filtre est actif ; la resélectionner annule le filtre. En complément, une petite croix ronde dans le champ annule aussi le filtre.
- **D151** : Réinitialiser les filtres et Enregistrer la vue (21/11, tous les tableaux) : boutons ronds en icône seule (flèche circulaire, signet), affichés dès qu’un filtre ou une recherche est actif ; info-bulle au survol expliquant leur rôle.
- **D152** : Planning, calque au survol d’un élément (21/11) : sous l’étiquette de type, nom de la société puis, à la ligne, objet de la tâche ; société connue du CRM = lien + icône (fiche société dans un nouvel onglet), sinon nom suivi de « hors CRM ». Le calque reste ouvert quand la souris passe sur la ligne société pour pouvoir cliquer.
- **D153** : Planning, création, modification et tâche imposée (21/11) : champs Objet, Société (saisie libre ou société du CRM en liste avec autocomplétion) et Contact (autocomplétion limitée à la société si elle est connue, lien « Créer un nouveau contact »). Données : societe_id ou societe_libre, contact_id ou contact_libre.
- **D154** : Planning, tâche imposée (verrouillée) (21/11) : plus de cadenas devant le titre ; pastille ronde rouge avec cadenas superposée dans l’angle supérieur droit de la tâche, débordant du cadre.
- **D155** : Données de démonstration du planning (21/11) : tâches, préparations et rappels créés depuis les prospects appelés des listes d’appels, avec provenance, pour le commercial ou SDR de la liste, le Directeur du développement (validation des propositions avant RDV), la Responsable de BU (profils pour les besoins ESN) et l’avant-vente (démos Solution) ; le compteur « N tâches · N rappels » du suivi des appels en tient compte.
- **D156** : Planning, étiquettes de type (21/11) : chaque étiquette (RDV, Tâche, Préparation de RDV, Relance, Imposée, Congé, À confirmer) est un filtre ; sélection multiple (les étiquettes choisies s’allument, « Tout » s’éteint) ; « Tout » efface la sélection ; le nombre affiché par étiquette reste celui de la semaine. La pastille cadenas des tâches imposées est toujours affichée en entier, au-dessus des autres tâches.
- **D157** : Planning, ajout et modification d’une tâche (22/11) : Date au sélecteur de date (calendrier), heures de début et de fin au sélecteur d’heure (pas de 15 min) ; Société avec le même composant que les autres formulaires : saisie libre ou société du CRM (autocomplétion), indication « Société déjà dans le CRM » (lien vers la fiche) ou « Société absente du CRM » avec le bouton « Ajouter au CRM via la base INSEE » ; interrupteur « Liée à la base INSEE » et recherche Sirene dépliée sur place ; Contact (autocomplétion selon la société) ; Assigner à : une ou plusieurs personnes, la tâche est créée dans le planning de chacune.
- **D158** : Personnes assignables (tâches, rappels, planning) selon le profil connecté, en cascade (22/11 ; remplace D123) : Administrateur et Super administrateur : tout le monde ; Directeur du développement : toute l’équipe commerciale ESN et Solution (responsables de BU, managers, commerciaux, SDR, avant-vente) ; responsable de BU ou manager : lui-même et les personnes de son équipe, puis leurs propres rattachements ; commercial : lui-même et le SDR qui travaille pour lui ; SDR et avant-vente : eux-mêmes. Rattachements issus de l’organigramme (E-101).
- **D159** : Appels Aircall (E-128), filtres (22/11) : Appelant en liste à cases à cocher, sélection multiple (« Appelant : 2 sélectionnés ») ; période avec deux sélecteurs de date distincts « Du » et « au » (bornes contrôlées), croix pour effacer la période. Issues des appels commerciaux = issues catégorisées de la prospection (D125) : étiquette d’issue, catégorie (Appeler à nouveau / Clôturer le mode appel) et précision saisie.
- **D160** : Listes d’appels affectées au Directeur du développement (22/11) : le Directeur du développement peut s’affecter une liste ou se la voir affecter et passer les appels lui-même (Mode appels, Suivi appels) ; données de démonstration : trois listes à son nom (en cours, en cours, affectée) avec des issues variées.
- **D161** : Appels Aircall séparés en deux écrans (22/11) : menu « Appels Aircall » › « Appels commerciaux » (E-128 : prospects, contacts, clients) et « Appels sourcing » (E-134 : candidats, freelances) ; plus de filtre Commercial / Sourcing dans l’écran. Accès : commerciaux, SDR et avant-vente : appels commerciaux seulement (entrée directe) ; Delivery et sourcing : appels sourcing seulement ; Directeur du développement, responsables de BU, managers, Administrateur, Super administrateur : les deux. Colonne Type remplacée par Activité.
- **D162** : Volumes des listes d’appels (22/11, réponse Q1) : chaque liste contient autant de prospects que son volume annoncé (ex. 120) ; les issues des prospects appelés correspondent exactement aux statistiques de la liste (appelés, joints, RDV, messagerie, non joints, mauvais numéros) ; les autres sont « À appeler ».
- **D163** : Tâche partagée (22/11, réponse Q17) : une tâche assignée à plusieurs personnes est une seule tâche, visible dans le planning de chacune ; « Marquer terminée » la termine pour toutes (date, auteur affichés) ; modification et suppression s’appliquent à toutes ; le calque et le détail indiquent « Partagée avec ».
- **D164** : Formulaire unique du contact (22/11, réponse Q12) : « Modifier » depuis le détail d’un prospect (liste d’appels) ou d’un contact (CRM), et le crayon de la liste des contacts, ouvrent le même formulaire (E-12C, état Modification) prérempli ; depuis une liste, une section supplémentaire « Liste d’appels » (statut d’appel, urgent, consigne) ; fil d’Ariane et retour adaptés à l’origine. Le crayon du tableau d’une liste d’appels garde le panneau de modification rapide.
- **D165** : Entrée d’un prospect dans les contacts du CRM (22/11, remplace le déclencheur de D149) : seulement après un contact réel (issue Joint · intéressé, Joint · pas maintenant ou RDV pris) ; avant, il n’existe que dans sa liste d’appels.
- **D166** : Doublons à l’import d’une liste (22/11) : un prospect déjà présent dans une autre liste d’appels active, ou déjà client, est signalé au contrôle avant import (liste, appelant, dernière issue) ; interrupteur « Garder dans cette liste » ligne par ligne (retiré par défaut), avec au-dessus deux boutons « Tout garder » et « Tout retirer » qui basculent tous les interrupteurs d’un coup (25/11) ; basculer un interrupteur, seul ou en masse, n’a aucun effet immédiat : les choix sont pris en compte seulement au clic sur « Créer la liste et importer » (message récapitulatif : prospects importés, doublons gardés, lignes supprimées). Gardé dans deux listes, il reste un seul contact ; ses appels apparaissent dans les deux.
- **D167** : Sociétés à confirmer dans CRM › Sociétés (22/11) : affichées avec l’étiquette « à confirmer » (origine : liste d’appels, propriétaire = personne qui a joint le prospect) et un filtre « À confirmer ». Tout profil commercial peut les confirmer en les liant à la base INSEE.
- **D168** : Tâche partagée, droits (22/11) : le créateur et sa hiérarchie (en cascade) la modifient ou la suppriment ; les autres personnes assignées peuvent seulement la marquer terminée.
- **D169** : Planning d’équipe (22/11) : un responsable de BU ou un manager modifie les tâches du planning des personnes de son équipe, en cascade (même règle que l’assignation, D158), hors tâches imposées et congés.
- **D170** : Qualification « Client » d’un contact (22/11) : attribuée automatiquement seulement aux contacts rattachés à une affaire signée ; les autres contacts d’une société cliente restent Prospect ou En cours.
- **D171** : Appels Aircall (22/11) : le nom de l’interlocuteur, s’il est un contact connu, est un lien (avec icône) vers le détail du contact (page miroir, D140) dans un nouvel onglet.
- **D172** : Contact archivé présent dans une liste d’appels (22/11) : il reste dans la file du Mode appels ; s’il est appelé, il est automatiquement désarchivé (tracé : date, appel, auteur).
- **D173** : Envoi Lemlist depuis une liste (22/11) : autorisé pour des prospects jamais joints, sans les créer dans les contacts du CRM.
- **D174** : Urgent (22/11, précise D117) : on passe à tout moment un prospect de Urgent à Normal et inversement (modification du prospect) ; aucune levée automatique.
- **D175** : Contact premium sur un prospect pas encore contact du CRM (22/11) : possible ; l’information (personne, explication) est reprise quand il devient contact.
- **D176** : Ma journée (25/11) : plus de visite guidée qui s’ouvre automatiquement à l’arrivée sur la page ; elle reste disponible à la demande (menu utilisateur › « Revoir la visite guidée »).
- **D177** : Import d’une liste d’appels (25/11) : deux données obligatoires, le téléphone et la société. Tableau de correspondance des colonnes : champ Pulsar « Téléphone » (sans mention), nouvelle colonne « Donnée obligatoire » à droite (Obligatoire pour Société et Téléphone, Facultatif sinon). Contrôle avant import : une ligne par motif de suppression (pas de numéro de téléphone ; pas de nom de société), avec les lignes concernées. Modèle CSV : mention des deux colonnes obligatoires.
- **D178** : SIRET à l’import d’une liste d’appels (25/11) : colonne siret ajoutée par défaut (modèle CSV, correspondance des colonnes avec le champ « SIRET », facultatif mais recommandé, aperçu du contrôle avant import). Le rattachement d’une ligne à une société du CRM se fait uniquement par le SIRET (correspondance exacte avec le SIRET d’une société du CRM) : nom de la société en lien (fiche dans un nouvel onglet) et mention « SIRET reconnu ». Jamais par le nom : sans SIRET ou avec un SIRET inconnu, le nom n’est pas lié (société créée « à confirmer » si le prospect est joint, D149). En tête du bloc « Fichier et colonnes », bandeau d’information bien visible recommandant d’importer le SIRET de chaque société, car c’est sur lui que se fait le rattachement aux sociétés du CRM.
- **D179** : Recherche intelligente des sociétés du CRM (25/11 ; bouton rond collé juste à droite du champ, fenêtre sans filet au-dessus du bouton Fermer ; partout où une société se saisit en texte libre ou se lie à la base INSEE : formulaire contact, modification d’un prospect, Mode appels, confirmation de l’issue, planning, Deck) : bouton rond à icône IA à droite du champ ; il ouvre une fenêtre listant les sociétés du CRM au nom proche (correspondance approchée : accents, casse, formes juridiques et mots vides ignorés, score affiché) avec SIREN, TVA intracommunautaire et ville ; un clic relie la saisie à la société existante (nom remplacé, mention « Société déjà dans le CRM »). Sans résultat : message et possibilité d’ajouter la société via la base INSEE.
- **D180** : Recherche Sirene (INSEE), fenêtre et panneau déplié (25/11) : chaque société trouvée porte, sur la même ligne que son nom et calée à droite, une étiquette « Déjà dans le CRM » (verte) ou « Pas encore dans le CRM » ; la zone de résultats montre 4 sociétés et défile pour les suivantes (jusqu’à 8 dans la maquette ; mention « faites défiler pour voir les N autres »). Données de démonstration : 8 résultats par recherche (siège et établissements secondaires).
- **D181** : Société liée à une société existante du CRM via la recherche intelligente (25/11, partout où le champ existe) : le champ de saisie est remplacé par le nom de la société en lien suivi de l’icône de lien (même rendu que la colonne Société de CRM › Sociétés ; fiche dans un nouvel onglet) ; le bouton de recherche devient un bouton « Casser la liaison » (icône de lien barré), placé juste à droite du nom avec un petit espace qui rétablit le champ de saisie avec le nom, sans liaison. Donnée enregistrée : societe_id (liée) ou societe_libre (texte).
- **D182** : Fenêtres « Créer une tâche » et « Planifier le rappel » (Suivi appels, détail prospect) (25/11) : champ Description haut de 10 lignes visibles par défaut.
- **D183** : Signaux d’achat (E-123, 25/11) : colonnes Société cible (nom, jamais lié à une société du CRM, suivi juste à droite de l’étiquette de type : nomination, appel d’offres, offres d’emploi, levée de fonds, fusion ; pas de colonne Type), Détecté (date et heure complètes), bouton « Créer une tâche » ; plus de colonne Signal ni Commercial. Sous chaque ligne, une ligne fusionnée jusqu’à la colonne Détecté incluse affiche le texte du signal (phrase ou court paragraphe) puis le lien « Voir la source » (nouvel onglet). Filtres Société, Commercial et Détecté supprimés : une seule recherche, sur le nom de la société et le texte du signal (compteur « N sur M signaux »). « Créer une tâche » ouvre la fenêtre classique de création de tâche, préremplie : objet « Exploiter le signal … », description (date, type, texte, source et lien), société affichée sans lien CRM. Case à cocher en début de ligne (et « tout sélectionner » dans l’en-tête) : dès qu’une case est cochée, la barre d’actions groupées propose « Supprimer », avec une fenêtre de confirmation listant les signaux ; suppression tracée, annulable depuis le message. Liste triée du plus récent au plus ancien, paginée (10, 25, 50 ou 100 par page) ; la recherche revient à la première page.
- **D184** : Leads entrants (E-122, 25/11) : suppression supprimée ; on archive. Barre d’actions groupées : « Archiver » (ou « Restaurer » dans la vue Archivés) ; confirmation avant archivage ; filtre « Archivés » avec son compteur ; un lead archivé sort des vues À traiter, Traités et Tous et de la pastille du menu.
- **D185** : Leads entrants, message (25/11) : plus de colonne Message ; sous chaque lead, une ligne fusionnée de la colonne Reçu à la colonne Activité affiche le message (3 lignes au plus) ; au-delà de 230 caractères, chevron « Afficher tout le message » / « Masquer le message ». Case à cocher, Statut et bouton Attribuer couvrent les deux lignes.
- **D187** : Société étrangère (25/11) : partout où un bloc société propose « Liée à la base INSEE » (Mode appels, popin « Confirmer l’issue de l’appel », fiche prospect / contact CRM, Créer un contact, Planning, Listes d’appels), une case « Société étrangère (hors France) » est ajoutée. Cochée : l’interrupteur INSEE est désactivé et masqué, on saisit le pays (référentiel) et le numéro d’identification de la société (obligatoire : UID, numéro d’entreprise, VAT, Company number…). C’est le seul cas où une société peut être créée dans le CRM sans lien INSEE ; elle porte l’attribut « hors France » + pays + numéro. CRM › Créer une société : case « Société hors France » qui remplace le SIREN par Pays + Numéro d’identification ; liste des sociétés : étiquette « hors France » (pays et numéro en infobulle) ; fiche société : ligne « Société hors France ». Contrôle de doublon sur (pays, numéro).
- **D188** : Popin « Confirmer l’issue de l’appel » (25/11) : la qualification devient deux cartes radio « Prospect » (contacté, sans business potentiel identifié) et « En cours » (démarche engagée : RDV, proposition, besoin à qualifier) avec leur explication ; « En cours » présélectionné pour RDV / intéressé. Bloc « Envoyer dans Lemlist » : interrupteur, puis liste des campagnes récupérées par l’API Lemlist (GET /api/campaigns, nom + statut + nombre de contacts, rafraîchie à l’ouverture) ; une campagne en pause n’est pas sélectionnable ; à la confirmation, le contact est ajouté à la campagne (POST /api/campaigns/{id}/leads) et l’action est tracée. Le bouton Confirmer n’est actif, quand on ajoute la personne au CRM, que si la société est liée : société du CRM (recherche IA), société trouvée dans la base INSEE, ou société étrangère avec numéro d’identification ; sinon un message explique la condition.
- **D189** : Popin « Confirmer l’issue de l’appel », Activité (25/11) : un texte sous le choix explique ce qui sera créé à la confirmation (si la personne est ajoutée au CRM). Solution : une entrée de déroulé commercial Solution ; ESN : une entrée de déroulé commercial besoin ESN ; Solution et ESN : deux entrées, un besoin Solution et un besoin ESN, chacun avec son déroulé. Les entrées sont rattachées au contact et à la société, propriétaire = la personne qui a appelé ; le message de confirmation les mentionne.
- **D190** : Contact premium, partout (25/11 : popin d’issue, modification d’un prospect, création / modification de contact CRM) : plus d’interrupteur ni de libellé à côté de l’icône. Le champ affiche une icône ronde (étoile) cliquable à état allumé / éteint (bouton aria-pressed). Le texte explicatif (définition du contact premium et effet de l’icône) n’est plus affiché sous le champ : il est dans le calque au survol / focus de l’icône. Allumée, elle révèle « Personne en relation privilégiée » (obligatoire) et « Explication ».
- **D191** : Société hors France, affichage (25/11) : partout où s’affiche le nom d’une société du CRM marquée « hors France » (liste et fiche des sociétés, contacts, prospects, Mode appels, popins de recherche CRM, liaisons, tâches…), une petite icône ronde discrète (globe) est ajoutée juste à droite du nom ; au survol / focus, un calque indique « Société hors France », le pays et le numéro d’identification. Dans la popin de recherche CRM, la ligne de détail d’une société étrangère montre pays · numéro · ville à la place de SIREN · TVA. Composant unique (frB) appliqué à tout nom de société du CRM.
- **D192** : Bloc société, choix d’une société du CRM (popin de recherche IA) (25/11) : l’attribut « hors France » de la société choisie est repris. Société étrangère : la case « Société étrangère (hors France) » est cochée, le pays et le numéro d’identification sont remplis depuis le CRM ; société française : la case est décochée. Tant que la saisie est liée à la société du CRM, la case, le pays et le numéro sont verrouillés (calque « Déterminé par la société du CRM ») ; casser la liaison les déverrouille. Si la case est cochée avant la recherche, seules les sociétés hors France sont sélectionnables (les françaises sont listées grisées avec la mention « société française ») ; case décochée : toutes sont sélectionnables et le formulaire bascule selon la société choisie. Une saisie liée ne peut donc jamais être incohérente (case cochée + société française, ou l’inverse).
- **D193** : Structure du menu (25/11) : « CRM » devient global, toutes activités confondues : Sociétés, Contacts, RDV à qualifier. Deux entrées commerciales distinctes : « Commercial ESN » (Pipeline ESN, Forecast ESN, Besoins, Simulateur selon le rôle) et « Commercial Solution » (Pipeline Solution, Forecast Solution, Chiffrage et proposition, Appels d’offres, Catalogue d’offres, Carnet de commandes) ; l’ancienne entrée « Solution » disparaît. Pipeline et Forecast restent un seul écran chacun, ouvert sur la vue de l’activité (état ESN ou Solution) ; fil d’Ariane « Commercial ESN » ou « Commercial Solution ». Chaque rôle ne voit que les sous-entrées auxquelles il a déjà accès ; les profils 100 % Solution (Commercial Solution, Avant-vente Solution) n’ont pas d’entrée ESN. « Prospection », commune aux deux activités, est inchangée (mêmes sous-entrées, même place).
- **D194** : Ajouter un candidat (25/11) : le bouton « Importer un CV » de la liste des candidats devient « Ajouter un candidat », qui propose trois points de départ dans une popin : URL du profil LinkedIn (récupération via un service d’enrichissement autorisé : identité, poste, expérience, compétences ; email et téléphone non fournis), import d’un CV (analyse IA) ou formulaire vierge. Les trois mènent au même formulaire, prérempli selon la source ; les champs et tags proposés sont marqués (IA, in). Contrôle de doublon sur email, nom et URL LinkedIn.
- **D195** : Tags candidats (25/11) : catégories de tags (Compétences techniques, fonctionnelles, IA, Soft skills, et toute catégorie ajoutée), chacune avec sa couleur. Formulaire candidat : une ligne par catégorie avec les 15 tags les plus utilisés en un clic, autocomplétion pour chercher ou créer un tag, bouton « Tous » ouvrant une popin pour allumer / éteindre n’importe quel tag. Chaque lien candidat-tag porte un niveau d’expertise (D198). Écran « Paramètres › Tags candidats » (Delivery ESN, Commercial ESN et profils au-dessus) : renommer une catégorie ou un tag (clic), créer une catégorie ou un tag, ordonner les catégories par glisser-déposer (ou flèches) ; l’ordre s’applique partout. Suppression d’un tag : nombre de candidats liés affiché ; choix « retirer de tous les candidats » ou « remplacer par un autre tag » (existant ou créé), le niveau est conservé. Dans une popin, la liste d’autocomplétion s’affiche au premier plan (au-dessus de la popin, ouverte vers le haut si la place manque en bas).
- **D196** : Liste des candidats, filtres par tags (25/11) : bloc « Filtrer par tags » avec les catégories en onglets sur une seule ligne (pastille = nombre de tags actifs dans la catégorie) ; sous les onglets, uniquement les tags de la catégorie choisie : les 15 plus utilisés en pastilles (nombre de candidats à ce niveau ou au-dessus ; pastille grisée si 0) et « + N autres » pour tous les tags. Les autres critères (ville, disponibilité, TJM, statut) restent des filtres stricts. La colonne Tags affiche les tags avec leur niveau (sans contour), ceux de la recherche en premier.
- **D197** : Filtres enregistrés (25/11) : liste déroulante avec autocomplétion (recherche sur le nom du filtre et sur ses tags ; chaque option montre ses tags, niveaux, seuil et critères ; clavier haut / bas / Entrée ; corbeille pour supprimer) ; « Détacher » libère le filtre rappelé. Nommer et enregistrer les filtres affichés (tags et niveaux, seuil de matching, critères) ; un clic rejoue un filtre. Un filtre rappelé puis modifié est signalé (point orange) et le bouton devient « Enregistrer « nom » » : mise à jour du même enregistrement ou création d’un nouveau nom. Suppression par la croix. Filtres enregistrés par utilisateur.
- **D198** : Niveaux d’expertise et matching (25/11) : 4 niveaux par tag, en dégradé de couleurs blanchies du vert vers l’indigo : Débutant (vert), Intermédiaire (vert d’eau), Avancé (bleu), Expert (indigo), avec une jauge à 4 barres (lisible sans la couleur). Clics successifs : Débutant → Intermédiaire → Avancé → Expert → Débutant ; ✕ retire le tag. Même mécanique dans les filtres, où le niveau est un minimum. Matching = Σ(poids × crédit) ÷ Σ poids × 100 ; poids = poids de catégorie (techniques 1, IA 1, fonctionnelles 0,8, soft skills 0,5, nouvelle catégorie 0,8) × (1 + 0,25 × (niveau recherché − 1)) ; crédit = 100 % si niveau du candidat ≥ niveau recherché, 60 % à 1 niveau en dessous, 30 % à 2, 10 % à 3, 0 si absent. Seuil 30 / 50 / 70 % / Parfait (100 %) ; tri par matching décroissant puis disponibilité. Le pourcentage est cliquable : popin de comparaison (jauge, conformes / en dessous / absents, par tag : recherché, candidat, écart, points) et autres compétences du candidat. Icône « i » du bloc de filtres : règles de matching.
- **D199** : Candidats sans gestion RGPD (25/11) : suppression de la colonne RGPD de la liste des candidats, de la section RGPD du formulaire d’ajout, de l’onglet et de la ligne RGPD de la fiche candidat et du bloc consentement du lien candidat. Pas de suivi de consentement ni de purge automatique côté candidats dans Pulsar.
- **D200** : Ordre et nombre de tags affichés (25/11) : règle commune = niveau décroissant (Expert, Avancé, Intermédiaire, Débutant), puis ordre des catégories, puis tag le plus utilisé de la CVthèque, puis ordre alphabétique. Liste des filtres enregistrés : 5 tags maximum par filtre (niveau recherché), puis « +N ». Colonne Tags de la liste des candidats : 4 tags maximum ; avec des tags allumés dans les filtres, les tags de la recherche passent en premier, puis les autres, chaque groupe trié selon la règle commune ; « +N » avec la liste des autres tags et niveaux au survol.
- **D201** : Liste des candidats, colonne Tags (25/11) : au survol, au focus clavier ou au clic sur la cellule, un calque affiche toutes les catégories de tags (ordre de l’écran Tags candidats) avec, pour chacune, le nombre et tous les tags du candidat avec leur niveau (couleur et jauge), triés niveau décroissant ; « Aucun tag » si la catégorie est vide. Le clic sur la cellule n’ouvre pas la fiche candidat.
- **D202** : Tags obligatoires dans les filtres (25/11) : chaque tag allumé dans « Filtrer par tags » porte un cadenas ; un clic rend le niveau minimum obligatoire (tag marqué d’un cadenas, contour renforcé), un nouveau clic le rend facultatif. Le clic sur le tag continue de faire monter le niveau. Algorithme : un candidat qui n’a pas un tag obligatoire au niveau minimum est exclu des résultats quel que soit son pourcentage ; les tags obligatoires comptent ensuite dans le calcul comme les autres. Popin de matching : mention « obligatoire » et bandeau d’exclusion le cas échéant ; règles de matching mises à jour (section « Tags obligatoires »). Les filtres enregistrés conservent les tags obligatoires.
- **D203** : Recherche IA des candidats (25/11) : champ « Recherche IA » sous les filtres par tags (phrase libre, Entrée ou « Rechercher », sans exemples affichés). L’IA extrait des critères affichés en pastilles (tags cités, version d’une technologie, années d’expérience minimum, profil, localisation, disponibilité) et note chaque critère de 0 à 100 % à partir du CV, des entretiens et des tags ; matching IA = moyenne des critères (proximité texte si aucun critère reconnu). Colonnes : « Matching » renommée « Matching tag » ; « Matching IA » ajoutée si une recherche IA est lancée (clic : popin critère par critère avec ce que dit le profil) ; « Matching tag + IA » = moyenne des deux si tags et IA sont combinés. Les trois colonnes sont triables ; seuil et tri par défaut sur la combinaison (ou le seul matching présent). Les règles de matching décrivent les trois calculs. Les filtres enregistrés conservent la phrase IA.
- **D204** : Colonne Matching unique (25/11) : les colonnes « Matching tag », « Matching IA » et « Matching tag + IA » sont fusionnées en une colonne « Matching ». Dans chaque cellule, une ligne compacte par matching disponible (libellé Tag / IA / Tag + IA, mini-jauge colorée, pourcentage), sans cadre ni pastille pour densifier ; la ligne servant au tri est mise en avant. Clic sur Tag ou IA : popin de détail correspondante ; survol de Tag + IA : rappel des deux valeurs. Tri : bouton dans l’en-tête de la colonne (« Tag + IA ↓ ») ouvrant un menu : choix du matching (Tag, IA, Tag + IA) et du sens (décroissant, croissant) ; par défaut Tag + IA décroissant, ou le seul matching disponible. Icône « i » : règles de matching.
- **D205** : Fiche candidat (25/11) : l’onglet Profil reprend toutes les données saisies à la création (identité et coordonnées, profil LinkedIn, titre, expérience, disponibilité, prétentions, positionnement, source) et les compétences et tags par catégorie avec leur niveau. Nouvel onglet « Appels et ConfCall » (remplace « Entretiens ») : bloc Appels Aircall rattachés automatiquement par le numéro de téléphone (accordéon : synthèse IA, sujets clés, compte rendu, actions avec création de tâche ou rappel, transcription), comme le détail d’un prospect ; bloc ConfCall Read AI sans rattachement automatique : bouton « Ajouter un compte rendu de ConfCall », choix d’une date, liste des ConfCall du compte Read AI de l’utilisateur connecté (heure, durée, participants ; participant reconnu mis en avant ; déjà ajoutée non sélectionnable), clic = ajout de la ConfCall (date, heure, durée) avec synthèse, sujets clés, compte rendu et actions récupérés depuis Read AI.
- **D206** : Fiche candidat, onglets (25/11) : « Appels » (Aircall) et « ConfCall » (Read AI) deviennent deux onglets distincts. Nouvel onglet « Localisation » : adresse (saisie puis géocodage), carte centrée sur l’adresse (environ 10 km autour) avec un repère déplaçable (glisser ou double-clic), latitude et longitude mises à jour ; « Enregistrer la localisation ». Une nouvelle adresse ou un repère déplacé remplace la localisation précédente.
- **D207** : Liste des candidats, vue carte (25/11) : bascule Tableau / Carte au-dessus de la liste (même filtres : tags, recherche IA, critères). Carte de France avec un repère par candidat localisé (couleur selon le matching de tri). Survol ou clic d’un repère : carte d’information (initiales, nom, titre, expérience, adresse, disponibilité, TJM et salaire, matchings, tags) avec le lien « Ouvrir la fiche dans un nouvel onglet ». Champ adresse au-dessus de la carte : la carte se centre sur l’adresse avec une vue d’environ 10 km autour (cercle de 10 km) ; « France entière » revient à la vue nationale. Les candidats sans localisation sont comptés à part. En production : fond de carte OpenStreetMap ou IGN et géocodage API Adresse (BAN).
- **D208** : Liste des candidats, filtres TJM, salaire et disponibilité (25/11) : TJM HT min et max, salaire brut annuel min et max (k€) ; disponibilité Tous / Disponibles / Indisponibles et « disponibles au plus tard le » (date). Les anciens critères « Disponibilité » et « TJM max » sont retirés de « Autres critères ». Saisie (formulaire candidat) : Disponible / Indisponible, et pour Indisponible une date « jusqu’au » facultative ; après cette date le candidat est automatiquement considéré disponible (« Disponible depuis le … ») ; sans date, indisponible jusqu’à nouvel ordre. Colonne Disponibilité : pastille verte (disponible), orange (indisponible jusqu’au …), rouge (indisponible sans date). Tri par défaut : matching puis disponibles d’abord.
- **D209** : Liste des candidats, disposition (25/11) : trois blocs de filtres successifs : « Filtrer par tags », « Recherche IA », « Autres critères » (critères ville et statut, TJM HT min / max, salaire brut min / max, disponibilité et date). La bascule Tableau / Carte est en début de la barre d’outils de la liste, avant les onglets CVthèque / À vérifier, dans les deux vues.
- **D210** : Candidat, écrans unifiés (25/11) : création, modification et fiche partagent les mêmes onglets. Formulaire (création et modification) : Profil, Localisation, CV (création) / CV et versions (modification), Positionnements. Fiche : Profil, Appels, ConfCall, Localisation, CV et versions, Positionnements ; bouton « Modifier » qui ouvre le formulaire en modification. Correspondance des données (formulaire → fiche) : Source (création seulement) → Profil › Positionnement et source ; Prénom, Nom, Email, Téléphone, Profil LinkedIn → Profil › Identité et coordonnées ; Titre, Expérience → Profil › Profil (et en-tête) ; Synthèse → Profil › Synthèse ; Compétences et tags (niveaux) → Profil › Compétences et tags ; Disponibilité (disponible / indisponible jusqu’au) → Profil › Disponibilité et prétentions (et en-tête) ; TJM, salaire → Profil › Disponibilité et prétentions ; Adresse, coordonnées (carte) → Localisation (et adresse dans Identité) ; CV déposé, nouvelles versions → CV et versions ; Positionnement sur un besoin → Positionnements (et Positionnement et source). Appels Aircall et ConfCall Read AI : consultation seule dans la fiche (pas dans le formulaire). En création : un seul CV, sans historique ; pas d’appels ni de ConfCall. (Mise à jour D278 : onglet Certifications après Tags ; la fiche regroupe Appels, ConfCall et Emails dans l’onglet Échanges.)
- **D211** : Positionnements, sélecteur riche (25/11) : partout où l’on positionne une personne sur un besoin, la liste déroulante devient un champ avec autocomplétion et options riches. Choix d’un besoin (formulaire candidat › Positionnements, fiche candidat › bouton « Positionner ») : référence, intitulé, client, lieu, TJM, délai restant (signalé en rouge sous 12 h) ; recherche sur l’intitulé, le client, le lieu ou la référence. Choix d’une personne (fiche besoin › Positionner) : candidats et consultants, avec titre, expérience, ville, TJM et disponibilité (ou fin de mission / intercontrat). Clavier : flèches et Entrée ; la sélection s’affiche en carte sous le champ. Couple besoin + candidat unique.
- **D212** : Formulaire candidat (création et modification, 25/11) : plus de barre d’actions en bas de page ; « Annuler » et « Créer le candidat » (ou « Enregistrer les modifications ») sont en haut à droite, juste après le bouton de retour (« Candidats » ou « Fiche du candidat »).
- **D213** : Ajout d’un candidat par CV ou LinkedIn (25/11) : depuis la popin « Ajouter un candidat » de la liste, le choix « Importer un CV » ou « Récupérer » (URL LinkedIn) lance le traitement IA ; une animation de latence s’affiche dans la popin (étapes : lecture, identité, expériences, compétences en tags, niveaux, doublons ; barre de progression ; durée habituelle 5 à 15 s ; Annuler possible), puis le formulaire s’ouvre prérempli. Dans le formulaire lui-même (création ou modification), déposer un CV ou saisir une URL LinkedIn n’entraîne aucune analyse IA : le CV est simplement joint (nouvelle version en modification) et l’URL enregistrée, les champs saisis ne sont pas modifiés.
- **D214** : Ajout d’un candidat, doublon possible (25/11) : contrôle à l’ouverture du formulaire prérempli et à chaque modification de l’email, du téléphone, de l’URL LinkedIn ou du nom (correspondance exacte sur email, téléphone, URL LinkedIn ; nom identique ou proche). Si un candidat existant ressemble, un gros bloc d’avertissement s’affiche au-dessus des onglets : nombre de candidats, liens vers leurs fiches (ouverture dans un nouvel onglet) avec référence, nom, titre, ville, date d’ajout et motif. Une croix ferme l’avertissement si le doublon n’est pas justifié ; la décision est tracée. La création reste possible.
- **D215** : Candidat, onglets Expérience, Tags et Hobbies (25/11) : ordre des onglets dans le formulaire (création, modification) et la fiche : Profil, Expérience, Tags, puis Localisation, Hobbies, CV, Positionnements (la fiche ajoute Appels et ConfCall après Tags). Expérience : blocs répétables (titre obligatoire, entreprise, projet, période, description courte, description longue), ajout, suppression, réordonnancement ; préremplis par l’IA depuis le CV ou LinkedIn ; fiche : frise avec description longue dépliable. Tags : les quatre catégories isolées dans leur onglet (retirées de Profil). Hobbies : champ libre. Correspondance formulaire → fiche : Expérience → Expérience ; Tags → Tags ; Hobbies → Hobbies. (Mise à jour D278 : Profil, Expérience, Tags, Certifications, Échanges [Appels, ConfCall, Emails], Localisation, Hobbies, CV et versions, Positionnements.)
- **D216** : CVthèque (25/11) : l’entrée de menu Sourcing › « Candidats » et le titre de la page liste deviennent « CVthèque » (fil d’Ariane et bouton retour des pages candidat aussi) ; l’onglet de la liste « CVthèque » devient « Tous les candidats ». Le nombre de candidats n’est plus répété dans le bloc « Autres critères » (il reste au-dessus du tableau).
- **D217** : Fiche candidat › Modifier (25/11) : le formulaire de modification s’ouvre sur l’onglet consulté (Profil, Expérience, Tags, Localisation, Hobbies, CV et versions → CV, Positionnements) ; depuis Appels ou ConfCall (sans équivalent dans le formulaire), il s’ouvre sur Profil. Les boutons « Modifier » des blocs Expériences et Tags ouvrent directement l’onglet correspondant.
- **D218** : CVthèque, blocs pliables (25/11) : « Filtrer par tags », « Recherche IA » et « Autres critères » se plient et se déplient (chevron ou clic sur le titre) ; par défaut, « Filtrer par tags » est ouvert, « Recherche IA » et « Autres critères » sont fermés. Bloc fermé : seul l’en-tête reste visible, avec un rappel des filtres actifs (« 3 tags actifs », « recherche active », « 2 critères actifs ») ; les filtres restent appliqués. L’état plié / déplié est mémorisé par utilisateur.
- **D219** : Candidat, statut et ouvertures (25/11) : nouveau bloc « Statut actuel » en tête de l’onglet Profil (Freelance ou CDI, cartes radio), mis en avant partout : pastille à côté du nom dans la CVthèque, en-tête de la fiche, carte d’information de la vue carte. Bloc « Disponibilité et prétentions » : interrupteur « Ouvert au freelance » suivi du TJM (champ réduit, masqué si l’interrupteur est éteint), puis interrupteur « Ouvert au CDI » suivi du salaire brut annuel (même règle). Bloc « Profil » : champ Expérience supprimé (l’expérience se décrit dans l’onglet Expérience), Synthèse sur 6 lignes. CVthèque : colonnes séparées « TJM HT » et « Salaire brut » ; si le candidat n’est pas ouvert au freelance (ou au CDI), une icône croix remplace la valeur avec un calque explicatif ; les filtres TJM (ou salaire) excluent les candidats non ouverts. Fiche, onglet Profil : même mise en page que le formulaire (gros blocs numérotés les uns sous les autres : Statut actuel, Identité et coordonnées, Profil, Disponibilité et prétentions, Positionnement et source) en lecture.
- **D220** : Fiche contact CRM et détail d’un prospect (même page, 25/11) : onglets Profil (fiche prospect, société, contact premium, indicateurs et affaires), Appels (Aircall, rattachés par le téléphone), ConfCall (Read AI : ajout d’un compte rendu par date puis choix de la ConfCall, comme pour les candidats), Lemlist (historique des ajouts aux campagnes : date, campagne, auteur, statut dans la campagne ; « Ajouter à une campagne » à tout moment via l’API Lemlist), Localisation (adresse, par défaut celle de la société, carte avec repère déplaçable), ESN (besoins de la société, étiquette « Ce contact » quand le contact est l’interlocuteur, triés en tête), Solution (appels d’offres de la société avec étiquette « Contact privilégié » ; chiffrages et propositions de la société avec étiquette « Interlocuteur privilégié »). Cette vue à onglets est la fiche contact par défaut (clic sur un contact dans la liste, la fiche société, etc.). Liste des contacts : colonne « Affaires » renommée « Affaires ESN » (nombre et flèche vers la liste des besoins ESN de la société) et nouvelle colonne « Affaires Solution » (nombre et flèche vers la liste des chiffrages et propositions liés au contact).
- **D221** : Formulaire candidat, Disponibilité et prétentions (25/11) : deux colonnes ; à gauche l’interrupteur « Ouvert au freelance » puis, s’il est activé, le TJM HT ; à droite l’interrupteur « Ouvert au CDI » puis le salaire brut annuel. Montants saisis en nombre seul (ex. 680, 58 000) avec l’unité affichée dans le champ et non modifiable (« € HT / jour », « € brut / an »). Champ « Jusqu’au » réduit à la largeur d’une date. Disponible / Indisponible : deux boutons compacts, sans bandeau de fond sur toute la largeur.
- **D222** : Formulaire candidat, onglet Tags (25/11) : chaque catégorie est une carte distincte avec sa couleur (techniques bleu, fonctionnelles violet, IA vert, soft skills ambre, couleur choisie pour une catégorie ajoutée) : liseré coloré à gauche, en-tête teinté avec icône, nom, sous-titre descriptif et compteur des tags sélectionnés dans la couleur de la catégorie.
- **D223** : Localisation (candidat, contact, 25/11) : carte au rendu Google Maps (plan, rues, parcs, cours d’eau, repère rouge, boutons Plan / Satellite et zoom + / −) ; en production, intégration Google Maps JavaScript API (fond, géocodage via Geocoding API, repère déplaçable). Latitude et longitude affichées sur une seule ligne. Formulaire candidat : après avoir déplacé le repère, « Valider la localisation » confirme la position (statut « Position à valider » / « Position validée ») ; l’enregistrement du candidat reprend la position validée.
- **D224** : CV et versions (fiche et modification du candidat, 25/11) : liste du plus récent au plus ancien ; chaque version affiche le nom du fichier, la date de dépôt complète avec l’année, l’auteur ou la source, la taille et le statut (En vigueur / Remplacé), avec deux icônes : Visualiser (aperçu intégré dans une popin) et Télécharger.
- **D225** : CV au format CELANEO (25/11) : sur chaque version de CV, icône « Format CELANEO » : popin de choix des formats (Word .docx et / ou PDF, anonymisation facultative) puis génération. Les fichiers générés s’affichent sous le CV source (format, nom, version, date et auteur de génération) avec Visualiser, Télécharger et Remplacer (dépôt d’un fichier modifié à la main, qui remplace le fichier et s’ajoute à l’historique dépliable). Si une version CELANEO existe déjà dans un format demandé, une popin propose de créer une nouvelle version (v2, v3… ; toutes conservées et affichées) ou d’écraser la dernière version existante (tracé).
- **D226** : Modèle CV (25/11) : nouvelle entrée de menu « Modèle CV » sous « Deck », réservée au Directeur du développement, aux niveaux hiérarchiques supérieurs (administrateur, super administrateur) et aux Responsables de BU ESN. Page : explication (le PDF sert de gabarit ; valeurs dynamiques entre crochets, y compris nom, fonction, email et téléphones du commercial en charge, choisis à chaque génération), modèle en vigueur (Visualiser l’aperçu avec les crochets, Télécharger), versions précédentes, liste des valeurs dynamiques, « Mettre à jour le modèle » (dépôt d’un nouveau PDF qui devient le modèle en vigueur ; les CV déjà générés ne changent pas). Fiche candidat, popin « Transformer le CV au format CELANEO » : sélecteur avec autocomplétion du contact CELANEO indiqué sur le CV (directeurs du développement, commerciaux ESN, responsables de BU ESN, managers ESN, delivery ESN ; fonction, email, téléphones) et explication du remplacement des valeurs [NOM_COMMERCIAL], [FONCTION_COMMERCIAL], [EMAIL_COMMERCIAL], [TEL_MOBILE_COMMERCIAL], [TEL_FIXE_COMMERCIAL] ; le contact retenu est affiché sur chaque fichier généré. Chaque fichier CELANEO généré affiche aussi le commercial indiqué sur le CV et la mention « Anonymisé » ou « Nominatif ». Dans l’historique d’un fichier CELANEO, chaque fichier conservé (génération initiale, régénération, remplacement à la main) peut être visualisé et téléchargé.
- **D227** : CV CELANEO, règle de nommage (25/11) : AAAAMMJJ_CV_CELANEO_NOM-Prénom_vN.ext (date de génération ou de remplacement, numéro de version par format) ; si le CV est anonymisé, les initiales remplacent le nom et le prénom (AAAAMMJJ_CV_CELANEO_AM_vN.ext). Un fichier remplacé à la main est renommé selon la même règle (nom du fichier déposé conservé dans l’historique). Règle rappelée dans l’onglet CV et versions et dans la page Modèle CV. Historique : icônes Visualiser (œil) et Télécharger (flèche) juste à droite du nom de chaque fichier, sans cadre ni fond ; historique trié du fichier le plus récent au plus ancien. Remplacement : composant de dépôt standard (glisser-déposer ou Parcourir, format attendu Word .docx ou PDF selon le fichier, taille maximale).
- **D228** : CV et versions, blocs repliables (25/11) : chaque CV ayant des fichiers CELANEO affiche, sur la ligne de son statut (En vigueur / Remplacé), une pastille « CELANEO · N » (nombre de fichiers générés, formats en infobulle) et un chevron pour afficher ou masquer le détail des fichiers générés ; état mémorisé.
- **D229** : Plier / déplier, comportement uniforme (25/11) : partout (blocs de filtres de la CVthèque, blocs CV et versions, accordéons d’appels et de ConfCall, blocs repliables, messages des leads), l’indicateur est une simple flèche sans contour ni fond : vers le bas quand le bloc est replié, vers le haut quand il est déplié. Un clic sur une zone vide d’un bloc (en-tête ou zone blanche, hors boutons, champs et liens) le replie ou le déplie.
- **D230** : Fiche candidat, en-tête « Prétentions » (25/11) : une ligne par ouverture : « Freelance · TJM € HT / jour » et « CDI · salaire € brut / an » ; si le candidat n’est pas ouvert, la ligne indique « Pas ouvert au freelance » ou « Pas ouvert au CDI ». Adéquation et Positionnements reflètent le positionnement en cours (ou « Aucun »). Données de démonstration variées sur les premiers candidats (disponible, indisponible jusqu’à une date, disponible depuis une date passée, indisponible sans date ; freelance seul, CDI seul, les deux ; avec ou sans positionnement) ; la fiche affiche le candidat cliqué dans la liste.
- **D267** : ConfCall Read AI (26/11) : nouvelle rubrique de menu « ConfCall Read AI », sous Appels Aircall, avec Read AI commerciaux (E-141), Read AI sourcing (E-142), Read AI SDR (E-143). Même logique que les appels Aircall : journal issu de l’API Read AI (date, début, fin, sens organisée / reçue, durée, collaborateur, interlocuteur reconnu par son email, activité, outil, statut À rattacher / À confirmer / Confirmé), filtres par statut et par sens, recherche Contact et Candidat, rattachement à une fiche existante ou création d’un contact ou d’un candidat, détail avec synthèse. Appels Aircall : filtres par statut Tous, À rattacher, À confirmer, Confirmés, Supprimés. Ma journée : bloc « Appels et ConfCall à traiter » avec quatre carrés mis en avant (appels à rattacher, appels à confirmer, ConfCall à rattacher, ConfCall à confirmer) et, pour les responsables, le détail par personne.
- **D268** : Certifications des candidats (26/11) : nouvelle entrée Paramètres › Certifications (E-144), sous Tags candidats, mêmes profils (administrateurs, DD, BU, Commercial ESN, Delivery ESN). Référentiel sans niveau : intitulé unique, organisme, domaine, nombre de candidats liés ; ajout, modification (appliquée à tous les candidats liés), suppression avec la même logique que les tags : retirer la certification de tous les candidats liés ou la remplacer par une autre, existante ou créée à la volée. CVthèque, bloc Autres critères : choix multiple de certifications, contrainte cumulative (le candidat doit les avoir toutes). Fiche candidat : onglet Certifications juste après Tags, avec « Modifier les certifications » (formulaire sur l’onglet Certifications) et « Gérer le référentiel ». Formulaire candidat (création et modification) : onglet Certifications à droite de Tags pour lier ou retirer des certifications du référentiel.
- **D269** : CVthèque et lecture des emails (26/11) : la CVthèque est enrichie directement par la lecture des emails, pour les Delivery ESN qui ont connecté leur Gmail (seules leurs boîtes créent des candidats « à vérifier », D278). Un candidat « À vérifier » n’est créé automatiquement que si le CV contient le nom ET le prénom de la personne : les CV anonymisés envoyés par des sociétés (sous-traitance de rang 2) sont ignorés. File « À vérifier » : icône corbeille à droite du bouton « Vérifier » sur chaque ligne, suppression définitive immédiate sans pop-in de confirmation. Fiche d’un candidat à vérifier : bouton « Supprimer » à côté de « Marquer comme vérifié », même suppression définitive sans confirmation, puis retour à la file.
- **D270** : Candidats à l’étranger (26/11) : les candidats créés automatiquement (« À vérifier ») par la lecture des emails sont estampillés « à l’étranger » par l’IA quand le téléphone du CV a un indicatif étranger ; le pays est déduit de l’indicatif quand c’est possible. CVthèque : icône globe à droite du nom dans la colonne Candidat, avec un calque au survol (« Candidat à l’étranger », pays, origine IA ou fiche). Autres critères : « France uniquement » par défaut (profils à l’étranger masqués) ou « France et étranger ». Fiche et formulaire candidat, bloc Identité et coordonnées : interrupteur « Profil à l’étranger » (France par défaut) et pays facultatif ; une saisie manuelle remplace l’estampille IA.
- **D271** : Mise à jour du profil par le candidat (26/11) : quand un candidat de la CVthèque met à jour son profil via le lien sécurisé, la date est enregistrée. CVthèque, colonne Candidat : badge vert très visible « Mis à jour aujourd’hui / hier / il y a N jours », affiché pendant 8 jours glissants, avec au survol la date exacte et les jours restants. Autres critères : filtre « Mise à jour par le candidat » : Indifférent (défaut), 8 derniers jours glissants, ou période libre (date de début, date de fin).
- **D272** : Pop-in et sélection de texte (26/11) : une pop-in ne se ferme que sur un clic commencé ET terminé sur le fond grisé. Sélectionner le contenu d’un champ (objet, corps du message…) en glissant la souris hors de la fenêtre, puis l’effacer, ne ferme plus la pop-in. Règle appliquée à toutes les pop-in (lien sécurisé candidat compris).
- **D273** : Titre de la page du lien sécurisé candidat (26/11) : sur-titre « Espace candidat · CELANEO TECH », titre « Mettez à jour votre profil candidat », puis la phrase d’accueil « Bonjour {prénom}, {collaborateur} vous propose de mettre à jour votre profil… ». Un candidat qui arrive sur une autre page voit « Votre espace pour mettre à jour votre profil candidat » et le bouton « Mettre à jour mon profil ». Plus de libellé « lien candidat » côté candidat.
- **D274** : Remplacée par D275 (26/11) : la page du lien sécurisé repart de l’étape 1 à chaque ouverture ; le bouton maquette « Rejouer » devient « Modifier à nouveau mon profil ».
- **D275** : Validité du lien sécurisé candidat (26/11) : le lien n’est plus à usage unique. Il est utilisable autant de fois que voulu pendant 15 jours après son envoi (au lieu de 7 jours, une utilisation), puis il expire. Chaque ouverture repart de l’étape 1 avec les dernières informations enregistrées ; chaque enregistrement met à jour la fiche et la date « Mis à jour par le candidat ». Écran « Merci » : date d’expiration rappelée et bouton « Modifier à nouveau mon profil ». Écran d’expiration : « valables 15 jours ». Un nouvel envoi génère un nouveau lien de 15 jours. Email d’envoi et fenêtre du lien mis à jour en conséquence.
- **D276** : Certifications dans le parcours candidat et « Autres certifications » (26/11) : nouvelle étape 4 « Vos certifications » dans la mise à jour du profil par lien sécurisé (7 étapes au lieu de 6) : toutes les certifications du référentiel proposées en cases à cocher (recherche, sélection multiple, celles déjà liées précochées) et champ libre « Autres certifications » pour celles absentes du référentiel. Fiche candidat et formulaire Modifier, onglet Certifications : bloc texte « Autres certifications » (une par ligne), modifiable et enregistrable, qui affiche aussi la saisie du candidat avec la mention « saisi par le candidat via le lien sécurisé » et la date. Une saisie libre ne crée pas de certification dans le référentiel.
- **D277** : Préparation du rendez-vous par l’IA (26/11) : fiche candidat, onglet Positionnements, bouton à icône IA « Préparer le RDV » sur chaque positionnement. La fenêtre présente : taux d’adéquation, synthèse du matching entre le CV et le besoin, attendus du besoin, points forts justifiés, points faibles et écarts avec leur niveau, préconisations d’entraînement et points à travailler par le candidat (avec durée estimée), questions probables du client. Sources : CV en vigueur, tags, certifications, fiche besoin. Actions : Régénérer, Copier, PDF. Mise à jour D278 : document interne jamais envoyé au candidat ; disponible à partir de « Candidat présenté » ; dernière version conservée.
- **D278** : Réponses du 26/11 (revue Sourcing, CRM, Appels, Read AI). Sourcing : candidats « à vérifier » créés uniquement depuis les boîtes Gmail des Delivery ESN ; corbeille, « Supprimer » de la fiche et « Supprimer » (ex-« Rejeter ») de la fenêtre Vérifier = suppression définitive, réservée à Delivery ESN et au-dessus ; « France uniquement » ne vaut que pour la liste de la CVthèque (le compteur « Tous les candidats » le suit), pas pour le matching des besoins ni les statistiques ; le candidat peut indiquer qu’il réside à l’étranger (et le pays) à l’étape Localisation du lien sécurisé ; certifications : année d’obtention facultative, certifications requises et appréciées sur un besoin, prises en compte au matching (pastille « Certif. x/y » sur la fiche besoin) ; badge « Mis à jour » seulement pour les mises à jour du candidat via le lien ; préparation du RDV interne, à partir de « Candidat présenté », dernière version conservée ; CV reçu par email pour un candidat existant = nouvelle version en vigueur, sans validation, « capté par email dans la boîte Gmail de {Delivery ESN} » (exemple : Léa LEMAIRE) ; formulaire candidat : certifications, autres certifications et résidence enregistrées avec le formulaire (Annuler les abandonne) ; fiche candidat : Appels, ConfCall et Emails regroupés dans l’onglet Échanges. CRM : une seule fiche par personne, historique des postes, « Changement de poste » ; email et téléphone uniques dans Pulsar (contacts et candidats) : saisie d’un email ou d’un téléphone existant = pop-in immédiate avec lien vers la fiche existante, création bloquée. Appels Aircall : un appel est toujours relié à une personne (numéro de standard enregistré sur une personne de la société) ; suppression d’un appel définitive après confirmation, filtre « Supprimés » retiré ; appel non rattaché : reste indéfiniment à traiter ; détail d’un numéro inconnu consultable avec Rattacher / Créer. ConfCall Read AI : liaison à un ou plusieurs interlocuteurs ; suppression définitive après confirmation. Statistiques des appels : onglets par type de profil (Prospection = SDR, Sourcing = Delivery, Commercial = commerciaux) ; chacun ne voit que ses propres chiffres, managers, BU, DD et administrateurs voient leur équipe. Avatars avec initiales partout où l’on liste des collaborateurs. Inchangés : « Ne pas rattacher » un email, deux entrées « Statistiques » pour le Delivery ESN, menu RH de la direction.
- **D279** : Plan de recrutement et fiche de poste (26/11) : clic sur un poste du plan (E-105) = fiche de poste E-145 avec navigation par onglets comme la fiche candidat : Poste, Calendrier, Budget, Recrutement, Candidats. Onglet Candidats : même tableau que la liste de la CVthèque, avec sous chaque ligne une ligne fusionnée portant le commentaire propre au positionnement sur ce poste (tronqué à 3 lignes, chevron pour afficher / masquer), modifiable à tout moment (crayon) ; ✕ retire le candidat du poste après confirmation (il reste dans la CVthèque). Ajout d’un candidat par autocomplétion sur la CVthèque, ou « Rechercher par IA » : pop-in de propositions par matching fiche de poste / CVthèque (score, compétences communes, ville, disponibilité), lien unitaire ou par sélection. Fiche candidat : bouton « Lier à une fiche de poste » à droite de « Positionner » (pop-in, autocomplétion sur les postes ouverts, commentaire facultatif) et bloc « Fiches de poste » dans l’onglet Positionnements ; le tableau des positionnements n’a plus de bouton Exporter. Menu Sourcing : Tags candidats et Certifications en fin de rubrique, après Statistiques, sous un filet et en style atténué (administration du sourcing).
- **D280** : Commercial ESN recalé sur le cahier des charges CRM (§6, 26/11). Pipeline ESN (menu Commercial ESN) : titre « Pipeline ESN », uniquement les besoins régie, étapes et probabilités du §6.2 : Besoin reçu 5 %, Besoin qualifié 15 %, Candidat présenté 30 %, Entretien client 50 %, Retenu 80 %, Contrat signé 100 % (création de la mission), Perdu 0 % (motif obligatoire : prix, profil, délai, besoin annulé, concurrent) ; critères de sortie affichés ; chrono 48 h sur les besoins reçus sans CV présenté ; plus de vue « Forfait » ni de donnée Solution (le pipeline Solution reste sous Commercial Solution avec ses étapes §5.1, et ne remplace plus jamais le pipeline ESN selon l’activité choisie). Les anciennes étapes communes (Nouvelle, Qualifiée, Profil proposé, Accord oral, Signée, Perdue) sont remplacées pour la régie. Prospection, popin de confirmation de l’issue d’appel : qualification et activité en tête ; « En cours » avec l’activité ESN ou Solution et ESN rend l’ajout au CRM obligatoire (« Oui » coché, « Non » grisé) ; à la confirmation, une entrée « Besoin reçu » est créée dans le Pipeline ESN pour la société et le contact (pastille « Depuis la prospection »).
- **D281** : Pipeline Solution et étiquette Urgent (26/11). Pipeline Solution : les colonnes deviennent une frise horizontale cliquable des étapes (RDV obtenu, Découverte, Atelier / cadrage, Proposition envoyée, Négociation, Accord verbal, Signé, Perdu), chacune avec le nombre d’affaires et le nombre d’urgentes ; un clic affiche dessous uniquement les cartes de l’étape. Carte : affaire, étiquette Urgent, société, contact, date d’entrée dans l’étape (et nombre de jours), estimation tarifaire (dont récurrent), offre, commercial en charge avec avatar ou « Commercial à affecter », douleur à documenter, motif de perte, prochaine action. Étiquette Urgent : activable ou désactivable sur chaque prospect de l’écran Suivi des appels (liste des appels à traiter) ; interrupteur « Urgent » dans la popin d’issue d’appel du mode appels pour l’issue « Joint · intéressé » ; reportée sur les cartes des pipelines Solution et ESN créées depuis la prospection. Une issue « En cours » avec l’activité Solution (ou Solution et ESN) crée une affaire « RDV obtenu » à affecter dans le pipeline Solution.
- **D282** : Hébergement et infogérance (26/11) : nouvelle entrée de menu « Héberg. & infogérance » (E-146) pour avant-vente Solution, ADV, Delivery Solution, Commercial Solution, Directeur du développement, administrateurs et super administrateur. Liste des prestations récurrentes vendues : code affaire, intitulé, type (hébergement, infogérance, hébergement et infogérance, noms de domaine), société du CRM, périodicité (mensuelle, tous les 2 mois, trimestrielle, semestrielle, annuelle, tous les X mois), dernière période facturée, prochaine facture, montant HT de la période, statut (en retard si la période suivante a commencé depuis plus de 7 jours, à facturer si elle commence dans les 30 jours, à jour sinon). Filtres : statut (dont à facturer et en retard), client, périodicité, période de la prochaine facture ; en haut à droite, chiffre d’affaires HT annualisé des prestations filtrées et montant restant à facturer. Code affaire HEB-{5 lettres client}-{numéro incrémental unique sur 5 chiffres} généré à la création, à rappeler dans les factures Pennylane : la synchronisation Pennylane rattache les factures à la prestation (fiche E-147) et met à jour la dernière période facturée. Revalorisations : historique des tarifs à gauche sur la fiche ; un tarif s’applique jusqu’à la date d’effet du suivant (« à partir du »). Création et modification : E-146C.
- **D283** : Pipelines Solution et ESN en miroir (26/11) : mêmes vues Kanban, Liste et Équipe (Équipe pour BU, DD, administrateurs). Vue Kanban = frise des étapes : numéros 1, 2, 3… sur une première ligne reliée, titre de l’étape centré dessous avec un petit rond indiquant le nombre de cartes, pastille Urgent (nombre) ; au survol, calque au style commun (fond noir, comme le calque d’une société), placé juste sous l’étape, avec la probabilité, le nombre de cartes et d’urgentes, le montant estimé et le critère de sortie ; un clic affiche dessous les cartes de l’étape. Cartes communes : la carte n’est plus un lien global (rien ne se souligne au survol de la carte) ; titre avec lien explicite « Voir l’affaire » (Solution) ou « Voir le besoin » (ESN) ; société cliquable vers la fiche société, rendue comme dans la colonne Société des contacts du CRM (seul le nom se souligne au survol, petite flèche, calque) ; contact cliquable vers la fiche contact ; date d’entrée dans l’étape, estimation, commercial ou « à affecter », étiquette Urgent, prochaine action.
- **D284** : Contexte de menu (26/11) : une page de détail ouverte depuis le contenu d’un écran (affaire, besoin, projet, candidat, contact…) garde allumée l’entrée de menu d’où l’on vient, avec sa rubrique ouverte et un petit chevron « › » après le libellé ; le fil d’Ariane reprend la rubrique (ex. Commercial ESN › Pipeline ESN › AF-2026-031, Commercial Solution › Pipeline Solution › AF-2026-041). Règle : si la page est elle-même une entrée de menu, c’est elle qui est allumée ; sinon, une correspondance fixe quand elle existe (affaire Solution → Pipeline Solution, affaire ESN → Pipeline ESN, projet → Pipeline Solution) ; sinon, la dernière entrée de menu cliquée (ex. fiche besoin ouverte depuis le Pipeline ESN → Pipeline ESN).
- **D285** : Cartes des pipelines Solution et ESN (26/11) : l’étiquette Urgent passe à droite du titre ; l’angle en haut à droite porte un bouton rond avec une grande flèche, sans texte, qui ouvre la fiche de l’affaire (Solution) ou du besoin (ESN) ; libellé « Voir l’affaire » / « Voir le besoin » en infobulle et pour les lecteurs d’écran. Le titre reste cliquable.
- **D286** : Liste des besoins (26/11) : colonne « Reçu le » avec le mois abrégé et l’année (6 nov. 2026), et l’heure en petit à la ligne (9 h 10).
- **D287** : Besoin ESN (26/11) : le besoin est l’affaire ESN (plus d’affaire liée) ; depuis un besoin, on lie seulement un contrat. Formulaire : intitulé, société et contact obligatoirement du CRM ; réception (date et heure, départ du chrono de 48 h) et canal d’acquisition (Appel SDR, Référencement client, Salon, Réseautage, Développement d’un client existant, Autre), choisi seulement pour un besoin créé directement ; venant d’un déroulé tracé (lead site ou salon → liste d’appels → appel SDR → RDV), canal « Appel SDR » verrouillé et traçabilité complète affichée ; profil recherché (description, expérience, lieu, télétravail) ; tags avec la même saisie que la création d’un candidat ; certifications requises et appréciées ; conditions (TJM visé, démarrage, durée, nombre de postes) ; équipe (Delivery en charge, commercial en charge) ; note. Fiche besoin à onglets comme la fiche candidat : Besoin, Réception, Profil recherché, Tags, Certifications, Conditions, Équipe, Candidats (positionnement par autocomplétion sur la CVthèque, retrait avec confirmation, double présentation bloquée, matching classé). Fiche candidat › Positionnements : bouton « + » (Commercial ESN, Manager, BU, DD, administrateurs, Delivery ESN) pour positionner sur un besoin ESN ouvert via une pop-in avec autocomplétion détaillée. Menu : Tags candidats et Certifications quittent Sourcing pour la rubrique Paramètres (créée pour les profils qui n’en avaient pas, dont Delivery ESN).
- **D288** : Menu (26/11) : l’entrée Fournisseurs (E-24) passe sous la rubrique RH.
- **D289** : Ressources (26/11) : colonne Statut (Salarié ou Freelance) et filtre Tous / Salariés / Freelances au-dessus du tableau.
- **D290** : Documents réglementaires (26/11) : filtre par société du groupe (toutes, CELANEO TECH, GROUPE CELANEO…) au-dessus du tableau et colonne Société.
- **D291** : Planning (26/11) : calendrier plus haut d’un tiers : une heure passe de 48 à 64 px en vues jour et semaine (8 h à 19 h), cases du mois de 104 à 139 px.
- **D292** : Paramètres (26/11) : l’écran « Paramètres et référentiels » devient « Réglages » (réglages généraux avec date d’effet, sans onglets). Nouvelles entrées du menu Paramètres, juste après Réglages : Référentiels (listes de valeurs), TVA des frais, et Sociétés (super administrateur seulement) : liste des sociétés du groupe avec création (bouton), modification (crayon) et suppression (corbeille, confirmation, impossible si la société est utilisée : la passer Inactive) ; champs : raison sociale unique, forme, statut, SIRET, TVA, adresse, représentant légal, NAF, IBAN, santé au travail, note.
- **D293** : Liste des besoins et préparation entretien (26/11) : recherche sur sa propre ligne, au-dessus, largeur réduite (intitulé, référence, description, lieu, note) ; filtre client avec autocomplétion riche (initiales, nom, type, secteur, ville, contacts, nombre de besoins) ; filtre Reçu du … au … ; colonne et filtre Étape du pipeline ; filtre « À préparer » ; plus de filtre Besoin ni de bouton Exporter. Nouvelle notion « Préparation entretien » d’un candidat positionné, tag « À préparer » (sur la ligne du besoin avec le nombre de candidats, et sur le candidat dans l’onglet Candidats de la fiche besoin). Séances de préparation : préparé par (commerciaux et Delivery ESN), date, heure et durée facultatives, note ; plusieurs séances ; le tag reste allumé jusqu’à ce qu’une personne l’éteigne.
- **D294** : Fiche besoin, onglet Pipeline (26/11) : dernier onglet, frise verticale de toutes les étapes du Pipeline ESN ; pour chaque étape, qui a fait passer le besoin et quand (date, heure), éléments survenus pendant l’étape (réception, positionnements, présentations, séances de préparation, contrat), notes multiples par étape avec auteur, date et heure ; changement d’étape (suivante ou perdu) tracé depuis l’étape actuelle.
- **D295** : Planning (26/11) : en-têtes de jours graphiques (jour abrégé, grand numéro, aujourd’hui en pastille verte, nombre d’éléments, jauge de charge du jour), heures au format 08:00 alignées sur les lignes, demi-heures en pointillé léger, pause déjeuner teintée, week-end hachuré, ligne « maintenant » sur le jour courant, événements avec l’horaire en tête (en ligne pour les créneaux de 30 min).
- **D296** : Planning des ressources (26/11) : calque d’absence immédiat au survol (et au focus) à la place de l’infobulle native : consultant, motif (ADV) ou « Absent », du / au, jours ouvrés, statut, mission concernée, client prévenu, BU et manager, source PayFit.
- **D356** : Statistiques ESN, comparaison de deux périodes (27/11) : même composant que les statistiques du sourcing et des appels. En période personnalisée, interrupteur « Comparer avec une autre période » (P2 proposée juste avant P1, même durée, tolérance 5 %, sans chevauchement, puis « Lancer la comparaison »). Bandeau « Comparaison activée » ; chaque tuile affiche la valeur P2 et l’évolution en % (délai au 1er CV et intercontrat : une baisse est une amélioration) ; l’entonnoir affiche P2 et l’évolution à chaque étape. Hors période personnalisée, une aide propose de passer en dates personnalisées.
- **D355** : Menu (27/11) : l’écran des statistiques d’appels (E-139) quitte l’entrée de premier niveau « Statistiques » et devient « Statistiques appels » dans Appels Aircall, sous « Appels sourcing ».
- **D354** : Statistiques ESN, présentation (27/11) : le choix de la BU, du manager ou du commercial s’affiche sur la même ligne, juste à droite de Consolidé / Par BU / Par manager / Par commercial, en liste enrichie avec autocomplétion (avatar, BU et manager pour un commercial ; nombre et prénoms des commerciaux pour une BU ou un manager), largeur limitée. Tuiles d’indicateurs et entonnoir avec de grandes icônes colorées, comme les statistiques du sourcing.
- **D353** : Statistiques ESN, période (27/11) : choix « Dates personnalisées » avec date de début et date de fin (contrôle début ≤ fin) ; période rappelée sous les filtres avec le nombre de jours. Les flux sont calculés sur la période, les stocks à date du jour.
- **D352** : Statistiques ESN (E-153, 27/11) : nouvelle entrée « Statistiques ESN » sous « Incidents qualité » dans Commercial ESN (SA, AD, DD, BU, MGR, CO). Filtres : Consolidé, Par BU, Par manager, Par commercial, et période (mois, trimestre, 12 mois) ; droits : un commercial ne voit que ses chiffres, un manager son équipe, un responsable de BU sa BU. Indicateurs : délai besoin → 1er CV (heures ouvrées, % sous 48 h), taux CV présenté → entretien, taux entretien → go, consultants en mission (taux d’occupation), TJM moyen, marge jour moyenne (€ et %), intercontrat (nombre, jours, coût), CA régie. Blocs : entonnoir (besoins → CV → entretiens → go → signés, couverture, transformation, délai besoin → signature, part exclusivité), motifs de perte, TJM et marge sur 12 mois, besoins reçus et contrats signés par mois, liste de l’intercontrat avec pistes, fins de mission à 90 jours et taux de renouvellement, comparatif par commercial (clic = filtre), concentration clients, points à surveiller.
- **D351** : Fiche candidat, onglet Positionnements (27/11) : bouton large et libellé « Positionner sur un besoin ESN » (à droite) ; champ de recherche calé à gauche. Fenêtre de positionnement : le choix du besoin reprend la liste enrichie déjà utilisée dans le planning (intitulé en gras, référence · client · lieu en dessous, étiquette d’étape du pipeline en couleur, filtrage à la saisie) ; le détail du besoin s’affiche dès qu’il est choisi.
- **D350** : Fiche besoin, onglet Candidats, colonne Préparation (27/11) : plus de mention « Prêt » quand la préparation n’est pas à faire ; seule l’étiquette « À préparer » (avec la date de l’entretien) s’affiche, et le bouton de préparation reste disponible.
- **D349** : Fiche contact, onglet Profil (27/11) : la pastille « Contact premium » garde sa forme ronde (elle était écrasée par la mise en page en ligne à côté du nom).
- **D348** : Correctif (27/11) : la fonction des rendez-vous candidats (onglet RDV des besoins) portait le même nom que la liste des RDV de prospection et l’écrasait ; le détail d’un prospect (Listes d’appels › œil › œil) et la fiche contact (CRM › Contacts › œil) s’affichaient vides ou sans onglets. Fonction renommée, les deux écrans retrouvent leur contenu complet (onglets Profil, Appels, ConfCall, Lemlist, Emails, Localisation, ESN, Solution).
- **D347** : Vérification responsive globale (26/11) : 131 écrans contrôlés en mobile (390 px), tablette (768 px) et desktop (1280 / 1440 px), aucun débordement horizontal de page. Barre du haut compacte sur mobile (mode sombre dans le menu utilisateur, chat masqué sous 380 px), filtres de dates repliables, tuiles statistiques sur 2 colonnes, grilles 2 colonnes empilées. Tableaux : en-têtes longs sur 2 lignes, liens autorisés à passer à la ligne, marges de cellules resserrées ; aucun tableau ne défile horizontalement en desktop 1440 px ; tout tableau trop large en mobile ou tablette défile dans sa carte, jamais la page. Planning : titres courts tronqués proprement dans leur créneau.
- **D346** : Finalisation de la maquette (26/11) : Référentiels éditables (« Modifier la liste » : valeurs modifiables sur place, glisser-déposer, ajout, suppression, au moins une valeur ; 2 listes ajoutées : types d’absence, canaux de réception d’un besoin). Exports CSV existants rendus disponibles dans l’aperçu en ligne (capacité de téléchargement déclarée). Actions rendues actives : Répondre (demande d’affectation), Accepter / Rejeter les astreintes hors autorisation (motif obligatoire), Brief d’entretien, Retirer une pièce jointe (annulable), Joindre un fichier, OK traité en lot, Ajouter un palier, Enregistrer le brouillon, Aujourd’hui (planning), Ouvrir dans Gmail, Modifier la dépense. Calendrier des congés : filtres Population, Équipe et Type réellement actifs. Faux filtres supprimés (journal des emails). Jeux de données complétés pour montrer tous les statuts : contrats (Brouillon, Signé, Suspendu, Terminé, Résilié), CRA (Correction demandée), congés (RTT, Sans solde, Autre, Refusé), astreintes (Refusée), incidents (Ouvert, En analyse), matériel (En réparation, Réformé), plans de variable (Brouillon), utilisateurs (Invité, Suspendu). Listes paginées : la première page montre automatiquement une ligne de chaque statut ou pastille présent dans la liste.
- **D345** : Paramètres › Étapes pipeline ESN / Solution (26/11) : les flèches monter / descendre sont remplacées par une poignée en début de ligne ; glisser-déposer la ligne à l’endroit voulu (repère vert au-dessus ou au-dessous de la ligne survolée), ordre et numéros recalculés immédiatement. Réservé au super administrateur.
- **D344** : Référentiel des certifications enrichi (26/11) : environ 60 certifications techniques et méthodologiques en cours de validité (cloud AWS / Azure / Google, Kubernetes, Terraform, data Fabric / Databricks / Snowflake, sécurité CompTIA / ISACA / ISC2 / EC-Council / ISO 27001, ITIL 4, COBIT, ISO 20000, PRINCE2, PMI, Scrum, SAFe, Kanban, Lean Six Sigma, TOGAF, ArchiMate, ISTQB, éditeurs). Menu de gauche densifié (entrées de niveau 1 et 2 plus resserrées).
- **D343** : Formulaires en sections (26/11), partout (création et modification d’un besoin, d’un candidat, et tous les formulaires à sections) : le titre et l’explication de chaque bloc s’affichent en haut, sur toute la largeur, et le contenu éditable en dessous (plus de colonne de gauche). Certifications (Paramètres) : domaine « Autre » ajouté ; organisme facultatif.
- **D342** : Fiche besoin, onglet Besoin (26/11) : le bloc « Réception » est supprimé ; la date et l’heure de réception s’affichent en tête du bloc « Origine », avant le canal.
- **D341** : Filtres (26/11), partout : quand « Effacer les filtres » apparaît ou que la place manque, les filtres passent à la ligne au lieu de déborder du bloc.
- **D340** : Onglet Pipeline du besoin (26/11) : le retour à l’étape précédente devient une flèche de retour dans un rond, juste avant « Passer à … », avec un calque au survol (en cas d’erreur, retour vers l’étape « … ») ; « Marquer perdu » devient un simple lien.
- **D339** : Planning, Imposer une tâche (26/11) : les personnes ne sont plus listées en entier ; liste avec autocomplétion et cases à cocher, « Ajouter (n) » ajoute la sélection à la liste des destinataires affichée dessous (ajouts successifs, ✕ pour retirer). Un groupe coché ou une personne ajoutée suffit.
- **D338** : Planning (26/11) : date du jour proposée par défaut à l’ajout d’une tâche et à l’imposition d’une tâche. Correctif : « Imposer la tâche » ne trouvait pas les destinataires cochés.
- **D337** : Planning, Imposer une tâche (26/11) : seulement l’objet (tâche interne : plus de société ni de contact), puis date, début et fin sur une seule ligne comme dans l’ajout d’une tâche ; destinataires inchangés.
- **D336** : Besoin (26/11) : onglet Pipeline, bouton « Revenir à « étape précédente » » sur l’étape actuelle, y compris après « Marquer perdu » ; le retour est tracé par une note automatique. Correctif : l’enregistrement d’un besoin modifié échouait (TJM visé, société ou contact exigés alors que l’onglet correspondant n’avait pas été ouvert).
- **D335** : Fiche et formulaire du besoin (26/11) : l’onglet « Rendez-vous » est renommé « RDV ».
- **D334** : Planning (26/11) : filtres de lien en onglets (Toutes, Besoin ESN, Besoin Solution, Sourcing, Candidat CVthèque, Contact CRM, Autre) ; seul le filtre de l’onglet actif s’applique : autocomplétion sur les besoins ESN, les projets forfait, les candidats de la CVthèque ou les contacts et sociétés du CRM ; recherche texte pour Sourcing (nom, prénom, coordonnées, notes) et Autre (informations). « Voir le calendrier » ouvre l’onglet Besoin ESN sur le besoin.
- **D333** : Planning (26/11) : les filtres (Planning de, types, liens sans le libellé « En lien avec », besoin ESN) sont regroupés dans un bloc blanc ; juste au-dessus du planning, une barre avec les flèches, « Aujourd’hui », la période affichée et Jour / Semaine / Mois.
- **D332** : Planning (26/11) : la ligne de légende des initiales (initiales et noms des personnes affichées) est supprimée ; le nom de la personne reste visible au survol de chaque tâche.
- **D331** : Planning (26/11) : dans « Planning de », option « Tout le monde » en tête de liste (coche ou décoche toutes les personnes de l’équipe visible). Au-delà de 3 personnes, les tâches s’affichent en vue compacte (bloc coloré avec les initiales, détail au survol).
- **D330** : Planning (26/11) : filtre « Besoin ESN » en liste avec autocomplétion, prérempli depuis « Voir le calendrier » (liste des besoins) ou depuis la nouvelle icône calendrier de l’en-tête de la fiche besoin (à gauche de « Positionner ») ; remplace le bandeau. Onglet Rendez-vous : compteur.
- **D329** : Besoin (26/11) : onglet « Rendez-vous » après Candidats : planifier un entretien client pour un candidat positionné (autocomplétion), avec jour, heure de début, durée prévisionnelle, lieu (repris du nouveau bloc « Lieu de la mission » de l’onglet Besoin, modifiable), pièce d’identité, personne à demander (contact client par défaut), accompagnant (commerciaux et Delivery ESN), note ; modification à tout moment, suppression avec confirmation, statut (À venir, Fait, Non fait) et compte-rendu. Contacts CRM : colonne « Entretiens ESN » (entretiens faits) avant « Affaires ESN » ; fiche contact, onglet ESN : bloc « Entretiens passés sur des besoins ESN » sous les besoins (date, heure, durée, besoin, client, candidat, lieu, accompagnant, statut, compte-rendu).
- **D328** : Liste des besoins (26/11) : menu « ⋯ » en fin de ligne : Voir le besoin, Voir le calendrier (planning filtré sur les tâches liées à ce besoin, bandeau avec « Retirer ce filtre »), Modifier le besoin. Formulaires de modification du candidat et du besoin : bloc « Après l’enregistrement » supprimé.
- **D327** : Planning (26/11) : filtre « En lien avec » (Besoin ESN, Besoin Solution, Sourcing, Candidat CVthèque, Contact CRM, Autre), multi-choix, combinable avec le filtre par type. Dans la création d’une tâche, « Société » devient « Contact CRM » (contacts et sociétés du CRM) et « Contact CVthèque » devient « Candidat CVthèque ».
- **D326** : Planning (26/11) : la création d’une tâche s’ouvre en fenêtre (pop-in) et non plus en volet. Objet, type, puis date (champ réduit), heure de début et heure de fin sur une seule ligne. « En lien avec » : Besoin ESN (liste avec autocomplétion des besoins : intitulé, référence, client, étape), Sourcing (nom et prénom du candidat + coordonnées et notes, personne absente de la CVthèque), Besoin Solution (autocomplétion des affaires Solution), Société (autocomplétion des sociétés du CRM), Contact CVthèque (autocomplétion des candidats), Autre (champ libre). Puis assigner à et rappel. Le choix d’une société de la base Insee disparaît de ce formulaire.
- **D325** : Disponibilité (26/11), partout : l’étiquette « Disponible depuis le … » devient « Disponible » avec « depuis le … » en petit dessous (comme « Indisponible » / « jusqu’au … »). Fiche besoin, onglet Candidats : colonne Ville supprimée.
- **D324** : Fiche et formulaire du besoin (26/11) : nouvel onglet « Contrat » avant « Pipeline » ; le bloc Contrat quitte l’onglet Besoin. Liste des besoins : en-têtes centrés verticalement (« Montant pondéré » sur deux lignes).
- **D323** : Liste des besoins et Forecast ESN (26/11) : filtres sur une seule ligne (Exclusivité et À préparer ne passent plus à la ligne) ; colonne TJM : fourchette min–max, TJM visé en petit dessous ; colonne Montant : fourchette min–max, montant au TJM visé en petit dessous ; montant pondéré calculé sur le TJM visé.
- **D322** : Besoin (26/11) : conditions avec TJM min, TJM max et TJM visé (HT, visé obligatoire et seul utilisé pour les calculs : montant, pondéré, liste, pipeline, forecast) ; simulation du montant de la mission avec les trois TJM, en direct dans le formulaire. En-tête de la fiche : Reçu le (sans l’heure, année en petit), TJM visé, Durée, Montant de la mission, Positionnements. Liste des besoins : TJM visé avec la fourchette min–max en dessous ; montant unique.
- **D321** : Disponibilité des candidats (26/11), partout où l’étiquette apparaît (CVthèque, fiche candidat, onglet Candidats du besoin, listes de positionnement, recherche IA) : l’étiquette reste « Indisponible » et la date de retour s’affiche dessous en plus petit (« jusqu’au 28 févr. 2027 »).
- **D320** : Fiche besoin, onglet Candidats (26/11) : colonne « Préparation entretien » renommée « Préparation ».
- **D319** : Fenêtre Préparation entretien (26/11) : trois zones nettement séparées : en-tête (candidat, besoin, entretien client, interrupteur À préparer), « Séances réalisées » en frise numérotée (date, heure, durée, auteur, note), puis « Ajouter une séance » dans un panneau teinté distinct.
- **D318** : Besoin (26/11) : notion d’exclusivité (interrupteur à la création et en modification) ; pictogramme rond discret à droite du titre dans la liste et la fiche, calque au survol ; filtre « Exclusivité » dans la liste. Onglet Candidats : liste de positionnement retravaillée et agrandie (sans loupe, lignes détaillées, ajout immédiat au clic, plus de bouton Positionner) ; tableau avec marges intérieures ; bouton « Recherche IA » ouvrant une fenêtre (animation, puis 15 candidats au plus, cases à cocher, tout sélectionner, positionner la sélection) ; bloc « Matching classé » supprimé.
- **D317** : Fiche besoin, onglet Besoin (26/11) : bloc « Réception » réduit à la date et l’heure de réception ; nouveau bloc « Origine » (canal et traçabilité). Création du besoin : date réelle (date et heure de l’enregistrement dans le formulaire) et libellé simplifié « Création du besoin ESN suite à la prospection de X (rôle) : appel du …, durée …, issue … ».
- **D316** : Suivi appels (26/11) : les deux boutons de création sont sur une seule ligne et raccourcis en « + Besoin ESN » et « + Projet Solution » (libellé complet au survol).
- **D315** : Suivi appels (26/11) : sur chaque ligne de prospect, quelle que soit la cible (ESN ou Solution), boutons « Créer un besoin ESN » et « Créer une demande de projet Solution ». Ils ouvrent le formulaire de création correspondant, prérempli (société, contact) et avec la traçabilité complète : qui crée, depuis quelle liste (lien), chargé de la liste, créateur et source de la liste, entrée du prospect dans la liste, appel (auteur, date, durée, issue, qualification) et, si le prospect vient d’un lead, toutes les informations du lead (date, heure, source, page, campagne, contact, téléphone, email, créneau, message, consentement, traitement). Ce bloc s’affiche dans l’onglet Besoin (bloc Réception) de la fiche. Exemple complet : BES-0222 de Claire MORVAN (lead du site internet → liste LST-2026-018 de Lucas BERTRAND → appel « Joint · intéressé » → besoin).
- **D314** : Jeu de test (26/11) : déroulé complet tracé pour le besoin BES-0222 de Claire MORVAN (Banque Arcadia) : lead du site internet (formulaire « Être rappelé ») → ajout automatique à la liste d’appels LST-2026-021 de Lucas BERTRAND → appel SDR, issue « Joint · intéressé », qualifié « En cours », activité ESN → besoin créé depuis la prospection, canal « Appel SDR » verrouillé. Visible dans l’onglet Besoin (bloc Réception) et dans l’onglet Pipeline (étape Besoin reçu).
- **D313** : Fiche besoin, onglet Pipeline (26/11) : chevron « N notes » sur chaque étape atteinte pour voir ou masquer ses notes et le champ d’ajout ; étape actuelle dépliée par défaut, choix mémorisé.
- **D312** : Besoin (26/11) : l’onglet Réception de la fiche est supprimé, son contenu passe dans l’onglet Besoin. Le formulaire du besoin (création et modification) reprend les mêmes onglets que la fiche, comme le candidat (fiche E-19 / formulaire E-18C en miroir) : Besoin, Profil recherché, Tags, Certifications, Conditions, Équipe, Candidats, Pipeline (modification). « Modifier » dans la fiche (en-tête et chaque bloc) ouvre le formulaire sur le même onglet ; l’enregistrement ramène sur cet onglet de la fiche. Saisie conservée d’un onglet à l’autre.
- **D311** : Pipeline ESN (26/11) : le filtre BU devient une liste enrichie (icône, description, nombre de besoins et potentiel par BU, vue consolidée) et filtre réellement le pipeline, les totaux et la liste.
- **D310** : Pipeline ESN (26/11) : boutons « Forecast ESN » et « Nouveau besoin » retirés de l’en-tête (accès par le menu Commercial ESN).
- **D309** : Pipeline ESN (26/11) : en tête de chaque colonne, deux montants avec icône i et calque : potentiel (somme des montants affichés) et pondéré (potentiel × probabilité de l’étape). Indicateurs du haut supprimés (Pipeline ESN pondéré, Besoins ouverts, Sans CV sous 48 h, Signé ce trimestre) ; à droite des vues Kanban / Liste / Équipe, pipeline potentiel total et pipeline pondéré total (toutes étapes, hors éléments retirés automatiquement), avec icônes i.
- **D308** : Pipelines ESN et Solution (26/11) : barre de défilement horizontal en haut des colonnes, en plus de celle du bas, synchronisées (affichée seulement si les colonnes débordent).
- **D307** : Liste des besoins (26/11) : indicateurs du haut supprimés (Besoins ouverts, Délai moyen au 1er CV, Candidats à préparer, Positionnements en cours).
- **D306** : Liste des besoins (26/11) : le filtre « Étape » devient « Pipeline » ; liste déroulante où chaque étape apparaît avec son étiquette colorée (point avant le libellé) et le nombre de besoins.
- **D305** : Pipelines ESN et Solution (26/11) : la vue Kanban redevient une colonne par étape (dans l’ordre paramétré), avec les cartes de l’étape, le nombre, le montant et la probabilité en tête de colonne. Retrait automatique : par défaut, les éléments en Contrat signé / Signé et Perdu depuis plus de 60 jours ne s’affichent plus dans le pipeline, ce qui est indiqué en haut de ces colonnes (avec le nombre d’éléments masqués) ; ils restent dans les listes et les fiches. Paramètres Étapes pipeline ESN / Solution (super administrateur) : ordre des étapes (flèches) et retrait après N jours dans l’étape, activable pour chaque étape. Le Pipeline ESN est construit à partir des besoins (un besoin = une affaire ESN), plus les affaires sans besoin.
- **D304** : Forecast ESN (26/11) : la liste « Affaires au forecast » reprend exactement les colonnes TJM, Montant, Montant pondéré et Candidats de la liste des besoins (même mise en forme, mêmes icônes i et calques, mêmes en-têtes triables), plus l’étiquette d’étape colorée en tête de la cellule Affaire. Valeurs issues du besoin lié quand il existe (même client), sinon de l’affaire.
- **D303** : Couleurs des étapes (26/11) : chaque étape des pipelines ESN et Solution a une couleur ; partout dans l’application l’étape s’affiche en étiquette au fond teinté précédée d’un point de couleur marquée (listes, fiches, pipelines, frises, liste des besoins, onglet Pipeline). Les étapes n’étaient pas administrables (simple ligne de lecture dans Réglages) : deux nouvelles entrées Paramètres, « Étapes pipeline ESN » (E-151) et « Étapes pipeline Solution » (E-152), réservées au super administrateur : couleur (palette de 10), probabilité (sauf étapes finales) et critère de sortie ; nom et ordre fixés par le CDC §6.2.
- **D302** : Planning des ressources (26/11) : titre « Gantt » et icône retirés ; bloc de filtres au-dessus (Tous, Libérables à 90 j, Intercontrat, personnes et clients en listes multi-choix avec autocomplétion et cases à cocher, lignes détaillées) ; navigation et durée affichée (3, 6, 8, 12 mois) sur une seule ligne.
- **D301** : Liste des besoins (26/11) : jeu de test de 16 besoins couvrant toutes les étapes (dont Contrat signé et Perdu) ; l’étape s’affiche en étiquette dans la cellule Besoin, sous l’étiquette « À préparer » (toujours en première ligne quand elle est présente) ; la colonne Étape disparaît ; au survol de l’étape, calque de pondération (probabilité de l’étape, critère de sortie), identique au Pipeline ESN. En-têtes TJM, Montant (icône i : TJM × durée × postes) et Montant pondéré (icône i : montant × probabilité de l’étape, milieu de fourchette ; Contrat signé 100 %, Perdu 0 %). Délai : chrono des 48 h tant que le besoin est reçu ou qualifié, puis « CV présenté », « Pourvu » ou « Clos ». Vue par défaut : tous les besoins.
- **D300** : Liste des besoins (26/11) : colonnes TJM visé et Montant (TJM visé × durée × nombre de postes, sur la base de 20 jours ouvrés par mois ; fourchette si le TJM est une fourchette ; détail mois et jours en dessous), triables, visibles seulement par les rôles qui voient les montants. Plus de séparateurs verticaux : filets horizontaux uniquement, comme la CVthèque. Pour tenir sans défilement horizontal : colonne « Étape », délai abrégé (« 52 h », détail au survol), équipe en avatars Delivery ESN et Commercial ESN (nom et rôle au survol).
- **D299** : Liste des besoins (26/11) : mise en page de la CVthèque : filtres dans un bloc blanc indépendant (sans titre ni compteur), tableau dans son propre bloc blanc avec l’étiquette du nombre d’éléments au-dessus du tableau ; même structure et même style de tableau que la CVthèque (cadre arrondi, en-têtes triables ↕, tri par défaut : reçu le, du plus récent au plus ancien).
- **D298** : Liste des besoins (26/11) : colonne « Positionnés » renommée « Candidats », nombre centré en gras avec icône de lien vers l’onglet Candidats de la fiche besoin ; séparateurs verticaux (retirés en D300).
- **D297** : Fiche besoin, onglet Candidats (26/11) : à droite du tag « À préparer », en tout petit, la date et l’heure de l’entretien client s’il est planifié, sinon « Pas d’entretien client » ; calque détaillé au survol du tag (entretien, délai restant, interlocuteur, format, séances de préparation).
- **D266** : Menu RH (26/11) : ajout de l’entrée « Documents réglementaires » (E-56) pour les profils qui envoient ces documents (SA, AD, ADV, Commercial, BU, DD), retirée de Conformité pour eux ; le bouton « Envoyer les documents réglementaires » de l’en-tête est supprimé. Planning des appels : appels simultanés affichés côte à côte.
- **D265** : Appels Aircall (26/11) : bouton « Appeler » retiré ; deux listes de recherche distinctes avec autocomplétion, Contact et Candidat ; nom de l’interlocuteur (fiche) et numéro de téléphone (appel Aircall) cliquables ; bascule d’affichage Liste / Planning : le planning présente les appels par jour et par heure (entrants et sortants, nom cliquable, numéro, collaborateur, « Rattacher ou créer » pour un numéro inconnu ; clic = détail de l’appel). Menu RH : entrées à plat, sans intitulés intermédiaires.
- **D264** : Appels Aircall, commerciaux et sourcing (26/11) : appels entrants et sortants dans le journal (colonne Sens, filtre Sortants / Entrants), détail accessible pour les deux (« Ouvrir »). Numéro reconnu : nom de l’interlocuteur avec lien direct vers la fiche contact ou la fiche candidat et étiquette Contact / Candidat. Recherche avec autocomplétion sur les contacts et les candidats (candidats d’abord en sourcing, contacts d’abord en commercial). Numéro inconnu : filtre « À rattacher » et bouton « Rattacher ou créer » : rattacher à une fiche existante, créer un candidat ou créer un contact ; tous les appels de ce numéro sont rattachés à la fiche.
- **D263** : Menu (25/11) : les écrans de « Projets forfait » passent dans « Commercial Solution » et ceux de « Missions » (contrats et ordres de mission, planning, fournisseurs, incidents) dans « Commercial ESN » ; nouvelle rubrique « RH » regroupant à plat les entrées de Ressources et de Congés. Pour un profil sans Commercial Solution (Delivery Solution, ADV) ou sans Commercial ESN, les rubriques d’origine restent en place.
- **D262** : Comparaison de deux périodes (25/11), statistiques des appels et du sourcing : texte d’aide permanent sous les filtres ; disponible en période personnalisée : interrupteur « Comparer avec une autre période », saisie de la période 2 (proposée par défaut : la période de même durée juste avant), contrôle immédiat de la durée (tolérance de 5 % sur le nombre de jours) et de l’absence de chevauchement, puis « Lancer la comparaison ». Écrans inchangés, chaque valeur affiche en plus la valeur de la période 2 et l’évolution de P1 par rapport à P2 (▲ / ▼ en %, couleur selon que la hausse est favorable) ; blocs jour par jour affichés pour P1 puis P2, histogramme des durées à deux séries, tableau des issues comparé.
- **D261** : Statistiques du sourcing (25/11) : chaque anneau porte une légende visible sous le pourcentage (« Candidats vérifiés · 21 sur 31 ajoutés », « CV adaptés à un besoin », « Taux de transformation ») en plus du calque. Bloc Positionnements : détail des positionnements filtrable par étape (pastilles ou clic sur une barre), chaque ligne avec le candidat (lien vers sa fiche) et le besoin (lien vers sa fiche). Correctifs : avatars aux initiales centrées, sélecteur de période mieux espacé.
- **D260** : Statistiques du sourcing (25/11) : mêmes filtres que les statistiques des appels (période en liste discrète ou dates personnalisées ; équipe Delivery ESN avec cases à cocher, toute l’équipe ou une ou plusieurs personnes). Listes de personnes uniformisées avec l’avatar rond et les initiales (aussi sur les statistiques des appels). Tout est présenté dans des blocs, comme les statistiques d’une liste d’appels : CVthèque (anneau % vérifiés, tuiles candidats ajoutés, vérifiés, à vérifier, localisations), CV générés par IA (anneau % adaptés à un besoin, tuiles), Échanges avec les candidats (appels, ConfCall, emails), Positionnements (anneau de transformation, tuiles, répartition par étape). Calques détaillés au survol de chaque anneau, tuile et barre.
- **D259** : Statistiques des appels (25/11) : onglets en haut Prospection, Sourcing, Commercial ; filtres sur une seule ligne : période dans une liste discrète (semaine en cours par défaut…), remplacée par les dates de début et de fin quand « Période personnalisée » est choisie (lien « Période prédéfinie » pour revenir) ; appelants en liste à cases à cocher (toute l’équipe ou une ou plusieurs personnes). Le sélecteur « Statistique : Volume d’appels Aircall » est retiré. Issues et appels par jour et par issue affichés pour Prospection et Commercial.
- **D258** : Statistiques du sourcing (25/11) : nouvelle entrée « Statistiques » dans le menu Sourcing, sous Plan de recrutement (E-140 ; SA, AD, DD, BU, manager, Delivery ESN). Filtres : période (pastilles ou dates de début et de fin) et Delivery ESN (total ou une personne). Indicateurs : candidats ajoutés à la CVthèque (vérifiés / à vérifier), localisations ajoutées, CV générés par IA (total, dans le contexte d’un besoin, hors besoin), appels Aircall sourcing, ConfCall Read AI liées aux candidats, emails captés par le Gmail des Delivery ESN, positionnements sur besoins ESN avec graphique de répartition par étape (Proposé → Contrat signé, Perdu).
- **D257** : Statistiques (25/11) : nouvelle entrée de menu « Statistiques » (E-139), après Appels Aircall, pour les profils qui passent des appels et leurs responsables. Filtres : période (semaine en cours par défaut, semaine passée, mois en cours, mois passé, année en cours, ou dates de début et de fin), statistique (volume d’appels Aircall), périmètre (prospection ou sourcing), appelant. Blocs repris des statistiques d’une liste : appels par jour (bloc premier / dernier appel), issues des appels et appels par jour et par issue (prospection ; détail par jour limité à 31 jours), étalement par durée (toujours), indicateurs au format « Autres indicateurs » (joignabilité, numéros valides et invalides, appels passés, appels par jour ouvré, durée moyenne, tentatives, taux de RDV).
- **D256** : Planning, calque de détail au survol (25/11) : le calque reste affiché tant que la souris est dessus (on peut y déplacer la souris pour lire et cliquer sur les liens) ; il se ferme 0,3 s après que la souris a quitté à la fois l’élément et le calque.
- **D255** : Planning, Imposer une tâche (25/11) : formulaire en fenêtre (pop-in) au lieu du panneau latéral. Destinataires en sélection multiple à deux niveaux : groupes dynamiques (« Tous les salariés » pour Administrateur et Super administrateur, « Tous les commerciaux », « Tous les profils sourcing ») qui s’appliquent aussi aux personnes qui rejoindront le groupe plus tard ; personnes cochées une à une, statiques (un nouvel arrivant n’est pas inclus). Une personne couverte par un groupe coché est indiquée « incluse via … ». Recherche, récapitulatif en pastilles et nombre de personnes concernées ; au moins un destinataire obligatoire.
- **D254** : Génération du CV au format CELANEO (25/11) : chaque carte de format (Word, PDF) porte une case à cocher visible, cochée quand le format est sélectionné.
- **D253** : CV au format CELANEO ciblé sur un besoin (25/11) : la fenêtre de génération (fiche candidat › CV et versions › icône IA) propose un besoin ESN ouvert facultatif ; l’IA adapte alors le CV (titre, compétences demandées en premier, projets et expériences proches mis en avant, sans invention). Chaque CV généré affiche « Adapté au besoin BES-… · intitulé · client » (lien vers la fiche du besoin, nouvel onglet) ou « CV général ». Le bouton « Générer le dossier de compétences » de l’en-tête de la fiche candidat est supprimé.
- **D252** : En-tête (25/11) : icône mode clair / mode sombre entre le chat et les alertes (lune en mode clair, soleil en mode sombre), choix mémorisé par utilisateur ; par défaut, le réglage du système. Menu sous les initiales : entrées alignées à gauche.
- **D251** : Signature Zoho Sign de l’accord Gmail (25/11) : le texte de l’accord défile dans la fenêtre ; « Terminer la signature » n’est actif qu’une fois l’accord lu jusqu’en bas et un code saisi (maquette : toute saisie acceptée) ; liste de contrôle et message indiquant ce qui manque.
- **D250** : Lien candidat, étape 5 (25/11) : encadré d’aide au-dessus des interrupteurs : le candidat peut être ouvert à la fois au freelance et au CDI ; en cas d’hésitation, il vaut mieux indiquer qu’il est ouvert que se restreindre (plus d’opportunités, sans engagement).
- **D249** : Page candidat du lien sécurisé (25/11) : le CV actuel n’est plus affiché (le candidat dépose seulement une version à jour s’il le souhaite) ; le formulaire est découpé en 7 étapes depuis D276 affichées une à une (CV, identité et coordonnées, profil, disponibilité, contrat et prétentions, localisation) avec progression et boutons Précédent / Suivant, puis « Enregistrer mon profil ».
- **D248** : Lien sécurisé candidat par Gmail (25/11) : dans la fenêtre du lien (fiche candidat), si l’utilisateur a connecté son Gmail : email préparé avec De / À, objet et message préremplis et modifiables (lien inséré), boutons « Envoyer depuis mon Gmail » et « Créer le brouillon dans Gmail » ; l’email est rattaché à l’onglet Emails de la fiche. Sinon : envoi standard par Pulsar et invitation à connecter Gmail. Conséquence : la connexion Gmail demande aussi la portée gmail.compose, utilisée uniquement sur action de l’utilisateur ; l’accord de connexion (articles 1 et 2), l’écran de consentement et l’aide sont mis à jour.
- **D247** : Page candidat du lien sécurisé (E-83, 25/11) alignée sur la fiche candidat : CV (version actuelle + dépôt), identité et coordonnées (prénom, nom, email, téléphone, LinkedIn), titre et synthèse du profil, disponibilité « dès maintenant » ou « à partir du » (date), ouverture au freelance avec TJM souhaité et au CDI avec salaire brut souhaité, ville souhaitée et adresse postale facultative. Champs préremplis ; lien valable 7 jours, une utilisation ; mise à jour de la fiche tracée « Mis à jour par le candidat ».
- **D246** : Déconnexion Gmail (25/11) : fenêtre de confirmation obligatoire ; les emails déjà rattachés aux fiches restent en place (historique des candidats et contacts) et ne peuvent pas être retirés à la déconnexion ; la synthèse Mes emails s’arrête.
- **D245** : Lien sécurisé candidat (25/11) : bouton (icône lien) dans l’en-tête de la fiche candidat, à gauche de « Modifier » : envoi par email d’un lien personnel réutilisable pendant 15 jours (D275) vers E-83, copie du lien, aperçu de la page candidat. Aussi proposé à la validation d’un candidat « à vérifier ». Correctif : la croix de la fenêtre « Vérifier » de la CVthèque ferme la fenêtre.
- **D244** : Fiche candidat, en-tête (25/11) : après le titre, l’expérience et la ville, l’email (lien mailto) et le téléphone (lien tel:, appel via Aircall), tous deux cliquables.
- **D243** : Fiche candidat, en-tête (25/11) : nouveau bloc « Compétences clés » avant Disponibilité : 3 tags du candidat au niveau le plus élevé (Expert d’abord, puis Avancé…), deux lignes au plus pour ne pas dépasser la hauteur des autres blocs, « +N » pour les autres tags ; un clic ouvre l’onglet Tags de la même fiche. Au survol, même calque que la colonne Tags de la CVthèque (tous les tags par catégorie, avec leur niveau).
- **D242** : Accord préalable à la connexion Gmail (25/11) : première étape du parcours Mon compte › Gmail (5 étapes désormais). Accord entre la société employeur du Groupe CELANEO et le salarié, affiché en entier et signé avec Zoho Sign (signature intégrée ou par email, code de vérification, contre-signature automatique de l’Employeur). Il informe préalablement (C. trav. L. 1222-4) de la lecture automatique, de la copie des emails liés à des adresses connues et de leur visibilité par d’autres utilisateurs, fixe finalités, base légale (intérêt légitime), exclusion des messages personnels, durées, droits et déconnexion, et recueille l’accord du salarié. Sans accord signé dans la version en vigueur, pas de connexion (RG-GM-05). Webhook Zoho Sign → PDF signé et certificat dans Mes documents (JOB-46). Prérequis hors outil : consultation du CSE (L. 2312-38), registre des traitements, analyse d’impact, validation par un juriste.
- **D241** : Menu utilisateur et menus flottants clairs (25/11) : au survol, fond gris clair et texte foncé (le style sombre du menu latéral ne s’applique plus).
- **D240** : CRM › Sociétés, colonne Missions (25/11) : nombre de missions actives centré et en gras, suivi d’une petite flèche (calque au survol). La flèche ouvre Commercial ESN › Pipeline ESN en vue liste, filtré sur ce client ; un bandeau « Filtré sur le client » rappelle le nom et le nombre de missions actives, bascule entre « Affaires et missions » et « Besoins » (même filtre, avec leur nombre) et propose « Retirer le filtre ».
- **D235** : Connexion Gmail individuelle (25/11) : dans Mon compte · Connexions (E-137, accessible par le menu utilisateur et Mon espace), chaque personne de profil avant-vente ESN ou Solution, ADV, delivery ESN ou Solution, SDR, commercial ESN ou Solution, manager et au-dessus connecte sa boîte Gmail professionnelle. Parcours guidé en 4 étapes avec aide en ligne : Préparer (ce que Pulsar lira, case à cocher) › Fenêtre Google : choisir le compte (celaneo.com uniquement) › Fenêtre Google : autoriser (lecture seule, gmail.readonly) › Retour : contrôles et première lecture des 30 derniers jours. États d’erreur : annulation, compte personnel, accès bloqué par l’administrateur Google, reconnexion nécessaire. Technique : OAuth 2.0 « authorization code » avec jeton de rafraîchissement, application Google Cloud de type Interne (pas de vérification Google), Pulsar marqué « Fiable » dans la console Admin si Gmail y est restreint ; déconnexion = révocation du jeton.
- **D236** : Candidats « à vérifier » (25/11) : lecture des boîtes Gmail connectées toutes les heures (JOB-16). Boîte d’un Delivery ESN : une pièce jointe reconnue comme CV dont l’email (lu dans le CV, sinon celui de l’expéditeur) n’existe pas dans la CVthèque crée le candidat au statut « À vérifier ». CVthèque : bascule « Afficher : Tous les candidats / À vérifier » tout à droite de la ligne des filtres enregistrés, avec calque explicatif au survol ; petit drapeau rouge à droite du nom dans le tableau, avec calque « profil arrivé tout seul par lecture de mail » ; en mode À vérifier : colonne « Reçu via » (boîte, date) et bouton « Vérifier » (contrôle des champs extraits ; valider, corriger ou rejeter). Fiche candidat : même drapeau et même calque à droite du nom, étiquette « À vérifier », bouton « Marquer comme vérifié » à gauche de « Modifier » ; le candidat passe au statut « Qualifié ».
- **D237** : Onglet Emails (25/11) sur la fiche candidat (E-19) et la fiche contact (E-12, mêmes données sur la fiche prospect des listes d’appels) : tout email échangé avec l’adresse connue, capté toutes les heures dans une boîte Gmail connectée, est rattaché à la fiche ; liste du plus récent au plus ancien : sens (reçu / envoyé), objet, expéditeur et destinataires, date, nombre de pièces jointes ; déplié : De, À, Cc, date, boîte qui l’a capté (un email reçu par plusieurs boîtes n’apparaît qu’une fois), contenu complet, pièces jointes avec aperçu et téléchargement, lien Gmail, « Ne pas rattacher ». Filtres Tous, Reçus, Envoyés, Avec pièces jointes ; recherche.
- **D238** : Mes emails (25/11) : nouvel écran E-138 sous Ma journée (menu Accueil), pour les personnes ayant connecté leur Gmail. Synthèse IA à 9 h et à 14 h (JOB-44) des emails reçus non traités des 7 derniers jours : résumé, compteurs, À répondre (délai, résumé, suggestion), Importants, Actions à faire (cases à cocher), Sensibles (motif : réclamation, juridique…). « Traité » masque l’élément sans rien changer dans Gmail.
- **D239** : Menu (25/11) : Deck et Modèle CV déplacés tout en bas, dans une rubrique « Administration » séparée par un filet ; l’entrée Chat est retirée du menu et remplacée par une icône Chat dans l’en-tête, à gauche des alertes, avec le nombre de messages non lus.
- **D234** : CVthèque, colonne Tags (25/11) : le clic sur la cellule Tags ouvre la fiche du candidat, comme les autres cellules ; le survol (ou le focus clavier) affiche toujours le calque de tous ses tags.
- **D233** : Page Tags candidats (25/11) : même jeu de couleurs que l’onglet Tags de la fiche candidat : chaque catégorie est une carte à liseré gauche coloré, en-tête teinté (poignée, icône, nom cliquable pour renommer, sous-titre, nombre de tags plein), puis les tags éditables sur fond blanc, bordure et compteur dans la couleur de la catégorie.
- **D232** : Détail contact, onglet Solution (25/11) : un seul bloc « Affaires Solution de [société] » avec deux onglets internes : Appels d’offres et Chiffrages et propositions (avec leur nombre). Le texte d’aide, le tableau et le lien « Tous les … » suivent l’onglet actif ; l’onglet choisi est mémorisé.
- **D231** : Fiche candidat, onglet Tags (25/11) : même présentation que le formulaire : une carte par catégorie avec sa couleur, liseré à gauche, en-tête teinté (icône, nom, sous-titre, nombre de tags), puis les tags du candidat avec leur niveau (couleur et jauge), triés du niveau le plus élevé au plus faible ; « Aucun tag dans cette catégorie » si vide. Lecture seule.
- **D186** : Leads entrants, saisie à la main (25/11) : bouton « Ajouter un lead » en en-tête ; panneau : source (référentiel), précision (salon, stand…), prénom, nom, fonction, société en saisie libre (jamais liée au CRM), téléphone ou email (l’un des deux obligatoire), activité facultative, message. Deux boutons : « Ajouter le lead » et « Ajouter et saisir un autre » (rouvre le panneau vide pour enchaîner, par exemple sur un salon). La source et sa précision du dernier lead saisi sont reprises automatiquement pour le lead suivant ; compteur des leads ajoutés pendant la saisie. Le lead créé est « À traiter », reçu à la date et l’heure de saisie, tracé (auteur).
- **D357** : Fiche ressource (E-27) : onglets Synthèse (situation, carrière, catégorie datée avec frise, arrivée et départ), ESN (missions, intercontrat), Absences (calendrier ou liste, couleurs du référentiel), Primes, Frais, Matériel, Documents, Échanges, À surveiller (voyants), Incidents ; commentaire par ligne ; boutons Modifier et Synchroniser (PayFit).
- **D358** : Matériel (E-55) : prêter, restituer (date, commentaire), ajouter / modifier (statut, HT / TTC / non concerné, garantie, factures jointes) ; filtres repliables séparés du tableau ; total HT ; aucun don de matériel.
- **D359** : Listes : bloc de filtres repliable séparé du tableau sur toutes les pages listes (recherche en premier), sauf exceptions documentées.
- **D360** : Contrats ESN (E-20) : filtres commercial, BU, statut, « Voir les archives » ; menu « ⋯ » (voir le contrat, voir le besoin d’origine, modifier) ; archivage possible seulement si la fin est passée et sans avenant en cours.
- **D361** : Besoin ESN : archivé quand il devient contrat signé ; « Contrat signé » sur un candidat crée le contrat, le besoin et la ressource ; lien « Né du besoin client » sur la fiche contrat.
- **D362** : Incidents qualité ESN (E-98) et Solution (E-157) : même page générique ; déclaration avec autocomplétion (contrat ou projet) et pièces jointes ; statuts paramétrables avec couleurs (Paramètres › Référentiels) et non régressifs ; plan d’actions (commentaire, fichiers, suppression confirmée) ; clôture confirmée ; onglets Incidents sur contrat et ressource.
- **D363** : Pipelines : potentiel et pondéré par colonne (ESN et Solution) ; aide « Comment ça marche ? » liée au paramétrage des étapes (description, qui).
- **D364** : Forecast Solution refait comme le Forecast ESN ; périodes vides affichées ; clic sur une ligne → fiche du besoin Solution.
- **D365** : Statistiques Solution (E-158) : page dédiée, espacements uniformes avec les statistiques ESN.
- **D366** : Besoins Solution (E-159) : liste avec filtres comme Besoins ESN (recherche, client en autocomplétion, période de réception, Exclusivité, Pipeline, archives) ; colonnes Besoin (cadenas d’exclusivité, flèche à côté du numéro), Client, Reçu le, Douleur et enjeu, Montant + pondéré, Équipe, Prochaine action ; totaux Montant et Pondéré en tête des listes ESN et Solution.
- **D367** : Créer un besoin Solution : société et contact en autocomplétion (contacts filtrés par société), commercial en autocomplétion, offre du catalogue ou « Autre » à préciser, chiffrage forfait (montant + charge) et récurrent annuel activable (montant + charge), canal, exclusivité (oui / non), douleur et enjeu client, concurrence et critères de choix ; entre à la première étape du Pipeline Solution.
- **D368** : Fiche besoin Solution (E-160) : onglets Besoin (bloc Origine avec traçabilité lead › liste d’appels › appel), Douleur et enjeux, Périmètre et offre, Chiffrage, Équipe, Agenda (Premier RDV, Atelier, Présentation proposition, Point de suivi), Pipeline (parcours daté, historique des étapes avec durée), Contrat.
- **D369** : « Faire avancer » un besoin Solution : choix de l’étape suivante (ou Perdu avec motif), commentaire ; « Proposition » bloquée sans douleur documentée ; « Signé » crée le contrat Solution et archive le besoin ; tout est tracé dans l’historique.
- **D370** : Modifier un besoin Solution : mêmes onglets que la fiche, données saisies seulement (pas de calculés : probabilité, pondéré, jalons) ; Agenda et Pipeline enregistrés immédiatement ; bloc Origine limité à « Reçu le ».
- **D371** : Exclusivité d’un besoin Solution : simple interrupteur oui / non ; cadenas avec calque dans la liste et à droite du titre de la fiche.
- **D372** : Terme « Douleur client » remplacé partout par « Douleur et enjeu client » (colonne : « Douleur et enjeu »).
- **D373** : Catalogue d’offres (E-110) : nom (long), briques (texte), prix plancher et prix cible ; suppression des jours types, pages du deck et date d’effet ; 13 offres agence ajoutées, IMPACTS© retirée. Chiffrage et proposition (E-111) vidé, à redéfinir.
- **D374** : Contrats Solution (E-115) : filtres comme Contrats ESN (recherche, commercial et Delivery Solution en autocomplétion, statut, archives) ; « Clôturer » renommé « Archiver ».
- **D375** : Fiche contrat Solution (E-116) : onglets Contrat (documents, facturation prévisionnelle HT par année civile), Avenants (montant HT, état En analyse / Assigné / Signé, date de signature, prévisionnel par année, fichiers), Factures ; suppression des jalons livrés, freelances et de l’envoi Zoho Sign ; le menu reste sur Contrats Solution.
- **D376** : Factures Pennylane d’un contrat (ESN et Solution) : cartouche du numéro de contrat à rappeler ; rattachement automatique (numéro présent) ou manuel (recherche Pennylane à partir de 3 caractères sur toutes les sociétés paramétrées), étiquettes avec infobulle et traçabilité ; règlement issu du lettrage (réglée, partielle, non réglée) ; commentaire modifiable ; filtres recherche, période, non lettrées.
- **D377** : Fiche contrat ESN (E-21) : onglets Contrat et avenants (documents, conditions à date, avenants), Fournisseurs (factures d’achat Pennylane, automatique ou manuel), Activité, plafond et BDC, Factures, Marge, Documents, Incidents ; alerte au-delà de 85 % du plafond de jours sur l’onglet et dans la liste des contrats.
- **D378** : Avenant ESN : plus de type ; cases cumulables changement de TJM (nouveau TJM HT), prolongation (nouvelle fin), hausse du plafond (nouveau nombre de jours) ; date d’effet, état Prévu / En cours de négociation / En attente de signature / Signé, date de signature, fichiers ; pas d’envoi en signature.
- **D379** : Documents du contrat ESN : un fichier à la fois avec type (Contrat ou Avenant), début et fin de prestation ; renommage automatique Client_Début_Fin_Contrat ou Avenant ; règle de nommage affichée.
- **D380** : Marge d’un contrat ESN : marge réalisée à date (dernier mois complet), dates de la dernière facture client Pennylane et de la dernière fiche de paie PayFit (ou facture du freelance) ; marge par mois et marge consolidée cumulée, en pleine largeur.
- **D381** : Emails sortants (07/12) : envoi par Resend (resend.com) depuis contact-pulsar@celaneo.com pour tous les emails, domaine CELANEO vérifié (SPF, DKIM, DMARC) ; webhooks de délivrabilité ; copie dans l’historique de la fiche. Première utilisation : réclamation de pièce de vigilance au fournisseur (popin pré-remplie, objet et message modifiables).
- **D382** : Accès au portail freelance (07/12) : un compte externe par contact, rattaché à la fiche fournisseur ; invitation automatique du contact principal (Resend, contact-pulsar@celaneo.com, lien d’activation 72 h) quand un contrat fournisseur passe à Actif ; connexion sur https://portail.celaneo.com par email, lien de connexion ou mot de passe, puis double authentification ; vue ESN ou Solution selon les contrats fournisseurs ; statut par contact (non invité, invité, actif, désactivé) et actions dans l’onglet Contacts ; bouton « rappel d’accès » en tête de fiche ; pas de coupure automatique du compte.
- **D385** : Rôle unique « Freelance » (09/12) : le portail s’adapte aux contrats fournisseurs du freelance (mission en régie, projet Solution ou les deux) ; freelance mixte possible (ex. Mathieu LEFÈVRE : CF-2026-0015 régie + CF-2026-0012 Solution).
- **D386** : Portail freelance (E-81) réservé aux freelances : un rôle interne n’y accède que par « Se connecter en tant que » (super administrateur, motif obligatoire, bandeau orange, session journalisée).
- **D387** : Emails : automatiques (relances, notifications) envoyés sans aperçu selon le modèle de Paramètres › Modèles (E-94) et tracés au journal ; emails rédigés par un utilisateur : aperçu obligatoire. Tous via Resend depuis contact-pulsar@celaneo.com avec la mention « Email envoyé par Pulsar à l’initiative de … ».
- **D388** : CRA : tout rectificatif validé crée une nouvelle version (v2…) ; la version précédente reste consultable (« Voir la v1 »).
- **D389** : Relevés d’activité freelance : un seul état partagé entre le portail (E-81) et le tableau de bord CRA (E-31) : soumission, validation (bon à facturer émis) et refus avec motif visibles des deux côtés.
- **D390** : Facture freelance Solution validée dans E-117 : statut « Validée » sur le portail et ajout à « Fournisseurs à payer » (E-42). Pas d’envoi automatique vers Pennylane en V2 (évolution future) ; factures fournisseurs déposées sur le portail.
- **D391** : « Payé quand payé » : la date de règlement est saisie manuellement par l’ADV (icône crayon dans E-42), une fois l’encaissement client constaté.
- **D392** : Sociétés porteuses de contrats : CELANEO TECH par défaut ; GROUPE CELANEO (SIRET 994 019 768 00013, TVA FR53 994 019 768) et E-VOLUTIV (SIRET 882 940 620 00025, TVA FR95 882 940 620) restent sélectionnables ; identifiants légaux repris sur les bons à facturer PDF.
- **D393** : Indicateurs (KPI) de Fournisseurs à payer (E-42) et du tableau de bord CRA (E-31) calculés à partir des lignes ; ils suivent les filtres actifs.
- **D394** : Formulaire contrat (E-22) : seul le numéro de bon de commande client est conservé (référence reportée sur les pré-factures) ; TJM, période et plafond viennent uniquement des conditions à date.
- **D395** : Recette guidée : parcours complets ADV-46 (CRA salarié : anomalie, demande de correction, correction par le salarié, nouveau contrôle, validation) et ADV-47 (relevé freelance : refus motivé, correction sur le portail, validation, bon à facturer). Un CRA renvoyé après une demande de correction revient toujours à l’ADV.
- **D396** : SIREN et SIRET jamais masqués dans le CRM et les fiches fournisseurs (affichage complet) ; IBAN, téléphone et mots de passe restent masqués.
- **D397** : Mode appels (E-119) : bloc « Script » supprimé ; onglets Contact, Notes, « Appels précédents » (pastille du nombre d’appels, tous commerciaux confondus) ; le tableau des appels n’apparaît plus sous le contact.
- **D398** : Suivi appels (E-131), liste : « Créer une tâche » à droite de « Besoin ESN » et « Projet Solution » sur chaque ligne ; numéro de téléphone du prospect (cliquable) sous sa fonction ; « Besoin ESN » ouvre la création du besoin sur l’onglet Besoin.
- **D399** : Créer un besoin Solution (E-159C) : page dédiée (plus de popin) commune à Besoins Solution › Créer un besoin et à Suivi appels › Projet Solution ; depuis la prospection, société et contact pré-remplis, canal « Appel SDR » verrouillé, traçabilité complète (lead, liste d’appels, appel, création) conservée dans l’Origine du besoin.
- **D400** : Listes déroulantes multi-choix (ex. « Assigner à ») dans une popin ou un tiroir : affichées au premier plan, ouverture vers le haut si la place manque.
- **D401** : Suivi appels (E-131), liste : sélection multiple par cases à cocher et actions groupées « Passer en Traité » / « Repasser À traiter » (comme l’interrupteur de chaque ligne ; prospects non appelés ou à rappeler ignorés et signalés).
- **D402** : Créer une société (E-10C) : même composant société que partout ailleurs (interrupteur « Liée à la base INSEE », recherche Sirene par nom, SIREN, SIRET ou TVA, contrôle « déjà dans le CRM », case « Société étrangère ») ; création impossible sans liaison INSEE, sauf société étrangère (pays + numéro d’identification).
- **D403** : Fiche société (E-11) : onglets « ESN » (besoins ESN avec interlocuteur, entretiens passés sur les besoins, contrats et missions ESN) et « Solution » (appels d’offres, chiffrages et propositions avec contact privilégié) repris de la fiche contact, à la place de « Affaires » et « Contrats et missions ».
