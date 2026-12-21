/* Pulsar — données fictives de l'espace salarié (lot 1). Persona principal : Léa MOREAU, consultante productive régie,
   forfait jours (modalité 3 Syntec), en mission chez Banque Arcadia (CM-2026-0042). */
window.PULSAR = window.PULSAR || {};
(function(){
const P = PULSAR;
P.MOI = {
  societe:'CELANEO TECH', categorie:'ESN', modalite:'Modalité 3 · forfait jours (218 jours)',
  manager:'Jessica VASSEUR', adv:'Isabelle MARCHAL',
  mission:{client:'Banque Arcadia',contrat:'CM-2026-0042',role:'Développeuse Java',debut:'2 janvier 2026',fin:'31 mars 2027',lieu:'Site client · 12 avenue de France, Paris 13e'},
  /* Novembre 2026 : 1er = dimanche ; 11 = férié ; absences PayFit : 13 après-midi (RTT), 27 (congé payé) */
  cra:{
    mois:'novembre 2026', ouvres:20, absences:1.5, aDeclarer:18.5,
    feries:{11:'Armistice 1918'}, absences_pf:{13:{v:'pm',l:'RTT l’après-midi'},27:{v:'j',l:'Congé payé'}},
    saisis:{2:1,3:1,4:1,5:1,6:1,9:1,10:1},
    lieux:{5:'Télétravail',10:'Télétravail'},
    astreinte:{id:'AST-2026-014',periode:'samedi 21 et dimanche 22 novembre',enveloppe:12,valideePar:'Isabelle MARCHAL',le:'2 novembre'}
  },
  craOctobre:{statut:'Verrouillé',jours:21,version:'v2',rect:'Rectificatif du 12 novembre (+2 jours, paie et titres-restaurant) : version v2. La v1 reste consultable.',soumis:'30 octobre 2026 à 17 h 42',controle:'Contrôlé ADV automatiquement le 30 octobre (aucune anomalie)'},
  dossier:{
    identite:[['Civilité','Madame'],['Nom de naissance','MOREAU'],['Nom d’usage','—'],['Prénoms','Léa, Marie'],['Né(e) le','14 mars 1994 à Nantes (44)'],['Nationalité','Française'],['N° de sécurité sociale','2 94 03 44 ••• ••• 27']],
    coordonnees:[['Adresse','18 rue des Martyrs, 75009 Paris'],['Email personnel','lea.moreau@exemple.fr'],['Téléphone','06 •• •• 56 78'],['Personne à prévenir','Paul MOREAU (frère) · 06 •• •• 12 90']],
    famille:[['Situation','Pacsée'],['Enfants','1'],['Mutuelle','Adhésion · formule famille'],['Prévoyance','Bénéficiaires désignés']],
    banque:[['IBAN','FR76 3000 •••• •••• •••• •••• 452'],['BIC','BNPAFRPPXXX'],['Titulaire','Léa MOREAU']],
    pieces:[
      {t:'Carte nationale d’identité',v:'v01',etab:'30 novembre 2016',exp:'30 novembre 2026',jours:20,st:'Validée',hist:1,oblig:true},
      {t:'Attestation de droits à l’Assurance maladie',v:'v01',etab:'5 janvier 2026',exp:'—',st:'Validée',hist:1,oblig:true},
      {t:'RIB',v:'v02',etab:'12 septembre 2026',exp:'—',st:'Validée',hist:2,oblig:true},
      {t:'Attestation multirisque habitation (télétravail)',v:'v01',etab:'1er janvier 2026',exp:'31 décembre 2026',jours:51,st:'Validée',hist:1,oblig:true},
      {t:'Diplôme · Master informatique',v:'v01',etab:'30 septembre 2017',exp:'—',st:'Validée',hist:1,oblig:false}
    ]
  },
  documents:{
    signes:[['Dossier d’accueil signé','20260105_DOSACC_MOREAU-Lea_SIGNE.pdf','5 janvier 2026','Onboarding'],['Ordre de mission · CM-2026-0042','20260102_ODM_CM-2026-0042_v01.pdf','2 janvier 2026','Mission'],['Bon de prêt de matériel · ordinateur portable','20260105_PRET_MOREAU-Lea_v01.pdf','5 janvier 2026','Matériel'],['Avenant au contrat de travail · rémunération','20260701_AVT_MOREAU-Lea_v01.pdf','1er juillet 2026','Contrat']],
    bulletins:['Octobre','Septembre','Août','Juillet','Juin','Mai','Avril','Mars','Février','Janvier'],
    releves:['Octobre','Septembre','Août','Juillet','Juin','Mai','Avril','Mars','Février','Janvier']
  },
  entreprise:[
    {t:'Règlement intérieur',v:'v03',date:'1er septembre 2026',lu:false,oblig:true,resume:'Nouvelle version : mise à jour des règles de télétravail et des horaires de référence.'},
    {t:'Charte qualité et conduite du groupe CELANEO',v:'v02',date:'5 janvier 2026',lu:'5 janvier 2026',oblig:true},
    {t:'Livret santé, sécurité et prévention',v:'v02',date:'5 janvier 2026',lu:'5 janvier 2026',oblig:true},
    {t:'Convention collective Syntec (IDCC 1486)',v:'v01',date:'5 janvier 2026',lu:'5 janvier 2026',oblig:true},
    {t:'Charte informatique',v:'v01',date:'5 janvier 2026',lu:'5 janvier 2026',oblig:true},
    {t:'Charte de télétravail',v:'v01',date:'5 janvier 2026',lu:'5 janvier 2026',oblig:true},
    {t:'Procédure d’astreinte',v:'v01',date:'5 janvier 2026',lu:'5 janvier 2026',oblig:false}
  ],
  messages:[
    {id:'MSG-0412',cat:'Paie',obj:'Titres-restaurant d’octobre',st:'En cours',date:'9 novembre',fil:[['me','Bonjour, je n’ai reçu que 19 titres-restaurant en octobre alors que j’ai travaillé 21 jours pleins. Pouvez-vous vérifier ?','9 novembre · 18 h 12'],['adv','Bonjour Léa, merci pour votre message. Le 15 et le 22 octobre, un repas a été remboursé en note de frais : le titre de ces deux jours passe à 0 (pas de double avantage). Je vérifie tout de même la commande Edenred et je reviens vers vous demain.','10 novembre · 9 h 05']]},
    {id:'MSG-0388',cat:'Attestation',obj:'Attestation employeur pour mon bailleur',st:'Traité',date:'21 octobre',fil:[['me','Bonjour, pourriez-vous me fournir une attestation employeur pour un dossier de location ?','20 octobre · 12 h 40'],['adv','Bonjour Léa, voici votre attestation signée. Elle est aussi disponible dans Mes documents.','21 octobre · 10 h 15','20261021_ATT-EMPLOYEUR_MOREAU-Lea_v01.pdf']]},
    {id:'MSG-0351',cat:'Document',obj:'Changement de RIB',st:'Traité',date:'12 septembre',fil:[['me','J’ai changé de banque, je viens de déposer mon nouveau RIB dans Mon dossier.','12 septembre · 8 h 50'],['adv','Merci Léa, votre nouveau RIB est validé et sera pris en compte sur la paie de septembre.','12 septembre · 14 h 30']]}
  ],
  frais:{
    mois:'novembre 2026', statut:'Brouillon',
    lignes:[
      {id:1,d:'4 nov.',cat:'Transport',lib:'Train Paris – Lyon (atelier client)',ttc:112.00,tva:10.18,ref:true,just:'billet-sncf.pdf'},
      {id:2,d:'4 nov.',cat:'Repas',lib:'Déjeuner à Lyon',ttc:18.50,tva:1.68,ref:true,just:'ticket-restaurant.jpg',warnTR:true},
      {id:3,d:'9 nov.',cat:'Indemnités kilométriques',lib:'Paris – Saint-Denis aller-retour · 46 km · 5 CV',ttc:29.26,tva:0,ref:false,just:'trajet.pdf',ik:true}
    ],
    historique:[
      {mois:'Octobre 2026',total:'64,80 €',st:'Remboursée',par:'Validée par Jessica VASSEUR (Manager) le 3 novembre',remb:'Remboursée sur la paie d’octobre'},
      {mois:'Septembre 2026',total:'132,40 €',st:'Remboursée',par:'Validée par Selim BOUAILA (Commercial) le 2 octobre',remb:'Remboursée sur la paie de septembre'},
      {mois:'Août 2026',total:'18,90 €',st:'Refusée',par:'Refusée par Jessica VASSEUR le 4 septembre',motif:'Justificatif illisible : merci de déposer une photo nette du ticket.'}
    ]
  }
};
/* Persona « mon espace » selon le rôle courant */
P.moiPersona = () => {
  const r = P.roles(), p = P.persona();
  const productif = r.some(x => x==='SAL' || x==='CSE');
  return {nom:p.n, prenom:p.n.split(' ')[0], productif, categorie: productif ? 'ESN' : 'Improductif', autoNdf: r.some(x => ['BU','DD','AD','SA'].includes(x))};
};
P.euro = n => n.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}) + ' €';
})();
