# Pulsar · Maquette navigable complète (lots 0 à 9)

CELANEO TECH · 11 novembre 2026 · version 01

## Ouvrir la maquette
Ouvrez `accueil.html` dans un navigateur (Chrome ou Edge). Tous les écrans sont reliés entre eux. La barre « MAQUETTE » en bas à gauche permet de :
- changer de type d'utilisateur (15 rôles, cumul de deux rôles) ;
- changer l'état de la page (états métier + chargement, erreur, accès refusé, lecture seule) ;
- afficher les spécifications développeur (pastilles magenta avec la règle exacte du cahier des charges). Éteint, l'écran est celui de l'application finale.

## Contenu
74 écrans actifs, le design system et la page d'accueil de la maquette. Lots 5 à 9 ajoutés dans cette version : fin de mois ADV, facturation et trésorerie, variable et pilotage, conformité, administration.

## Vérification des cas d'usage (revue métier)
Les 51 cas d'usage du cahier des charges ont été relus un par un contre les écrans. Correctifs appliqués lors de la revue :

| Cas d'usage | Écran · état | Correctif |
|---|---|---|
| UC-04 Mise à jour du dossier | E-76 · Modifications à valider | Ajout de l'étape « Reporté dans PayFit » ; l'ancienne valeur reste active jusque-là |
| UC-06 / UC-15 Dossier incomplet | E-31 · Accorder une dérogation | Nouvel état : dérogation datée (60 jours max.), motif, bandeau orange |
| UC-07 Titre de séjour | E-57 | « Dossier déposé » avec preuve affiché |
| UC-11 Tacite reconduction | E-20 · Reconductions | Boutons « Laisser reconduire » / « Dénoncer » (ADV) |
| UC-20 Titres-restaurant | E-35 | « OK traité » ligne à ligne, tri par valeur absolue |
| UC-21 / UC-41 Variables de paie | E-36 | « Valider en lot », « Ajuster » (motif), élément validé après export reporté au mois suivant |
| UC-22 Pré-factures | E-40 | Statuts cohérents avec les factures Pennylane ; une pré-facture « Prête » |
| UC-23 Relances | E-41, E-45 | Suspension des relances d'un client ; prime « théorique » avec le motif « facture en retard de N jours » |
| UC-24 Paiement des freelances | E-42 · Lot SEPA | Validation par un Administrateur (code TOTP) ; ligne bloquée en cas d'écart avec le bon à facturer ; IBAN modifié depuis moins de 30 jours signalé |
| UC-27 / UC-47 Variable | E-45, E-47, E-50 | Montants recalculés selon le barème à paliers (24,8 % de marge → 15 %) ; conditions annuelles propres au DD |
| UC-31 / UC-32 Documents réglementaires | E-56 | Document périmé en rouge, décoché, confirmation demandée ; bouton « Plus tard » |
| UC-33 Élections | E-59 | Listes générées depuis PayFit, prestataire de vote certifié, import des résultats |
| UC-34 Journal des emails | E-61 | Filtres (période, type, déclencheur, société) et « Renvoyer » |
| UC-37 Vigilance | E-96 · Vérifier une attestation | Nouvel état : code de sécurité, résultat, preuve ; réintégration au fichier SEPA |
| UC-38 Clôture | E-96 · État de clôture | CRA non validés listés en tête ; envoi PDF et Excel à l'expert-comptable au figement |
| UC-44 Alerte de charge | E-106 | Parcours aligné sur RG-ALC-01 : Ouvert → Entretien planifié (7 jours) → Mesures décidées → Clos |
| UC-45 Échéances RH | E-103 | Delivery en suppléance, statut « Traitée », manager en lecture |
| UC-49 / UC-02 Comptes | E-91 | Compte primaire verrouillé ; réinitialisation TOTP avec vérification d'identité et motif |

