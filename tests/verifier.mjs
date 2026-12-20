/* AgroSouk : vérification automatique du site dans un navigateur sans interface.
   Contrôle chaque page sur ordinateur (1366 px) et sur mobile (390 px) : erreurs de la console,
   fichiers manquants, images cassées, débord horizontal ; puis la carte (7 vues, repères, filtres,
   liste, exports), les fiches de marché, les communes, les options et le formulaire.

   Usage :
     node tests/verifier.mjs                       site servi sur http://localhost:8080/
     node tests/verifier.mjs --base URL            autre adresse (copie de test, site en ligne)
     node tests/verifier.mjs --reference URL       compare aussi le contenu avec une autre version
   Navigateur : Chrome installé par « npm install » (paquet puppeteer), ou celui indiqué par
   la variable CHROME_PATH (options supplémentaires dans CHROME_ARGS, séparées par des espaces).
   Résultat : tests/resultats/rapport.json ; code de sortie 1 en cas d'anomalie. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (nom, defaut) => {
  const i = process.argv.indexOf(nom);
  return i > -1 ? process.argv[i + 1] : defaut;
};
const BASE = arg('--base', 'http://localhost:8080/');
const REF = arg('--reference', '');
const SORTIE = path.join(path.dirname(new URL(import.meta.url).pathname), 'resultats');
fs.mkdirSync(SORTIE, { recursive: true });

const PAGES = [
  'accueil',
  'carte',
  'marches',
  'approvisionnement',
  'journee',
  'gouvernance',
  'options',
  'methode',
  'contribuer',
  'communes',
  'administrer',
  'introuvable-essai',
  'marche-central',
  'commune-3e',
];
const ECRANS = [
  { nom: 'ordinateur', width: 1366, height: 900, isMobile: false, hasTouch: false },
  { nom: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
];
/* Débords horizontaux déjà connus (audit du 19 décembre 2026), signalés sans être comptés comme anomalies. */
const DEBORDS_CONNUS = ['mobile:carte'];

async function navigateur() {
  let puppeteer;
  try {
    puppeteer = (await import('puppeteer')).default;
  } catch {
    puppeteer = (await import('puppeteer-core')).default;
  }
  const options = { headless: true };
  if (process.env.CHROME_PATH) options.executablePath = process.env.CHROME_PATH;
  if (process.env.CHROME_ARGS) options.args = process.env.CHROME_ARGS.split(' ').filter(Boolean);
  return puppeteer.launch(options);
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function ouvrir(nav, base, ecran, adresse) {
  const p = await nav.newPage();
  await p.setViewport(ecran);
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.erreurs = [];
  /* Le service Supabase n'accepte que les envois venus du site publié : pendant les tests, ses réponses sont
     simulées (aucune fiche, envois acceptés) pour ne rien écrire dans la base réelle. */
  await p.setRequestInterception(true);
  p.on('request', (q) => {
    if (!q.url().includes('.supabase.co/functions/')) return q.continue();
    const liste = q.method() === 'GET';
    q.respond({
      status: 200,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(liste ? { fiches: [], zones: [] } : { ok: true, id: 'ESSAI' }),
    });
  });
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) p.erreurs.push(m.text());
  });
  p.on('pageerror', (e) => p.erreurs.push('Erreur de script : ' + e.message));
  p.on('requestfailed', (q) => p.erreurs.push('Échec : ' + q.url()));
  p.on('response', (q) => {
    if (q.status() >= 400) p.erreurs.push(q.status() + ' : ' + q.url());
  });
  await p.goto(base + '#' + adresse, { waitUntil: 'networkidle0' });
  await pause(600);
  return p;
}

