# Journal des versions

Les dates sont celles des changements dans le dépôt. Le numéro de version figure dans `package.json`.

## 1.3.0 : 23 décembre 2026

Refonte publiée : le site est désormais une page unique autonome.

- `site/index.html` porte toute la page : styles et scripts en ligne, données de l'étude dans un bloc `<script type="application/json" id="data-agro">`. Rubriques : accueil, marchés, carte, approvisionnement, journée, gouvernance, options, méthode, photos, contribuer.
- Nouveaux partis pris visuels : sable `#F3EDE4`, bordeaux `#8E2D3C`, ocre `#E0A458` ; polices Archivo et Geist Mono servies localement (`site/assets/fonts.css`, `site/assets/fonts/`).
- Médias dans `site/assets/` : `illustrations/` (logo DDC, image du héros) et `photos-etude/` (18 photos WebP de l'étude).
- Le formulaire « Contribuer » n'envoie rien à un service : la fiche est gardée sur l'appareil (`localStorage`, clé `as-fiches`).
- Les fichiers modulaires de la 1.2.x (`site/css/`, `site/js/`, `site/fonts/`, `site/img/`) sont supprimés du site publié ; l'historique git les conserve (`git show 6dbd619:site/js/reglages.js`).
- `npm run controle` vérifie la syntaxe des scripts en ligne de `site/index.html` et la validité du bloc JSON ; la vérification navigateur (`tests/verifier.mjs`) vise encore l'architecture 1.2.x et le workflow `verifier.yml` ne la lance plus en attendant sa réécriture.

## 1.2.1 : 20 décembre 2026

- Carte : trois échelles, N'Djamena, Région et Tchad. Aux échelles Région et Tchad, la vue Flux place chaque lieu d'origine à sa position OpenStreetMap, le relie à N'Djamena avec sa distance au marché central et regroupe les flux internes à la ville ; filtres, lien de partage et export restent valables. Toucher N'Djamena ramène à la ville.
- Frontières des pays : Natural Earth 1:50 m (domaine public), tracé simplifié, citées dans la page Méthode.
- Cameroun placé dans la direction de Maroua et Êtena entre Koundoul et Mandélia aux échelles larges, positions signalées comme indicatives.

## 1.2.0 : 20 décembre 2026

Design et contenus avant la remise au client.

- Aplats de couleur sur le modèle du C-VIT : en-tête vert pleine largeur sur chaque rubrique, accueil en deux aplats (texte sur le vert, schéma des flux sur le vert profond), blocs de suite en fin de rubrique (photo de la rubrique d'arrivée, constat et un seul lien), pied de page clair.
- Transitions mécaniques : volets verts au changement de rubrique, mots des titres qui montent un à un, photos qui se resserrent, aplats et cartes de chiffres qui se découvrent. Rien ne bouge si le visiteur a demandé moins d'animations.
- Contenus : calcul de la canicule corrigé (pertes 36 % des ventes, coût total 42,6 %), renvois « (rapport, p. 4) » retirés, espace rétabli dans « Tandem Portefeuille recommandé », animation S3 placée sous son texte.
- Accessibilité : chiffres animés lisibles par les lecteurs d'écran pendant le défilement, niveaux de titres sans saut, bandes de photos atteignables au clavier, vert du texte plus clair en mode sombre (contraste 7,7), mini-carte des marchés annoncée comme un groupe. Aucun défaut axe-core (WCAG 2.2 AA) sur 24 vues, en mode clair et sombre.
- Téléphone : plus de débord horizontal sur la carte, liens du menu masqués sous le bouton Contribuer.
- Adresse du dépôt de Nguéli renvoyée vers son repère sur la carte au lieu de « Page introuvable ».
- Logo DDC réduit à 240 px de large (9,6 Ko au lieu de 24 Ko).
- Reprend les changements de la 1.1.3 (Toukra, étiquettes des origines, page Méthode tournée vers l'alimentation du site).

## 1.1.3 : 20 décembre 2026

- Carte des flux : Toukra placé au centre de sa zone OpenStreetMap, au sud du marché de 7 h et avant Koundoul ; les étiquettes des origines posées sur un bord sont rangées dans l'ordre de leurs points (Loumia, Mandélia, Êtena, Koundoul au sud).
- Page Méthode réécrite pour décrire l'alimentation continue du site : sources, fiches que chacun peut envoyer, contrôles à l'envoi, validation, mise à jour des chiffres, sources et protection des personnes ; lien vers Contribuer.

## 1.1.2 : 20 décembre 2026

- Origines des flux positionnées d'après OpenStreetMap (Nominatim et Overpass) : coordonnées de Gaoui, Toukra, Koundoul, Linia, Mandélia, Loumia, Farcha Mara (village de Mara, rapprochement à confirmer), lac Tchad (Bol) et Nigeria (direction de Maiduguri) dans `OG` ; la carte calcule la position, dans le cadre ou sur le bord dans la direction réelle.
- Étiquettes des origines hors du cadre complétées par la distance au marché central à vol d'oiseau ; la fiche d'un flux indique la provenance de la position.
- Vue « Couronnes » : directions calculées depuis les mêmes coordonnées ; Linia ajouté.
- Êtena, absent d'OpenStreetMap, reste placé d'après l'ordre des villages relevé par l'étude, signalé comme non vérifié.

## 1.1.1 : 20 décembre 2026

- Flux : les origines restent reliées aux marchés qu'elles approvisionnent quand un filtre Transport ou Produit est actif ; les flux écartés par ces filtres sont tracés en grisé et le compteur indique leur nombre.
- Flux au transport non relevé (Koundoul, Linia, Gaoui, Farcha Mara, Cameroun) : trait plus foncé et plus épais, lisible sur le fond de carte.
- Origines cliquables : toucher une origine isole ses flux, la toucher à nouveau rétablit l'ensemble.
- Légende : la liste des flux non tracés faute de position est calculée au lieu d'être écrite en dur.
- Numéro de version des liens `?v=` porté à 1.1.1 pour que les navigateurs rechargent les fichiers.

## 1.1.0 : 20 décembre 2026

- Carte : les marchés sont nommés à côté de leur point, au lieu d'un numéro, sur la carte principale, la carte des phases et la mini-carte de la section Marchés ; le dépôt de Nguéli garde la lettre D.
- Liste des marchés de la section Marchés : pastille de couleur sans numéro.
- 15 autres marchés recensés par la carte des marchés de la Commune de N'Djamena, non enquêtés, en points gris (position indicative), avec une ligne de légende.
- Flux : origines Êtena et Loumia ajoutées sur le bord sud, dans l'ordre Toukra, Koundoul, Êtena, Mandélia, Loumia ; Toukra placé sur son quartier ; 27 flux tracés sur 27. Position d'Êtena non vérifiée.
- Placement des noms : les noms des marchés passent avant les étiquettes d'origine des flux ; la mini-carte s'élargit pour montrer les noms en entier.

## 1.0.0 : 20 décembre 2026

Restructuration du code pour la remise au client. Le visiteur voit la même page, à quatre changements près : libellés de boutons courts, textes alignés sur le service Supabase, champ de clé dans la page Administrer, formulaire de contribution et compteur reliés au service.

- Page découpée : `index.html` passe de 230 Ko à 78 Ko, indentation comprise (15 Ko compressé au lieu de 94 Ko) ; styles dans `css/`, scripts dans dix fichiers de `js/`, données de l'étude à part dans `js/donnees.js`.
- Police des titres et logo DDC sortis du code (fichiers WOFF2 et JPEG au lieu du base64), icône en fichier SVG.
- Fichiers publiés rangés dans `site/`, publication par GitHub Actions ; les fichiers de travail ne sont plus en ligne.
- Code retiré : chargement des données depuis la feuille Google (jamais rempli, et appelant une variable inexistante), mode aperçu en fichier local, message d'aperçu devenu inaccessible, commentaires de version et renvois aux pages du rapport.
- Libellés des boutons et liens limités à deux mots, texte complet gardé pour les lecteurs d'écran (validés le 19 décembre 2026).
- Alignement sur le service Supabase sécurisé : clé d'accès pour la fréquentation, motifs de refus « origine » et « robot », champ piège envoyé avec la fiche, mentions de la feuille Google remplacées par la base de suivi hébergée à Paris.
- Ajouts : README, guide de mise à jour des données, serveur local de test, vérification automatique dans un navigateur, mise en forme Prettier.

## 0.9 : 19 décembre 2026

- Neuf photos d'action (approvisionnement et journée), en 480, 640, 800 px et taille d'origine.

## 0.8 : 15 décembre 2026

- Photos en 480, 640 et 800 px.
- Référencement : titre, description, données structurées, robots.txt, sitemap.xml.
- Cartes lisibles sur mobile, illustrations animées, photos des marchés, section Marchés.
- Couleur principale verte au lieu du rouge ; style allégé (fond blanc, sans tuiles).
- Ajustements des options, des saisons et de l'accueil.

## 0.7 : 15 décembre 2026

- Première publication sur agrosouk.synergiesahel.org (page, image de partage, domaine).
