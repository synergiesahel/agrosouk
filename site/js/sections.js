/* AgroSouk : sections Marchés, fiches de marché, Approvisionnement, communes, Options et graphiques des contributions. */

function mindex() {
  obs();
  cindex();
  const og = (id) => [...new Set(F.filter((f) => f.d === id).map((f) => f.o))],
    st = { oui: 'Sur place', non: 'Aucun', '?': 'Non documenté' },
    gl = { c: 'Commune', m: 'Mairie centrale', i: 'Sans structure', d: 'Dépôt' };
  const ns = real.filter((m) => m.st === 'oui').length,
    fe = real.map((m) => parseInt(String(m.fe).replace(/\s/g, ''))).filter((n) => n > 0);
  $('mkey').innerHTML =
    `<p><b>${real.length}</b>marchés étudiés</p><p><b>${ns}</b>avec un stockage sur place</p><p><b>0</b>chambre froide</p><p><b>${Math.min(...fe)} à ${Math.max(...fe)}</b>FCFA par jour pour une place</p>`;
  $('mgrid').innerHTML =
    real
      .map((m, i) => {
        const o = og(m.id);
        return `<a href="#marche-${m.id}" data-id="${m.id}" data-rv style="--i:${i}"><span class="mn g-${m.g}" aria-hidden="true"></span><h3>${esc(m.n)}</h3><span class="mc">Commune du ${esc(m.z)}${m.ap ? ' · position approximative' : ''}</span><dl><dt>Gestion</dt><dd>${esc(m.ge.split(' ; ')[0])}</dd><dt>Place</dt><dd>${esc(m.fe)}</dd><dt>Stockage</dt><dd>${esc(st[m.st] || m.st)}</dd><dt>Apports</dt><dd>${o.length ? esc(o.join(', ')) : 'Non relevés'}</dd></dl><p>${esc(m.eq)}</p></a>`;
      })
      .join('') +
    C.filter((c) => c.type === 'marche')
      .map(
        (c) =>
          `<a href="#carte"><span class="mn g-c">+</span><h3>${esc(c.nom)}</h3><span class="mc">Contribution validée</span><p>${esc(c.d.gestion || 'Gestion non précisée')}</p></a>`,
      )
      .join('');
  drawMx();
  reveal($('marches'));
}
function drawMx(on) {
  const svg = $('mxmap');
  if (!svg) return;
  let s = base('');
  const P = layout(real),
    k = SC(),
    mg = 30 * k;
  /* Noms courts à côté des points, placés hors des points et des noms d'arrondissement ; le cadre s'élargit
     pour les montrer en entier. Les noms ne changent pas au survol, pour que le cadre reste fixe. */
  const obs = P.map((p) => ({ cx: p.x, cy: p.y, r: p.r + 3 }));
  Object.entries(Z.z).forEach(([n, v]) => {
    const w = (n === 'Cameroun' ? 80 : 30) * k,
      h = 18 * k;
    obs.push({ x: v.c[0] - w / 2, y: v.c[1] - h * 0.8, w, h });
  });
  let lb = '';
  const bx = P.map((p) => ({ x: p.x - p.r, y: p.y - p.r, w: 2 * p.r, h: 2 * p.r }));
  P.forEach((p) => {
    lb += mlabel(p.m.c || p.m.n, p, obs);
    bx.push(obs[obs.length - 1]);
  });
  const x0 = Math.max(0, Math.min(...bx.map((r) => r.x)) - mg),
    y0 = Math.max(0, Math.min(...bx.map((r) => r.y)) - mg),
    x1 = Math.min(W, Math.max(...bx.map((r) => r.x + r.w)) + mg),
    y1 = Math.min(HH, Math.max(...bx.map((r) => r.y + r.h)) + mg);
  svg.setAttribute('viewBox', `${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}`);
  P.forEach((p) => {
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 3)
      s += `<path class="ld" d="M${p.x0.toFixed(1)},${p.y0.toFixed(1)}L${p.x.toFixed(1)},${p.y.toFixed(1)}"/><circle class="tp" cx="${p.x0.toFixed(1)}" cy="${p.y0.toFixed(1)}" r="${3 * k}"/>`;
  });
  P.forEach((p) => {
    const m = p.m;
    s += `<g class="mk${on === m.id ? ' on' : ''}${on && on !== m.id ? ' off' : ''}" data-id="${m.id}" tabindex="0" role="button" aria-label="${esc(m.n)}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r}" fill="${mcol(m)}" ${m.g === 'i' ? 'style="stroke:#1F7A44"' : ''}/></g>`;
  });
  svg.innerHTML = s + lb;
}
function mxOn(id) {
  if (mxOn.c === id) return;
  mxOn.c = id;
  drawMx(id);
  document.querySelectorAll('#marches [data-id]').forEach((e) => {
    if (e.tagName !== 'g') e.classList.toggle('on', e.dataset.id === id);
  });
}
(() => {
  const sec = $('marches');
  if (!sec) return;
  sec.addEventListener('pointerover', (e) => {
    const g = e.target.closest('[data-id]');
    if (g && sec.contains(g)) mxOn(g.dataset.id);
  });
  sec.addEventListener('focusin', (e) => {
    const g = e.target.closest('[data-id]');
    if (g) mxOn(g.dataset.id);
  });
  sec.addEventListener('pointerleave', () => mxOn(''));
  $('mxmap') &&
    $('mxmap').addEventListener('click', (e) => {
      const g = e.target.closest('[data-id]');
      if (g) location.hash = '#marche-' + g.dataset.id;
    });
  $('mxmap') &&
    $('mxmap').addEventListener('keydown', (e) => {
      const g = e.target.closest('[data-id]');
      if (g && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        location.hash = '#marche-' + g.dataset.id;
      }
    });
  if ('IntersectionObserver' in window && matchMedia('(max-width:900px)').matches) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((x) => {
          if (x.isIntersecting) mxOn(x.target.dataset.id);
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    new MutationObserver(() =>
      $('mgrid')
        .querySelectorAll('a[data-id]')
        .forEach((a) => io.observe(a)),
    ).observe($('mgrid'), { childList: true });
  }
})();
function fiche(id) {
  const m = real.find((x) => x.id === id);
  if (!m) return false;
  const i = real.indexOf(m);
  $('fc').textContent = m.n;
  $('fn').textContent = m.n;
  $('fl').textContent =
    `Commune du ${m.z}${m.a ? '' : ' (d’après le tracé)'}${m.ap ? ' · position approximative' : ''}`;
  $('fb').innerHTML = [
    ['Gestion', m.ge],
    ['Droit de place', m.fe],
    ['Équipements', m.eq],
    ['Conservation', m.co],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
    .join('');
  const fl = F.concat(
    C.filter((c) => c.type === 'flux').map((c) => ({
      o: c.d.origine,
      d: c.d.dest,
      m: [c.d.mode],
      p: [pc(c.d.produit)],
      s: 'Contribution validée',
    })),
  ).filter((f) => f.d === id);
  $('ff').innerHTML = fl.length
    ? '<table><thead><tr><th>Origine</th><th>Transport</th><th>Produits</th></tr></thead><tbody>' +
      fl
        .map(
          (f) =>
            `<tr><td>${esc(f.o)}</td><td>${f.m.map(esc).join(', ')}</td><td>${f.p.map((j) => esc(pn(j))).join(', ')}</td></tr>`,
        )
        .join('') +
      '</tbody></table>'
    : '<p>Non documenté.</p>';
  const ps = C.filter((c) => c.type === 'prix' && c.d.marche === id);
  $('fp').innerHTML = ps.length
    ? '<table><thead><tr><th>Produit</th><th>Prix</th><th>Date</th><th>Relevé par</th></tr></thead><tbody>' +
      ps
        .slice(-10)
        .reverse()
        .map(
          (p) =>
            `<tr><td>${esc(p.d.produit_nom)}</td><td>${esc(p.d.prix)} FCFA ${esc(p.d.unite)}${p.d.nb_prix ? ` (${esc(p.d.nb_prix)} prix)` : ''}</td><td>${esc(p.date)}${p.d.heure ? ' · ' + esc(p.d.heure) : ''}</td><td>${esc(p.profil || '')}</td></tr>`,
        )
        .join('') +
      '</tbody></table>'
    : '<p>Aucun prix signalé pour l’instant.</p>';
  const us = C.filter((c) => c.type === 'maj' && c.d.marche === id);
  $('fu').innerHTML = us.length
    ? us
        .slice(-8)
        .reverse()
        .map(
          (u) =>
            `<p style="margin-bottom:10px"><b>${esc(u.d.champ)}</b> · ${esc(u.date)}${u.profil ? ' · ' + esc(u.profil) : ''}<br>${esc(u.d.info)}</p>`,
        )
        .join('')
    : '<p>Aucune correction publiée.</p>';
  const sv = $('fmap');
  sv.setAttribute('viewBox', `0 0 ${W} ${HH}`);
  const [x, y] = xy(m.la, m.lo);
  sv.innerHTML = base(m.z) + `<circle cx="${x}" cy="${y}" r="20" fill="#1F7A44" stroke="#fff" stroke-width="5"/>`;
  $('fa').innerHTML =
    `${CAN ? `<a href="#contribuer" data-pre="prix:${id}" aria-label="Nouveau prix : signaler un prix sur ce marché">Nouveau prix</a><a href="#contribuer" data-pre="maj:${id}" aria-label="Corriger cette fiche">Corriger</a><a href="#contribuer" data-pre="flux:${id}" aria-label="Nouvel arrivage : signaler un arrivage sur ce marché">Nouvel arrivage</a>` : ''}<a href="#carte" data-sel="${id}" aria-label="Carte : voir ce marché">Carte</a>`;
  const p = real[(i + real.length - 1) % real.length],
    n = real[(i + 1) % real.length];
  $('fnav').innerHTML =
    `<a class="go" href="#marche-${p.id}">${esc(p.n)}</a><a class="go" href="#marche-${n.id}">${esc(n.n)}</a>`;
  return true;
}
function barsHtml() {
  const n = real.length,
    c = {};
  F.forEach((f) => {
    if (real.some((m) => m.id === f.d)) (c[f.o] = c[f.o] || new Set()).add(f.d);
  });
  const t = Object.entries(c)
    .map(([k, s]) => [k, s.size])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  return (
    `<h3>Bassins qui approvisionnent le plus de marchés</h3><p class="srcn" style="margin:0 0 6px">Nombre de marchés de l’étude, sur ${n}, qui reçoivent des produits de ce bassin.</p>` +
    t
      .map(
        ([k, v]) =>
          `<div class="bar"><span>${esc(k)}</span><i class="gr" style="width:${(v / n) * 100}%"></i><span>${v} sur ${n}</span></div>`,
      )
      .join('')
  );
}
function cindex() {
  const h = CK()
    .map((k) => {
      const n = real.filter((m) => m.z === k).length;
      return `<a href="#commune-${encodeURIComponent(k)}">${esc(cname(k))}<span>${n ? n + (n > 1 ? ' marchés' : ' marché') : 'aucun marché de l’étude'}</span></a>`;
    })
    .join('');
  ['cgrid', 'cgrid2'].forEach((id) => {
    if ($(id)) $(id).innerHTML = h;
  });
}
function commune(k) {
  k = decodeURIComponent(k);
  if (!CK().includes(k)) return false;
  const i = CK().indexOf(k),
    ms = real.filter((m) => m.z === k),
    ids = ms.map((m) => m.id);
  const fl = F.filter((f) => ids.includes(f.d)),
    orig = [...new Set(fl.map((f) => f.o))],
    cs = C.filter((c) => c.type !== 'hors' && zoneOf(c.lat, c.lng) === k),
    hz = HM.filter((h) => zoneOf(h[0], h[1]) === k).length;
  const ph = PH.find((p) => p.a.includes(k)),
    po = PH.find((p) => p.opt.includes(k));
  $('cmc').textContent = cname(k);
  $('cmn').textContent = 'Commune du ' + cname(k);
  $('cml').textContent = 'Limites indicatives, non officielles.';
  $('cmb').innerHTML =
    `<div class="cm2"><div><h2>Marchés de l’étude</h2>${ms.length ? '<ul>' + ms.map((m) => `<li><a href="#marche-${m.id}">${esc(m.n)}</a> : ${esc(m.ge)} ; droit de place ${esc(m.fe)}</li>`).join('') + '</ul>' : '<p>Aucun marché de l’étude dans cette commune.</p>'}
  <h2 style="margin-top:28px">Ce qui arrive dans ces marchés</h2><p>${fl.length ? `${fl.length} flux documentés, depuis ${orig.map(esc).join(', ')}.` : 'Aucun flux documenté.'}</p>
  <h2 style="margin-top:28px">Fiches validées sur la commune</h2>${
    cs.length
      ? '<ul>' +
        cs
          .slice(-10)
          .reverse()
          .map(
            (c) =>
              `<li>${esc(c.date)} · ${esc({ marche: 'Marché', prix: 'Prix', flux: 'Flux', maj: 'Correction' }[c.type] || c.type)} · ${esc(c.nom)}</li>`,
          )
          .join('') +
        '</ul>'
      : `<p>${API ? 'Aucune fiche validée pour l’instant.' : 'Les fiches validées apparaîtront ici une fois le site relié à sa base de suivi.'}</p>`
  }</div>
  <div><h2>Repères</h2><ul><li>Zones de vente hors marché publiées : ${hz}</li><li>Déploiement prévu : ${ph ? `phase ${ph.n} (${ph.y})` : po ? 'en option en phase 1' : 'aucune phase prévue'}</li></ul>
  <p style="margin-top:16px">Les référents désignés par la commune valident les fiches de leur arrondissement dans la base de suivi. Chaque validation garde le nom de la personne et la date.</p>
  <p class="also"><a class="go" href="#carte?vue=gestion&amp;zone=${encodeURIComponent(k)}" aria-label="Carte : voir la commune">Carte</a></p>${CAN ? `<p><a class="go" href="#contribuer" aria-label="Contribuer : signaler une information">Contribuer</a></p>` : ''}</div></div>`;
  const p = CK()[(i + CK().length - 1) % CK().length],
    n = CK()[(i + 1) % CK().length];
  $('cmnav').innerHTML =
    `<a class="go" href="#commune-${encodeURIComponent(p)}">${esc(cname(p))}</a><a class="go" href="#commune-${encodeURIComponent(n)}">${esc(cname(n))}</a>`;
  return true;
}
function cmp(k) {
  S.ind = k;
  const I = IND[k],
    mx = Math.max(...I.v.filter((v) => v != null));
  $('cmp-tg')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('cmp-d').textContent = I.n;
  $('cmp-rows').innerHTML = OPT.map(
    ([a, b], i) =>
      `<div class="cr${i === 4 ? ' tdm' : ''}"><span class="cn"><b>${a}</b>${esc(b)}</span><i class="cb"><em class="gr" data-w="${I.v[i] == null ? 0 : ((I.v[i] / mx) * 100).toFixed(1)}"></em></i><span class="cv">${I.f(I.v[i], i)}</span></div>`,
  ).join('');
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      $('cmp-rows')
        .querySelectorAll('em')
        .forEach((e) => (e.style.width = e.dataset.w + '%')),
    ),
  );
}
function hbars(a) {
  const mx = Math.max(1, ...a.map((x) => x[1]));
  return a
    .map(
      ([k, v]) =>
        `<div class="hb"><span>${esc(k)}</span><i class="gr" style="width:${(v / mx) * 100}%"></i><b>${nf(v)}</b></div>`,
    )
    .join('');
}
function obs() {
  const el = $('obs');
  if (!el) return;
  const h = '<h3 class="t">Ce que disent les contributions</h3>';
  if (!API) {
    el.innerHTML =
      h +
      '<p class="emp">Ces graphiques se construisent seuls à partir des fiches validées : fiches par type et par commune, rythme des envois, prix signalés. Ils s’afficheront dès que le site sera relié à sa base de suivi.</p>';
    return;
  }
  if (!C.length) {
    el.innerHTML =
      h +
      '<p class="emp">Aucune fiche validée pour l’instant. Les graphiques apparaîtront avec les premières contributions.</p>';
    return;
  }
  const cnt = (a) => a.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {}),
    srt = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
  const TY = { marche: 'Marchés', hors: 'Hors marché', flux: 'Flux', prix: 'Prix', maj: 'Corrections' };
  const bt = srt(cnt(C.map((c) => c.type))).map(([k, v]) => [TY[k] || k, v]),
    bz = srt(cnt(C.map((c) => zoneOf(c.lat, c.lng) || 'Hors tracé'))).map(([k, v]) => [
      k === 'Hors tracé' ? k : 'Commune du ' + k,
      v,
    ]);
  const now = new Date(),
    ms = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    ms.push([
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'),
      d.toLocaleDateString('fr-FR', { month: 'short' }),
    ]);
  }
  const bm = cnt(
      C.map((c) => {
        const m = String(c.date || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
        return m ? m[3] + '-' + m[2] : '';
      }),
    ),
    mm = Math.max(1, ...ms.map(([k]) => bm[k] || 0));
  const d12 = `<div class="d12">${ms.map(([k, l]) => `<div><b>${bm[k] || ''}</b><i class="gu" style="height:${((bm[k] || 0) / mm) * 100}%"></i>${esc(l)}</div>`).join('')}</div>`;
  const pg = {};
  C.filter((c) => c.type === 'prix' && c.d).forEach((c) => {
    const k =
      String(c.d.produit_nom || '?')
        .trim()
        .toLowerCase() +
      '|' +
      (c.d.unite || '');
    (pg[k] = pg[k] || []).push(c);
  });
  const pr = Object.values(pg)
    .map((a) => {
      const v = a.map((c) => num(c.d.prix)).filter((x) => x > 0);
      return [a[0].d.produit_nom, a[0].d.unite, v.length, med(v), a[a.length - 1].date];
    })
    .filter((r) => r[2])
    .sort((a, b) => b[2] - a[2])
    .slice(0, 10);
  const tp = pr.length
    ? `<table><thead><tr><th>Produit</th><th>Unité</th><th>Fiches</th><th>Prix médian</th><th>Dernier relevé</th></tr></thead><tbody>${pr.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${r[2]}</td><td>${nf(Math.round(r[3]))} FCFA</td><td>${esc(r[4])}</td></tr>`).join('')}</tbody></table>`
    : '<p>Aucun prix signalé pour l’instant.</p>';
  el.innerHTML =
    h +
    `<p>Calculé à chaque visite à partir des ${C.length} fiches validées.</p><div class="grid og"><div data-rv><h4>Par type</h4>${hbars(bt)}</div><div data-rv><h4>Par commune</h4>${hbars(bz)}</div><div data-rv><h4>Fiches validées par mois d’envoi</h4>${d12}</div><div data-rv><h4>Prix signalés par les contributeurs</h4>${tp}<p class="srcn">Prix du milieu (médiane) des fiches d’un même produit et d’une même unité.</p></div></div>`;
  reveal(el);
}
