# Maquette Pulsar — mode d'emploi

1. Décompresser le dossier, puis ouvrir **accueil.html** dans Chrome, Edge ou Firefox (double-clic).
2. **Recette guidée** : bouton « Recette guidée » sur l'accueil, ou ouvrir **recette.html** directement (244 cas d'usage, déroulés écran par écran, avec changement de rôle automatique).
3. **Visite guidée** : proposée au premier accès de chaque écran ; à rejouer via le menu utilisateur (en haut à droite) › « Revoir la visite guidée ».
4. **Barre de maquette** (pastille noire en bas à gauche) : changer de rôle, d'état de la page, de date simulée, et afficher les spécifications développeur.
5. **Design System** : design-system.html et ds-catalogue.html ; documentation complète dans le dossier design-system/.

Les sources des écrans sont dans _src/ (assemblées par _build.py).

## Nouveautés v03 (V2 · 16/11/2026)
- **Activité Solution (forfait)** cloisonnée de l'**ESN** : interrupteur Solution (violet) | ESN (bleu) | Consolidé dans le header pour la direction, les profils mixtes et les freelances cochés les deux.
- **3 rôles nouveaux** : Commercial Solution (Julie LEROY), Delivery Solution (Marion CHEVALIER), Avant-vente Solution (Nathalie GARNIER) ; les rôles BU, Manager, Commercial, Delivery et Avant-vente deviennent « … ESN ».
- **17 écrans nouveaux** (E-110 à E-126) et des états « V2 · … » sur 28 écrans existants (barre de maquette › État de la page).
- **Extension Chrome** : simulation à part, accessible depuis l'accueil (ext-chrome.html).
- **Recette guidée** : 244 cas d'usage du document v2.2, filtre « Nouveaux et modifiés V2 ».

## Corrections v04 (audit du 16/11/2026)
Audit de cohérence cas d'usage / maquette, puis audit ADV, Directeur du développement et seconde passe ADV : voir LISEZMOI_maquette-complete.md et l'analyse d'impact v12 (§12).

## Nouveautés v07–v08 (V2 · 20 → 22/11/2026)
- **Prospection** : listes d'appels (statut Affectée / En cours / Terminée, activité, affaires), Mode appels avec urgents en tête, **Suivi appels** (actions identifiées repliables, création de tâches et rappels, compteur d'ajouts au planning), statistiques de liste, leads entrants avec attribution.
- **Détail contact identique sur deux pages** (Listes d'appels et CRM › Contacts) : indicateurs (dernier échange, RDV tenus, Lemlist, affaires potentielles), affaires signées, besoins ouverts, appels Aircall en accordéon avec leur liste d'origine et leur statut Traité / À traiter.
- **CRM** : « Compte » renommé « Société » ; contacts (prospects des listes inclus, qualification et « Archivé », contact premium, colonnes Appels et Affaires) ; jeux de données diversifiés (229 contacts).
- **Planning** : société et objet au survol (lien vers la fiche), filtres multiples par type, tâches issues des appels avec provenance, ajout avec sélecteurs de date et d'heure, société (CRM / INSEE) et assignation en cascade selon le rôle.
- **Appels Aircall** séparés : « Appels commerciaux » et « Appels sourcing » ; filtre Appelant multiple, période Du / au.
- **Deck** (Deck complet, Références), téléversements uniformes, filtres à annulation explicite, étiquette du nombre d'éléments au-dessus de chaque tableau.
- Décisions D108 à D161 dans les spécifications développeur (interrupteur « Dév » en bas des écrans). Questions ouvertes : `QUESTIONS-v07.md`.
- **v08 (22/11, réponses aux questions)** : listes d'appels remplies jusqu'à leur volume (ex. 120 prospects, issues conformes aux statistiques) ; société d'un prospect absente du CRM créée « à confirmer » ; tâche assignée à plusieurs personnes = tâche partagée (terminée pour tous) ; formulaire unique « Modifier » pour un contact, depuis le CRM ou une liste d'appels.
- **v09 (22/11, deuxième passe de questions, D165 à D175)** : un prospect n'entre dans les contacts du CRM qu'après un contact réel ; doublons signalés à l'import d'une liste ; sociétés « à confirmer » visibles dans CRM › Sociétés (filtre dédié) ; droits sur les tâches partagées et planning d'équipe modifiable en cascade ; interlocuteurs des appels Aircall cliquables vers le détail du contact.

## Nouveautés v10 (V2 · 23 → 25/11/2026, décisions D176 à D262)
- **Sourcing** : CVthèque refondue (filtres par tags à 4 niveaux d'expertise, tags obligatoires, filtres enregistrés, recherche IA, matching tag / IA, vue carte, TJM et salaire min / max, disponibilité) ; écran **Tags candidats** ; fiche candidat en onglets (Profil, Expérience, Tags, Appels, ConfCall, Emails, Localisation, Hobbies, CV et versions, Positionnements) ; bloc « Compétences clés » ; email et téléphone cliquables.
- **CV au format CELANEO** générés par IA (Word / PDF, versions, contact CELANEO, anonymisation, ciblage sur un besoin ESN) ; **Modèle CV** (rubrique Administration du menu).
- **Lien sécurisé candidat** refait en 6 étapes (CV, identité, profil, disponibilité « à partir du », contrat et prétentions, localisation), envoyé par Gmail ou en brouillon.
- **Gmail** : connexion individuelle depuis Mon compte, accord préalable signé avec Zoho Sign, lecture toutes les heures, onglet **Emails** sur les fiches candidat et contact, candidats créés « à vérifier » à partir des CV reçus, écran **Mes emails** (synthèse 9 h et 14 h).
- **CRM** : détail contact en onglets (Profil, Appels, ConfCall, Lemlist, Emails, Localisation, ESN, Solution), société étrangère, contact premium, colonne Missions avec accès filtré à Commercial ESN.
- **Statistiques** : statistiques des appels (onglets Prospection, Sourcing, Commercial) et **statistiques du sourcing**, période prédéfinie ou personnalisée, équipe à cases à cocher, **comparaison de deux périodes**.
- **Planning** : tâche imposée en fenêtre avec destinataires multiples (groupes dynamiques ou personnes) ; calque de survol persistant.
- **Interface** : chat dans l'en-tête, mode clair / sombre, rubrique Administration (Deck, Modèle CV).
- Questions ouvertes : voir `QUESTIONS-v10.md`.

## Nouveautés v12 (V2 · 28/11 → 03/12/2026, décisions D357 à D380)
- **Fiche ressource** refondue (synthèse datée, absences, primes, frais, matériel, à surveiller, incidents) ; **Matériel** (prêt, restitution, factures, garantie).
- **Incidents qualité** ESN et Solution : déclaration, statuts paramétrables non régressifs, plan d'actions, clôture.
- **Besoins Solution** (liste, création, fiche à onglets dont Agenda et Pipeline, « Faire avancer », modification) ; exclusivité oui / non ; « Douleur et enjeu client ».
- **Catalogue d'offres** (prix plancher et prix cible, 13 offres agence) ; **Chiffrage et proposition** vidé, à redéfinir.
- **Contrats Solution** (filtres, archivage, fiche : documents, prévisionnel par année, avenants, factures).
- **Contrats ESN** : fiche en onglets Contrat et avenants, Fournisseurs, Activité, plafond et BDC, Factures, Marge ; avenants cumulables (TJM, prolongation, plafond) ; documents renommés automatiquement ; alerte plafond ≥ 85 %.
- **Factures Pennylane** des contrats : numéro à rappeler, rattachement automatique ou manuel (recherche Pennylane), règlement lettré, commentaires.
