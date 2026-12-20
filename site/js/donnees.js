/* AgroSouk : données de l'étude (décembre 2026).
   Toutes les données affichées par la carte, les fiches de marché et les graphiques sont ici.
   Le guide docs/MISE-A-JOUR-DONNEES.md décrit chaque champ et la marche à suivre pour les modifier. */

/* Carte : cadre (longitudes et latitudes), dimensions du dessin et tracé indicatif des arrondissements. */
const Z = {
  W: 1000,
  H: 697,
  box: [14.94, 15.16, 12.035, 12.185],
  z: {
    '1er': {
      d: 'M0,33L0,322L55,383L84,404L98,410L114,411L172,392L209,367L227,352L253,312L268,298L278,294L308,295L319,300L348,181Z',
      c: [167, 238],
    },
    '2e': { d: 'M319,300L377,321L411,339L449,376L490,328L497,300L384,162L348,181Z', c: [391, 241] },
    '3e': {
      d: 'M449,376L456,382L481,422L479,435L482,446L494,459L513,469L533,469L586,459L585,416L597,377L562,359L535,364L490,328Z',
      c: [520, 447],
    },
    '4e': { d: 'M384,162L496,299L490,328L535,364L562,359L543,299L559,283L598,114L558,0L555,0Z', c: [496, 195] },
    '5e': { d: 'M542,299L562,359L597,377L608,371L633,324L700,270L599,114L559,282Z', c: [615, 192] },
    '6e': {
      d: 'M585,416L586,459L641,446L665,449L684,468L694,465L677,409L752,293L700,270L633,325L608,371L597,377Z',
      c: [668, 348],
    },
    '7e': {
      d: 'M677,409L694,465L728,455L745,457L791,486L806,492L840,499L873,511L888,527L920,547L938,581L952,597L969,643L964,671L965,691L971,697L1000,697L1000,245L809,302L752,293Z',
      c: [887, 476],
    },
    '8e': { d: 'M558,0L599,114L700,270L752,293L809,302L1000,245L1000,0Z', c: [820, 177] },
    '9e': {
      d: 'M432,478L441,502L451,509L482,511L510,535L517,546L543,605L541,628L531,654L531,686L526,694L479,689L448,697L971,697L965,691L964,671L969,644L952,597L938,581L920,547L888,527L873,511L840,499L806,492L791,486L745,457L728,455L684,468L665,449L641,446L533,469L510,467L494,459L482,446L479,435L481,422L456,382L432,362L442,382L441,400L434,418Z',
      c: [700, 531],
    },
    '10e': { d: 'M0,33L348,181L384,162L555,0L0,0Z', c: [302, 97] },
    Cameroun: {
      d: 'M17,336L36,361L74,400L104,411L134,411L162,401L182,390L222,359L248,316L274,294L296,290L322,296L409,341L423,351L431,365L438,413L432,471L435,483L445,503L479,510L503,527L516,543L523,557L544,574L548,582L549,596L533,645L532,689L525,693L480,690L445,697L0,697L0,322L17,336Z',
      c: [220, 493],
    },
  },
};

/* Zones de vente hors marché relevées par l'étude : [latitude, longitude, nombre de fiches]. */
const HM = [
  [12.09, 15.078, 4],
  [12.09, 15.084, 5],
  [12.096, 15.084, 5],
  [12.096, 15.096, 12],
  [12.102, 15.054, 3],
  [12.108, 15.054, 5],
  [12.108, 15.084, 7],
  [12.108, 15.096, 4],
  [12.132, 14.976, 7],
  [12.138, 14.964, 3],
];

/* Marchés de l'étude. id : identifiant (adresse #marche-id) ; n : nom ; a : arrondissement ;
   c : nom court affiché à côté du point sur la carte ; la, lo : latitude, longitude ; g : type de gestion (c commune, m mairie centrale, i informel, d dépôt) ;
   ge : gestion ; fe : droit de place ; eq : équipements ; st : stockage sur place (oui, non, ?) ;
   co : conservation ; ap : 1 si position approximative ; dep : 1 pour un dépôt (hors liste des marchés). */
