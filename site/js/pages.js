/* AgroSouk : navigation entre les pages (#adresse), titres, apparitions et compteurs animés. */

const pages = [...document.querySelectorAll('.page')].map((p) => p.id);
function route(silent) {
  const [h, q] = location.hash.slice(1).split('?');
  /* Le dépôt de Nguéli n'a pas de fiche : son adresse ouvre la carte sur son repère. */
  const dep = h.startsWith('marche-') && M.find((m) => m.dep && m.id === h.slice(7));
  if (dep) {
    S.sel = dep.id;
    history.replaceState(null, '', '#carte');
    setTimeout(() => selM(dep.id), 0);
    return route(silent);
  }
  let id = h === '' ? 'accueil' : pages.includes(h) && !['fiche', 'commune'].includes(h) ? h : 'introuvable';
  if (h.startsWith('marche-') && fiche(h.slice(7))) id = 'fiche';
  if (h.startsWith('commune-') && commune(h.slice(8))) id = 'commune';
  if (id === 'marches') mindex();
  if (id === 'communes') cindex();
  if (id === 'administrer') stats();
  document.querySelectorAll('.page').forEach((p) => p.classList.toggle('on', p.id === id));
  document
    .querySelectorAll('nav a')
    .forEach((a) =>
      a.getAttribute('href') === '#' + (id === 'fiche' ? 'marches' : id)
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current'),
    );
  if (id === 'carte' && q) applyQ(q);
  READY = true;
  track(id === 'fiche' ? 'fiche:' + h.slice(7) : id === 'commune' ? 'commune:' + decodeURIComponent(h.slice(8)) : id);
  reveal($(id));
  niveaux($(id));
  document.title =
    id === 'accueil'
      ? TT.accueil
      : (id === 'fiche' ? $('fn').textContent : id === 'commune' ? $('cmn').textContent : TT[id] || 'AgroSouk') +
        ' · AgroSouk';
  if (silent === true) return;
  const h1 = $(id).querySelector('h1');
  if (ROUTED && h1) h1.focus({ preventScroll: true });
  ROUTED = true;
  setTimeout(() => window.scrollTo(0, 0), 0);
}
/* Niveaux de titres annoncés aux lecteurs d'écran : un h3 placé directement sous le h1 est annoncé
   comme niveau 2, sans changer l'affichage. À rappeler après tout contenu dessiné par script. */
function niveaux(r) {
  if (!r) return;
  const pile = [];
  r.querySelectorAll('h1,h2,h3,h4').forEach((h) => {
    if (!h.offsetParent && h.tagName !== 'H1') return;
    const n = +h.tagName[1];
    while (pile.length && pile[pile.length - 1][0] >= n) pile.pop();
    const eff = (pile.length ? pile[pile.length - 1][1] : 0) + 1;
    pile.push([n, eff]);
    if (eff !== n) h.setAttribute('aria-level', eff);
    else h.removeAttribute('aria-level');
  });
}
const TT = {
  accueil: 'Marchés de N’Djamena : carte, prix et approvisionnement · AgroSouk',
  carte: 'Carte des marchés de N’Djamena',
  marches: 'Liste des marchés de N’Djamena',
  communes: 'Marchés par commune de N’Djamena',
  approvisionnement: 'Approvisionnement des marchés de N’Djamena',
  journee: 'La journée d’une vendeuse au marché',
  gouvernance: 'Gestion et taxes des marchés de N’Djamena',
  options: 'Options d’intervention sur les marchés',
  contribuer: 'Contribuer',
  administrer: 'Administration',
  methode: 'Méthode : alimentation du site et sources',
  introuvable: 'Page introuvable',
};
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MO = !RM && 'IntersectionObserver' in window;
if (MO) document.documentElement.classList.add('mo');
const IO = MO
  ? new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            countUp(e.target);
            IO.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    )
  : null;
function reveal(r) {
  if (!r) return;
  r.querySelectorAll('[data-rv]:not(.in)').forEach((el) => {
    if (IO) IO.observe(el);
    else el.classList.add('in');
  });
}
const fmtN = (v, d) => v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
function countUp(r) {
  if (!MO || !r) return;
  r.querySelectorAll('[data-n]').forEach((el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    /* La valeur finale reste lisible par les lecteurs d'écran et les robots ; seul le double visuel défile. */
    const fin = el.textContent,
      lu = document.createElement('span'),
      vu = document.createElement('span');
    lu.className = 'vh';
    lu.textContent = fin;
    vu.setAttribute('aria-hidden', 'true');
    el.replaceChildren(lu, vu);
    const t = +el.dataset.n,
      d = +(el.dataset.d || 0),
      u = el.dataset.u || '',
      t0 = performance.now(),
      D = 1300;
    const f = (now) => {
      const k = Math.min(1, (now - t0) / D),
        e = 1 - Math.pow(1 - k, 3);
      if (k < 1) {
        vu.textContent = fmtN(t * e, d) + u;
        requestAnimationFrame(f);
      } else el.textContent = fin;
    };
    vu.textContent = fmtN(0, d) + u;
    requestAnimationFrame(f);
  });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-pre],[data-sel]');
  if (!a) return;
  if (a.dataset.sel) {
    S.sel = a.dataset.sel;
    setTimeout(() => selM(a.dataset.sel), 0);
    return;
  }
  const [t, id] = a.dataset.pre.split(':');
  $('c-type').value = t;
  fields();
  if (id) {
    const el = $(t === 'flux' ? 'd-dest' : 'd-marche');
    if (el) el.value = id;
  }
});
