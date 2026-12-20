/* AgroSouk : échanges avec le service (contributions validées, envoi des fiches, file hors connexion, fréquentation). */

async function load() {
  flushQ();
  if (!API) return;
  try {
    const r = await fetch(API + '?action=list');
    const j = await r.json();
    C = (j.fiches || []).filter((c) => typeof c.lat === 'number' && typeof c.lng === 'number' && c.type !== 'hors');
    mergeZones(j.zones);
    draw();
    renderList();
    route(true);
  } catch (e) {
    $('cnt').textContent += ' · contributions indisponibles pour le moment';
  }
}
const HMB = HM.map((h) => h.slice());
function mergeZones(z) {
  if (!Array.isArray(z)) return;
  HM.length = 0;
  HMB.forEach((h) => HM.push(h.slice()));
  z.forEach((q) => {
    const la = +q.lat,
      lo = +q.lng,
      n = +q.n;
    if (!(la && lo && n)) return;
    const near = HM.find((h) => Math.abs(h[0] - la) < 0.003 && Math.abs(h[1] - lo) < 0.003);
    if (near) near[2] += n;
    else if (n >= 3) HM.push([la, lo, n]);
  });
}
const RA = {
  doublon: 'une fiche identique a déjà été reçue',
  limite: 'le nombre de fiches reçues aujourd’hui est atteint, réessayez demain',
  champs: 'un champ obligatoire manque ou n’est pas valide',
  lieu: 'le lieu est en dehors de N’Djamena',
  format: 'la fiche est mal formée',
  origine: 'la fiche doit être envoyée depuis le site AgroSouk',
  robot: 'la vérification anti-robot n’a pas abouti, réessayez',
};
async function sendRec(rec) {
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(rec),
    });
    let j = null;
    try {
      j = await r.json();
    } catch (e) {}
    if (j && j.ok) return { ok: true, id: j.id || '' };
    return { ok: false, raison: (j && RA[j.raison]) || 'réponse inattendue du serveur' };
  } catch (e) {
    return { net: true };
  }
}
const qGet = () => {
  try {
    return JSON.parse(localStorage.getItem('as-q') || '[]');
  } catch (e) {
    return [];
  }
};
const qSet = (a) => {
  try {
    a.length ? localStorage.setItem('as-q', JSON.stringify(a.slice(-20))) : localStorage.removeItem('as-q');
  } catch (e) {}
};
async function flushQ() {
  if (!API) return;
  const q = qGet();
  if (!q.length) return;
  const rest = [];
  let sent = 0;
  for (const r of q) {
    const s = await sendRec(r);
    if (s.net) rest.push(r);
    else if (s.ok) sent++;
  }
  qSet(rest);
  if (sent) {
    const m = $('c-msg');
    m.className = 'msg ok';
    m.textContent =
      sent > 1
        ? `${sent} fiches gardées sur ce téléphone viennent d’être envoyées.`
        : 'La fiche gardée sur ce téléphone vient d’être envoyée.';
  }
}
addEventListener('online', flushQ);
function stats() {
  audience();
  if (!API) {
    $('stat').innerHTML =
      '<div style="grid-column:1/-1">Les compteurs de fiches publiées s’affichent une fois le site relié à sa base de suivi.</div>';
    return;
  }
  const T = [
    ['marche', 'Marchés'],
    ['hors', 'Points hors marché'],
    ['flux', 'Flux'],
    ['prix', 'Prix'],
    ['maj', 'Corrections'],
  ];
  $('stat').innerHTML = T.map(
    ([k, l]) => `<div><strong>${C.filter((c) => c.type === k).length}</strong>${l} publiés</div>`,
  ).join('');
}
const PN = {
  accueil: 'Accueil',
  carte: 'Carte',
  marches: 'Marchés',
  approvisionnement: 'Approvisionnement',
  journee: 'Journée',
  gouvernance: 'Gouvernance',
  options: 'Options',
  methode: 'Méthode',
  contribuer: 'Contribuer',
  administrer: 'Administration',
  communes: 'Communes',
  introuvable: 'Page introuvable',
};
const plab = (k) => {
  if (String(k).startsWith('commune:')) return 'Commune · ' + k.slice(8) + ' arrondissement';
  if (String(k).startsWith('fiche:')) {
    const m = M.find((x) => x.id === k.slice(6));
    return 'Fiche · ' + (m ? m.n : k.slice(6));
  }
  return PN[k] || k;
};
const dfr = (s) => {
  const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[3] + '/' + m[2] : s;
};
/* Clé d'accès à la fréquentation, saisie dans la page Administrer et gardée le temps de la session. */
const cleStats = () => {
  try {
    return sessionStorage.getItem('as-cle') || '';
  } catch (e) {
    return '';
  }
};
async function audience() {
  const el = $('aud');
  const gl = /^[a-z0-9-]+$/.test(GC)
    ? `<a class="go" href="https://${GC}.goatcounter.com" target="_blank" rel="noopener" aria-label="Statistiques détaillées sur GoatCounter, dans un nouvel onglet">Statistiques détaillées</a>`
    : '';
  if (!API) {
    el.innerHTML =
      '<p class="emp">La fréquentation s’affiche ici une fois le site relié à sa base de suivi. Chaque page vue est notée sans nom ni cookie. Pour limiter les envois abusifs, une empreinte de la connexion, recalculée chaque jour, est gardée 48 heures ; l’adresse elle-même n’est jamais enregistrée.</p>' +
      gl;
    return;
  }
  $('cle-f').hidden = false;
  const cle = cleStats();
  if (!cle) {
    el.innerHTML = '<p class="emp">Saisissez la clé d’accès de l’équipe pour afficher la fréquentation.</p>' + gl;
    return;
  }
  el.innerHTML = '<p class="emp">Chargement de la fréquentation…</p>';
  try {
    const r = await fetch(API + '?action=stats', { headers: { 'x-agrosouk-cle': cle } });
    if (r.status === 403) {
      el.innerHTML = '<p class="emp">Fréquentation réservée à l’équipe.</p>' + gl;
      return;
    }
    const j = await r.json();
    if (!j || !j.jours || !j.jours.length) throw 0;
    const mx = Math.max(1, ...j.jours.map((d) => d.v));
    el.innerHTML = `<div class="tl">${[
      [j.auj.v, 'visites aujourd’hui'],
      [j.j7.v, 'visites sur 7 jours'],
      [j.j30.v, 'visites sur 30 jours'],
      [j.j30.p, 'pages vues sur 30 jours'],
      [j.total.v, 'visites depuis le début'],
    ]
      .map(([n, l]) => `<div><strong>${nf(n || 0)}</strong>${l}</div>`)
      .join('')}</div>
  <div class="d30" role="img" aria-label="Visites par jour sur 30 jours">${j.jours.map((d) => `<i title="${esc(dfr(d.d))} : ${d.v} visites, ${d.p} pages" style="height:${(d.v / mx) * 100}%"></i>`).join('')}</div><div class="ax"><span>${esc(dfr(j.jours[0].d))}</span><span>Visites par jour</span><span>${esc(dfr(j.jours[j.jours.length - 1].d))}</span></div>
  <div class="grid og"><div><h4>Pages les plus vues sur 30 jours</h4>${(j.pages || []).length ? hbars(j.pages.map(([k, n]) => [plab(k), n])) : '<p>Aucune page vue.</p>'}</div><div><h4>Appareils sur 30 jours</h4>${hbars(
    [
      ['Téléphone', (j.appareils || {}).mobile || 0],
      ['Ordinateur', (j.appareils || {}).ordinateur || 0],
    ],
  )}<h4 style="margin-top:14px">Venus d’un autre site</h4>${(j.prov || []).length ? hbars(j.prov) : '<p>Aucun pour l’instant.</p>'}</div></div>
  <p class="srcn">Chiffres tirés de la base de suivi · dernière mise à jour : ${esc(j.maj || '')}.</p>${gl}`;
  } catch (e) {
    el.innerHTML = '<p class="emp">Fréquentation indisponible pour le moment.</p>' + gl;
  }
}
function track(k) {
  if (k === lastT) return;
  lastT = k;
  if (ncSet()) return;
  let first = false;
  try {
    first = !sessionStorage.getItem('as-s');
    sessionStorage.setItem('as-s', '1');
  } catch (e) {}
  if (API) {
    let pr = '';
    try {
      if (first && document.referrer) {
        const u = new URL(document.referrer);
        if (u.host !== location.host) pr = u.hostname;
      }
    } catch (e) {}
    const body = JSON.stringify({
      kind: 'visite',
      page: k,
      nouvelle: first ? 1 : 0,
      appareil: matchMedia('(pointer:coarse)').matches ? 'mobile' : 'ordinateur',
      prov: pr,
    });
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain;charset=utf-8' }))))
        fetch(API, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body,
        }).catch(() => {});
    } catch (e) {}
  }
  if (/^[a-z0-9-]+$/.test(GC)) {
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({ path: '/' + k, title: document.title });
    else gcq = k;
  }
}
