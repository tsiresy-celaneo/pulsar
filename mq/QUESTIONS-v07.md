# Pulsar V2 · maquette v07 · analyse et questions ouvertes (22/11/2026)

Relecture de toutes les évolutions du 20 au 22/11 (décisions D108 à D161). Pour chaque point : ce que la maquette fait aujourd'hui (hypothèse), puis la question. Une réponse courte suffit (« OK » valide l'hypothèse).

## A. Listes d'appels et prospection

1. ✅ *Réponse 22/11 : générer les prospects jusqu'au volume annoncé (D162).* **Volumes des listes** : la page Listes d'appels annonce « 120 prospects, 74 appelés », mais le détail n'en montre que 32. *Hypothèse* : ramener chaque liste à ses vrais chiffres (32) et recalculer ses statistiques. On le fait ?
2. **Statut « Terminée »** : il faut que chaque prospect ait une issue « Clôturer le mode appel » et des actions confirmées. Un prospect jamais joint reste « Appeler à nouveau » indéfiniment. *Question* : nombre maximal de tentatives, au-delà duquel il passe automatiquement en « Non joint · clôturé » ?
3. **Urgent** : qui peut marquer un prospect urgent (celui qui affecte la liste seulement, ou aussi l'appelant) ? L'urgence expire-t-elle (date) ?
4. **Liste affectée au Directeur du développement** : ses appels comptent-ils dans les indicateurs d'équipe et dans une variable ? Peut-il réaffecter une partie de sa liste à un SDR ?
5. **Suivi appels** : quand une tâche créée depuis une liste est supprimée ou déplacée dans le planning, le compteur « N tâches · N rappels » doit-il la retirer (hypothèse : oui, avec mention « supprimée le … par … » dans la fenêtre) ?

## B. Contacts, sociétés, CRM

6. **Prospect → contact CRM** (D149) : dédoublonnage sur l'email, sinon nom + société. Propriétaire = personne à qui la liste est affectée. *Questions* : faut-il plutôt le créateur de la liste ? Si le prospect est retiré de la liste, reste-t-il dans le CRM (hypothèse : oui) ?
7. ✅ *Réponse 22/11 : création « à confirmer » (D149).* **Société d'un prospect absente du CRM** : est-elle créée automatiquement dans le CRM (en « à confirmer ») au moment où le prospect devient contact, ou seulement quand quelqu'un la lie via l'INSEE ?
8. **Qualification** : RDV pris → « En cours » automatiquement. D'autres issues doivent-elles faire passer en « En cours » (Joint · intéressé) ?
9. **Contact premium** : qui peut l'activer et le voir ? Plusieurs personnes peuvent-elles être « en relation privilégiée » avec le même contact ? Faut-il prévenir cette personne avant tout appel ou relance d'un collègue (alerte) ?
10. **Colonne Propriétaire** supprimée de la liste des contacts : un manager a-t-il quand même besoin d'un filtre « Propriétaire » ?
11. **Lien Affaires** de la liste des contacts : il ouvre la liste des affaires (Pipeline) sans filtre. Doit-il l'ouvrir filtrée sur la société du contact ?
12. ✅ *Réponse 22/11 : un seul formulaire (D164).* **Page détail en miroir** (règle permanente) : depuis une liste, « Modifier » ouvre le panneau du prospect ; depuis le CRM, le formulaire contact. On unifie sur un seul formulaire (contact + champs propres à la liste : urgent, consigne) ?

## C. Indicateurs du détail contact

13. **Dernier échange** : seulement les appels Aircall, ou aussi les emails (Gmail) et les RDV (Google Agenda) ?
14. **RDV tenus** : source = RDV qualifiés « tenus » (écran RDV à qualifier) ? Ou tout RDV passé dans l'agenda ?
15. **Lemlist** : si le contact est dans plusieurs campagnes, on affiche la dernière (hypothèse) ou la liste complète ?
16. **Affaires potentielles** : affaires ouvertes (hors signées et perdues) de la société, ESN et Solution confondues, ou selon l'interrupteur d'activité ?

## D. Planning et tâches

17. ✅ *Réponse 22/11 : tâche partagée (D163).* **Tâche assignée à plusieurs personnes** : la maquette crée une copie par personne. Faut-il une tâche partagée (terminée pour tous dès qu'une personne la termine) ?
18. **Assignation en cascade** (D158) : l'organigramme utilisé est inventé (Sophie GIRAUD → Jessica VASSEUR → Selim BOUAILA, Nadia BENSAÏD → Lucas BERTRAND…). Merci de confirmer les rattachements réels, notamment : un commercial peut-il assigner à l'avant-vente ? un SDR à un commercial ?
19. **Notification** de la personne assignée : alerte dans Pulsar, email, les deux ?
20. **Sélecteurs** : plage horaire 7 h → 21 h, pas de 15 min. Faut-il des tâches sur plusieurs jours, « toute la journée » et récurrentes ?
21. **Rappel** (« la veille à 9 h », « 1 h avant ») : par notification Pulsar, email ou Google Agenda ?

## E. Appels Aircall

22. **Issue d'un appel passé hors Mode appels** (directement depuis Aircall) : déduite par l'IA Aircall, ou à saisir par l'appelant à la confirmation ?
23. **Appels sourcing** : faut-il aussi des issues catégorisées (ex. « Intéressé », « Pas disponible », « Entretien fixé ») ?
24. **Accès** (D161) : Responsables de BU et managers voient les deux écrans ; Delivery uniquement le sourcing ; commerciaux, SDR et avant-vente uniquement le commercial. OK ?
25. **Indicateurs du haut** (appels aujourd'hui, durée moyenne…) : faut-il qu'ils suivent les filtres Appelant et Période ?

## F. Divers

26. **Deck** : qui peut télécharger le deck complet (tous les commerciaux, ou seulement DD, BU) ? Faut-il un historique des versions des offres ?
27. **Prénom « Julien »** : la règle du projet l'interdit dans les données fictives ; Julien MOREAU et Julien MARCHETTI ont été renommés Jérôme MOREAU et Romain MARCHETTI. OK ?
28. **Aperçu en ligne** (page claude.ai) : un avertissement signale une fonction de téléchargement non déclarée. La déclarer pour que les boutons d'export fonctionnent dans l'aperçu ?

## G. Deuxième passe (22/11) · questions posées et réponses

29. ✅ Entrée d'un prospect dans les contacts du CRM : après un contact réel (joint ou RDV) (D165).
30. ✅ Doublon à l'import (autre liste active ou client) : avertir et laisser choisir (D166).
31. ✅ Sociétés « à confirmer » visibles dans CRM › Sociétés avec un filtre (D167) ; confirmées par tout profil commercial.
32. ✅ Tâche partagée : modifiée ou supprimée par le créateur et sa hiérarchie ; les autres la marquent terminée (D168).
33. ✅ Planning d'équipe modifiable en cascade par les managers (D169).
34. ✅ Contact « Client » : seulement s'il est contact d'une affaire signée (D170).
35. ✅ Interlocuteur des appels Aircall : lien vers le détail du contact, nouvel onglet (D171).
36. ✅ Contact archivé dans une liste : reste appelable, désarchivé s'il est appelé (D172).
37. ✅ Lemlist pour des prospects jamais joints : autorisé, sans création dans le CRM (D173).
38. ✅ Urgent : bascule Urgent / Normal à tout moment, rien d'automatique (D174).
39. ✅ Premium sur un prospect pas encore contact : possible, repris au CRM (D175).
