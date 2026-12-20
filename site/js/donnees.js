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
   d'oiseau. x, y : point fixé à la main sur le dessin, sans coordonnées ; gla, glo : position utilisée alors aux
   échelles Région et Tchad (Êtena : milieu de Koundoul et Mandélia ; Cameroun : direction de Maroua, OSM). */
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
  Êtena: { x: 712, y: 689, nv: 1, gla: 11.852, glo: 15.199 },
  /* Cameroun : point sur le territoire camerounais dessiné, face à Nguéli. */
  Cameroun: { x: 300, y: 455, pays: 1, gla: 10.6033, glo: 14.3282, lieu: 'Maroua' },
};
/* Échelles larges de la carte (boutons Région et Tchad) : cadre [ouest, est, sud, nord] en degrés, aux proportions
   du dessin (1000 × 697). */
const ECH = { region: [12.6, 16.27, 11.2, 13.7], pays: [6.05, 31.35, 6.8, 24.0] };
/* Frontières des pays : Natural Earth 1:50 m (domaine public), via world-atlas, tracé simplifié (environ 2 km pour
   le Tchad, 4 km pour les voisins). Anneaux séparés par « ; », points « longitude latitude » séparés par des virgules. */
const PAYS = {
  'Soudan du Sud':
    '33.00 4.22,33.00 3.76,33.00 3.77,33.00 3.88,32.34 3.71,32.14 3.52,31.94 3.61,31.80 3.80,31.55 3.68,31.15 3.79,30.93 3.63,30.84 3.49,30.76 3.62,30.59 3.62,30.51 3.84,30.20 3.98,29.78 4.48,29.55 4.64,29.22 4.39,28.73 4.51,28.43 4.33,28.08 4.42,27.79 4.64,27.66 4.85,27.44 5.04,27.26 5.29,27.21 5.62,27.14 5.72,26.72 6.00,26.51 6.07,26.31 6.46,26.36 6.64,25.89 7.06,25.28 7.43,25.18 7.56,25.25 7.72,25.20 7.81,24.85 8.14,24.37 8.26,24.21 8.37,24.22 8.61,24.15 8.67,24.21 8.77,24.53 8.89,24.67 9.39,24.78 9.53,24.78 9.77,25.00 10.06,25.02 10.24,25.10 10.31,25.86 10.41,25.92 10.17,26.55 9.53,26.76 9.50,27.07 9.61,27.88 9.60,28.05 9.33,28.85 9.33,28.84 9.46,28.98 9.59,29.47 9.77,29.60 9.92,29.60 10.06,30.00 10.28,30.76 9.73,31.15 9.77,31.65 10.22,31.93 10.66,32.42 11.09,32.34 11.31,32.34 11.69,32.07 12.01,32.74 12.01,32.72 12.22,33.00 12.22,33.00 11.61,33.00 10.85,33.00 10.75,33.00 10.65,33.00 10.18,33.00 9.86,33.00 9.51,33.00 9.46,33.00 8.68,33.00 8.55,33.00 8.44,33.00 8.44,33.00 7.90,33.00 7.76,33.00 7.67,33.00 7.51,33.00 7.23,33.00 6.66,33.00 5.86,33.00 5.49,33.00 4.22',
  Soudan:
    '33.00 9.46,33.00 9.51,33.00 9.86,33.00 10.18,33.00 10.65,33.00 10.75,33.00 10.85,33.00 11.61,33.00 12.22,32.72 12.22,32.74 12.01,32.07 12.01,32.34 11.69,32.34 11.31,32.42 11.09,31.93 10.66,31.65 10.22,31.15 9.77,30.76 9.73,30.00 10.28,29.60 10.06,29.60 9.92,29.47 9.77,28.98 9.59,28.84 9.46,28.85 9.33,28.05 9.33,27.88 9.60,27.07 9.61,26.66 9.48,26.55 9.53,25.92 10.17,25.86 10.41,25.80 10.42,25.07 10.29,25.00 10.06,24.78 9.77,24.78 9.53,24.67 9.39,24.53 8.89,24.21 8.77,24.15 8.67,23.68 8.73,23.54 8.82,23.55 8.94,23.47 9.11,23.62 9.34,23.65 9.82,23.31 10.39,22.86 10.92,22.92 11.35,22.59 11.58,22.58 11.99,22.47 12.07,22.42 12.55,22.35 12.66,22.23 12.71,21.93 12.68,21.83 12.79,21.99 13.11,22.23 13.33,22.11 13.80,22.17 13.91,22.54 14.16,22.38 14.55,22.67 14.72,22.76 15.00,22.93 15.16,22.93 15.53,23.11 15.70,23.97 15.72,23.98 20.00,24.98 20.00,24.98 22.00,31.21 21.99,31.40 22.20,31.49 22.15,31.43 22.00,33.00 22.00,33.00 21.59,33.00 21.11,33.00 21.04,33.00 21.10,33.00 20.98,33.00 20.56,33.00 20.12,33.00 19.58,33.00 18.82,33.00 18.69,33.00 18.25,33.00 18.29,33.00 18.00,33.00 17.56,33.00 17.46,33.00 17.32,33.00 17.06,33.00 17.06,33.00 16.62,33.00 16.30,33.00 15.25,33.00 15.13,33.00 14.26,33.00 13.63,33.00 13.09,33.00 12.76,33.00 12.62,33.00 11.82,33.00 11.28,33.00 10.86,33.00 10.75,33.00 10.88,33.00 10.66,33.00 10.53,33.00 10.19,33.00 9.73,33.00 9.46',
  Nigeria:
    '7.30 4.42,7.14 4.39,7.23 4.53,7.33 4.49,7.30 4.42;13.61 13.70,14.06 13.08,14.20 12.38,14.52 12.30,14.62 12.15,14.57 11.53,14.20 11.27,13.98 11.21,13.70 10.87,13.53 10.61,13.42 10.17,13.27 10.04,13.20 9.56,12.93 9.43,12.73 8.74,12.58 8.62,12.40 8.60,12.23 8.28,12.02 7.59,11.77 7.27,11.86 7.12,11.58 6.89,11.55 6.70,11.40 6.53,11.24 6.45,11.11 6.46,11.01 6.74,10.61 7.06,10.41 6.88,10.20 6.89,10.14 7.00,9.78 6.76,9.66 6.53,9.06 6.01,8.93 5.78,8.80 5.20,8.56 4.76,8.43 4.75,8.24 4.91,8.33 4.66,8.29 4.56,7.64 4.52,7.53 4.65,7.46 4.56,7.28 4.55,7.08 4.72,7.17 4.61,7.16 4.51,6.92 4.39,6.77 4.72,6.79 4.47,6.86 4.37,6.63 4.34,6.58 4.48,6.55 4.34,6.26 4.31,6.27 4.43,6.17 4.28,5.97 4.34,5.59 4.65,5.38 5.13,5.48 5.15,5.39 5.17,5.37 5.26,5.37 5.34,5.50 5.38,5.55 5.47,5.39 5.40,5.20 5.53,5.46 5.61,5.35 5.62,5.33 5.71,5.17 5.60,5.11 5.64,5.09 5.77,4.86 6.03,4.43 6.35,4.00 6.43,4.00 6.60,4.00 6.52,4.00 6.40,4.00 6.37,4.00 6.71,4.00 6.98,4.00 7.48,4.00 7.87,4.00 9.05,4.00 9.08,4.00 9.32,4.00 9.45,4.00 9.67,4.00 9.78,4.00 9.91,4.00 10.01,4.00 10.16,4.00 10.27,4.00 10.35,4.00 10.44,4.00 10.61,4.00 11.08,4.00 11.40,4.00 11.50,4.00 11.76,4.00 11.89,4.00 12.53,4.00 12.78,4.04 12.93,4.15 13.46,4.42 13.65,4.82 13.76,5.24 13.76,5.49 13.87,6.30 13.66,6.94 13.01,7.36 13.11,7.83 13.34,8.09 13.29,8.75 12.91,9.62 12.81,10.05 13.21,10.47 13.33,11.41 13.35,11.99 13.19,12.12 13.09,12.46 13.09,12.66 13.33,12.87 13.45,13.33 13.67,13.61 13.70',
  Niger:
    '13.61 13.70,13.33 13.67,12.87 13.45,12.66 13.33,12.46 13.09,12.12 13.09,11.99 13.19,11.41 13.35,10.47 13.33,10.05 13.21,9.62 12.81,8.75 12.91,8.09 13.29,7.83 13.34,7.36 13.11,6.94 13.01,6.30 13.66,5.49 13.87,5.24 13.76,4.66 13.73,4.15 13.46,4.04 12.93,4.00 12.78,4.00 12.53,4.00 11.89,4.00 11.76,4.00 11.70,4.00 12.38,4.00 12.22,4.00 11.90,4.00 12.31,4.00 12.38,4.00 12.47,4.00 12.70,4.00 12.71,4.00 12.61,4.00 12.64,4.00 13.02,4.00 13.36,4.00 13.36,4.00 13.61,4.00 13.70,4.00 14.08,4.00 14.25,4.00 14.50,4.00 14.96,4.00 14.98,4.00 15.27,4.00 15.34,4.00 15.43,4.00 15.36,4.00 15.48,4.00 15.75,4.18 16.58,4.24 17.00,4.23 19.14,5.84 19.48,7.48 20.87,11.97 23.52,13.48 23.18,14.21 22.62,14.98 23.00,15.17 21.92,15.18 21.52,15.61 20.95,15.54 20.87,15.59 20.73,15.96 20.35,15.73 19.90,15.47 16.91,14.37 15.75,13.45 14.38,13.61 13.70',
  Libye:
    '9.52 27.00,9.89 27.00,10.22 27.00,10.26 27.00,10.11 27.00,10.28 27.00,10.47 27.00,10.61 27.00,10.83 27.00,11.50 27.00,11.53 27.00,11.45 27.00,11.50 27.00,12.28 27.00,12.75 27.00,13.28 27.00,14.16 27.00,14.51 27.00,15.18 27.00,15.36 27.00,15.36 27.00,15.50 27.00,15.71 27.00,16.12 27.00,16.78 27.00,17.83 27.00,18.19 27.00,18.67 27.00,19.13 27.00,19.71 27.00,20.11 27.00,20.14 27.00,19.96 27.00,19.93 27.00,20.03 27.00,20.37 27.00,21.06 27.00,21.43 27.00,21.63 27.00,22.19 27.00,23.09 27.00,23.11 27.00,23.29 27.00,23.80 27.00,24.13 27.00,24.68 27.00,24.95 27.00,25.15 27.00,24.85 27.00,24.98 27.00,24.88 27.00,24.70 27.00,24.98 27.00,24.98 20.00,23.98 20.00,23.98 19.50,15.98 23.45,14.21 22.62,13.48 23.18,11.97 23.52,11.51 24.32,10.69 24.55,10.44 24.48,10.33 24.53,10.12 24.79,10.00 25.33,9.42 26.15,9.49 26.33,9.86 26.55,9.89 26.85,9.75 27.00,9.92 27.00,9.82 27.00,9.82 27.00,9.64 27.00,9.31 27.00,9.52 27.00',
  Tchad:
    '23.98 19.50,23.97 15.72,23.95 15.70,23.60 15.75,23.46 15.71,23.11 15.70,22.93 15.53,22.97 15.31,22.93 15.16,22.76 15.00,22.68 14.85,22.67 14.72,22.47 14.63,22.38 14.55,22.45 14.28,22.54 14.16,22.17 13.91,22.11 13.80,22.11 13.73,22.22 13.47,22.23 13.33,22.16 13.22,21.99 13.11,21.91 13.00,21.83 12.79,21.88 12.70,21.93 12.68,22.23 12.71,22.35 12.66,22.42 12.55,22.39 12.46,22.47 12.07,22.56 12.03,22.58 11.99,22.56 11.67,22.59 11.58,22.78 11.41,22.85 11.40,22.92 11.35,22.94 11.19,22.86 10.92,22.49 11.00,22.24 10.89,22.16 10.83,22.04 10.82,21.97 10.74,21.77 10.64,21.71 10.57,21.72 10.37,21.63 10.24,21.53 10.21,21.35 9.97,21.26 9.97,21.01 9.71,20.98 9.64,20.77 9.41,20.34 9.13,20.07 9.13,19.95 9.07,19.67 9.02,19.15 9.02,18.96 8.94,18.88 8.87,18.89 8.84,19.11 8.66,18.91 8.40,18.63 8.17,18.56 8.05,17.65 7.98,17.25 7.81,17.12 7.70,16.89 7.63,16.79 7.55,16.59 7.74,16.54 7.86,16.40 7.77,16.38 7.68,16.03 7.57,15.96 7.51,15.85 7.48,15.48 7.52,15.55 7.67,15.55 7.79,15.44 7.85,15.25 8.32,15.11 8.56,14.86 8.80,14.73 8.87,14.33 9.20,14.01 9.59,13.98 9.69,14.14 9.90,14.24 9.98,14.84 9.94,15.13 9.98,15.54 9.96,15.65 10.01,15.53 10.09,15.28 10.36,15.13 10.65,15.03 11.11,15.06 11.37,15.12 11.54,15.08 11.64,15.08 11.85,14.88 12.27,14.85 12.50,14.76 12.66,14.62 12.73,14.55 12.82,14.52 12.98,14.46 13.02,14.24 13.08,14.06 13.08,13.61 13.70,13.45 14.38,13.64 14.63,13.81 14.97,14.37 15.75,15.47 16.91,15.73 19.90,15.96 20.35,15.59 20.73,15.54 20.87,15.61 20.95,15.29 21.41,15.18 21.52,15.17 21.92,14.98 23.00,15.98 23.45,23.98 19.50',
  Centrafrique:
    '24.15 8.67,24.22 8.61,24.21 8.37,24.29 8.29,24.85 8.14,25.20 7.81,25.25 7.72,25.18 7.56,25.28 7.43,25.89 7.06,26.36 6.64,26.31 6.46,26.51 6.07,26.72 6.00,27.14 5.72,27.21 5.62,27.26 5.29,27.40 5.11,27.07 5.20,26.82 5.06,25.53 5.31,25.40 5.26,25.25 5.02,25.07 4.97,24.77 4.93,24.32 4.99,23.42 4.66,22.87 4.72,22.71 4.59,22.42 4.14,21.69 4.28,21.54 4.25,20.56 4.46,20.23 4.83,19.81 5.09,19.50 5.13,19.07 4.89,18.83 4.52,18.59 4.35,18.61 3.48,18.47 3.62,18.16 3.50,17.49 3.69,16.61 3.51,16.48 3.17,16.47 2.83,16.18 2.27,16.07 2.91,15.90 3.10,15.77 3.13,15.13 3.83,15.04 4.02,15.14 4.04,15.06 4.29,14.73 4.60,14.64 5.18,14.56 5.28,14.62 5.86,14.50 5.92,14.44 6.09,14.74 6.28,15.21 7.21,15.48 7.52,15.96 7.51,16.38 7.68,16.40 7.77,16.54 7.86,16.79 7.55,17.65 7.98,18.56 8.05,19.11 8.66,18.89 8.89,19.15 9.02,19.67 9.02,20.07 9.13,20.34 9.13,20.63 9.30,21.26 9.97,21.35 9.97,21.53 10.21,21.63 10.24,21.72 10.37,21.71 10.57,22.04 10.82,22.49 11.00,22.86 10.92,23.31 10.39,23.65 9.82,23.62 9.34,23.47 9.11,23.55 8.94,23.54 8.82,23.68 8.73,24.15 8.67',
  Cameroun:
    '8.56 4.76,8.80 5.20,9.00 5.92,9.37 6.32,9.66 6.53,9.78 6.76,10.14 7.00,10.20 6.89,10.48 6.89,10.61 7.06,11.01 6.74,11.11 6.46,11.24 6.45,11.48 6.60,11.58 6.89,11.86 7.12,11.77 7.27,12.02 7.59,12.23 8.28,12.40 8.60,12.58 8.62,12.78 8.82,12.88 9.30,12.93 9.43,13.20 9.56,13.27 10.04,13.42 10.17,13.53 10.61,13.89 11.14,14.56 11.49,14.62 12.15,14.52 12.30,14.20 12.38,14.06 13.08,14.46 13.02,14.55 12.82,14.76 12.66,14.85 12.50,14.88 12.27,15.08 11.85,15.12 11.54,15.03 11.11,15.13 10.65,15.28 10.36,15.65 10.01,14.84 9.94,14.24 9.98,13.98 9.69,14.33 9.20,15.11 8.56,15.44 7.85,15.56 7.74,15.38 7.36,15.21 7.21,14.77 6.32,14.51 6.16,14.43 6.04,14.50 5.92,14.62 5.86,14.56 5.28,14.64 5.18,14.71 4.67,15.06 4.29,15.14 4.04,15.04 4.02,15.06 3.95,15.77 3.13,15.90 3.10,16.07 2.91,16.18 2.27,16.07 2.02,16.14 1.72,16.06 1.68,15.74 1.92,15.60 1.95,15.34 1.94,15.16 2.04,14.90 2.01,14.87 2.08,14.76 2.08,14.58 2.20,14.48 2.16,13.29 2.16,13.22 2.26,11.56 2.30,11.35 2.30,11.33 2.17,9.98 2.17,9.80 2.30,9.95 3.08,9.92 3.24,9.67 3.54,9.77 3.62,9.64 3.61,9.56 3.80,9.63 3.87,9.74 3.85,9.64 3.97,9.69 4.06,9.48 4.07,9.50 4.00,9.43 3.92,9.00 4.09,8.91 4.36,8.92 4.55,8.76 4.58,8.66 4.67,8.69 4.55,8.57 4.53,8.56 4.76',
};
/* Noms des pays sur la carte : [latitude, longitude] du nom, par échelle. */
const PAYS_LB = {
  region: { Tchad: [12.75, 15.75], Cameroun: [11.45, 14.6], Nigeria: [12.6, 13.1], Niger: [13.55, 13.0] },
  pays: {
    Tchad: [15.6, 18.8],
    Cameroun: [8.0, 12.9],
    Nigeria: [10.6, 8.2],
    Niger: [17.5, 10.0],
    Libye: [23.75, 19.5],
    Soudan: [15.0, 28.0],
    Centrafrique: [7.4, 20.8],
    'Soudan du Sud': [7.6, 28.6],
  },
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
