/* AgroSouk : transitions mécaniques (version 1.2.0).
   - Titres de page et titres des blocs de suite : les mots montent un à un derrière un cache.
   - Changement de page : quatre volets verts couvrent l'écran, la page change dessous, puis ils se retirent.
   Chargé après pages.js et avant demarrage.js. Sans effet si le visiteur a demandé moins d'animations. */

function decouperMots(el) {
  if (!el || el.dataset.mots) return;
  el.dataset.mots = '1';
  let j = 0;
  const lire = (n) => {
    [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((m) => {
          if (!m) return;
          if (/^\s+$/.test(m)) return f.append(m);
          const b = document.createElement('span'),
            s = document.createElement('span');
          b.className = 'mt';
          s.textContent = m;
          s.style.setProperty('--j', j++);
          b.append(s);
          f.append(b);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !c.classList.contains('vh')) lire(c);
    });
  };
  lire(el);
}

function jouerTitres(r) {
  if (!MO || !r) return;
  r.querySelectorAll('h1.ph, .hero h1').forEach((h) => {
    decouperMots(h);
    h.classList.remove('joue');
    void h.offsetWidth;
    h.classList.add('joue');
  });
}

const VOLET = MO
  ? (() => {
      const v = document.createElement('div');
      v.className = 'volet';
      v.setAttribute('aria-hidden', 'true');
      for (let k = 0; k < 4; k++) {
        const i = document.createElement('i');
        i.style.setProperty('--k', k);
        v.append(i);
      }
      document.body.append(v);
      return v;
    })()
  : null;

const routeSimple = route;
let adresseVue = null,
  voletEnCours = false;
route = function (silent) {
  const adresse = location.hash.slice(1).split('?')[0] || 'accueil';
  const changer = VOLET && adresseVue !== null && adresse !== adresseVue && silent !== true && !voletEnCours;
  adresseVue = adresse;
  if (!changer) {
    routeSimple(silent);
    jouerTitres(document.querySelector('.page.on'));
    return;
  }
  voletEnCours = true;
  VOLET.className = 'volet ferme';
  setTimeout(() => {
    routeSimple(silent);
    jouerTitres(document.querySelector('.page.on'));
    VOLET.className = 'volet ouvre';
    setTimeout(() => {
      VOLET.className = 'volet';
      voletEnCours = false;
    }, 700);
  }, 560);
};