Cohérence des données entre écrans : freelance DUVAL CONSEIL (mission Énergies du Rhône, factures DC-2026-022 à 031), société de portage Horizon Portage (Lucie BARBIER, mission Groupe Hélios), argent perdu recalculé (Vincent CARON, Émilie FONTAINE, Alexandre DUPUIS), Marie LAMBERT salariée hors UE (titre de séjour, dérogation, fin de période d'essai).

## Passe UX / UI (v02)
- **Tous les tableaux** : tri en cliquant sur l'en-tête, recherche instantanée, filtres automatiques sur les colonnes à valeurs répétées (statut, type, client, BU…), « Réinitialiser » et « Enregistrer la vue », pagination à 10 / 25 / 50 lignes, choix des colonnes et affichage compact, barre d'actions groupées dès qu'une ligne est cochée.
- **Pages longues** : barre collante « sur cette page » avec le titre, un accès direct à chaque bloc (onglet actif selon le défilement) et le retour en haut.
- **Centre d'alertes** : alertes regroupées par gravité, actions secondaires en icônes : la liste est deux fois plus courte.
- **Téléphone** : indicateurs en grille de deux colonnes, barre d'actions groupées au-dessus de la navigation.
- **Raccourcis** : « / » filtre le tableau de la page, « ? » affiche l'aide, Ctrl K recherche partout.
- **Navigation** : le rôle, la date et l'état suivent dans l'adresse de la page ; chaque bouton répond.

## Ajustements v03
- **Ma journée personnalisable** (tous les profils) : bouton « Personnaliser ma journée ». Grille de 4 colonnes et d'autant de lignes que nécessaire : glisser-déposer des blocs par leur poignée (ou flèches du clavier), étirement du bord droit sur 1 à 4 colonnes, masquage d'un bloc et remise via « Ajouter un bloc », retour à la disposition par défaut. Les blocs remontent seuls pour ne pas laisser de trou. Enregistrement dans le profil de l'utilisateur (règle détaillée dans les spécifications de l'écran). Dans la maquette, la disposition est gardée par le navigateur.
- **Indicateurs de Ma journée éclatés** : chaque indicateur est un bloc à part entière (déplaçable, redimensionnable, masquable), pour tous les profils ; l'Avant-vente a désormais 4 indicateurs sans montant. Chaque bloc adapte sa mise en page à sa propre largeur (1, 2, 3 ou 4 colonnes : indicateur avec courbe agrandie, listes sur 2 ou 3 colonnes, lignes qui passent à la ligne en colonne étroite) ; sur tablette et téléphone, indicateurs par deux puis blocs pleine largeur dans l'ordre choisi.
- **Échange de blocs** : en personnalisation, lâcher un bloc au centre d'un autre les échange (emplacement et largeur) en un seul geste, avec « Annuler » ; lâché ailleurs, il s'insère et un aperçu en pointillé montre l'emplacement.
- **Visite guidée** : calques recalés en continu (défilement, blocs déplacés, redimensionnement) et nouvelle étape sur la personnalisation de Ma journée.
- **Menu latéral repliable** : bouton en haut du menu ; replié, il n'affiche que les icônes et chaque rubrique ouvre ses sous-entrées dans un panneau flottant. Le choix suit d'une page à l'autre.
- **Listes déroulantes** : flèche décollée du bord droit, partout.
- **Voyants dans les tableaux** : plusieurs pastilles dans une même cellule sont empilées avec un espace vertical (ex. Ressources : Dossier complet + Titre de séjour).
- **Respiration entre blocs** : 18 px entre tous les blocs empilés (Ma variable, fiches, listes…).

## Ajustements v04
- **Règles d'affichage des données**, appliquées automatiquement partout (fiches, tableaux, listes) et documentées dans le design system : montants en gras à chiffres alignés, pourcentages en violet, dates en bleu, durées et plafonds en ambre, références en étiquette mono, clients et fournisseurs en vert, personnes avec initiales, valeurs héritées en gris italique.
- **Regroupements logiques** dans les fiches : identité, période, conditions financières, personnes, statut ; un espace et un trait pointillé séparent les familles.
- **Indicateurs densifiés** sur toutes les pages : plus nombreux par ligne, moins hauts, valeur et variation côte à côte.
- **Fil de vie et onglets** : plus aucune barre de défilement ; marges intérieures homogènes ; flèches et molette quand les onglets dépassent.

## Ajustements v05
- **Graphiques animés** : survol de chaque barre ou point (catégorie éclairée, autres estompées, repère vertical sur les courbes) et calque d'information riche (catégorie, séries avec couleur et valeur, total, seuil) ; survol de la légende pour isoler une série ; mini-courbes des indicateurs avec plus haut, plus bas et évolution.
- **HT / TTC partout** : mention dans l'en-tête des colonnes de montants des tableaux, et en petit après les montants des fiches et des indicateurs.
- **Listes déroulantes avec recherche** : choix triés (personnes sur le NOM), filtrage dès 3 caractères, clavier complet.
- **Noms de personnes** : Prénom (initiale en capitale) et NOM (capitales), corrigés automatiquement à la saisie.

