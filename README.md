# AgroSouk

Observatoire des marchés de produits frais de N'Djamena, publié sur https://agrosouk.synergiesahel.org. Le site présente huit marchés étudiés en décembre 2026 (carte, fiches, approvisionnement, journée des vendeuses, gouvernance, options d'intervention, méthode, photos, contribuer).

Le site est fait de fichiers statiques sans étape de construction : ce qui est dans le dossier `site/` est exactement ce que voit le visiteur.

## Contenu du dépôt

| Chemin | Rôle |
|---|---|
| `site/` | Fichiers publiés, et eux seuls |
| `site/index.html` | Page unique autonome : styles et scripts en ligne ; rubriques dans des `<section id="…">` (accueil, marches, carte, approvisionnement, journee, gouvernance, options, methode, photos, contribuer) |
| `site/assets/fonts.css`, `site/assets/fonts/` | Polices Archivo (textes) et Geist Mono (chiffres), servies localement |
| `site/assets/illustrations/` | Logo DDC, illustration du héros |
| `site/assets/photos-etude/` | 18 photos de l'étude en WebP |
| `site/CNAME`, `robots.txt`, `sitemap.xml`, `agrosouk-partage.png` | Domaine, référencement, image affichée lors des partages |
| `docs/MISE-A-JOUR-DONNEES.md` | Guide de mise à jour des données (rédigé pour la version 1.2.x) |
| `dev/serveur.mjs` | Serveur local |
| `dev/controle-syntaxe.mjs` | Contrôle de syntaxe des scripts en ligne et du bloc de données JSON |
| `tests/verifier.mjs` | Vérification navigateur de la version 1.2.x — à réécrire pour la page unique |
| `.github/workflows/` | Publication du site (`publier.yml`) ; vérification des propositions (`verifier.yml`, contrôle de syntaxe) |
| `CHANGELOG.md` | Journal des versions |

La page est autosuffisante : les styles sont dans le `<style>` du `<head>`, les données de l'étude dans le bloc
`<script type="application/json" id="data-agro">`, et le comportement (carte, panneaux, formulaire) dans deux scripts
en ligne en bas de `site/index.html`. Aucun fichier CSS ou JS externe n'est chargé, hors `assets/fonts.css`.

## Modifier le site

### Données de l'étude

Les données de l'étude sont dans le bloc JSON `data-agro` de `site/index.html` (marchés, origines, prix, phases, options…). Les textes rédigés des rubriques sont dans le HTML de chaque section ; les couleurs et mesures dans les variables du `<style>` (`--sand`, `--ink`, `--ochre`…).

### Formulaire « Contribuer »

La page ne contacte aucun service : à l'envoi, la fiche est mise en attente sur l'appareil (`localStorage`, clé `as-fiches`) et n'est transmise nulle part. Le traitement est dans le script du formulaire (`#cform`) ; la durée de conservation annoncée (12 mois) est écrite dans le formulaire.

### Ajouter une rubrique

1. Ajouter dans `site/index.html` une `<section id="nom">` avec un `<h2>` (l'accueil utilise le seul `<h1>`).
2. Ajouter le lien dans le menu (`<nav>`) et, au besoin, dans le pied de page.
3. Ajouter le traitement correspondant dans le script en ligne, à côté des autres rubriques.

### Palette et mouvement

Sable `#F3EDE4` (fond), encre `#221409` (texte), bordeaux `#8E2D3C` (accent), ocre `#E0A458`, vert `#4F7B54`. Les animations respectent `prefers-reduced-motion`.

### À ne pas casser

- Les identifiants (`id`) des sections et des éléments de formulaire : les scripts et les liens `#…` s'appuient dessus.
- Le bloc `data-agro` doit rester un JSON valide (vérifié par `npm run controle`).
- Les textes des boutons courts, gardés dans `aria-label` pour les lecteurs d'écran.

## Environnement de test

Il faut Node.js 18 ou plus.

```
npm install          # une fois : installe Prettier et le navigateur de test (Puppeteer)
npm run serveur      # sert site/ sur http://localhost:8080/
npm run controle     # syntaxe des scripts en ligne + validité du JSON
```

`tests/verifier.mjs` (`npm test`) a été écrit pour l'architecture modulaire 1.2.x (fichiers `site/css/` et `site/js/`) : il n'est plus lancé par le workflow tant qu'il n'est pas réécrit pour la page unique. `docs/MISE-A-JOUR-DONNEES.md` décrit aussi la 1.2.x.

Pour une copie en ligne de test, créer un second dépôt (par exemple `agrosouk-essai`), y pousser la branche à essayer et activer GitHub Pages sur ce dépôt : l'adresse de test sera https://synergiesahel.github.io/agrosouk-essai/.

## Publier

La publication passe par GitHub Actions (`.github/workflows/publier.yml`) : chaque envoi sur la branche `main` publie le dossier `site/` sur GitHub Pages en une à deux minutes. Réglage à faire une fois dans GitHub : Settings, Pages, Source « GitHub Actions » ; le domaine personnalisé agrosouk.synergiesahel.org est réglé au même endroit (fichier `site/CNAME`, et zone DNS : `agrosouk` en CNAME vers `synergiesahel.github.io`).

Marche à suivre :

1. Créer une branche, faire les changements, lancer `npm run controle`.
2. Mettre à jour `CHANGELOG.md` et le numéro de version de `package.json`.
3. Ouvrir une demande de fusion (pull request). Le workflow `verifier.yml` relance le contrôle.
4. Après relecture, fusionner : le site est publié.

Retour arrière : dans GitHub, ouvrir la demande de fusion concernée et choisir « Revert », ou en ligne de commande `git revert <commit>` puis envoyer sur `main`. Le workflow republie la version précédente. Une publication passée peut aussi être relancée depuis l'onglet Actions (« Re-run all jobs »).

## Mise en forme du code

`npm run format` met en forme les outils (`dev/`, `tests/`) avec Prettier (règles dans `.prettierrc.json`). La page publiée `site/index.html` n'est pas passée à Prettier : elle est produite telle quelle.

## Service et données personnelles

Le service Supabase (fonction Edge et base, projet hébergé à Paris) décrit dans les documents de sécurité livrés avec le service n'est plus appelé par la page depuis la 1.3.0 : le formulaire « Contribuer » garde la fiche sur l'appareil, sans envoi. Les mentions de conservation (12 mois) restent affichées dans le formulaire.
