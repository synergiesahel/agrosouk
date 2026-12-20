# Mettre à jour les données d'AgroSouk

Toutes les données de la carte, des fiches de marché, des couronnes, des phases et de la comparaison des options sont dans `site/js/donnees.js`. Les chiffres rédigés dans les textes (accueil, journée, gouvernance, méthode, prix médians de la section Approvisionnement) sont dans `site/index.html` et se modifient comme du texte.

Après chaque modification : `npm run serveur`, ouvrir http://localhost:8080/, contrôler la rubrique concernée, puis `npm test`. Une virgule ou une apostrophe oubliée dans `donnees.js` empêche toute la page de fonctionner : le test le signale par une « Erreur de script ».

Les textes entre apostrophes droites `'…'` ne doivent pas contenir d'apostrophe droite : utiliser l'apostrophe typographique `’` (comme dans « N’Djamena »).

## Marchés (`M`)

Un marché par ligne :

```js
{ id: 'central', n: 'Marché central', a: '3e', la: 12.1073, lo: 15.051, g: 'c', ge: 'Commune du 3e, délégué', fe: '100 FCFA par jour', eq: 'Allées saturées', st: 'oui', co: 'Dépôts, sans froid' },
```

| Champ | Contenu |
|---|---|
| `id` | Identifiant court, sans espace ni accent ; donne l'adresse de la fiche (`#marche-central`). Ne pas le changer pour un marché existant : les flux et les phases y renvoient. |
| `n` | Nom affiché |
| `a` | Arrondissement (`'1er'`, `'2e'` … `'10e'`) ; vide pour un dépôt |
| `la`, `lo` | Latitude et longitude, en degrés décimaux |
| `g` | Type de gestion : `'c'` commune, `'m'` mairie centrale, `'i'` sans structure, `'d'` dépôt |
| `ge` | Gestion, en clair |
| `fe` | Droit de place |
| `eq` | Équipements |
| `st` | Stockage sur place : `'oui'`, `'non'` ou `'?'` |
| `co` | Conservation |
| `ap` | `1` si la position est approximative (facultatif) |
| `dep` | `1` pour un dépôt, absent de la liste des marchés (facultatif) |

L'ordre des lignes donne la numérotation des marchés sur la carte et dans la liste.

## Flux d'approvisionnement (`F`)

Une ligne par flux : `['origine', 'id du marché', ['transports'], [produits], 'source']`.

```js
['Lac Tchad', 'dombolo', ['Pick-up', 'Tricycle'], [1], 'Fiches transport'],
```

- Origine : un nom présent dans `O` (point sur la carte ou au bord) ou dans `OM` (origine qui est elle-même un repère, comme Nguéli). Une origine absente des deux n'est pas tracée et est comptée dans « flux tracés sur … ».
- Transports : noms présents dans `MD` (Camion, Pick-up, Taxi, Tricycle, Moto, Pousse-pousse, Non relevé).
- Produits : 0 légumes-feuilles, 1 légumes-fruits, 2 bulbes, 3 racines et tubercules, 4 fruits importés, 5 non précisé.

## Origines (`O`) et transports (`MD`)

`O` donne la position de chaque origine sur le dessin de la carte (x de 0 à 1000, y de 0 à 697). Pour une origine hors du cadre, choisir un point du bord dans sa direction. `MD` donne pour chaque transport la couleur, l'épaisseur du trait et le pointillé.

## Zones de vente hors marché (`HM`)

`[latitude, longitude, nombre de fiches]`. Une zone n'est affichée qu'à partir de trois fiches ; ne jamais y inscrire la position d'une vendeuse isolée.

## Produits et unités (`PRODS`, `UNITS`)

Familles de produits et unités de vente proposées dans le formulaire. `c` est un code fixe, envoyé avec les fiches : ne pas changer le code d'une famille existante. `actif: false` retire une famille du formulaire sans effacer les fiches déjà reçues.

## Couronnes d'approvisionnement (`RG`)

Quatre couronnes, de la plus proche à la plus lointaine : `k` nom, `km` distance, `r` rayon sur la carte, `t` bassins cités, `m` transport principal. `DIR` place les noms des bassins autour du centre : `[numéro de couronne de 0 à 3, nom, angle en degrés]`.

## Phases de déploiement (`PH`)

Une entrée par phase : `n` numéro, `y` années, `t` titre, `a` arrondissements couverts, `opt` arrondissements en option, `add` ce qui s'ajoute, `mk` identifiants des marchés concernés, `c` investissement de la phase et `cc` cumul (M FCFA), `u` usagères directes, `mp` petites entreprises de transformation certifiées, `t1` tonnes de pertes évitées par an, `v` leur valeur (M FCFA), `e` emplois salariés, `s` nombre de sites.

## Comparaison des options (`OPT`, `IND`)

`OPT` liste les cinq options dans l'ordre d'affichage. `IND` contient un indicateur par bouton de la section Options : `l` libellé du bouton (deux mots au plus), `a` libellé complet pour les lecteurs d'écran (facultatif), `v` une valeur par option dans l'ordre de `OPT` (`null` si non chiffrée), `f` mise en forme de la valeur affichée, `n` phrase d'explication.

## Arrondissements (`Z`)

Tracé indicatif des arrondissements sur le dessin de la carte (`d`) et position de leur nom (`c`). À ne modifier qu'avec un outil de dessin vectoriel : une erreur dans un tracé décale le classement des marchés par commune.