const M = [
  {
    id: 'ardep',
    n: 'Ardep Timan',
    c: 'Ardep Timan',
    a: '1er',
    la: 12.1297,
    lo: 14.9786,
    g: 'c',
    ge: 'Commune du 1er, délégué ; ni comité ni représentante',
    fe: '50 FCFA par jour',
    eq: 'Hangar de 108 places en partie délaissé',
    st: 'non',
    co: 'Aucun stockage ; magasins trop chauds',
  },
  {
    id: 'central',
    n: 'Marché central',
    c: 'Marché central',
    a: '3e',
    la: 12.1073,
    lo: 15.051,
    g: 'c',
    ge: 'Commune du 3e, délégué',
    fe: '100 FCFA par jour',
    eq: 'Allées saturées',
    st: 'oui',
    co: 'Dépôts, sans froid',
  },
  {
    id: 'mil',
    n: 'Marché à mil',
    c: 'Marché à mil',
    a: '4e',
    la: 12.1128,
    lo: 15.0555,
    g: 'm',
    ge: 'Mairie centrale, directeur et régisseur',
    fe: 'Non relevé',
    eq: 'Rien pour les vendeuses de légumes',
    st: 'non',
    co: 'Aucune installation',
  },
  {
    id: 'dembe',
    n: 'Dembé',
    c: 'Dembé',
    a: '6e',
    la: 12.1062,
    lo: 15.087,
    g: 'c',
    ge: 'Délégué et régisseur ; tutelle à confirmer',
    fe: 'Non relevé',
    eq: 'Insalubrité, vols',
    st: 'non',
    co: 'Aucune ; invendus souvent jetés',
  },
  {
    id: 'dombolo',
    n: 'Dombolo',
    c: 'Dombolo',
    a: '3e',
    la: 12.1038,
    lo: 15.0586,
    g: 'c',
    ge: 'Commune du 3e, délégué ; reçu remis',
    fe: '100 FCFA par jour',
    eq: 'Dépôt de nuit ; équipements dégradés',
    st: 'oui',
    co: 'Magasins ; pas de chambre froide',
  },
  {
    id: 'taradona',
    n: 'Taradona',
    c: 'Taradona',
    a: '7e',
    la: 12.099,
    lo: 15.0983,
    g: 'c',
    ge: 'Commune du 7e, comité',
    fe: '100 FCFA par jour + 500 FCFA par semaine',
    eq: 'Hangars, eau ; pas de latrines',
    st: 'oui',
    co: 'Stockage trop petit ; pas de chambre froide',
  },
  {
    id: 'walia',
    n: 'Walia',
    c: 'Walia',
    a: '9e',
    la: 12.0745,
    lo: 15.102,
    g: 'c',
    ge: 'Commune du 9e, délégué',
    fe: 'Non relevé',
    eq: 'Hangars, étals au sol',
    st: '?',
    co: 'Non documentée',
    ap: 1,
  },
  {
    id: 'h7',
    n: 'Marché de 7 h',
    c: 'Marché de 7 h',
    a: '9e',
    la: 12.0664,
    lo: 15.1028,
    g: 'i',
    ge: 'Aucune structure relevée',
    fe: '100 FCFA par jour',
    eq: 'Au sol, de 5 h à 8 h',
    st: 'non',
    co: 'Aucune',
    ap: 1,
  },
  {
    id: 'ngueli',
    n: 'Dépôt de Nguéli',
    c: 'Dépôt de Nguéli',
    a: '',
    la: 12.0682,
    lo: 15.0595,
    g: 'd',
    ge: 'Non documentée',
    fe: 'Non relevé',
    eq: 'Dépôt d’arrivage',
    st: 'oui',
    co: 'Entrepôt',
    dep: 1,
  },
];

/* Origines des produits : coordonnées OpenStreetMap (Nominatim et Overpass, relevé du 20 décembre 2026).
   la, lo : latitude et longitude du lieu ; lieu : nom du point OSM retenu quand il diffère ; nv : rapprochement
   ou position non vérifiés. Dans le cadre de la carte, l'origine est placée à sa position ; hors du cadre, elle
   est placée sur le bord, dans sa direction vue du marché central, et son étiquette donne la distance à vol
   d'oiseau. x, y : point fixé à la main sur le dessin, sans coordonnées. */
