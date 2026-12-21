# Pulsar · Maquette lot 0 · v01 (10/11/2026)

Ouvrir `accueil.html` dans un navigateur (carte des parcours). Barre de maquette en bas à gauche : Alt+M ; spécifications développeur : Alt+S ; recherche : Ctrl+K.

## Contenu
- Design system (OneCrew v1.0 + compléments Pulsar) : `design-system.html`
- Coque commune : menu par rôle, barre du haut, fil d’Ariane, panneau Documentation, info-bulles i, visite guidée, navigation mobile
- Barre de maquette : 15 rôles + cumul, états métier et génériques, date simulée, société, thème, spécifications développeur, fiche de l’écran, lien partageable
- Écrans : E-01 Connexion, E-02 Ma journée, E-03 Recherche globale, E-04 Centre d’alertes, E-05 Assistant IA
- Sources pour les lots suivants : `_src/` + `_build.py` (assemble chaque écran avec la coque commune) ; `assets/` (jetons, composants, rôles, données fictives, références de spécification)

## Matrice écrans × états × rôles

| Écran | États métier | États génériques | Rôles ayant accès |
|---|---|---|---|
| E-01 Connexion | Connexion : email et mot de passe · Code de double authentification · Code erroné (2 essais restants) · Compte verrouillé 15 minutes · J’ai perdu mon téléphone : code de secours · Mot de passe oublié · Mot de passe oublié : email envoyé · Activation 1/3 : créer le mot de passe · Activation 2/3 : application d’authentification · Activation 3/3 : codes de secours · Lien d’invitation expiré · Compte désactivé | — | Tous (non connecté) |
| E-02 Ma journée | Journée type · Mode dégradé PayFit · Tout est à jour (aucune tâche) · Premier accès (visite guidée) | Chargement, Erreur technique, Accès refusé, Lecture seule | Internes : SA, AD, DD, BU, MGR, CO, SDR, DL, ADV, AV, SAL, CSE · externes FRL, PSDR, CAN → accès refusé (portail) |
| E-03 Recherche globale | Résultats pour « mor » · Ouverture : recherches récentes · Recherche par numéro « CM-2026 » · Aucun résultat · Résultats en cours de chargement | Chargement, Erreur technique, Accès refusé, Lecture seule | Internes : SA, AD, DD, BU, MGR, CO, SDR, DL, ADV, AV, SAL, CSE · externes FRL, PSDR, CAN → accès refusé (portail) |
| E-04 Centre d’alertes | Alertes du périmètre · Mes canaux de notification ouverts · Filtres sans résultat · Aucune alerte | Chargement, Erreur technique, Accès refusé, Lecture seule | Internes : SA, AD, DD, BU, MGR, CO, SDR, DL, ADV, AV, SAL, CSE · externes FRL, PSDR, CAN → accès refusé (portail) |
| E-05 Assistant IA | Ouverture : suggestions · Question sur les données · Action préparée à valider · Question sur l’usage · Donnée hors périmètre (refus) · Réponse en cours | Chargement, Erreur technique, Accès refusé, Lecture seule | Internes : SA, AD, DD, BU, MGR, CO, SDR, DL, ADV, AV, SAL, CSE · externes FRL, PSDR, CAN → accès refusé (portail) |

Contexte transversal : date simulée (10, 25, 30 novembre) et société (CELANEO TECH, GROUPE CELANEO).

## Contenu de E-02 par rôle
- ADV : rectificatifs, CRA en anomalie, pièces, documents périmés ; le 25 : récapitulatif des éléments variables ; le 30 : clôture de paie
- CO / BU / DD : arbitrage plafond, renouvellement, RDV du jour, pipeline pondéré, variable
- AD : argent perdu, CA, marge, TACE, primes à valider · SA : connecteurs, tâches automatiques, rôles
- MGR : CRA de ses consultants, échéances RH, dossiers d’alerte de charge · SDR, DL, AV : cartes dédiées
- SAL / CSE : CRA du mois, pièces, frais, ma mission ; pas de carte Anniversaires (RG-ANN-01)

## Points à valider en revue
1. Application du Design System OneCrew et compléments Pulsar (statuts, urgence, frise, calendrier CRA)
2. Densité d’information et niveau de détail des icônes i et du panneau Documentation
3. Menus par rôle (section 6) et raccourcis mobiles
4. Ergonomie de la barre de maquette et des annotations développeur
5. Personas fictifs : Selim BOUAILA (Commercial), Karim BENSALEM (BU), Jessica VASSEUR (Manager), Thomas NGUYEN (Avant-vente), Léa MOREAU et Hugo PERRIN (salariés)
