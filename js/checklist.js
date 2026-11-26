/* ClimCheck · check-list des points de contrôle
   ---------------------------------------------------------------
   Pour AJOUTER un point : copie une ligne { id:..., t:..., d:..., maj:... } dans le bon groupe.
     id   : identifiant unique, jamais réutilisé (ex. "ue_acces")
     t    : le point, tel que le technicien le lit
     d    : l'aide en une phrase (ce qu'il faut regarder)
     maj  : true si un défaut sur ce point rend l'installation non conforme
     si   : (facultatif) le point n'apparaît que dans ce cas :
            { type:["cassette","gainable"] }  selon le type d'unité
            { fluide:["R32","R290"] }         selon le fluide
   Pour RETIRER un point : ne supprime pas la ligne, ajoute  retire:true  (les anciens contrôles restent lisibles).
   Puis change la version ci-dessous (AAAA.MM.JJ). */
window.CC_CHECKLIST = {
  version: "2026.11.25",
  groups: [
    { id: "ue", name: "Unité extérieure", items: [
      { id: "ue_support", t: "Support solide, unité de niveau", d: "Chevilles adaptées au mur, pas de jeu, bulle centrée", maj: true },
      { id: "ue_plots", t: "Plots anti-vibratiles en place", d: "Silent-blocs entre l'unité et le support", maj: false },
      { id: "ue_degag", t: "Dégagements respectés", d: "Arrière, côtés et soufflage libres, pas de recyclage d'air chaud", maj: false },
      { id: "ue_voisin", t: "Emplacement correct pour le voisinage", d: "Soufflage et bruit pas dirigés vers une fenêtre voisine", maj: false },
      { id: "ue_eau", t: "Évacuation de l'eau en mode chaud prévue", d: "Bouchon de purge ou évacuation, pas d'écoulement sur un passage", maj: false },
      { id: "ue_acces", t: "Unité accessible pour l'entretien", d: "Atteignable sans démontage ni échelle dangereuse", maj: false }
    ]},
    { id: "lf", name: "Liaisons frigorifiques", items: [
      { id: "lf_isol", t: "Isolant continu sur les deux tubes", d: "Gaz et liquide isolés séparément, sans écrasement ni coupure", maj: true },
      { id: "lf_prot", t: "Protection extérieure (goulotte ou anti-UV)", d: "Isolant pas exposé directement au soleil", maj: false },
      { id: "lf_cint", t: "Tubes sans pliure ni écrasement", d: "Rayons de cintrage réguliers", maj: true },
      { id: "lf_racc", t: "Raccords secs et accessibles", d: "Aucune trace d'huile autour des évasements (signe de fuite)", maj: true },
      { id: "lf_bouch", t: "Bouchons des vannes de service remis", d: "Capuchons en place et serrés sur l'unité extérieure", maj: false },
      { id: "lf_long", t: "Longueur et dénivelé dans les limites", d: "À comparer avec la notice du modèle", maj: false },
      { id: "lf_trav", t: "Traversée de mur rebouchée et étanche", d: "Fourreau, mastic, pente vers l'extérieur", maj: false }
    ]},
    { id: "ui", name: "Unité intérieure", items: [
      { id: "ui_niv", t: "Unité de niveau, fixation solide", d: "Plaque murale bien vissée, ou tiges filetées serrées pour une cassette ou un gainable", maj: false },
      { id: "ui_degag", t: "Dégagements plafond et côtés respectés", d: "Reprise d'air pas gênée", maj: false },
      { id: "ui_souffl", t: "Soufflage pas dirigé sur les occupants", d: "Lit, bureau, canapé", maj: false },
      { id: "ui_film", t: "Films de protection retirés, filtres en place", d: "Plus de plastique sur la façade, filtres bien enclenchés", maj: false },
      { id: "ui_trappe", t: "Trappe d'accès pour l'entretien", d: "Filtres, bac et pompe atteignables sans casser le faux plafond", maj: false, si: { type: ["cassette", "gainable"] } },
      { id: "ui_a2l", t: "Pièce assez grande pour ce fluide", d: "R32 ou R290 : fluide inflammable, surface minimale selon la charge (voir la notice)", maj: true, si: { fluide: ["R32", "R290"] } },
      { id: "ui_fini", t: "Finitions propres", d: "Goulotte droite, pas de trous ni de traces visibles", maj: false }
    ]},
    { id: "co", name: "Condensats", items: [
      { id: "co_pente", t: "Pente continue, sans contre-pente", d: "Pas de point bas où l'eau stagne", maj: true },
      { id: "co_test", t: "Test à l'eau réussi", d: "L'eau versée dans le bac s'évacue sans fuite", maj: true },
      { id: "co_racc", t: "Raccords d'évacuation collés ou serrés", d: "Pas de scotch ni de tuyau simplement emboîté : risque de fuite, surtout dans un faux plafond", maj: true },
      { id: "co_sortie", t: "Sortie des condensats au bon endroit", d: "Vers une évacuation (avec siphon si égout), pas sur une façade, un trottoir ou une terrasse", maj: false },
      { id: "co_pompe", t: "Pompe de relevage silencieuse", d: "Si présente : pas de bruit gênant la nuit", maj: false }
    ]},
    { id: "el", name: "Électricité", items: [
      { id: "el_prot", t: "Disjoncteur dédié au tableau", d: "Calibre conforme à la notice", maj: true },
      { id: "el_cable", t: "Câbles adaptés et bien raccordés", d: "Section correcte, liaison intérieur/extérieur propre", maj: true },
      { id: "el_terre", t: "Mise à la terre raccordée", d: "Fil vert et jaune branché sur les deux unités", maj: true }
    ]},
    { id: "fo", name: "Fonctionnement", items: [
      { id: "fo_dem", t: "Démarrage sans code erreur", d: "Télécommande et modes OK", maj: true },
      { id: "fo_modes", t: "Froid et chaud testés", d: "Une clim réversible se teste dans les deux modes", maj: false },
      { id: "fo_vent", t: "Volets et ventilation à toutes les vitesses", d: "Les volets bougent, chaque vitesse change le débit", maj: false },
      { id: "fo_vib", t: "Pas de vibration transmise au bâti", d: "Toucher le mur, écouter de l'intérieur", maj: false },
      { id: "fo_app", t: "Appli ou wifi connectés", d: "Pas d'alerte dans l'appli du fabricant", maj: false }
    ]},
    { id: "do", name: "Documents remis", items: [
      { id: "do_attest", t: "Attestation de capacité de l'installateur", d: "Numéro visible sur la facture ou le devis", maj: true },
      { id: "do_mes", t: "Fiche de mise en service", d: "Tirage au vide, pression, charge complémentaire", maj: false },
      { id: "do_etiq", t: "Étiquette de charge remplie sur l'unité extérieure", d: "Charge totale en kg et en t CO2e, complément ajouté sur place", maj: false },
      { id: "do_notice", t: "Notice et garantie remises au client", d: "Avec la date de mise en service", maj: false }
    ]}
  ]
};