const OG = {
  Gaoui: { la: 12.1794, lo: 15.1487 },
  /* Toukra : centre de sa zone administrative OSM, au sud du marché de 7 h et avant Koundoul sur l'axe sud. */
  Toukra: { la: 12.0401, lo: 15.1138, lieu: 'centre de la zone de Toukra' },
  Koundoul: { la: 11.9761, lo: 15.1518 },
  Linia: { la: 12.0562, lo: 15.3038 },
  Mandélia: { la: 11.7284, lo: 15.2457 },
  Loumia: { la: 11.4248, lo: 15.3225 },
  'Farcha Mara': { la: 12.2205, lo: 14.8986, lieu: 'village de Mara, au nord-ouest de Farcha', nv: 1 },
  'Lac Tchad': { la: 13.4676, lo: 14.7144, lieu: 'Bol' },
  Nigeria: { la: 11.8464, lo: 13.1571, lieu: 'Maiduguri', pays: 1 },
  /* Êtena : absent d'OpenStreetMap ; placé sur l'axe sud entre Koundoul et Mandélia, d'après l'ordre des
     villages relevé par l'étude (Toukra, Koundoul, Êtena, Mandélia, Loumia). */
  Êtena: { x: 712, y: 689, nv: 1 },
  /* Cameroun : point sur le territoire camerounais dessiné, face à Nguéli. */
  Cameroun: { x: 300, y: 455, pays: 1 },
};
/* Autres marchés recensés par la carte des marchés de la Commune de N’Djamena et non enquêtés par l’étude.
   n : nom ; a : arrondissement d’après cette carte ; la, lo : position indicative (100 à 300 m) ;
   t : r marché de référence, q marché de quartier. Points gris sans fiche sur la carte. */
const MC = [
  { n: 'Marché Al Afia', a: '4e', la: 12.1328, lo: 15.0572, t: 'r' },
  { n: 'Marché du Cinquantenaire', a: '6e', la: 12.1056, lo: 15.0845, t: 'r' },
  { n: 'Marché Abena', a: '7e', la: 12.1007, lo: 15.1175, t: 'q' },
  { n: 'Marché Addalah', a: '7e', la: 12.1166, lo: 15.1193, t: 'q' },
  { n: 'Marché Champ de Fils', a: '5e', la: 12.1141, lo: 15.0706, t: 'q' },
  { n: 'Marché Gozator', a: '10e', la: 12.1595, lo: 15.0622, t: 'q' },
  { n: 'Marché de Darassalam', a: '8e', la: 12.1455, lo: 15.1067, t: 'q' },
  { n: 'Marché de Diguel', a: '8e', la: 12.141, lo: 15.0704, t: 'q' },
  { n: 'Marché de Diguel Nord', a: '8e', la: 12.1542, lo: 15.0836, t: 'q' },
  { n: 'Marché de Gassi', a: '7e', la: 12.0885, lo: 15.1383, t: 'q' },
  { n: 'Marché de Goudji Charafa', a: '10e', la: 12.1811, lo: 15.0426, t: 'q' },
  { n: 'Marché de Milezi', a: '1er', la: 12.132, lo: 14.9698, t: 'q' },
  { n: 'Marché de Moursal', a: '6e', la: 12.0945, lo: 15.0743, t: 'q' },
  { n: 'Marché d’Abéna', a: '7e', la: 12.0979, lo: 15.1151, t: 'q' },
  { n: 'Marché d’Ambatta', a: '7e', la: 12.0946, lo: 15.1561, t: 'q' },
];

const OM = { Nguéli: 'ngueli', 'Jardins de Walia': 'walia' },
  NOCHIP = { Cameroun: 1 };

/* Moyens de transport : [couleur, épaisseur du trait, pointillé]. */
const MD = {
  Camion: ['#141414', 5, ''],
  'Pick-up': ['#555', 4, ''],
  Taxi: ['#555', 4, ''],
  Tricycle: ['#12502B', 4, ''],
  Moto: ['#1F7A44', 3, ''],
  'Pousse-pousse': ['#1F7A44', 3, '7 6'],
  'Non relevé': ['#6b6b6b', 2.5, '5 5'],
};
/* Trait des flux écartés par les filtres Transport ou Produit, gardés pour relier l'origine au marché. */
const GHOST = ['#b0b0b0', 1.5, '2 5'];

/* Flux d'approvisionnement : [origine, marché d'arrivée, transports, produits, source].
   Produits : 0 légumes-feuilles, 1 légumes-fruits, 2 bulbes, 3 racines et tubercules, 4 fruits importés, 5 non précisé. */
