/* ClimCheck · lexique de la clim (62 mots, 6 parcours, quiz)
   Source : Lexique de la clim, version du 25/11/2026.
   Pour AJOUTER un mot : copie un objet de « termes » (code court, niveau 1 à 3, terme, def, chantier, climcheck, section 01 à 06).
   Pour qu'il soit souligné dans la check-list : ajoute une ligne dans « mots » : [expression régulière, code]. */
window.CC_LEXIQUE = {
 "version": "2026-11-26",
 "sections": {
  "01": "Les appareils",
  "02": "Le cycle frigorifique",
  "03": "Les fluides",
  "04": "La pose",
  "05": "Mesures et outils",
  "06": "Performance et règles"
 },
 "termes": [
  {
   "code": "PAC",
   "niveau": 1,
   "terme": "Pompe à chaleur air-air",
   "def": "Le vrai nom d'une clim réversible : elle refroidit l'été et chauffe l'hiver. Elle ne fabrique ni froid ni chaud, elle déplace la chaleur d'un endroit à un autre.",
   "section": "01",
   "climcheck": "tester les deux modes, froid ET chaud.",
   "alias": "clim réversible"
  },
  {
   "code": "SPLIT",
   "niveau": 1,
   "terme": "Split, monosplit, multisplit",
   "def": "« Split » veut dire coupé : l'appareil est en deux parties reliées par des tuyaux. Monosplit = 1 unité intérieure pour 1 extérieure. Multisplit = plusieurs unités intérieures sur une seule extérieure.",
   "section": "01",
   "chantier": "« un bi-split, un tri-split »",
   "climcheck": "vérifier que le nombre d'unités intérieures branchées est accepté par l'unité extérieure."
  },
  {
   "code": "UI",
   "niveau": 1,
   "terme": "Unité intérieure",
   "def": "La partie dans la pièce : ventilateur, échangeur (évaporateur), filtres et bac qui récupère l'eau de condensation.",
   "section": "01",
   "chantier": "« l'intérieure, la tête »",
   "climcheck": "fixation, niveau (à plat), filtres accessibles, aucune goutte d'eau."
  },
  {
   "code": "UE",
   "niveau": 1,
   "terme": "Unité extérieure",
   "def": "La partie dehors, avec le compresseur, le condenseur et un gros ventilateur. C'est elle qui fait du bruit et qui rejette la chaleur.",
   "section": "01",
   "chantier": "« le groupe, le groupe extérieur »",
   "climcheck": "dégagement d'air autour (cotes de la notice), support solide, bruit pour les voisins."
  },
  {
   "code": "MURAL",
   "niveau": 1,
   "terme": "Mural",
   "def": "Unité intérieure accrochée en haut d'un mur. Le modèle le plus courant chez les particuliers.",
   "section": "01",
   "climcheck": "hauteur et distance au plafond conformes à la notice, liaisons cachées proprement."
  },
  {
   "code": "CASSETTE",
   "niveau": 1,
   "terme": "Cassette",
   "def": "Unité intérieure encastrée dans un faux plafond, qui souffle sur 2 ou 4 côtés. Très courante dans les bureaux et les écoles (c'est celle de ton école).",
   "section": "01",
   "climcheck": "souvent une pompe de relevage intégrée pour l'eau : tester qu'elle évacue bien. Trappe d'accès au faux plafond."
  },
  {
   "code": "GAINABLE",
   "niveau": 2,
   "terme": "Gainable",
   "def": "Unité cachée (combles, faux plafond) qui envoie l'air dans plusieurs pièces par des gaines et des grilles. Invisible, mais plus dur à poser.",
   "section": "01",
   "chantier": "« du gainable »",
   "climcheck": "gaines isolées et non écrasées, débit d'air à chaque grille, accès pour l'entretien."
  },
  {
   "code": "CONSOLE",
   "niveau": 2,
   "terme": "Console",
   "def": "Unité posée en bas du mur, comme un radiateur. Idéale pour chauffer.",
   "section": "01",
   "climcheck": "fixation au sol ou au mur, rien devant la sortie d'air."
  },
  {
   "code": "MONO",
   "niveau": 2,
   "terme": "Monobloc",
   "def": "Tout dans un seul boîtier (exemple : clim mobile avec tuyau à la fenêtre). Moins efficace qu'un split.",
   "section": "01",
   "climcheck": "hors de ta cible principale : pas de liaisons ni de fluide manipulé à la pose."
  },
  {
   "code": "TURB",
   "niveau": 1,
   "terme": "Turbine (ventilateur tangentiel)",
   "def": "Le long cylindre à petites pales de l'unité intérieure. Il aspire l'air de la pièce à travers l'échangeur et le souffle par le bas.",
   "section": "01",
   "chantier": "« la turbine, le tangentiel »",
   "climcheck": "aucun frottement ni vibration, à toutes les vitesses."
  },
  {
   "code": "FILTRE",
   "niveau": 1,
   "terme": "Filtres à air",
   "def": "Les grilles fines derrière la façade de l'unité intérieure. Elles arrêtent la poussière avant l'échangeur et se nettoient à l'eau.",
   "section": "01",
   "chantier": "« les filtres, les grilles »",
   "climcheck": "présents, propres et bien en place : un filtre sale fait baisser le ΔT."
  },
  {
   "code": "VOLET",
   "niveau": 1,
   "terme": "Volet de soufflage",
   "def": "La lame motorisée qui oriente l'air soufflé : vers le haut en froid, vers le bas en chaud.",
   "section": "01",
   "chantier": "« le volet, le flap, le balayage »",
   "climcheck": "il balaie sans à-coups et se ferme à l'arrêt."
  },
  {
   "code": "SONDE",
   "niveau": 2,
   "terme": "Sonde de température (thermistance)",
   "def": "Un petit capteur de température. L'unité intérieure en a une dans l'air aspiré (sonde de reprise) et d'autres sur les tubes : la carte s'en sert pour régler la clim.",
   "section": "01",
   "chantier": "« la sonde d'ambiance, la sonde de reprise »",
   "climcheck": "prendre la température de reprise au même endroit que la sonde, à l'entrée d'air."
  },
  {
   "code": "HÉLICE",
   "niveau": 1,
   "terme": "Ventilateur hélice",
   "def": "La grande hélice de l'unité extérieure. Elle pousse l'air du dehors à travers l'échangeur extérieur.",
   "section": "01",
   "chantier": "« l'hélice, le moto-ventilateur »",
   "climcheck": "tourne librement, grille en place, rien devant l'unité."
  },
  {
   "code": "FLUIDE",
   "niveau": 1,
   "terme": "Fluide frigorigène",
   "def": "Le produit qui circule en boucle fermée dans les tuyaux. Il bout à très basse température, ce qui lui permet d'absorber la chaleur dedans et de la relâcher dehors.",
   "section": "02",
   "chantier": "« le gaz, le frigo »",
   "climcheck": "une clim ne « consomme » pas de fluide. S'il en manque, c'est qu'il y a une fuite."
  },
  {
   "code": "COMP",
   "niveau": 1,
   "terme": "Compresseur",
   "def": "Le cœur de la clim. Il aspire le gaz froid et le comprime : sa pression et sa température montent.",
   "section": "02",
   "climcheck": "bruit anormal, vibrations, démarrages à répétition = signes de souci."
  },
  {
   "code": "COND",
   "niveau": 2,
   "terme": "Condenseur",
   "def": "Échangeur de l'unité extérieure (en mode froid). Le gaz chaud y cède sa chaleur à l'air extérieur et redevient liquide.",
   "section": "02",
   "climcheck": "ailettes propres et non écrasées, rien qui bloque l'air."
  },
  {
   "code": "ÉVAP",
   "niveau": 2,
   "terme": "Évaporateur",
   "def": "Échangeur de l'unité intérieure (en mode froid). Le fluide s'y évapore en absorbant la chaleur de la pièce : l'air ressort froid.",
   "section": "02",
   "chantier": "« la batterie »",
   "climcheck": "givre sur l'évaporateur = souvent manque de fluide ou filtre bouché."
  },
  {
   "code": "DÉT",
   "niveau": 3,
   "terme": "Détendeur",
   "def": "Il fait chuter brutalement la pression du liquide, qui devient très froid. Aujourd'hui souvent électronique.",
   "section": "02",
   "climcheck": "tu ne le vois pas, mais il explique pourquoi on mesure des pressions."
  },
  {
   "code": "HP·BP",
   "niveau": 2,
   "terme": "Haute pression / basse pression",
   "def": "Le circuit a deux côtés : la HP (après le compresseur, chaud) et la BP (avant le compresseur, froid). Les manomètres affichent ces deux valeurs.",
   "section": "02",
   "chantier": "« la BP est basse »",
   "climcheck": "une BP trop basse peut indiquer un manque de fluide."
  },
  {
   "code": "INV",
   "niveau": 1,
   "terme": "Inverter",
   "def": "Compresseur à vitesse variable : il ralentit au lieu de s'arrêter et redémarrer. Plus économe et plus silencieux. Presque toutes les clims récentes le sont.",
   "section": "02",
   "climcheck": "attendre 15 à 20 min de fonctionnement stable avant de mesurer."
  },
  {
   "code": "LIAISONS",
   "niveau": 1,
   "terme": "Liaisons frigorifiques",
   "def": "Les deux tubes en cuivre entre l'UI et l'UE : la ligne liquide (petit diamètre, ex. 1/4\") et la ligne gaz (gros diamètre, ex. 3/8\" ou 1/2\"). Les diamètres sont en pouces.",
   "section": "02",
   "chantier": "« les liaisons, les lignes »",
   "climcheck": "longueur et dénivelé dans les limites de la notice, pas de tube écrasé ou plié."
  },
  {
   "code": "V4V",
   "niveau": 2,
   "terme": "Vanne 4 voies (vanne d'inversion)",
   "def": "La vanne de l'unité extérieure qui inverse le chemin du fluide. C'est elle qui fait passer une clim réversible du froid au chaud, avec un petit claquement.",
   "section": "02",
   "chantier": "« la 4 voies, la V4V »",
   "climcheck": "tester le froid ET le chaud : si un seul mode marche, la vanne est suspecte."
  },
  {
   "code": "BOUT.",
   "niveau": 3,
   "terme": "Bouteille anti-coup de liquide",
   "def": "Un petit réservoir juste avant l'aspiration du compresseur. Il retient le liquide pour que le compresseur n'aspire que du gaz : du liquide le casserait.",
   "section": "02",
   "chantier": "« la bouteille, l'accumulateur »",
   "alias": "accumulateur"
  },
  {
   "code": "R32",
   "niveau": 1,
   "terme": "R32",
   "def": "Le fluide standard des clims récentes. Effet de serre trois fois plus faible que le R410A. Légèrement inflammable.",
   "section": "03",
   "climcheck": "c'est le fluide écrit sur la plaque Hitachi de ton école."
  },
  {
   "code": "R410A",
   "niveau": 1,
   "terme": "R410A",
   "def": "L'ancien standard (années 2000-2020). Effet de serre élevé. Interdit dans les petits monosplits neufs depuis le 1er janvier 2025.",
   "section": "03",
   "climcheck": "ne jamais mélanger deux fluides. Une pose neuve en R410A en 2026 serait suspecte."
  },
  {
   "code": "PRG",
   "niveau": 2,
   "terme": "PRG (GWP en anglais)",
   "def": "Potentiel de réchauffement global : combien de kg de CO₂ équivaut 1 kg de fluide relâché. Plus il est bas, mieux c'est.",
   "section": "03",
   "chantier": "« le GWP »",
   "climcheck": "t éq. CO₂ = charge en kg × PRG ÷ 1000. Exemple : 1 kg de R32 = 0,675 t éq. CO₂."
  },
  {
   "code": "A2L",
   "niveau": 2,
   "terme": "Classe A2L",
   "def": "Classe de sécurité : A = peu toxique, 2L = légèrement inflammable. C'est le cas du R32.",
   "section": "03",
   "climcheck": "outils et détecteurs compatibles A2L, pas de flamme près d'une fuite."
  },
  {
   "code": "kg",
   "niveau": 1,
   "terme": "Charge",
   "def": "La quantité de fluide dans le circuit, en kg. L'unité extérieure arrive préchargée pour une longueur de liaison donnée (voir la notice).",
   "section": "03",
   "chantier": "« la charge »",
   "climcheck": "l'étiquette de charge sur l'UE doit être remplie : charge usine + complément + total."
  },
  {
   "code": "+ g/m",
   "niveau": 3,
   "terme": "Complément de charge",
   "def": "Fluide ajouté quand les liaisons dépassent la longueur prévue par la précharge, en grammes par mètre (valeur dans la notice).",
   "section": "03",
   "chantier": "« on a complété »",
   "climcheck": "liaisons longues + étiquette sans complément = question à poser."
  },
  {
   "code": "⌀",
   "niveau": 1,
   "terme": "Carottage",
   "def": "Le trou percé dans le mur pour passer les liaisons, avec une légère pente vers l'extérieur.",
   "section": "04",
   "chantier": "« on carotte en 65 »",
   "climcheck": "trou rebouché et étanche, fourreau propre, pente vers dehors."
  },
  {
   "code": "FLARE",
   "niveau": 1,
   "terme": "Évasement (flare, dudgeon)",
   "def": "Le bout du tube cuivre est évasé en cône puis serré par un écrou sur la vanne. Démontable.",
   "section": "04",
   "chantier": "« faire un dudgeon »",
   "climcheck": "première source de fuite des clims. Serré à la clé dynamométrique au couple de la notice."
  },
  {
   "code": "N·m",
   "niveau": 2,
   "terme": "Couple de serrage",
   "def": "La force de serrage d'un écrou, en newton-mètre. Trop faible = fuite, trop fort = cône fissuré. Ordre de grandeur : 14 à 18 N·m pour 1/4\", 34 à 42 N·m pour 3/8\".",
   "section": "04",
   "chantier": "« serré au couple »",
   "climcheck": "demander si une clé dynamométrique a été utilisée."
  },
  {
   "code": "BRAS",
   "niveau": 2,
   "terme": "Brasure",
   "def": "Soudure de deux tubes au chalumeau avec un métal d'apport. Définitive et très étanche. Faite sous azote pour éviter la calamine à l'intérieur.",
   "section": "04",
   "chantier": "« braser sous azote »",
   "climcheck": "brasure propre, sans trace de surchauffe noire."
  },
  {
   "code": "N₂",
   "niveau": 2,
   "terme": "Test d'étanchéité à l'azote",
   "def": "On remplit les liaisons d'azote sous pression et on vérifie que la pression ne baisse pas pendant un temps donné.",
   "section": "04",
   "chantier": "« tirer à l'azote »",
   "climcheck": "demander la pression et la durée du test."
  },
  {
   "code": "VIDE",
   "niveau": 1,
   "terme": "Tirage au vide",
   "def": "On retire l'air et l'humidité des liaisons avec une pompe à vide, jusqu'à moins de 500 microns, puis on vérifie que le vide tient. Sauter cette étape abîme le compresseur à terme.",
   "section": "04",
   "chantier": "« tirer au vide »",
   "climcheck": "la preuve idéale : une photo du vacuomètre en fin de tirage."
  },
  {
   "code": "µ",
   "niveau": 3,
   "terme": "Microns (vacuomètre)",
   "def": "Unité de mesure d'un vide très poussé. 760 000 microns = pression atmosphérique. Objectif après tirage : moins de 500.",
   "section": "04",
   "climcheck": "un chiffre à faire noter dans ton rapport."
  },
  {
   "code": "VANNES",
   "niveau": 2,
   "terme": "Vannes de service",
   "def": "Les robinets sur l'UE où l'on branche les liaisons et les manomètres. On les ouvre à la fin pour libérer la précharge.",
   "section": "04",
   "climcheck": "bouchons de vannes bien remis (ils participent à l'étanchéité)."
  },
  {
   "code": "ISO",
   "niveau": 1,
   "terme": "Isolation des liaisons",
   "def": "Manchon en mousse autour de chaque tube cuivre. Sans lui : condensation, gouttes et perte d'énergie.",
   "section": "04",
   "chantier": "« l'Armaflex (une marque) »",
   "climcheck": "isolant continu, pas écrasé, protégé du soleil dehors (goulotte ou ruban)."
  },
  {
   "code": "H₂O",
   "niveau": 1,
   "terme": "Condensats",
   "def": "L'eau retirée de l'air quand il refroidit. Elle part par un tuyau en pente (au moins 1 cm par mètre) ou par une pompe de relevage.",
   "section": "04",
   "chantier": "« les condes »",
   "climcheck": "verser de l'eau dans le bac : elle doit partir. Raccord scotché = défaut (cas de ton école)."
  },
  {
   "code": "POMPE",
   "niveau": 2,
   "terme": "Pompe de relevage",
   "def": "Petite pompe qui remonte l'eau des condensats quand la pente naturelle est impossible.",
   "section": "04",
   "climcheck": "test de fonctionnement, bruit, sécurité de trop-plein."
  },
  {
   "code": "SIPHON",
   "niveau": 3,
   "terme": "Siphon",
   "def": "Coude qui garde un peu d'eau pour bloquer les odeurs quand les condensats vont à l'égout.",
   "section": "04",
   "climcheck": "présence d'un siphon si raccordé à une évacuation d'eaux usées."
  },
  {
   "code": "PLOTS",
   "niveau": 1,
   "terme": "Plots antivibratiles",
   "def": "Cales en caoutchouc sous l'UE qui empêchent les vibrations de passer dans le mur ou le sol.",
   "section": "04",
   "chantier": "« les silent-blocs »",
   "climcheck": "présents et en bon état, surtout sur un support mural."
  },
  {
   "code": "GOUL.",
   "niveau": 1,
   "terme": "Goulotte",
   "def": "Cache en plastique qui protège et cache les liaisons sur le mur.",
   "section": "04",
   "climcheck": "finition propre, bien fixée : c'est ce que le client voit."
  },
  {
   "code": "MES",
   "niveau": 2,
   "terme": "Mise en service",
   "def": "Le premier démarrage officiel : contrôles de fonctionnement, remise de la notice et de la fiche d'intervention.",
   "section": "04",
   "chantier": "« la MES »",
   "climcheck": "le client a-t-il reçu ses documents ?"
  },
  {
   "code": "ΔT",
   "niveau": 1,
   "terme": "Delta T (écart de température)",
   "def": "Différence entre l'air aspiré (reprise) et l'air soufflé. En froid, un écart de 8 à 12 °C est normal.",
   "section": "05",
   "chantier": "« on a 10 de delta »",
   "climcheck": "mesure simple, sans ouvrir le circuit : déjà dans l'appli."
  },
  {
   "code": "K",
   "niveau": 3,
   "terme": "Kelvin (écart)",
   "def": "Les techniciens parlent d'écarts de température en kelvins : 1 K = 1 °C d'écart.",
   "section": "05",
   "climcheck": "ne t'étonne pas d'entendre « 5 K de surchauffe »."
  },
  {
   "code": "MANO",
   "niveau": 2,
   "terme": "Manifold (manomètres)",
   "def": "Jeu de deux manomètres (bleu = BP, rouge = HP) avec flexibles, souvent numérique. Il se branche sur les vannes de service.",
   "section": "05",
   "chantier": "« mettre les manos »",
   "climcheck": "brancher, c'est intervenir sur le circuit : il faut une attestation de capacité. ClimCheck reste non intrusif."
  },
  {
   "code": "SH",
   "niveau": 3,
   "terme": "Surchauffe",
   "def": "Combien de degrés le gaz est chauffé au-delà de sa température d'évaporation. Elle dit si l'évaporateur reçoit la bonne quantité de fluide.",
   "section": "05",
   "climcheck": "surchauffe très haute = possible manque de fluide."
  },
  {
   "code": "SR",
   "niveau": 3,
   "terme": "Sous-refroidissement",
   "def": "Même idée côté liquide : combien de degrés le liquide est refroidi sous sa température de condensation.",
   "section": "05",
   "chantier": "« le sous-refroid' »",
   "climcheck": "indicateur de charge, à lire avec la surchauffe."
  },
  {
   "code": "FUITE",
   "niveau": 1,
   "terme": "Détecteur de fuite",
   "def": "Appareil « renifleur » qui détecte le fluide dans l'air, ou spray à bulles sur les raccords.",
   "section": "05",
   "chantier": "« passer le détecteur »",
   "climcheck": "repérage possible sans ouvrir le circuit (ce n'est pas un contrôle réglementaire)."
  },
  {
   "code": "A",
   "niveau": 2,
   "terme": "Pince ampèremétrique",
   "def": "Mesure le courant électrique consommé en entourant un fil, sans rien couper.",
   "section": "05",
   "climcheck": "comparer au courant indiqué sur la plaque."
  },
  {
   "code": "dB(A)",
   "niveau": 1,
   "terme": "Sonomètre et émergence",
   "def": "Le sonomètre mesure le bruit en décibels. L'émergence est l'écart entre le bruit avec et sans la clim. Limite chez le voisin : 5 dB(A) le jour, 3 dB(A) la nuit (avec correction selon la durée).",
   "section": "05",
   "climcheck": "mesure dans l'appli : c'est la première cause de conflit de voisinage."
  },
  {
   "code": "kW",
   "niveau": 1,
   "terme": "Puissance (kW, BTU, CV)",
   "def": "La puissance de froid se donne en kW. Les Américains disent BTU/h (1 kW ≈ 3 412 BTU/h, donc « 9 000 BTU » ≈ 2,6 kW). Certains Japonais disent CV : 1,5 CV ≈ 4 kW.",
   "section": "06",
   "chantier": "« un 12 000 BTU »",
   "climcheck": "puissance de froid ≠ puissance électrique consommée."
  },
  {
   "code": "EER·COP",
   "niveau": 2,
   "terme": "EER / COP",
   "def": "Rendement à un instant : énergie de froid (EER) ou de chaud (COP) produite pour 1 kWh d'électricité. COP 4 = 4 kWh de chaleur pour 1 kWh payé.",
   "section": "06",
   "climcheck": "comparer à la fiche du modèle."
  },
  {
   "code": "SEER",
   "niveau": 1,
   "terme": "SEER / SCOP",
   "def": "Les mêmes rendements mais calculés sur toute une saison. SEER pour le froid, SCOP pour le chaud. A+++ = SEER ≥ 8,5 ou SCOP ≥ 5,1.",
   "section": "06",
   "climcheck": "valeurs sur l'étiquette énergie et dans la base EPREL."
  },
  {
   "code": "F-GAS",
   "niveau": 2,
   "terme": "Réglementation F-gas",
   "def": "Le règlement européen sur les gaz fluorés (UE 2024/573). Il réduit les fluides à fort PRG et impose des certifications.",
   "section": "06",
   "climcheck": "explique pourquoi le R32 remplace le R410A."
  },
  {
   "code": "AC",
   "niveau": 1,
   "terme": "Attestation de capacité",
   "def": "Obligatoire en France pour toute entreprise qui manipule du fluide. Ses techniciens doivent avoir un certificat d'aptitude.",
   "section": "06",
   "chantier": "« t'as ton attestation ? »",
   "climcheck": "vérifier que l'installateur en a une : son numéro figure sur la fiche d'intervention."
  },
  {
   "code": "CERFA",
   "niveau": 2,
   "terme": "Fiche d'intervention (Cerfa 15497)",
   "def": "Document rempli à chaque manipulation de fluide (mise en service, charge, récupération). Le client en reçoit une copie.",
   "section": "06",
   "chantier": "« la fiche inter' »",
   "climcheck": "demander la copie au client : sans elle, pas de traçabilité."
  },
  {
   "code": "5 t",
   "niveau": 3,
   "terme": "Contrôle d'étanchéité périodique",
   "def": "Obligatoire à partir de 5 t éq. CO₂ de charge, soit environ 7,4 kg de R32 ou 2,4 kg de R410A. La plupart des clims de maison en R32 sont en dessous.",
   "section": "06",
   "climcheck": "savoir si ton client y est soumis ou non."
  },
  {
   "code": "RGE",
   "niveau": 2,
   "terme": "RGE / QualiPAC",
   "def": "Labels de qualité des installateurs, demandés pour certaines aides publiques.",
   "section": "06",
   "climcheck": "bon indice de sérieux, à noter dans le rapport."
  },
  {
   "code": "GPA",
   "niveau": 2,
   "terme": "Garanties (parfait achèvement, décennale)",
   "def": "L'installateur doit réparer les défauts signalés dans l'année qui suit la réception (parfait achèvement) ; certains dommages graves relèvent de la garantie décennale.",
   "section": "06",
   "climcheck": "ton rapport, daté, aide le client à faire jouer ces garanties."
  }
 ],
 "quiz": {
  "01": [
   {
    "q": "Dans un monosplit, combien d'unités intérieures pour une unité extérieure ?",
    "opts": [
     "Une",
     "Deux",
     "Autant qu'on veut"
    ],
    "bonne": 0
   },
   {
    "q": "Où se trouve le compresseur d'un split ?",
    "opts": [
     "Dans l'unité intérieure",
     "Dans l'unité extérieure",
     "Dans les tuyaux"
    ],
    "bonne": 1
   },
   {
    "q": "Quel type d'unité est dans le faux plafond de ton école ?",
    "opts": [
     "Gainable",
     "Console",
     "Cassette"
    ],
    "bonne": 2
   }
  ],
  "02": [
   {
    "q": "Que fait le compresseur au gaz ?",
    "opts": [
     "Il le refroidit",
     "Il le comprime et le chauffe",
     "Il le filtre"
    ],
    "bonne": 1
   },
   {
    "q": "Où le fluide absorbe-t-il la chaleur de la pièce ?",
    "opts": [
     "Dans l'évaporateur",
     "Dans le condenseur",
     "Dans le détendeur"
    ],
    "bonne": 0
   },
   {
    "q": "Quelle liaison a le plus petit diamètre ?",
    "opts": [
     "La ligne gaz",
     "La ligne liquide",
     "Elles sont pareilles"
    ],
    "bonne": 1
   },
   {
    "q": "Une clim bien posée doit-elle être rechargée en fluide chaque année ?",
    "opts": [
     "Oui",
     "Non, sinon c'est une fuite"
    ],
    "bonne": 1
   }
  ],
  "03": [
   {
    "q": "Quel fluide est interdit dans les petits monosplits neufs depuis 2025 ?",
    "opts": [
     "R32",
     "R410A",
     "R290"
    ],
    "bonne": 1
   },
   {
    "q": "Que veut dire le « 2L » de A2L ?",
    "opts": [
     "Deux litres",
     "Légèrement inflammable",
     "Basse pression"
    ],
    "bonne": 1
   },
   {
    "q": "1 kg de R32 équivaut à combien de CO₂ ?",
    "opts": [
     "675 kg",
     "32 kg",
     "2 088 kg"
    ],
    "bonne": 0
   }
  ],
  "04": [
   {
    "q": "Quel raccord est démontable ?",
    "opts": [
     "La brasure",
     "L'évasement (flare)"
    ],
    "bonne": 1
   },
   {
    "q": "Sous quelle valeur doit descendre le vide ?",
    "opts": [
     "500 microns",
     "5 000 microns",
     "50 bar"
    ],
    "bonne": 0
   },
   {
    "q": "À quoi sert l'azote ?",
    "opts": [
     "À refroidir",
     "À tester l'étanchéité et protéger la brasure",
     "À remplacer le fluide"
    ],
    "bonne": 1
   },
   {
    "q": "Quelle pente minimum pour un tuyau de condensats ?",
    "opts": [
     "Aucune",
     "1 cm par mètre",
     "1 m par mètre"
    ],
    "bonne": 1
   }
  ],
  "05": [
   {
    "q": "Reprise 26 °C, soufflage 15 °C : quel ΔT ?",
    "opts": [
     "11 °C",
     "41 °C",
     "15 °C"
    ],
    "bonne": 0
   },
   {
    "q": "Peut-on brancher des manomètres sans attestation de capacité ?",
    "opts": [
     "Oui",
     "Non"
    ],
    "bonne": 1
   },
   {
    "q": "Quelle émergence maximale la nuit chez le voisin ?",
    "opts": [
     "3 dB(A)",
     "10 dB(A)",
     "30 dB(A)"
    ],
    "bonne": 0
   }
  ],
  "06": [
   {
    "q": "« 12 000 BTU » correspond à environ :",
    "opts": [
     "3,5 kW",
     "12 kW",
     "1,2 kW"
    ],
    "bonne": 0
   },
   {
    "q": "Quel indicateur mesure le rendement en froid sur une saison ?",
    "opts": [
     "COP",
     "SEER",
     "PRG"
    ],
    "bonne": 1
   },
   {
    "q": "Qui doit avoir une attestation de capacité ?",
    "opts": [
     "Le client",
     "L'entreprise qui manipule le fluide",
     "Le fabricant"
    ],
    "bonne": 1
   }
  ]
 },
 "astuces": {
  "01": "Le compresseur est toujours dehors dans un split, c'est pour ça que l'UE fait du bruit.",
  "02": "Le fluide tourne en circuit fermé : il ne s'use pas.",
  "03": "PRG 675 = 675 kg de CO₂ par kg de fluide.",
  "04": "Le flare se dévisse, la brasure non.",
  "05": "26 − 15 = 11 °C, dans la zone normale.",
  "06": "12 000 ÷ 3 412 ≈ 3,5 kW."
 },
 "mots": [
  [
   "vannes? (?:4|quatre) voies",
   "V4V"
  ],
  [
   "unités? extérieures?",
   "UE"
  ],
  [
   "unités? intérieures?",
   "UI"
  ],
  [
   "plots anti-vibratiles",
   "PLOTS"
  ],
  [
   "silent-blocs",
   "PLOTS"
  ],
  [
   "liaisons?",
   "LIAISONS"
  ],
  [
   "isolant",
   "ISO"
  ],
  [
   "goulotte",
   "GOUL."
  ],
  [
   "évasements?",
   "FLARE"
  ],
  [
   "dudgeons?",
   "FLARE"
  ],
  [
   "condensats",
   "H₂O"
  ],
  [
   "pompe de relevage",
   "POMPE"
  ],
  [
   "siphon",
   "SIPHON"
  ],
  [
   "vannes de service",
   "VANNES"
  ],
  [
   "mise en service",
   "MES"
  ],
  [
   "attestation de capacité",
   "AC"
  ],
  [
   "étiquette de charge",
   "kg"
  ],
  [
   "charge complémentaire",
   "+ g/m"
  ],
  [
   "complément",
   "+ g/m"
  ],
  [
   "R32",
   "R32"
  ],
  [
   "R410A?",
   "R410A"
  ],
  [
   "A2L",
   "A2L"
  ],
  [
   "fluide",
   "FLUIDE"
  ],
  [
   "ΔT",
   "ΔT"
  ],
  [
   "écart de température",
   "ΔT"
  ],
  [
   "émergence",
   "dB(A)"
  ],
  [
   "dB\\(A\\)",
   "dB(A)"
  ],
  [
   "cassette",
   "CASSETTE"
  ],
  [
   "gainable",
   "GAINABLE"
  ],
  [
   "console",
   "CONSOLE"
  ],
  [
   "inverter",
   "INV"
  ],
  [
   "SEER",
   "SEER"
  ],
  [
   "PRG",
   "PRG"
  ],
  [
   "F-gas",
   "F-GAS"
  ],
  [
   "parfait achèvement",
   "GPA"
  ],
  [
   "tirage au vide",
   "VIDE"
  ],
  [
   "Cerfa",
   "CERFA"
  ],
  [
   "traversée de mur",
   "⌀"
  ],
  [
   "carottage",
   "⌀"
  ],
  [
   "brasure",
   "BRAS"
  ],
  [
   "compresseur",
   "COMP"
  ],
  [
   "multisplit",
   "SPLIT"
  ],
  [
   "monosplit",
   "SPLIT"
  ],
  [
   "pompe à chaleur",
   "PAC"
  ],
  [
   "t CO2e",
   "PRG"
  ],
  [
   "surchauffe",
   "SH"
  ],
  [
   "manomètres?",
   "MANO"
  ],
  [
   "puissance absorbée",
   "A"
  ],
  [
   "RGE",
   "RGE"
  ],
  [
   "turbines?",
   "TURB"
  ],
  [
   "filtres?",
   "FILTRE"
  ],
  [
   "volets?(?: de soufflage)?",
   "VOLET"
  ],
  [
   "sondes?(?: de reprise)?|thermistances?",
   "SONDE"
  ],
  [
   "hélices?",
   "HÉLICE"
  ],
  [
   "bouteilles? anti-coup de liquide",
   "BOUT."
  ]
 ]
};
