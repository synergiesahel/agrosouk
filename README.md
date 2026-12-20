# AgroSouk

Observatoire des marchés de produits frais de N'Djamena, publié sur https://agrosouk.synergiesahel.org. Le site présente huit marchés étudiés en décembre 2026 (carte, fiches, approvisionnement, journée des vendeuses, gouvernance, options d'intervention) et reçoit les fiches des contributeurs une fois relié à son service Supabase.

Le site est fait de fichiers statiques (HTML, CSS, JavaScript) sans étape de construction : ce qui est dans le dossier `site/` est exactement ce que voit le visiteur.

## Contenu du dépôt

| Chemin | Rôle |
|---|---|
| `site/` | Fichiers publiés, et eux seuls |
| `site/index.html` | Page unique : toutes les rubriques, chacune dans un bloc `<div class="page" id="…">` |
| `site/css/agrosouk.css` | Styles de la page (couleurs, mise en page, carte, formulaires) |
| `site/css/animations.css` | Animations des illustrations (classes et keyframes préfixées `asm-`) |
| `site/css/aplats.css` | Aplats de couleur (en-têtes, accueil, blocs de suite, pied de page) et transitions mécaniques |
| `site/js/reglages.js` | Réglages : adresse du service, compteur de visites, durée de conservation des contacts |
| `site/js/donnees.js` | Données de l'étude : marchés, flux, origines, prix, couronnes, phases, options |
| `site/js/outils.js` | Fonctions communes (positions sur la carte, formats) |
| `site/js/etat.js` | État partagé de la page (vue de la carte, filtres, contributions chargées) |
| `site/js/carte.js` | Carte : dessin, légende, panneau de détail, liste, couronnes, phases, partage, exports |
| `site/js/sections.js` | Marchés, fiches de marché, communes, approvisionnement, options, graphiques des contributions |
| `site/js/service.js` | Échanges avec le service : contributions validées, envoi des fiches, file hors connexion, fréquentation |
| `site/js/contribution.js` | Formulaire « Contribuer » |
| `site/js/pages.js` | Navigation par adresse (#carte, #marche-central…), titres, apparitions animées |
| `site/js/mouvement.js` | Volets au changement de page et mots des titres qui montent un à un |
| `site/js/demarrage.js` | Mise en route, chargé en dernier |
| `site/fonts/`, `site/img/` | Police des titres (Barlow Condensed), logo DDC, icône, photos en WebP (480, 640, 800 px et taille d'origine) |
| `site/CNAME`, `robots.txt`, `sitemap.xml`, `agrosouk-partage.png` | Domaine, référencement, image affichée lors des partages |
| `docs/MISE-A-JOUR-DONNEES.md` | Guide de mise à jour des données |
| `dev/serveur.mjs` | Serveur local de l'environnement de test |
| `tests/verifier.mjs` | Vérification automatique du site dans un navigateur |
| `.github/workflows/` | Publication du site et vérification des propositions de changement |
| `CHANGELOG.md` | Journal des versions |
| `agrosouk-refonte-v2.zip` | Ancienne archive de travail, hors du dossier publié ; à supprimer après accord |

Les scripts de `site/js/` sont des scripts classiques qui partagent leurs variables. Leur ordre de chargement, en bas de `index.html`, compte : réglages, données, outils, état, puis les rubriques, et `demarrage.js` en dernier.

## Modifier le site

### Données de l'étude

Prix, marchés, flux et autres chiffres de la carte sont dans `site/js/donnees.js`. Le guide `docs/MISE-A-JOUR-DONNEES.md` décrit chaque champ et donne des exemples. Les textes et chiffres rédigés des rubriques (accueil, journée, gouvernance, méthode) sont dans `site/index.html`.

### Réglages

`site/js/reglages.js` contient quatre valeurs :

- `API` : adresse de la fonction Supabase « agrosouk ». Vide, le formulaire « Contribuer » reste fermé et aucune contribution n'est chargée.
- `GC` : nom du compte GoatCounter. Vide, aucun compteur n'est chargé.
- `CONTACT_EFFACEMENT` : adresse ou numéro à donner aux personnes qui veulent faire effacer leurs coordonnées.
- `DUREE_CONTACT` : durée de conservation des noms et téléphones annoncée dans le formulaire.

La page Administrer (adresse `#administrer`, non listée dans le menu) affiche les compteurs de fiches et la fréquentation. La fréquentation demande la clé d'accès de l'équipe (secret `AGROSOUK_CLE_STATS` de la fonction Supabase) ; la clé est gardée le temps de la session du navigateur.

### Ajouter une rubrique

1. Ajouter dans `site/index.html` un bloc `<div class="page" id="nom">` avec un titre `<h1 tabindex="-1">`.
2. Ajouter son titre d'onglet dans l'objet `TT` de `site/js/pages.js`, et son nom dans l'objet `PN` de `site/js/service.js` (statistiques de fréquentation).
3. Ajouter le lien dans le menu `<nav>` et, si besoin, dans le pied de page.
4. Si la rubrique a besoin de code, l'écrire dans un nouveau fichier `site/js/nom.js` chargé avant `demarrage.js`, et l'appeler depuis `route()` dans `pages.js`.

### Aplats et transitions

La palette est fermée : vert AgroSouk `#1f7a44` (en-têtes, accueil), vert profond `#145c33` (blocs de suite, schéma de l'accueil), sauge `#cde6d5` (volet des cartes de chiffres), bande claire `#eef4f0` (pied de page), encre `#141414`. Angles droits, aucun dégradé, aucune ombre. Deux aplats foncés ne se suivent jamais : c'est pourquoi le pied de page est clair.

Chaque rubrique se termine par un bloc de suite (`<a class="suite">`) : photo de la rubrique d'arrivée, aplat vert profond, un constat tiré de cette rubrique et un seul lien. Pour en changer la photo ou le texte, modifier le bloc dans `site/index.html`.

Les transitions suivent une courbe « mécanique » (variable `--meca`) : quatre volets couvrent l'écran au changement de rubrique, les mots du titre montent un à un, les blocs de suite et les cartes de chiffres se découvrent. L'ensemble dure environ deux secondes et ne joue pas si le visiteur a demandé moins d'animations à son appareil.

### À ne pas casser

- Les classes et keyframes préfixées `asm-` (illustrations animées), l'attribut `data-rv` (apparition au défilement) et la classe `mo` posée sur `<html>` (animations actives). Les personnes qui demandent moins d'animations à leur téléphone voient tout sans mouvement.
- Les identifiants (`id`) utilisés par les scripts : les renommer demande de modifier le script correspondant.
- Les textes complets des boutons courts, gardés dans `aria-label` pour les lecteurs d'écran.

## Environnement de test

L'environnement de test est une copie servie en local, distincte de la production. Il faut Node.js 18 ou plus.

```
npm install          # une fois : installe Prettier et le navigateur de test (Puppeteer)
npm run serveur      # sert site/ sur http://localhost:8080/
npm test             # dans un second terminal : vérifie le site servi en local
```

`npm test` ouvre chaque rubrique sur ordinateur (1366 px) et sur mobile (390 px), puis la carte (7 vues, repères, filtres, liste, exports), les fiches de marché, les communes, les options et le formulaire. Il signale les erreurs de script, les fichiers manquants, les images cassées et les débords horizontaux. Le rapport complet est écrit dans `tests/resultats/rapport.json`.

Pour comparer une version modifiée avec la version en ligne :

```
node tests/verifier.mjs --base http://localhost:8080/ --reference https://agrosouk.synergiesahel.org/
```

Pour essayer le site relié à un service de test, renseigner `API` dans `site/js/reglages.js` avec l'adresse d'une fonction Supabase de test, sans publier ce changement. La fonction de production n'accepte que les envois venant de https://agrosouk.synergiesahel.org.

Pour une copie en ligne de test, créer un second dépôt (par exemple `agrosouk-essai`), y pousser la branche à essayer et activer GitHub Pages sur ce dépôt : l'adresse de test sera https://synergiesahel.github.io/agrosouk-essai/.

## Publier

La publication passe par GitHub Actions (`.github/workflows/publier.yml`) : chaque fusion sur la branche `main` publie le dossier `site/` en une à deux minutes. Réglage à faire une fois dans GitHub : Settings, Pages, Source « GitHub Actions » ; le domaine personnalisé agrosouk.synergiesahel.org reste réglé au même endroit.

Marche à suivre :

1. Créer une branche, faire les changements, lancer `npm test`.
2. Mettre à jour `CHANGELOG.md` et le numéro de version `?v=` des liens vers `css/` et `js/` dans `site/index.html`, pour que les navigateurs ne gardent pas l'ancienne version en mémoire.
3. Ouvrir une demande de fusion (pull request). Le workflow `verifier.yml` relance la vérification.
4. Après relecture, fusionner : le site est publié.

Retour arrière : dans GitHub, ouvrir la demande de fusion concernée et choisir « Revert », ou en ligne de commande `git revert <commit>` puis envoyer sur `main`. Le workflow republie la version précédente. Une publication passée peut aussi être relancée depuis l'onglet Actions (« Re-run all jobs »).

## Mise en forme du code

`npm run format` met en forme HTML, CSS et JavaScript avec Prettier (règles dans `.prettierrc.json`). `npm run controle` vérifie la mise en forme et la syntaxe des scripts sans rien modifier.

## Service et données personnelles

Le service (fonction Edge et base Supabase, projet hébergé à Paris) reçoit les fiches, garde les noms et téléphones des contributeurs seulement avec leur accord et les efface après la durée annoncée. Sa configuration, ses règles d'accès et la modération des fiches sont décrites dans les documents de sécurité livrés avec le service.