const F = [
  ['Lac Tchad', 'dembe', ['Camion'], [0], 'Fiche transport'],
  ['Loumia', 'taradona', ['Moto'], [0], 'Fiche transport'],
  ['Cameroun', 'taradona', ['Camion'], [2], 'Fiche transport'],
  ['Lac Tchad', 'central', ['Camion', 'Moto', 'Pousse-pousse', 'Taxi'], [1, 3, 0], 'Fiches transport'],
  ['Nguéli', 'central', ['Moto'], [0], 'Fiche transport'],
  ['Jardins de Walia', 'h7', ['Moto'], [0], 'Fiche transport'],
  ['Mandélia', 'h7', ['Moto'], [0], 'Fiche transport'],
  ['Êtena', 'h7', ['Moto'], [0], 'Fiche transport'],
  ['Toukra', 'h7', ['Moto'], [0], 'Fiche transport'],
  ['Cameroun', 'ngueli', ['Camion'], [3], 'Fiche transport'],
  ['Nigeria', 'ngueli', ['Camion'], [4], 'Fiche transport'],
  ['Lac Tchad', 'dombolo', ['Pick-up', 'Tricycle'], [1], 'Fiches transport'],
  ['Koundoul', 'ardep', ['Non relevé'], [5], 'Fiche de marché'],
  ['Koundoul', 'mil', ['Non relevé'], [5], 'Fiche de marché'],
  ['Koundoul', 'dembe', ['Non relevé'], [5], 'Fiche de marché'],
  ['Koundoul', 'dombolo', ['Non relevé'], [5], 'Fiche de marché'],
  ['Koundoul', 'h7', ['Non relevé'], [5], 'Fiche de marché'],
  ['Gaoui', 'mil', ['Non relevé'], [5], 'Fiche de marché'],
  ['Gaoui', 'dembe', ['Non relevé'], [5], 'Fiche de marché'],
  ['Gaoui', 'taradona', ['Non relevé'], [5], 'Fiche de marché'],
  ['Linia', 'mil', ['Non relevé'], [5], 'Fiche de marché'],
  ['Linia', 'dembe', ['Non relevé'], [5], 'Fiche de marché'],
  ['Linia', 'taradona', ['Non relevé'], [5], 'Fiche de marché'],
  ['Cameroun', 'central', ['Non relevé'], [4], 'Fiche de marché'],
  ['Cameroun', 'walia', ['Non relevé'], [5], 'Fiche de marché'],
  ['Farcha Mara', 'ardep', ['Non relevé'], [0], 'Fiche de marché'],
  ['Farcha Mara', 'central', ['Non relevé'], [5], 'Fiche de marché'],
].map(([o, d, m, p, s]) => ({ o, d, m, p, s }));
F.forEach((f) => {
  f.p = f.p.map((i) => ['LEG_FEUILLE', 'LEG_FRUIT', 'BULBE', 'RACINE', 'FRUIT_IMP', 'NP'][i] || 'NP');
});

/* Familles de produits et unités de vente proposées dans le formulaire. */
const PRODS = [
  { c: 'LEG_FEUILLE', n: 'Légumes-feuilles', actif: true },
  { c: 'LEG_FRUIT', n: 'Légumes-fruits (tomate…)', actif: true },
  { c: 'BULBE', n: 'Bulbes (oignon…)', actif: true },
  { c: 'RACINE', n: 'Racines et tubercules', actif: true },
  { c: 'FRUIT_IMP', n: 'Fruits importés', actif: true },
  { c: 'TRANSFO', n: 'Produits transformés', actif: true },
  { c: 'NP', n: 'Non précisé', actif: true },
];
const UNITS = ['le tas', 'le koro', 'le kilo', 'le sac', 'la caisse', 'le litre', 'la pièce'];

/* Couronnes d'approvisionnement (vue « Couronnes » de la carte) et directions des bassins. */
const RG = [
  {
    k: 'Ville et périphérie',
    km: '11 à 87 km',
    r: 100,
    t: 'Jardins de Farcha et de Walia, berges du Chari et du Logone ; Koundoul (5 marchés sur 8), Linia et Gaoui (3 marchés), Loumia, Farcha Mara, Mandélia.',
    m: 'Surtout à moto',
  },
  {
    k: 'Polders du Lac Tchad',
    km: '105 à 189 km',
    r: 180,
    t: 'Lac Tchad (3 marchés sur 8). Légumes-feuilles : 10 à 15 % de marchandise abîmée sur les trajets longs.',
    m: 'Surtout en camion',
  },
  {
    k: 'Cameroun et Nigeria',
    km: 'Transfrontalier',
    r: 260,
    t: 'Contre-saison, fruits et pommes de terre.',
    m: 'Surtout en camion',
  },
  { k: 'Sud du Tchad', km: 'Jusqu’à 500 km', r: 340, t: 'Filières de produits transformés.', m: '' },
];
/* Directions des bassins (vue « Couronnes ») : [couronne, nom, angle en degrés, 0 à l'est, sens horaire].
   Sans angle, la direction est calculée depuis les coordonnées de OG. */
