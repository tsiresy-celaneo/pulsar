# Feuille de route Pulsar

Une branche par fonctionnalité, fusionnée dans `main` quand `pnpm check` et `pnpm test:e2e` passent.

## Livré
- [x] Socle, authentification (TOTP), rôles, utilisateurs
- [x] Sociétés, contacts, besoins ESN, CVthèque, positionnement
- [x] Contrats, avenants, CRA, pré-factures, rapprochement Pennylane simulé
- [x] Périmètre par organigramme, Ma journée, invitation et mot de passe oublié

## En cours et à venir, par priorité
- [x] Dossier salarié : pièces, titres de séjour, dérogation, blocages
- [x] Congés et absences
- [x] Notes de frais et refacturation
- [x] Éléments variables de paie et titres-restaurant
- [x] Encaissements et relances
- [x] Freelances : contrats fournisseurs, relevés, vigilance, bons à facturer
- [x] Coûts, marges et forecast
- [x] Journal d’audit, journal des emails, alertes (via Ma journée)
- [x] Activité Solution : catalogue, pipeline, code affaire (reste : jalons, factures, incidents)
- [x] Prospection : listes d’appels, mode appels, leads
- [x] Variable commerciale : plans, primes, report en paie
- [x] Suivi : incidents qualité, matériel, échéances RH

## Reste à faire (maquette non couverte)
- [x] Planning des ressources (12 mois : missions, intercontrat, absences)
- [x] Solution : jalons, factures Pennylane (simulées), incidents, contrats détaillés
- [x] Sourcing avancé : tags à niveaux, CV et format CELANEO, lien candidat, matching
- [x] Intégrations réelles : PayFit, Pennylane, Gmail, Aircall, Read AI, Lemlist, Zoho Sign, INSEE, Resend (couche `src/integrations/` : interface, simulateur et client réel par service, écran `/integrations`, webhooks signés ; reste : valider chaque client réel avec une vraie clé d’API, adapter les en-têtes de signature propres à chaque éditeur, OAuth pour Gmail et Zoho Sign)
- [x] Assistant IA et fonctions IA (reste : fournisseur réel, actions préparées, streaming)
- [x] Extension Chrome (reste : panneau Gmail, fiche contact et relance depuis l’extension, domaines exclus, publication sur le Web Store)
- [x] Conformité sociale : effectif, élections, espace CSE, registres, DAS2, clôture, export contrôle (reste : DUERP, canal de signalement, A1, budgets du CSE, recalcul à date)
- [x] Trésorerie prévisionnelle 3 mois, compte de résultat prévisionnel mensuel et budget annuel (reste : découpage par BU, versions de budget figées)
- [x] Documents réglementaires de la société, messagerie, onboarding en 15 étapes (reste : envoi des documents par email, fenêtre bloquante à la connexion, formulaire d’accueil du salarié et signature, pièces jointes de la messagerie)
- [x] Paramètres et référentiels administrables (reste : modèles de documents, connecteurs, tags et certifications, statuts)
- [x] Statistiques (reste : comparaison d'équipes, statistiques par liste d'appels, objectifs)
- [x] Design complet de la maquette : onglets, calques, tableaux triables et paginés (reste : toasts, bandeau de recherche globale, visite guidée, fiches hors besoin/contrat/société/candidat/dossier encore en blocs empilés, sélecteur de thème clair/sombre manuel)
