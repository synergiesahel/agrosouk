/* AgroSouk : réglages du site.
   Seul fichier à modifier pour relier le site à son service ou à un compteur de visites. */

/* Adresse du service qui reçoit les fiches et renvoie les contributions validées
   (fonction Supabase « agrosouk »). Vide : site non relié, formulaire « Contribuer » masqué. */
const API = 'https://uygrnrginpekpxrpawrp.supabase.co/functions/v1/agrosouk';
/* Nom du compte GoatCounter (ex. 'agrosouk' pour https://agrosouk.goatcounter.com). Vide : pas de compteur GoatCounter. */
const GC = '';
/* Adresse ou numéro à donner pour faire effacer ses coordonnées (vide : passer par une fiche « Une correction »). */
const CONTACT_EFFACEMENT = '';
/* Durée de conservation des noms et téléphones, affichée dans le formulaire. */
const DUREE_CONTACT = '12 mois';