async function controlerPages(nav, base) {
  const r = {};
  for (const ecran of ECRANS) {
    for (const page of PAGES) {
      const p = await ouvrir(nav, base, ecran, page);
      r[ecran.nom + ':' + page] = await p.evaluate(async () => {
        const on = document.querySelector('.page.on');
        const imgs = [...on.querySelectorAll('img')];
        imgs.forEach((i) => (i.loading = 'eager'));
        await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
        return {
          page: on.id,
          titre: document.title,
          h1: (on.querySelector('h1') || {}).textContent || '',
          texte: on.innerText.replace(/\s+/g, ' ').length,
          liens: [...on.querySelectorAll('a,button')]
            .filter((e) => e.offsetParent)
            .map((e) => e.textContent.trim())
            .join(' | '),
          imagesCassees: imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.getAttribute('src')),
          sansTexteAlt: imgs.filter((i) => !i.hasAttribute('alt')).map((i) => i.getAttribute('src')),
          debord: document.documentElement.scrollWidth - innerWidth,
        };
      });
      r[ecran.nom + ':' + page].erreurs = p.erreurs;
      await p.close();
    }
  }
  return r;
}

async function controlerCarte(nav, base) {
  const p = await ouvrir(nav, base, ECRANS[0], 'carte');
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'agrosouk-'));
  const cdp = await p.target().createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  const R = { vues: {} };
  const vues = await p.evaluate(() => [...document.getElementById('f-vue').options].map((o) => o.value));
  const etat = () =>
    p.evaluate(() => ({
      traits: document.querySelectorAll('#map path').length,
      cercles: document.querySelectorAll('#map circle').length,
      reperes: document.querySelectorAll('#map [data-id]').length,
      legende: (document.querySelector('.leg') || {}).textContent || '',
      compte: (document.getElementById('cnt') || {}).textContent || '',
      panneau: document.getElementById('panel').innerText.replace(/\s+/g, ' '),
    }));
  for (const v of vues) {
    await p.select('#f-vue', v);
    await pause(400);
    R.vues[v] = await etat();
  }
  await p.select('#f-vue', 'flux');
  await pause(300);
  const ids = await p.evaluate(() => [
    ...new Set([...document.querySelectorAll('#map [data-id]')].map((e) => e.dataset.id)),
  ]);
  R.panneaux = {};
  for (const id of ids) {
    await p.evaluate(
      (i) => document.querySelector(`#map [data-id="${i}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })),
      id,
    );
    await pause(150);
    R.panneaux[id] = await p.evaluate(() => document.getElementById('panel').innerText.replace(/\s+/g, ' '));
  }
  await p.select('#f-zone', '3e');
  await pause(300);
  R.filtreZone = await etat();
  await p.click('#reset');
  await pause(300);
  await p.select('#f-mode', 'Moto');
  await pause(300);
  R.filtreTransport = await etat();
  await p.click('#reset');
  await pause(300);
  await p.click('#v-list');
  await pause(300);
  R.liste = await p.evaluate(() => document.getElementById('list').innerText.replace(/\s+/g, ' '));
  await p.click('#v-map');
  await pause(200);
  await p.select('#f-vue', 'phase');
  await pause(300);
  R.phases = [];
  for (const n of [1, 2, 3]) {
    await p.click(`#phc [data-ph="${n}"]`);
    await pause(250);
    R.phases.push((await etat()).panneau);
  }
  await p.select('#f-vue', 'gestion');
  await pause(300);
  await p.click('#dl-csv');
  await p.click('#dl-png');
  await pause(2500);
  R.exports = fs.readdirSync(dl).map((f) => {
    const c = fs.readFileSync(path.join(dl, f));
    return {
      fichier: f.replace(/\d{4}-\d{2}-\d{2}/, 'DATE'),
      octets: f.endsWith('.png') ? 'image' : c.length,
      debut: f.endsWith('.csv') ? c.toString('utf8').slice(0, 200) : '',
    };
  });
  R.erreurs = p.erreurs;
  await p.close();
  return R;
}

async function controlerSections(nav, base) {
  const p = await ouvrir(nav, base, ECRANS[0], 'marches');
  const R = { fiches: {}, communes: {}, options: {}, formulaire: {} };
  const fiches = await p.evaluate(() => [
    ...new Set([...document.querySelectorAll('a[href^="#marche-"]')].map((a) => a.getAttribute('href'))),
  ]);
  for (const h of fiches) {
    await p.evaluate((x) => (location.hash = x), h);
    await pause(250);
    R.fiches[h] = await p.evaluate(() => document.querySelector('.page.on').innerText.replace(/\s+/g, ' '));
  }
  await p.evaluate(() => (location.hash = 'communes'));
  await pause(250);
  const communes = await p.evaluate(() => [
    ...new Set([...document.querySelectorAll('.page.on a[href^="#commune-"]')].map((a) => a.getAttribute('href'))),
  ]);
  for (const h of communes) {
    await p.evaluate((x) => (location.hash = x), h);
    await pause(250);
    R.communes[h] = await p.evaluate(() => document.querySelector('.page.on').innerText.replace(/\s+/g, ' '));
  }
  await p.evaluate(() => (location.hash = 'options'));
  await pause(300);
  const ind = await p.evaluate(() => [...document.querySelectorAll('#cmp-tg [data-k]')].map((b) => b.dataset.k));
  for (const k of ind) {
    await p.click(`#cmp-tg [data-k="${k}"]`);
    await pause(200);
    R.options[k] = await p.evaluate(() => document.querySelector('.cmp').innerText.replace(/\s+/g, ' '));
  }
  await p.evaluate(() => (location.hash = 'contribuer'));
  await pause(300);
  const types = await p.evaluate(() => [...document.getElementById('c-type').options].map((o) => o.value));
  for (const t of types) {
    await p.select('#c-type', t);
    await pause(150);
    R.formulaire[t] = await p.evaluate(() =>
      [...document.querySelectorAll('#c-fields label,#c-fields legend')].map((l) => l.textContent.trim()).join(' | '),
    );
  }
  R.formulaireVisible = await p.evaluate(() => !document.getElementById('cf').hidden);
  R.erreurs = p.erreurs;
  await p.close();
  return R;
}

async function tout(nav, base) {
  return {
    pages: await controlerPages(nav, base),
    carte: await controlerCarte(nav, base),
    sections: await controlerSections(nav, base),
  };
}

const nav = await navigateur();
const rapport = { base: BASE, date: new Date().toISOString(), resultat: await tout(nav, BASE), anomalies: [] };
const A = rapport.anomalies;
for (const [k, v] of Object.entries(rapport.resultat.pages)) {
  if (v.erreurs.length) A.push(`${k} : ${v.erreurs.join(' ; ')}`);
  if (v.imagesCassees.length) A.push(`${k} : images cassées ${v.imagesCassees.join(', ')}`);
  if (v.sansTexteAlt.length) A.push(`${k} : images sans texte de remplacement ${v.sansTexteAlt.join(', ')}`);
  if (v.debord > 0 && !DEBORDS_CONNUS.includes(k)) A.push(`${k} : débord horizontal de ${v.debord} px`);
  if (!v.h1) A.push(`${k} : pas de titre h1`);
}
for (const s of ['carte', 'sections'])
  if (rapport.resultat[s].erreurs.length) A.push(`${s} : ${rapport.resultat[s].erreurs.join(' ; ')}`);
if (REF) {
  const ref = await tout(nav, REF);
  rapport.reference = REF;
  rapport.ecarts = [];
  const comparer = (a, b, chemin) => {
    if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
      if (JSON.stringify(a) !== JSON.stringify(b) && !chemin.endsWith('.erreurs'))
        rapport.ecarts.push({ chemin, version: a, reference: b });
      return;
    }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) comparer(a[k], b[k], chemin + '.' + k);
  };
  comparer(rapport.resultat, ref, 'site');
}
await nav.close();
fs.writeFileSync(path.join(SORTIE, 'rapport.json'), JSON.stringify(rapport, null, 1));
console.log(`${Object.keys(rapport.resultat.pages).length} vues contrôlées, ${A.length} anomalie(s).`);
A.forEach((a) => console.log(' - ' + a));
if (REF) {
  console.log(`${rapport.ecarts.length} écart(s) avec ${REF}.`);
  rapport.ecarts.slice(0, 40).forEach((e) => console.log(' * ' + e.chemin));
}
process.exit(A.length || (REF && rapport.ecarts.length) ? 1 : 0);
