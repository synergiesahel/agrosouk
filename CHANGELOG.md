# Journal des versions

Les dates sont celles des changements dans le dépôt. Le numéro de version figure aussi dans les liens `?v=` de `site/index.html`.

## 1.0.0 : non publiée

Restructuration du code pour la remise au client. Le visiteur voit la même page, à trois changements près : libellés de boutons courts, textes alignés sur le service Supabase, champ de clé dans la page Administrer.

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