- **Exports réels** : chaque bouton d'export produit le fichier (CSV lisible par Excel des tableaux du bloc ou de l'écran ; fichier de virements SEPA pain.001 en XML ; « PDF » ouvre l'impression « Enregistrer au format PDF »). Dans la page publiée, Claude demande la confirmation d'enregistrement ; le XML SEPA se télécharge depuis la maquette ouverte en local (dossier Dropbox).
- **Compteurs des onglets et filtres** en pastilles vertes (pleines sur l'onglet actif).
- **Tableaux** : contenu calé en haut des cellules, la première ligne de chaque cellule est alignée.

## Questions ouvertes à trancher en revue
1. Avenant de TJM rétroactif (E-21).
2. Réaffectation d'une mission par un Responsable de BU seul (E-21).
3. Commission d'équipe du Responsable de BU : assiette, taux, cumul (E-45, E-46).
4. Période d'appréciation de la marge minimum par mission : mois de la facture, trimestre ou durée de la mission (E-46).

## Hypothèses de maquette
- Date simulée : mardi 10 novembre 2026 (contextes « le 25 » et « fin de mois » dans la barre).
- Personnes réelles : Nicolas ROLLAND, Mathieu DELIN, Sébastien PARISE. Toutes les autres sont fictives.
- Montants, barèmes et seuils : exemples cohérents entre eux, à remplacer par les paramètres réels (E-90).

## v06 — Liens vers les fiches
- Dès qu'une donnée a sa propre fiche (client → E-11, consultant → E-27, contrat CM/CC/CF/CP/CA → E-21, affaire AF → E-14, facture F → E-41), elle devient un lien avec une petite flèche ↗ discrète.
- Le lien n'apparaît que si le rôle courant a accès à la fiche, et jamais sur la fiche elle-même.
- Correctif Mon espace : les tuiles raccourcis (Mes frais, Mon dossier…) n'héritent plus de la mise en page des indicateurs.

## v07 — Pages de création, planning, filtres, finitions
- Règle : toute création d'élément a sa propre page (sauf 1 à 3 champs) : E-10C compte, E-12C contact, E-14C affaire, E-16C besoin, E-18C candidat, E-36C règle de prime, E-46C plan de variable, E-91C utilisateur, E-105C poste ; l'avenant (E-23) devient aussi une page. Gabarit commun : sections numérotées, encadré « Ce qui se passe ensuite », barre d'actions fixe.
- Onglets de contenu (« sur cette page ») : un clic remplace la section affichée (Informations entreprise, Mon dossier, Forecast).
- Planning des ressources : navigation passé / futur, retour à aujourd'hui, durée 3 à 12 mois, bandeau des années et changement d'année marqué, infobulle détaillée par mission (contrat, période, TJM, consommation, marge, situation), filtre client avec autocomplétion.
- CVthèque : filtres combinés dynamiques (ajout, retrait, tout effacer).
- Matériel : la restitution passe par une popin de confirmation.
- Refontes visuelles : Connecteurs, Conformité, carte « Argent perdu », bulletins de paie denses ; infobulles sur les icônes du bandeau ; espacements entre cartes et bandeaux.


## Version v03 · V2 Solution et évolutions (16 novembre 2026)
Source : analyse d'impact V2 (78 décisions D1 à D78) et « Cas d'usage par rôle » v2.1 (238 cas).
- **Rôles et activité** : COS, DLS, AVS ajoutés ; renommages ESN ; activité par rôle (assets/v2-pre.js) ; interrupteur et liseré du header (assets/v2.js, composant `.act-sw`, DEC-V2-01).
- **Écrans nouveaux** : catalogue d'offres (E-110), chiffrage et proposition Solution (E-111), appels d'offres (E-112), carnet de commandes (E-113), vue macro (E-114), projets forfait et fiche projet (E-115, E-116), factures Solution à traiter (E-117), chat (E-118), mode appels (E-119), campagnes Lemlist (E-120), séquences et modèles (E-121), leads entrants (E-122), signaux d'achat (E-123), calendrier des congés (E-124), à reporter dans PayFit (E-125), mes congés et absences (E-126). Rendu : assets/v2-screens.js.
- **Écrans modifiés** (états « V2 · … », rendu assets/v2-overlays.js) : Ma journée, alertes, comptes, création de compte, fiche compte, fiche contact, pipeline, affaire, création d'affaire, RDV, revalorisation TJM, CRA, titres-restaurant, factures, ma variable, plans de variable, tableau de bord (7 M€ retiré), mon espace, messagerie, portail freelance, portail partenaire, paramètres, utilisateurs, connecteurs, rôles et droits, forecast.
- **Cloisonnement** : un Commercial Solution ne voit que le pipeline, les affaires, le forecast et la variable Solution ; la direction bascule entre Solution, ESN et Consolidé.
- **Extension Chrome** : ext-chrome.html (Gmail : contact connu ou inconnu, affaire, relance, rattachement, domaine exclu ; LinkedIn : profil connu, création, message ; installation ; session expirée).
- **Recette** : recette-data.js régénéré (238 cas, 808 étapes), chaque étape vérifiée (écran, état, droit d'accès).
- **Design system** : `npm run ds:check` sans régression bloquante ; décisions DEC-V2-01 et DEC-V2-02 à valider.


## Version v04 · audit (16 novembre 2026)
- **Cohérence** : cloisonnement (affaire forfait sortie du pipeline ESN), chiffrage One Crew = montant de l'affaire = jalons (160 000 € − 11,25 % = 142 000 €), signature → projet SOL-2026-0013, montants du projet SOL-2026-0012 et du carnet de commandes (72 k€) alignés partout, clôture sur un projet soldé, validation des congés filtrée selon le valideur, profil mixte déroulable en recette (cumul de rôles), états ajoutés là où un cas n'avait pas d'écran.
- **Audit ADV** : contrôle des congés non reportés avant de figer les titres-restaurant, rectificatif PayFit à la modification d'un congé reporté, blocage d'une facture freelance sans attestation de vigilance valide, alerte avant clôture de paie, jalons à facturer (tâche ADV avec code affaire, bouton « Copier le code affaire »).
- **Audit Directeur du développement** : affaire Solution perdue avec motif, analyse des motifs de perte, alerte jalon livré non facturé, écart forecast / pipe pondéré par activité.
- **Recette** : 244 cas, 832 étapes, 438 vues vérifiées (écran, état, droit, aucune erreur).

## Version v05 · navigation complète et compte rendu du 20 novembre (20 novembre 2026)

- Navigation : liens du fil d'Ariane, lignes de tableau et listes reliés à la fiche concernée ; tous les champs saisissables ; zones de dépôt de fichier actives ; formulaires simulés sans rechargement.
- Calques de confirmation en haut de l'écran (apparition puis disparition) après enregistrement, création, modification, validation, envoi ou suppression (avec « Annuler »), y compris quand l'action change d'écran.
- Interrupteur Solution | ESN | Consolidé présent sur tous les écrans pour les profils concernés ; repère fixe d'activité pour les profils mono-activité.
- Personas : Sophie GIRAUD (Responsable BU ESN), Jessica VASSEUR (Manager ESN), Selim BOUAILA (Commercial ESN), Julie LEROY (Commercial Solution), Camille MAROIS (Delivery ESN), Isabelle MARCHAL (ADV).
- CR du 20/11 : fiche affaire (éditeur de texte riche, pièces jointes, « Analyser un CV » avec indice /10, « Rechercher les bons candidats » top 10, « Générer la proposition » avec PDF, objet et corps d'email) ; onglet Read AI Solution en compte rendu rédigé ; tableau de bord direction avec graphiques et sélecteur mois / trimestre ; extension Chrome sans « Logger un message LinkedIn », mise à jour de fonction sur clic ; connecteur Claude (API Anthropic) ; modèle « Dossier de compétences CELANEO ».
- Recette guidée : EXT-10 retiré ; CO-05, CO-18, COS-01, AVS-01, DD-01 mis à jour ; CO-26, CO-27, SA-20 ajoutés (246 cas).

## Version v06 · Aircall, planning, listes d'appels, Lemlist, leads (20 novembre 2026)

- Appels Aircall (E-128) : journal, compte rendu structuré (besoins, budget, informations clés, actions, prochaine étape et préparation), créations « à confirmer » (contact, compte, besoin ESN, affaire Solution, tâches), suppression d'un appel personnel, historique par numéro ; appels sourcing (candidat créé).
- Planning (E-127) pour tous : jour, semaine, mois, glisser-déposer, ajout de tâche, tâches imposées verrouillées (DD : commerciaux et sourcing ; AD et SA : tout le monde), tâches Aircall à confirmer, préparations de RDV avec date butoir.
- Listes d'appels (E-129) : import CSV, contrôles, affectation (DD à tout commercial, auto-affectation sinon), suivi appelés / joints / RDV / affaires.
- Leads entrants (E-122) : source (référentiel SA), statuts « à traiter » / « traité », filtres, sélection multiple, attribution en masse, suppression (DD), pastille dans le menu ; mention « Lead entrant » et source dans le Mode appels.
- Fiche contact : envoi dans une campagne Lemlist (API) tracé, historique des appels Aircall.
- Extension Chrome : appels Aircall dans Gmail, « Créer une affaire » ouvre Pulsar, relance avec date, horaires, objet et description, rattachement au contact ou à une affaire (autocomplétion), LinkedIn sans « Ignorer ».
- Recette guidée : 263 cas, 469 vues vérifiées.