const DIR = [
  [1, 'Lac Tchad'],
  [0, 'Gaoui'],
  [0, 'Linia'],
  [0, 'Koundoul'],
  [0, 'Mandélia'],
  [2, 'Cameroun', 155],
  [2, 'Nigeria'],
  [3, 'Sud du Tchad', 95],
];

/* Déploiement 2027-2031 (vue « Phases » de la carte). */
const PH = [
  {
    n: 1,
    y: '2027-2028',
    t: 'Pilote Tandem',
    a: ['3e', '7e', '8e'],
    opt: ['1er', '2e'],
    add: 'Un pôle neuf sous bail OHADA (corridor 7e et 8e ou 2e), un espace réaménagé en partenariat public-privé (Taradona ou Dombolo) et deux modules de froid solaire.',
    mk: ['taradona', 'dombolo'],
    c: '325,6',
    cc: '325,6',
    u: 790,
    mp: 31,
    t1: 302,
    v: '190,6',
    e: 21,
    s: 4,
  },
  {
    n: 2,
    y: '2029-2030',
    t: 'Polarités du schéma directeur',
    a: ['1er', '2e', '3e', '6e', '7e', '8e'],
    opt: [],
    add: 'Un pôle neuf avec boutique-témoin (2e), un pôle neuf à Diguel (8e), deux espaces réaménagés (Dombolo, deuxième lot ; Lotako, 6e) et deux modules de froid solaire.',
    mk: ['dombolo'],
    c: '567,9',
    cc: '893,5',
    u: 1950,
    mp: 87,
    t1: 757,
    v: '478,6',
    e: 55,
    s: 10,
  },
  {
    n: 3,
    y: '2031 et après',
    t: 'Grand N’Djamena',
    a: ['1er', '2e', '3e', '4e', '6e', '7e', '8e', '9e', '10e'],
    opt: [],
    add: 'Un pôle au sud, hors zone de crue (9e, Toukra ou Nguéli, après les digues), un pôle au nord (10e, Lamadji) et deux modules de froid solaire (marché à mil, Farcha).',
    mk: ['mil', 'ngueli'],
    c: '406,3',
    cc: '1 299,8',
    u: 2730,
    mp: 123,
    t1: 1061,
    v: '670,9',
    e: 77,
    s: 14,
  },
];

/* Comparaison des options (section Options) : options et indicateurs. */
const OPT = [
  ['S0', 'Statu quo'],
  ['S1', 'Espace neuf'],
  ['S2', 'Espace réaménagé'],
  ['S3', 'Services mutualisés'],
  ['Tandem', 'Portefeuille recommandé'],
];
const IND = {
  usag: {
    l: 'Usagères',
    v: [180, 180, 380, 840, 790],
    f: (v, i) => `${nf(v)} dont ${[0, 15, 20, 12, 31][i]} entreprises`,
    n: 'Vendeuses et petites entreprises de transformation touchées directement.',
  },
  pert: {
    l: 'Pertes évitées',
    v: [0, 78, 152, 295, 302],
    f: (v, i) => `${nf(v)} t/an · ${['0', '49,5', '95,8', '186,5', '190,6'][i]} M FCFA`,
    n: 'Marchandise sauvée chaque année, en tonnes et en valeur.',
  },
  gain: {
    l: 'Gain mensuel',
    a: 'Gain mensuel par vendeuse',
    v: [0, 25600, 23800, 20500, 23200],
    f: (v) => (v ? '+' : '') + nf(v) + ' FCFA/mois',
    n: 'Gain net mensuel estimé pour une vendeuse qui utilise le site.',
  },
  cout: {
    l: 'Coût unitaire',
    a: 'Coût unitaire par usagère',
    v: [null, 897600, 425263, 198095, 412111],
    f: (v) => (v == null ? 'Sans investissement' : nf(v) + ' FCFA'),
    n: 'Investissement divisé par le nombre d’usagères : une barre courte coûte moins cher.',
  },
  emp: {
    l: 'Emplois',
    v: [0, 7, 12, 16, 21],
    f: (v, i) => `${v} salariés · ${nf([0, 145, 300, 840, 715][i])} consolidés`,
    n: 'Emplois salariés créés et emplois marchands consolidés.',
  },
  va: {
    l: 'Part locale',
    a: 'Part locale de la valeur ajoutée',
    v: [68, 86, 80, 74, 84],
    f: (v) => v + ' %',
    n: 'Part de la valeur ajoutée qui reste dans l’économie locale.',
  },
};
