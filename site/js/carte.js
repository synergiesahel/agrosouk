/* AgroSouk : carte (dessin, légende, panneaux, liste, couronnes, phases, lien de partage, téléchargements). */

const fill = (k) =>
  k === 'Cameroun'
    ? 'var(--ld16)'
    : ['var(--ld6)', 'var(--ld11)', 'var(--ld9)', 'var(--ld5)', 'var(--ld3)'][Object.keys(Z.z).indexOf(k) % 5];
function base(sel) {
  let s = '';
  for (const [k, v] of Object.entries(Z.z)) {
    const hi = sel && sel === k;
    s += `<path class="z" d="${v.d}" style="fill:${hi ? 'var(--ld14)' : fill(k)}"/><text class="zl" x="${v.c[0]}" y="${v.c[1]}" text-anchor="middle">${k === 'Cameroun' ? 'Cameroun' : esc(k)}</text>`;
  }
  return s;
}
const mcol = (m) => (m.g === 'm' ? '#1F7A44' : m.g === 'i' ? '#fff' : m.g === 'd' ? '#6b6b6b' : '#141414');
/* Origines : position sur le dessin, calculée une fois depuis OG. Repère : le marché central. Hors du cadre,
   le point est sur le bord (marge de 8), dans la direction réelle ; à moins de 2 km du cadre, il est ramené
   au bord le plus proche. */
const O = (() => {
  const c = M.find((m) => m.id === 'central'),
    [cx, cy] = xy(c.la, c.lo),
    g = 8,
    out = {};
  for (const [n, v] of Object.entries(OG)) {
    if (v.la == null) {
      out[n] = { p: [v.x, v.y], v };
      continue;
    }
    const [x, y] = xy(v.la, v.lo),
      d = km(c.la, c.lo, v.la, v.lo),
      inF = x >= g && x <= W - g && y >= g && y <= HH - g;
    let p = [x, y],
      bord = false;
    if (!inF) {
      bord = Math.max(g - x, x - (W - g), g - y, y - (HH - g), 0) < (2 / d) * Math.hypot(x - cx, y - cy);
      if (bord) p = [Math.min(Math.max(x, g), W - g), Math.min(Math.max(y, g), HH - g)];
      else {
        const dx = x - cx,
          dy = y - cy,
          t = Math.min(
            dx > 0 ? (W - g - cx) / dx : dx < 0 ? (g - cx) / dx : Infinity,
            dy > 0 ? (HH - g - cy) / dy : dy < 0 ? (g - cy) / dy : Infinity,
          );
        p = [cx + dx * t, cy + dy * t];
      }
    }
    out[n] = { p: p.map((z) => +z.toFixed(1)), v, km: Math.round(d), hors: !inF && !bord, bord };
  }
  return out;
})();
function origPt(o) {
  return O[o] ? O[o].p : null;
}
/* Étiquette d'une origine : nom, et distance pour une origine hors du cadre (sauf pays). */
const olab = (o) => (O[o] && O[o].hors && !O[o].v.pays ? `${o} · ${O[o].km} km` : o);
function onote(o) {
  const q = O[o];
  if (!q) return '';
  const v = q.v;
  if (v.la == null)
    return v.nv
      ? 'Position de l’origine non vérifiée, placée d’après l’ordre des villages relevé par l’étude.'
      : 'Position de l’origine indicative.';
  return (
    (v.pays
      ? `Direction indicative, vers ${esc(v.lieu)}.`
      : `${v.lieu ? esc(v.lieu[0].toUpperCase() + v.lieu.slice(1)) + ', à ' : 'À '}${q.km} km du marché central à vol d’oiseau${q.hors ? ', hors du cadre : point du bord dans sa direction' : q.bord ? ', en limite du cadre' : ''}.`) +
    (v.pays ? '' : ' Position OpenStreetMap' + (v.nv ? ', rapprochement à confirmer.' : '.'))
  );
}
function allFlows() {
  return F.concat(
    C.filter((c) => c.type === 'flux').map((c) => ({
      o: c.d.origine,
      d: c.d.dest,
      m: [c.d.mode || 'Non relevé'],
      p: [pc(c.d.produit)],
      s: 'Contribution validée',
      lat: c.lat,
      lng: c.lng,
      date: c.date,
      profil: c.profil,
    })),
  );
}
/* Flux retenus par le lieu (commune, origine) : ceux que les filtres Transport et Produit écartent restent
   dessinés en grisé, pour que chaque origine reste reliée aux marchés qu'elle approvisionne. */
const inPlace = (f) => (!S.orig || f.o === S.orig) && (!S.zone || (M.find((m) => m.id === f.d) || {}).z === S.zone);
const inKind = (f) => (!S.mode || f.m.includes(S.mode)) && (S.prod === '' || f.p.includes(S.prod));
function flows() {
  return allFlows().filter((f) => inPlace(f) && inKind(f));
}
function ghostFlows() {
  return allFlows().filter((f) => inPlace(f) && !inKind(f));
}
function mks() {
  return M.filter((m) => (!S.zone || m.z === S.zone) && (S.vue === 'flux' || !m.dep));
}
function mcs() {
  if (typeof MC === 'undefined' || S.vue === 'cour') return [];
  return MC.filter((m) => !S.zone || zoneOf(m.la, m.lo) === S.zone).map((m) => {
    const [x, y] = xy(m.la, m.lo);
    return { m, x, y, r: 5 * SC() };
  });
}
function contribs() {
  return C.filter(
    (c) =>
      c.type !== 'flux' &&
      c.type !== 'maj' &&
      c.type !== 'hors' &&
      (!S.zone || zoneOf(c.lat, c.lng) === S.zone) &&
      (S.prod === '' || !c.d.produit || pc(c.d.produit) === S.prod),
  );
}
function draw() {
  const svg = $('map');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`);
  const lim = document.querySelector('#mapbox .lim');
  if (lim)
    lim.textContent =
      S.ech !== 'ville' && S.vue === 'flux'
        ? 'Frontières : Natural Earth (domaine public), tracé simplifié.'
        : 'Limites des communes : tracé indicatif, non officiel.';
  if (S.vue === 'cour') {
    svg.innerHTML = cour();
    legend();
    count();
    fx(svg);
    return;
  }
  if (S.vue === 'flux' && S.ech !== 'ville') {
    svg.innerHTML = geo();
    legend();
    count();
    fx(svg);
    return;
  }
  let s =
    '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0,0L10,5L0,10z" fill="context-stroke"/></marker></defs>' +
    (S.vue === 'phase' ? basePh() : base(S.zone));
  if (S.vue === 'hm') {
    HM.forEach(([la, lo, n]) => {
      const [x1, y1] = xy(la + 0.003, lo - 0.003),
        [x2, y2] = xy(la - 0.003, lo + 0.003);
      s += `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="#1F7A44" opacity="${n >= 10 ? 0.85 : n >= 5 ? 0.55 : 0.3}"/>`;
    });
  }
  let P = null,
    obs = [],
    ml = '';
  const pos = (id) => P && P.find((p) => p.m.id === id);
  if (S.vue !== 'contrib' && S.vue !== 'phase') {
    P = layout(mks());
    P.forEach((p) => obs.push({ cx: p.x, cy: p.y, r: p.r + 3 }));
    Object.entries(Z.z).forEach(([k, v]) => {
      const w = (k === 'Cameroun' ? 80 : 30) * SC(),
        h = 18 * SC();
      obs.push({ x: v.c[0] - w / 2, y: v.c[1] - h * 0.8, w, h });
    });
    mcs().forEach((q) => {
      s += `<circle class="mcp" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.r}"><title>${esc(q.m.n)} · non enquêté</title></circle>`;
      obs.push({ cx: q.x, cy: q.y, r: q.r + 2 });
    });
    /* Noms des marchés placés avant les étiquettes d'origine des flux, qui s'écartent ensuite. */
    const q = pos(S.sel);
    if (q) ml += mlabel(q.m.n, q, obs);
    P.forEach((p) => {
      if (p !== q) ml += mlabel(p.m.c || p.m.n, p, obs);
    });
  }
  if (S.vue === 'flux') {
    const seen = {},
      segs = [],
      orig = {};
    let miss = 0,
      drawn = 0,
      ghost = 0;
    const missing = [];
    const hl = P.some((p) => p.m.id === S.sel) && flows().some((f) => f.d === S.sel) ? S.sel : '';
    const vis = flows().map((f, i) => ({ f, i, g: false })),
      gh = ghostFlows().map((f) => ({ f, i: -1, g: true }));
    vis.concat(gh).forEach(({ f, i, g }) => {
      const t = pos(f.d);
      if (!t) return;
      let a,
        tr = 0;
      if (OM[f.o] && pos(OM[f.o])) {
        const q = pos(OM[f.o]);
        a = [q.x, q.y];
        tr = q.r + 4;
      } else a = origPt(f.o);
      if (!a) {
        if (!g) {
          miss++;
          missing.push(f.o + ' vers ' + t.m.n);
        }
        return;
      }
      if (g) ghost++;
      else drawn++;
      const b = [t.x, t.y];
      const k = f.o + '>' + f.d;
      seen[k] = (seen[k] || 0) + 1;
      if (!OM[f.o] && !orig[f.o]) orig[f.o] = a;
      const mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2,
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        L = Math.hypot(dx, dy) || 1,
        nx = -dy / L,
        ny = dx / L;
      const sg =
          Math.hypot(mx + nx * 30 - 500, my + ny * 30 - 350) >= Math.hypot(mx - nx * 30 - 500, my - ny * 30 - 350)
            ? 1
            : -1,
        bul = Math.min(30, L * 0.18);
      (g ? ['Non relevé'] : f.m).forEach((md, j) => {
        const [c, w, da] = g ? GHOST : MD[md] || MD['Non relevé'];
        const off = (j - (f.m.length - 1) / 2) * 7 + (seen[k] - 1) * 7;
        const cx = mx + nx * (bul * sg + off),
          cy = my + ny * (bul * sg + off);
        let ux = b[0] - cx,
          uy = b[1] - cy,
          ul = Math.hypot(ux, uy) || 1;
        const e = [b[0] - (ux / ul) * (t.r + 5), b[1] - (uy / ul) * (t.r + 5)];
        let sx = cx - a[0],
          sy = cy - a[1],
          sl = Math.hypot(sx, sy) || 1;
        const st = [a[0] + (sx / sl) * tr, a[1] + (sy / sl) * tr];
        const d = `M${st[0].toFixed(1)},${st[1].toFixed(1)}Q${cx.toFixed(1)},${cy.toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)}`;
        segs.push({
          d,
          c,
          w,
          da,
          i,
          g,
          md,
          f,
          n: t.m.n,
          on: !g && (!hl || f.d === hl || (f.o === 'Nguéli' && hl === 'ngueli')),
        });
      });
    });
    segs.sort(
      (x, y) =>
        (x.g ? 0 : 1) - (y.g ? 0 : 1) ||
        (x.md === 'Non relevé' ? 0 : 1) - (y.md === 'Non relevé' ? 0 : 1) ||
        (x.on ? 1 : 0) - (y.on ? 1 : 0) ||
        x.w - y.w,
    );
    segs.forEach((g) => {
      if (g.g) {
        s += `<path class="fx gh" d="${g.d}" stroke="${g.c}" stroke-width="${g.w}" stroke-dasharray="${g.da}" marker-end="url(#ar)" data-o="${esc(g.f.o)}"><title>${esc(g.f.o)} → ${esc(g.n)} · ${esc(g.f.m.join(', '))} (écarté par le filtre)</title></path>`;
        return;
      }
      s +=
        `<path class="fx${g.on ? '' : ' dim'}" d="${g.d}" stroke="${g.c}" stroke-width="${g.w}" ${g.da ? `stroke-dasharray="${g.da}"` : ''} marker-end="url(#ar)" data-f="${g.i}" style="--i:${g.i}"><title>${esc(g.f.o)} → ${esc(g.n)} · ${esc(g.md)}</title></path>` +
        (g.on && hl && g.md !== 'Non relevé'
          ? `<path class="fp" d="${g.d}" stroke-width="${Math.max(g.w - 1, 2)}"/>`
          : '');
    });
    const cl = [];
    Object.entries(orig).forEach(([o, a]) => {
      s += `<circle class="od" cx="${a[0]}" cy="${a[1]}" r="${4 * SC()}"/>`;
      if (!NOCHIP[o])
        cl.push({
          t: olab(o),
          x: a[0],
          y: a[1],
          o,
          edge: !!O[o] && (O[o].hors || (O[o].v.la == null && !O[o].v.pays)),
        });
    });
    if (pos('walia') && segs.some((g) => g.f.o === 'Jardins de Walia')) {
      const q = pos('walia');
      cl.push({ t: 'Jardins de Walia', x: q.x, y: q.y, lead: q.r, o: 'Jardins de Walia' });
    }
    S.fl = { drawn, miss, ghost, missing };
    s += '\u0001' + chipsPlaced(cl, obs) + '\u0001';
  }
  if (S.vue === 'contrib' || S.vue === 'gestion') {
    contribs().forEach((c, i) => {
      const [x, y] = xy(c.lat, c.lng);
      s += `<g class="ct" data-c="${i}" tabindex="0" role="button" aria-label="${esc(c.nom || 'Contribution')}"><rect x="${x - 9}" y="${y - 9}" width="18" height="18" transform="rotate(45 ${x} ${y})" fill="${S.vue === 'contrib' ? '#1F7A44' : '#fff'}" stroke="#141414" stroke-width="3"/></g>`;
    });
  }
  if (S.vue === 'phase') {
    s += phMk();
  } else if (S.vue !== 'contrib') {
    let lk = '';
    P.forEach((p, i) => {
      const m = p.m,
        x = p.x,
        y = p.y;
      let col = mcol(m),
        tc = '#fff';
      if (Math.hypot(p.x - p.x0, p.y - p.y0) > 3)
        lk += `<path class="ld" d="M${p.x0.toFixed(1)},${p.y0.toFixed(1)}L${x.toFixed(1)},${y.toFixed(1)}"/><circle class="tp" cx="${p.x0.toFixed(1)}" cy="${p.y0.toFixed(1)}" r="${3 * SC()}"/>`;
      if (S.vue === 'cons') {
        col = m.st === 'oui' ? '#141414' : m.st === 'non' ? '#1F7A44' : '#9a9a9a';
      }
      if (m.g === 'i' && S.vue !== 'cons') tc = '#1F7A44';
      s += `<g class="mk${m.id === S.sel ? ' on' : ''}" data-id="${m.id}" style="--i:${i}" tabindex="0" role="button" aria-label="${esc(m.n)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.r}" fill="${col}" ${m.g === 'i' && S.vue !== 'cons' ? 'style="stroke:#1F7A44"' : ''}/>${m.dep ? `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="fill:${tc}">D</text>` : ''}</g>`;
    });
    s += ml;
    if (S.vue === 'gestion' || S.vue === 'cons') mcs().forEach((p) => (s += mlabel(p.m.n, p, obs, 'mcl', true)));
    s = s.replace('<g class="mk', '\u0002<g class="mk').replace('\u0002', lk);
    s = s.replace(/\u0001([\s\S]*?)\u0001([\s\S]*)$/, (z, c, r) => r + c);
  }
  svg.innerHTML = s.replace(/\u0001/g, '');
  legend();
  count();
  fx(svg);
}
function legend() {
  let h = '';
  if (S.vue === 'gestion')
    h =
      '<span><b class="c" style="background:#1F7A44"></b>Mairie centrale</span><span><b class="c" style="background:#141414"></b>Commune</span><span><b class="c" style="background:#fff;border:2px solid #1F7A44"></b>Sans structure</span><span>◆ Contribution validée</span>';
  if (S.vue === 'flux')
    h =
      Object.entries(MD)
        .filter(([k]) => !['Taxi'].includes(k))
        .map(
          ([k, [c, w, d]]) =>
            `<span><i class="${d ? 'd' : ''}" style="border-color:${c};border-top-width:${w}px"></i>${k === 'Pick-up' ? 'Pick-up, taxi' : k}</span>`,
        )
        .join('') +
      (S.fl && S.fl.ghost
        ? `<span><i class="d" style="border-color:${GHOST[0]};border-top-width:${GHOST[1]}px"></i>Écarté par le filtre Transport ou Produit</span>`
        : '') +
      (S.ech !== 'ville'
        ? '<span>Lieux d’origine à leur position OpenStreetMap, distance au marché central à vol d’oiseau ; touchez une origine pour isoler ses flux, N’Djamena pour revenir à la ville</span>'
        : '<span>Origines hors carte : point du bord dans leur direction, distance au marché central à vol d’oiseau ; touchez une origine pour isoler ses flux</span>') +
      (S.fl && S.fl.miss
        ? `<span>Non tracés faute de position connue : ${S.fl.missing.map(esc).join(', ')}</span>`
        : '');
  if (S.vue === 'cons')
    h =
      '<span><b class="c" style="background:#141414"></b>Stockage sur place</span><span><b class="c" style="background:#1F7A44"></b>Aucun stockage</span><span><b class="c" style="background:#9a9a9a"></b>Non documenté</span><span>Aucune chambre froide relevée</span>';
  if (S.vue === 'hm')
    h =
      '<span><b class="c" style="background:#1F7A44;border-radius:0;opacity:.85"></b>Forte</span><span><b class="c" style="background:#1F7A44;border-radius:0;opacity:.55"></b>Moyenne</span><span><b class="c" style="background:#1F7A44;border-radius:0;opacity:.3"></b>Faible</span><span>Zones de 600 m, à partir de trois fiches</span>';
  if (
    ['gestion', 'flux', 'cons', 'hm'].includes(S.vue) &&
    typeof MC !== 'undefined' &&
    !(S.vue === 'flux' && S.ech !== 'ville')
  )
    h += '<span><b class="c" style="background:#b5b5b5"></b>Autre marché recensé par la Commune, non enquêté</span>';
  if (S.vue === 'contrib') h = '<span>◆ Fiches envoyées par les contributeurs et validées par l’administrateur</span>';
  if (S.vue === 'cour')
    h = '<span>Directions des bassins indicatives</span><span>Touchez une couronne pour le détail</span>';
  if (S.vue === 'phase')
    h =
      '<span><b class="c" style="background:#1F7A44;border-radius:0"></b>Ajouté à cette phase</span><span><b class="c" style="background:#12502B;border-radius:0"></b>Déjà couvert</span><span><b class="c" style="background:#CDE6D5;border-radius:0"></b>En option</span><span><b class="c" style="background:#141414"></b>Site cité par le rapport</span>';
  $('leg').innerHTML = h;
}
function count() {
  const t = {
    gestion: `${mks().length} marchés affichés`,
    flux: S.fl
      ? (S.ech !== 'ville'
          ? `${S.fl.drawn} flux depuis ${S.fl.norig} lieu${S.fl.norig > 1 ? 'x' : ''} d’origine` +
            (S.fl.inCity ? ` · ${S.fl.inCity} flux internes à la ville regroupés dans N’Djamena` : '')
          : `${S.fl.drawn} flux tracés`) +
        (S.fl.miss ? ` sur ${S.fl.drawn + S.fl.miss}` : '') +
        (S.fl.ghost ? ` · ${S.fl.ghost} autre${S.fl.ghost > 1 ? 's' : ''} en grisé` : '')
      : `${flows().length} flux`,
    cons: `${mks().length} marchés affichés`,
    hm: 'Vente hors marché agrégée',
    contrib: `${contribs().length} contributions validées`,
    cour: 'Quatre couronnes d’approvisionnement',
    phase: `Phase ${S.ph} sur 3`,
  }[S.vue];
  $('cnt').textContent = t;
}
function mpanel(m) {
  const ps = C.filter((c) => c.type === 'prix' && c.d.marche === m.id).slice(-5);
  const fl = flows().filter((f) => f.d === m.id);
  return `<p class="a">Commune du ${esc(m.z || '?')}${m.a ? '' : ' (d’après le tracé)'}${m.x ? ' · tracé : ' + esc(m.t) : ''}${m.ap ? ' · position approximative' : ''}</p><h3>${esc(m.n)}</h3><dl>
 <dt>Gestion</dt><dd>${esc(m.ge)}</dd><dt>Droit de place</dt><dd>${esc(m.fe)}</dd><dt>Équipements</dt><dd>${esc(m.eq)}</dd><dt>Conservation</dt><dd>${esc(m.co)}</dd>
 <dt>Approvisionnement</dt><dd>${fl.length ? [...new Set(fl.map((f) => f.o))].map(esc).join(', ') : 'Non documenté'}</dd>
 <dt>Transport</dt><dd>${
   [...new Set(fl.flatMap((f) => f.m))]
     .filter((x) => x !== 'Non relevé')
     .map(esc)
     .join(', ') || 'Non relevé'
 }</dd>
 ${ps.length ? `<dt>Prix signalés</dt><dd>${ps.map((p) => `${esc(p.d.produit_nom || p.d.produit)} : ${esc(p.d.prix)} FCFA ${esc(p.d.unite)} (${esc(p.date)}${p.profil ? ', ' + esc(p.profil) : ''})`).join('<br>')}</dd>` : ''}</dl>
 ${ps.length ? '<p class="src">Prix : contributions validées, datées.</p>' : ''}${m.dep ? '' : `<a class="go" style="color:#fff;margin-top:14px" href="#marche-${m.id}" aria-label="Fiche complète : ${esc(m.n)}">Fiche complète</a>`}`;
}
function cpanel(c) {
  const d = c.d || {};
  return `<span class="bdg">Contribution validée</span><p class="a">Envoyée le ${esc(c.date || '')}</p><h3>${esc(c.nom || 'Sans nom')}</h3><dl>
 <dt>Type</dt><dd>${esc({ marche: 'Marché', hors: 'Point de vente hors marché', prix: 'Prix observé', maj: 'Correction' }[c.type] || c.type)}</dd>
 ${Object.entries(d)
   .filter(([k, v]) => v && !['marche', 'produit'].includes(k))
   .map(([k, v]) => `<dt>${esc(LB[k] || k)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : v)}</dd>`)
   .join('')}
 ${c.profil ? `<dt>Fonction vérifiée</dt><dd>${esc(c.profil)}</dd>` : ''}</dl><p class="src">Publié après validation de l’administrateur.</p>`;
}
function fpanel(f) {
  const m = M.find((x) => x.id === f.d);
  return `<p class="a">Flux d’approvisionnement</p><h3>${esc(f.o)} → ${esc(m ? m.n : f.d)}</h3><dl><dt>Transport</dt><dd>${f.m.map(esc).join(', ')}</dd><dt>Produits</dt><dd>${f.p.map((i) => esc(pn(i))).join(', ')}</dd><dt>Source</dt><dd>${esc(f.s)}${f.date ? ' · ' + esc(f.date) + (f.profil ? ' · ' + esc(f.profil) : '') : ''}</dd></dl><p class="src">${onote(f.o)}</p>`;
}
const LB = {
  prix_releves: 'Prix relevés (FCFA)',
  nb_prix: 'Nombre de prix relevés',
  poids: 'Poids de l’unité',
  heure: 'Heure du relevé',
  champ: 'Ce qui change',
  info: 'Information',
  gestion: 'Gestion',
  droit: 'Droit de place (FCFA par jour)',
  equip: 'Équipements',
  produit: 'Produits',
  jours: 'Jours et horaires',
  origine: 'Origine',
  dest: 'Destination',
  mode: 'Transport',
  prix: 'Prix (FCFA)',
  unite: 'Unité',
  produit_nom: 'Produit',
  description: 'Description',
  quartier: 'Quartier',
};
function panel(h) {
  const p = $('panel');
  p.innerHTML = h;
  countUp(p);
  niveaux($('carte'));
}
function selM(id) {
  S.sel = id;
  $('f-mk').value = id;
  const m = M.find((x) => x.id === id);
  panel(mpanel(m));
  draw();
  renderList();
  share();
}
function renderList() {
  if (!S.list) return;
  let h = '';
  if (S.vue === 'cour') {
    h =
      '<table class="stack"><thead><tr><th>Couronne</th><th>Distance</th><th>Bassins cités</th></tr></thead><tbody>' +
      RG.map((g, i) => `<tr data-r="${i}"><td>${esc(g.k)}</td><td>${esc(g.km)}</td><td>${esc(g.t)}</td></tr>`).join(
        '',
      ) +
      '</tbody></table>';
  } else if (S.vue === 'phase') {
    h =
      '<table class="stack"><thead><tr><th>Phase</th><th>Ajouts</th><th>Arrondissements</th><th>Usagères</th><th>Pertes évitées</th></tr></thead><tbody>' +
      PH.map(
        (p) =>
          `<tr><td>Phase ${p.n} · ${p.y}</td><td>${esc(p.add)}</td><td>${p.a.join(', ')}</td><td>${nf(p.u)}</td><td>${nf(p.t1)} t/an</td></tr>`,
      ).join('') +
      '</tbody></table>';
  } else if (S.vue === 'flux') {
    h =
      '<table class="stack"><thead><tr><th>Origine</th><th>Destination</th><th>Transport</th><th>Produits</th><th>Source</th></tr></thead><tbody>' +
      flows()
        .map((f, i) => {
          const m = M.find((x) => x.id === f.d);
          return `<tr data-f="${i}"><td>${esc(f.o)}</td><td>${esc(m ? m.n : '')}</td><td>${f.m.map(esc).join(', ')}</td><td>${f.p.map((i) => esc(pn(i))).join(', ')}</td><td>${esc(f.s)}${f.date ? ' · ' + esc(f.date) : ''}</td></tr>`;
        })
        .join('') +
      '</tbody></table>';
  } else if (S.vue === 'contrib') {
    h =
      '<table class="stack"><thead><tr><th>Nom</th><th>Type</th><th>Commune</th><th>Date</th><th>Source</th></tr></thead><tbody>' +
      (contribs()
        .map(
          (c, i) =>
            `<tr data-c="${i}"><td>${esc(c.nom)}</td><td>${esc(c.type)}</td><td>${esc(zoneOf(c.lat, c.lng))}</td><td>${esc(c.date)}</td><td>${esc(c.profil || '')}</td></tr>`,
        )
        .join('') || '<tr><td colspan="5">Aucune contribution validée pour l’instant.</td></tr>') +
      '</tbody></table>';
  } else {
    h =
      '<table class="stack"><thead><tr><th>Marché</th><th>Commune</th><th>Gestion</th><th>Droit de place</th><th>Conservation</th></tr></thead><tbody>' +
      mks()
        .map(
          (m) =>
            `<tr data-id="${m.id}"><td>${esc(m.n)}</td><td>${esc(m.z)}</td><td>${esc(m.ge)}</td><td>${esc(m.fe)}</td><td>${esc(m.co)}</td></tr>`,
        )
        .join('') +
      '</tbody></table>';
  }
  $('list').innerHTML = h;
}
function initCarte() {
  Object.keys(Z.z)
    .filter((k) => k !== 'Cameroun')
    .forEach((k) => $('f-zone').add(new Option(k, k)));
  ['Camion', 'Pick-up', 'Taxi', 'Tricycle', 'Moto', 'Pousse-pousse', 'Non relevé'].forEach((k) =>
    $('f-mode').add(new Option(k, k)),
  );
  fillSel();
  const sync = () => {
    const was = S.vue;
    S.vue = $('f-vue').value;
    S.zone = $('f-zone').value;
    S.prod = $('f-prod').value;
    S.mode = $('f-mode').value;
    S.orig = $('f-orig').value;
    if ((S.mode || S.orig) && S.vue !== 'flux') {
      S.vue = 'flux';
      $('f-vue').value = 'flux';
    }
    if (S.vue !== was) {
      S.fx = 1;
      if (S.vue === 'cour') panel(rpanel(S.rg));
      else if (S.vue === 'phase') panel(phpanel());
      else if (was === 'cour' || was === 'phase') panel(mpanel(M.find((m) => m.id === S.sel)));
    }
    $('phc').hidden = S.vue !== 'phase';
    if (S.vue !== 'flux' && S.ech !== 'ville') {
      S.ech = 'ville';
      document
        .querySelectorAll('#ech [data-ech]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.ech === 'ville'));
    }
    $('ech').hidden = S.vue === 'cour' || S.vue === 'phase';
    if (S.vue !== 'phase') stop();
    draw();
    renderList();
    share();
  };
  SYNC = sync;
  ['f-vue', 'f-zone', 'f-prod', 'f-mode', 'f-orig'].forEach((id) => $(id).addEventListener('change', sync));
  $('f-mk').addEventListener('change', (e) => selM(e.target.value));
  $('reset').addEventListener('click', () => {
    ['f-zone', 'f-prod', 'f-mode', 'f-orig'].forEach((id) => ($(id).value = ''));
    $('f-vue').value = 'gestion';
    sync();
  });
  const setView = (l) => {
    S.list = l;
    $('v-list').setAttribute('aria-pressed', l);
    $('v-map').setAttribute('aria-pressed', !l);
    $('mapbox').style.display = l ? 'none' : '';
    $('list').style.display = l ? 'block' : 'none';
    renderList();
    share();
  };
  SETVIEW = setView;
  $('v-map').onclick = () => setView(false);
  document.querySelectorAll('#ech [data-ech]').forEach((b) => (b.onclick = () => setEch(b.dataset.ech)));
  $('v-list').onclick = () => setView(true);
  const hit = (e) => {
    const g = e.target.closest('[data-id],[data-c],[data-f],[data-r],[data-o],[data-g],[data-zoom]');
    if (!g) return;
    if (g.dataset.zoom) {
      setEch(g.dataset.zoom);
    } else if (g.dataset.g) {
      panel(gpanel(g.dataset.g));
      if (S.list) setView(false);
    } else if (g.dataset.o) {
      $('f-orig').value = $('f-orig').value === g.dataset.o ? '' : g.dataset.o;
      SYNC();
      if (S.list) setView(false);
    } else if (g.dataset.id) {
      selM(g.dataset.id);
      if (S.list) setView(false);
    } else if (g.dataset.c) {
      panel(cpanel(contribs()[+g.dataset.c]));
      if (S.list) setView(false);
    } else if (g.dataset.f) {
      panel(fpanel(flows()[+g.dataset.f]));
      if (S.list) setView(false);
    } else if (g.dataset.r != null) {
      S.rg = +g.dataset.r;
      panel(rpanel(S.rg));
      draw();
      share();
      if (S.list) setView(false);
    }
  };
  $('map').addEventListener('click', hit);
  $('list').addEventListener('click', hit);
  $('map').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      hit(e);
    }
  });
  document.querySelectorAll('a[data-vue]').forEach((a) =>
    a.addEventListener('click', () => {
      $('f-vue').value = a.dataset.vue;
      sync();
    }),
  );
  selM('central');
  initCommandes();
  initAffichage();
}
function fillSel() {
  const keep = (id, fn) => {
    const el = $(id),
      v = el.value;
    fn(el);
    if ([...el.options].some((o) => o.value === v)) el.value = v;
  };
  keep('f-prod', (el) => {
    el.length = 1;
    PRODS.filter((p) => p.actif).forEach((p) => el.add(new Option(p.n, p.c)));
  });
  keep('f-orig', (el) => {
    el.length = 1;
    [...new Set(F.map((f) => f.o))].sort().forEach((k) => el.add(new Option(k, k)));
  });
  keep('f-mk', (el) => {
    el.length = 0;
    M.forEach((m) => el.add(new Option(m.n, m.id)));
  });
  keep('c-rep', (el) => {
    el.length = 1;
    [...real].sort((a, b) => a.n.localeCompare(b.n, 'fr')).forEach((m) => el.add(new Option(m.n, m.id)));
  });
}
function chip(t, x, y) {
  const k = SC(),
    w = (t.length * 8.4 + 16) * k,
    h = 28 * k,
    X = Math.min(Math.max(x - w / 2, 2), W - w - 2),
    Y = Math.min(Math.max(y - h / 2, 2), HH - h - 2);
  return `<g class="chip"><rect x="${X}" y="${Y}" width="${w}" height="${h}"/><text x="${X + 8 * k}" y="${Y + 19 * k}">${esc(t)}</text></g>`;
}
function hit(r, o) {
  if (o.r != null) {
    const nx = Math.max(r.x, Math.min(o.cx, r.x + r.w)),
      ny = Math.max(r.y, Math.min(o.cy, r.y + r.h));
    return Math.hypot(nx - o.cx, ny - o.cy) < o.r;
  }
  return r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h;
}
function place(b, obs, cands) {
  for (const [dx, dy] of cands) {
    const r = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h };
    if (r.x < 2 || r.y < 2 || r.x + r.w > W - 2 || r.y + r.h > HH - 2) continue;
    if (!obs.some((o) => hit(r, o))) return r;
  }
  return null;
}
function ring(st, n) {
  const c = [[0, 0]];
  for (let i = 1; i <= n; i++)
    c.push(
      [0, -i * st],
      [0, i * st],
      [i * st * 1.8, 0],
      [-i * st * 1.8, 0],
      [i * st * 1.3, -i * st],
      [-i * st * 1.3, -i * st],
      [i * st * 1.3, i * st],
      [-i * st * 1.3, i * st],
    );
  return c;
}
/* Étiquettes des origines posées sur un même bord : rangées dans l'ordre de leurs points le long de ce bord,
   sans chevauchement, pour que chaque étiquette reste à côté de son point et dans le bon ordre. */
function packEdge(list, obs) {
  const k = SC(),
    h = 28 * k,
    gap = 6 * k,
    out = new Map(),
    side = (c) => (c.y > HH - 20 ? 'b' : c.y < 20 ? 't' : c.x < 20 ? 'l' : c.x > W - 20 ? 'r' : ''),
    groups = {};
  list.forEach((c) => {
    const e = side(c);
    if (e) (groups[e] = groups[e] || []).push(c);
  });
  for (const [e, g] of Object.entries(groups)) {
    const hz = e === 'b' || e === 't',
      len = hz ? W : HH,
      it = g
        .map((c) => {
          const w = (c.t.length * 8.4 + 16) * k,
            sz = hz ? w : h;
          return { c, w, sz, m: hz ? c.x : c.y, a: (hz ? c.x : c.y) - sz / 2 };
        })
        .sort((p, q) => p.m - q.m);
    for (let n = 1; n < it.length; n++) it[n].a = Math.max(it[n].a, it[n - 1].a + it[n - 1].sz + gap);
    let over = it.length ? it[it.length - 1].a + it[it.length - 1].sz - (len - 2) : 0;
    if (over > 0) it.forEach((p) => (p.a -= over));
    for (let n = 0; n < it.length; n++) it[n].a = Math.max(it[n].a, n ? it[n - 1].a + it[n - 1].sz + gap : 2);
    it.forEach((p) => {
      const r = hz
        ? { x: p.a, y: e === 'b' ? HH - h - 2 : 2, w: p.w, h }
        : { x: e === 'l' ? 2 : W - p.w - 2, y: p.a, w: p.w, h };
      out.set(p.c, r);
    });
  }
  return out;
}
function chipsPlaced(list, obs) {
  const k = SC();
  let s = '',
    l = '';
  /* Étiquettes des origines posées sur le bord d'abord, rangées dans l'ordre ; les autres se placent ensuite. */
  const edge = packEdge(
      list.filter((c) => c.edge),
      obs,
    ),
    rest = list.filter((c) => !edge.has(c));
  edge.forEach((r) => obs.push({ x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6 }));
  [...edge.keys(), ...rest].forEach((c) => {
    const w = (c.t.length * 8.4 + 16) * k,
      h = 28 * k;
    const b = {
      x: Math.min(Math.max(c.x - w / 2, 2), W - w - 2),
      y: Math.min(Math.max(c.y - h / 2, 2), HH - h - 2),
      w,
      h,
    };
    let r = edge.get(c);
    if (!r) {
      r =
        place(b, obs, c.lead ? ring(h * 0.6, 10).slice(1) : ring(h * 0.6, 10)) || place(b, obs, ring(h * 0.6, 24)) || b;
      obs.push({ x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6 });
    }
    const lx = Math.max(r.x, Math.min(c.x, r.x + r.w)),
      ly = Math.max(r.y, Math.min(c.y, r.y + r.h)),
      d = Math.hypot(lx - c.x, ly - c.y);
    if (d > (c.lead || 4) + 2) {
      const sx = c.x + ((lx - c.x) / d) * (c.lead || 0),
        sy = c.y + ((ly - c.y) / d) * (c.lead || 0);
      l += `<path class="ld" d="M${sx.toFixed(1)},${sy.toFixed(1)}L${lx.toFixed(1)},${ly.toFixed(1)}"/>`;
    }
    s += `<g class="chip${c.o ? ' or' : ''}"${c.o ? ` data-o="${esc(c.o)}" tabindex="0" role="button" aria-label="Flux venant de ${esc(c.o)}"` : ''}><rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}"/><text x="${(r.x + 8 * k).toFixed(1)}" y="${(r.y + 19 * k).toFixed(1)}">${esc(c.t)}</text></g>`;
  });
  return l + s;
}
function layout(list) {
  const g = 8 * SC();
  const P = list.map((m) => {
    const [x, y] = xy(m.la, m.lo);
    return { m, x0: x, y0: y, x, y, r: (m.dep ? 13 : 17) * SC() };
  });
  for (let it = 0; it < 80; it++) {
    let mv = 0;
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const a = P[i],
          b = P[j];
        let dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy);
        const need = a.r + b.r + g;
        if (d < need) {
          if (d < 0.01) {
            dx = 1;
            dy = 0;
            d = 1;
          }
          const q = (need - d) / 2 + 0.1;
          a.x -= (dx / d) * q;
          a.y -= (dy / d) * q;
          b.x += (dx / d) * q;
          b.y += (dy / d) * q;
          mv = 1;
        }
      }
    if (!mv) break;
  }
  P.forEach((p) => {
    p.x = Math.min(Math.max(p.x, p.r + 2), W - p.r - 2);
    p.y = Math.min(Math.max(p.y, p.r + 2), HH - p.r - 2);
  });
  return P;
}
function mlabel(t, q, obs, cl = 'ml', opt = false) {
  const k = SC() * (cl === 'mcl' ? 0.8 : 1),
    w = t.length * 8.4 * k + 6,
    h = 20 * k,
    g = q.r + 6;
  const c = [
    [g, -h - 2],
    [g, 2],
    [-w - g, -h - 2],
    [-w - g, 2],
    [-w / 2, -q.r - h - 6],
    [-w / 2, q.r + 6],
    [g, -h / 2],
    [-w - g, -h / 2],
  ];
  const b = { x: q.x, y: q.y, w, h };
  const f = place(b, obs, c);
  if (!f && opt) return '';
  const r = f || { x: q.x + g, y: q.y - h - 2, w, h };
  obs.push(r);
  return `<text class="${cl}" x="${(r.x + 3).toFixed(1)}" y="${(r.y + h * 0.78).toFixed(1)}">${esc(t)}</text>`;
}
/* Échelles larges (Région, Tchad) : les lieux d'origine à leur position réelle, reliés à N'Djamena. */
const gxy = (la, lo) => {
  const [a0, a1, b0, b1] = ECH[S.ech];
  return [((lo - a0) / (a1 - a0)) * W, ((b1 - la) / (b1 - b0)) * HH];
};
function gpos(o) {
  const v = OG[o];
  if (!v) return null;
  if (v.gla != null) return [v.gla, v.glo];
  return v.la != null ? [v.la, v.lo] : null;
}
function gpt(o, cx, cy) {
  const [x, y] = gxy(...gpos(o)),
    g = 8;
  if (x >= g && x <= W - g && y >= g && y <= HH - g) return [x, y];
  const dx = x - cx,
    dy = y - cy,
    t = Math.min(
      dx > 0 ? (W - g - cx) / dx : dx < 0 ? (g - cx) / dx : Infinity,
      dy > 0 ? (HH - g - cy) / dy : dy < 0 ? (g - cy) / dy : Infinity,
    );
  return [cx + dx * t, cy + dy * t];
}
function gkm(o) {
  const c = M.find((m) => m.id === 'central'),
    g = gpos(o);
  return g ? Math.round(km(c.la, c.lo, g[0], g[1])) : 0;
}
function gnote(o) {
  const v = OG[o];
  if (!v) return '';
  if (v.pays) return `Direction indicative, vers ${esc(v.lieu)}.`;
  if (v.la == null) return `À ${gkm(o)} km du marché central à vol d’oiseau. ${onote(o)}`;
  return onote(o);
}
function geo() {
  const k = SC(),
    c = M.find((m) => m.id === 'central'),
    [cx, cy] = gxy(c.la, c.lo),
    obs = [],
    cl = [],
    segs = [];
  let s =
    '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0,0L10,5L0,10z" fill="context-stroke"/></marker></defs>';
  for (const [n, d] of Object.entries(PAYS)) {
    const path = d
      .split(';')
      .map(
        (r) =>
          'M' +
          r
            .split(',')
            .map((pt) => {
              const [lo, la] = pt.split(' ').map(Number),
                [x, y] = gxy(la, lo);
              return x.toFixed(1) + ',' + y.toFixed(1);
            })
            .join('L') +
          'Z',
      )
      .join('');
    s += `<path class="pz${n === 'Tchad' ? ' td' : ''}" d="${path}"/>`;
  }
  Object.entries(PAYS_LB[S.ech] || {}).forEach(([n, [la, lo]]) => {
    const [x, y] = gxy(la, lo);
    s += `<text class="pl" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(n)}</text>`;
    const w = n.length * 9 * k;
    obs.push({ x: x - w / 2, y: y - 14 * k, w, h: 18 * k });
  });
  /* Flux : un trait par origine et par transport ; les origines situées dans la ville sont regroupées dans N'Djamena. */
  const vis = flows(),
    gh = ghostFlows(),
    byO = {};
  let inCity = 0,
    miss = 0,
    drawn = 0,
    ghost = 0;
  const missing = [];
  vis.forEach((f) => {
    if (OM[f.o]) return inCity++;
    if (!gpos(f.o)) {
      miss++;
      missing.push(f.o);
      return;
    }
    drawn++;
    const b = (byO[f.o] = byO[f.o] || { m: new Set(), d: new Set(), g: false });
    f.m.forEach((x) => b.m.add(x));
    b.d.add(f.d);
  });
  gh.forEach((f) => {
    if (OM[f.o] || !gpos(f.o)) return;
    ghost++;
    if (!byO[f.o]) byO[f.o] = { m: new Set(), d: new Set(), g: true };
    if (byO[f.o].g) byO[f.o].d.add(f.d);
  });
  const hl = S.orig;
  Object.entries(byO).forEach(([o, b], i) => {
    const [ax, ay] = gpt(o, cx, cy),
      dx = cx - ax,
      dy = cy - ay,
      L = Math.hypot(dx, dy) || 1,
      nx = -dy / L,
      ny = dx / L,
      modes = b.g ? ['Non relevé'] : [...b.m];
    modes.forEach((md, j) => {
      const [col, w, da] = b.g ? GHOST : MD[md] || MD['Non relevé'],
        off = (j - (modes.length - 1) / 2) * 6 * k,
        bul = Math.min(40, L * 0.15) + off,
        qx = (ax + cx) / 2 + nx * bul,
        qy = (ay + cy) / 2 + ny * bul,
        ux = cx - qx,
        uy = cy - qy,
        ul = Math.hypot(ux, uy) || 1,
        ex = cx - (ux / ul) * 9 * k,
        ey = cy - (uy / ul) * 9 * k;
      segs.push({
        g: b.g,
        md,
        html: `<path class="fx${b.g ? ' gh' : hl && hl !== o ? ' dim' : ''}" d="M${ax.toFixed(1)},${ay.toFixed(1)}Q${qx.toFixed(1)},${qy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" stroke="${col}" stroke-width="${w * k}" ${da ? `stroke-dasharray="${da}"` : ''} marker-end="url(#ar)" data-g="${esc(o)}" style="--i:${i}"><title>${esc(o)} → N’Djamena · ${b.d.size} marché${b.d.size > 1 ? 's' : ''} · ${esc(b.g ? 'écarté par le filtre' : md)}</title></path>`,
      });
    });
  });
  segs
    .sort((x, y) => (x.g ? 0 : 1) - (y.g ? 0 : 1) || (x.md === 'Non relevé' ? 0 : 1) - (y.md === 'Non relevé' ? 0 : 1))
    .forEach((g) => (s += g.html));
  /* N'Djamena : le cadre de la carte de la ville, ou un point s'il est trop petit à cette échelle. */
  const [x0, y0] = gxy(Z.box[3], Z.box[0]),
    [x1, y1] = gxy(Z.box[2], Z.box[1]),
    big = x1 - x0 > 24;
  const near = Object.keys(byO).filter((o) => Math.hypot(...gpt(o, cx, cy).map((v, n) => v - [cx, cy][n])) < 26 * k);
  s += `<g class="ndj" data-zoom="ville" tabindex="0" role="button" aria-label="Revenir à l’échelle de N’Djamena">${
    big
      ? `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(y1 - y0).toFixed(1)}"/>`
      : `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${8 * k}"/>`
  }<title>N’Djamena${near.length ? ' et périphérie proche : ' + esc(near.join(', ')) : ''} · touchez pour revenir à la ville</title></g>`;
  obs.push(big ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : { cx, cy, r: 10 * k });
  Object.keys(byO).forEach((o) => {
    const [x, y] = gpt(o, cx, cy);
    s += `<circle class="od" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 * k}"/>`;
    obs.push({ cx: x, cy: y, r: 5 * k });
    if (!near.includes(o)) cl.push({ t: OG[o].pays ? o : `${o} · ${gkm(o)} km`, x, y, o });
  });
  cl.unshift({ t: near.length ? 'N’Djamena et périphérie' : 'N’Djamena', x: cx, y: big ? y0 - 16 * k : cy - 22 * k });
  S.fl = { drawn, miss, ghost, missing, inCity, norig: Object.values(byO).filter((b) => !b.g).length, near };
  return s + chipsPlaced(cl, obs);
}
function gpanel(o) {
  const fl = flows().filter((f) => f.o === o),
    gfl = fl.length ? fl : ghostFlows().filter((f) => f.o === o),
    ms = [...new Set(gfl.map((f) => (M.find((m) => m.id === f.d) || {}).n || f.d))],
    md = [...new Set(gfl.flatMap((f) => f.m))].filter((x) => x !== 'Non relevé'),
    pr = [...new Set(gfl.flatMap((f) => f.p))].map(pn);
  return `<p class="a">Flux d’approvisionnement${fl.length ? '' : ', écartés par le filtre'}</p><h3>${esc(o)} → N’Djamena</h3><dl><dt>Marchés approvisionnés</dt><dd>${ms.map(esc).join(', ')}</dd><dt>Transport</dt><dd>${md.map(esc).join(', ') || 'Non relevé'}</dd><dt>Produits</dt><dd>${pr.map(esc).join(', ')}</dd></dl><p class="src">${gnote(o)}</p>`;
}
function setEch(e) {
  if (!ECH[e] && e !== 'ville') return;
  S.ech = e;
  if (e !== 'ville' && S.vue !== 'flux') {
    S.vue = 'flux';
    $('f-vue').value = 'flux';
    $('phc').hidden = true;
    stop();
  }
  S.fx = 1;
  document.querySelectorAll('#ech [data-ech]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ech === e));
  draw();
  renderList();
  share();
}
function cour() {
  const cx = 500,
    cy = 350,
    F2 = ['var(--ld4)', 'var(--ld7)', 'var(--ld10)', 'var(--ld12)'];
  let s = '';
  for (let i = RG.length - 1; i >= 0; i--) {
    const g = RG[i];
    s += `<circle class="rg${S.rg === i ? ' on' : ''}" data-r="${i}" cx="${cx}" cy="${cy}" r="${g.r}" style="fill:${F2[i]};--i:${i}" tabindex="0" role="button" aria-label="${esc(g.k + ', ' + g.km)}"/>`;
  }
  const k = SC(),
    obs = [{ cx, cy, r: 52 }],
    cl = [];
  let lt = '';
  RG.forEach((g, i) => {
    const pr = i ? RG[i - 1].r : 44,
      y = cy - g.r + (g.r - pr) / 2,
      lh = (16 + 14) * k,
      lw = Math.max(g.km.length * 9, g.k.length * 7.6) * k;
    lt += `<text class="rl" x="${cx}" y="${y - 2}" style="stroke:${F2[i]}">${esc(g.km)}</text><text class="rs" x="${cx}" y="${y + 15 * k}" style="stroke:${F2[i]}">${esc(g.k)}</text>`;
    obs.push({ x: cx - lw / 2, y: y - 2 - 16 * k, w: lw, h: lh + 4 });
  });
  const c0 = M.find((m) => m.id === 'central');
  DIR.forEach(([ri, n, a0]) => {
    const v = OG[n],
      a =
        a0 != null
          ? a0
          : (Math.atan2(-(v.la - c0.la), (v.lo - c0.lo) * Math.cos((c0.la * Math.PI) / 180)) * 180) / Math.PI;
    const g = RG[ri],
      pr = ri ? RG[ri - 1].r : 44,
      rr = ri ? (pr + g.r) / 2 : (pr + g.r) / 2 + 8,
      t = (a * Math.PI) / 180,
      x = cx + rr * Math.cos(t),
      y = cy + rr * Math.sin(t),
      x2 = cx + 48 * Math.cos(t),
      y2 = cy + 48 * Math.sin(t);
    s += `<path class="sp" d="M${x.toFixed(1)},${y.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}"/><circle class="od" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 * k}"/>`;
    cl.push({ t: n, x, y });
  });
  return (
    s +
    lt +
    chipsPlaced(cl, obs) +
    `<circle class="ctr" cx="${cx}" cy="${cy}" r="46"/><text class="ctl" x="${cx}" y="${cy}" style="font-size:14px">N’Djamena</text>`
  );
}
function rpanel(i) {
  const g = RG[i];
  return `<p class="a">Couronne ${i + 1} sur 4 · ${esc(g.km)}</p><h3>${esc(g.k)}</h3><dl><dt>Bassins cités</dt><dd>${esc(g.t)}</dd>${g.m ? `<dt>Transport</dt><dd>${esc(g.m)}</dd>` : ''}<dt>Coût du transport, tous trajets</dt><dd>De 100 à 3 000 FCFA par colis, jusqu’à 1,0 à 1,4 million FCFA pour un camion longue distance, avec 1 à 48 arrêts ou contrôles payants par trajet.</dd></dl><p class="src">Directions indicatives.</p>`;
}
function basePh() {
  const p = PH[S.ph - 1],
    pv = S.ph > 1 ? PH[S.ph - 2].a : [];
  let s = '';
  for (const [k, v] of Object.entries(Z.z)) {
    let f = fill(k),
      nw = '',
      lab = '';
    if (p.a.includes(k)) {
      const old = pv.includes(k);
      f = old ? '#12502B' : '#1F7A44';
      nw = old ? '' : ' nw';
      lab = ' style="fill:#fff"';
    } else if (p.opt.includes(k)) f = 'var(--ld14)';
    s += `<path class="z${nw}" d="${v.d}" style="fill:${f}"/><text class="zl" x="${v.c[0]}" y="${v.c[1]}" text-anchor="middle"${lab}>${esc(k)}</text>`;
  }
  return s;
}
function phMk() {
  let s = '';
  PH[S.ph - 1].mk.forEach((id, i) => {
    const m = M.find((x) => x.id === id);
    if (!m) return;
    const [x, y] = xy(m.la, m.lo);
    s += `<g class="mk" data-id="${m.id}" style="--i:${i}" tabindex="0" role="button" aria-label="${esc(m.n)}"><circle cx="${x}" cy="${y}" r="${15 * SC()}" fill="#141414"/>${m.dep ? `<text x="${x}" y="${y}">D</text>` : ''}</g><text class="ml" x="${x + 22}" y="${y - 16}">${esc(m.n)}</text>`;
  });
  return s;
}
function phpanel() {
  const p = PH[S.ph - 1];
  return `<span class="bdg">Projection du rapport</span><p class="a">Phase ${p.n} sur 3 · ${p.y}</p><h3>${esc(p.t)}</h3><dl><dt>Ce qui s’ajoute</dt><dd>${esc(p.add)}</dd><dt>Arrondissements couverts</dt><dd>${p.a.join(', ')}${p.opt.length ? ' ; en option : ' + p.opt.join(', ') : ''}</dd></dl>
 <div class="pt"><div><strong data-n="${p.u}">${nf(p.u)}</strong><span>usagères directes</span></div><div><strong data-n="${p.mp}">${p.mp}</strong><span>petites entreprises de transformation certifiées</span></div><div><strong data-n="${p.t1}" data-u=" t">${nf(p.t1)} t</strong><span>de pertes évitées par an (${p.v} M FCFA)</span></div><div><strong data-n="${p.e}">${p.e}</strong><span>emplois salariés</span></div></div>
 <p class="src">Cumuls en fin de phase, ${p.s} sites au total. Investissement de la phase : ${p.c} M FCFA, soit ${p.cc} M FCFA en cumul. Chaque site reste soumis aux conditions foncières et au risque d’inondation.</p>`;
}
function fx(svg) {
  S.fx = 0;
}
function setPh(n) {
  S.ph = n;
  document.querySelectorAll('#phc [data-ph]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.ph === n));
  if (S.vue === 'phase') {
    panel(phpanel());
    S.fx = 1;
    draw();
    renderList();
    share();
  }
}
function stop() {
  if (PT) {
    clearInterval(PT);
    PT = null;
    $('play').textContent = 'Lancer';
    $('play').setAttribute('aria-label', 'Lancer la séquence des trois phases');
  }
}
function qs() {
  const p = new URLSearchParams();
  p.set('vue', S.vue);
  [
    ['zone', S.zone],
    ['prod', S.prod],
    ['mode', S.mode],
    ['orig', S.orig],
  ].forEach(([k, v]) => {
    if (v !== '') p.set(k, v);
  });
  if (S.vue === 'phase') p.set('ph', S.ph);
  else if (S.vue === 'cour') p.set('rg', S.rg);
  else p.set('mk', S.sel);
  if (S.list) p.set('v', 'liste');
  if (S.ech !== 'ville') p.set('ech', S.ech);
  return p.toString();
}
function share() {
  if (!READY || !location.hash.startsWith('#carte')) return;
  try {
    history.replaceState(null, '', '#carte?' + qs());
  } catch (e) {}
}
function applyQ(q) {
  const p = new URLSearchParams(q);
  const set = (id, k) => {
    if (p.has(k)) {
      const el = $(id),
        v = p.get(k);
      if ([...el.options].some((o) => o.value === v)) el.value = v;
    }
  };
  set('f-vue', 'vue');
  set('f-zone', 'zone');
  set('f-prod', 'prod');
  set('f-mode', 'mode');
  set('f-orig', 'orig');
  if (p.has('ph')) S.ph = Math.min(3, Math.max(1, parseInt(p.get('ph')) || 1));
  if (p.has('rg')) S.rg = Math.min(3, Math.max(0, parseInt(p.get('rg')) || 0));
  SYNC();
  setPh(S.ph);
  if (S.vue === 'cour') panel(rpanel(S.rg));
  const mk = p.get('mk');
  if (mk && M.some((m) => m.id === mk) && !['cour', 'phase'].includes(S.vue)) selM(mk);
  SETVIEW(p.get('v') === 'liste');
  const e = p.get('ech');
  if (e && ECH[e] && S.vue === 'flux') setEch(e);
  else if (S.ech !== 'ville') setEch('ville');
}
function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1500);
}
const today = () => new Date().toISOString().slice(0, 10);
function rows() {
  const E = 'Enquête AgroSouk, 2-5 déc. 2026';
  if (S.vue === 'flux')
    return [['Origine', 'Destination', 'Transport', 'Produits', 'Source', 'Date']].concat(
      flows().map((f) => [
        f.o,
        (M.find((m) => m.id === f.d) || {}).n || f.d,
        f.m.join(', '),
        f.p.map((i) => pn(i)).join(', '),
        f.s,
        f.date || 'déc. 2026',
      ]),
    );
  if (S.vue === 'hm')
    return [['Latitude du centre', 'Longitude du centre', 'Niveau', 'Source']].concat(
      HM.map(([la, lo, n]) => [la, lo, n >= 10 ? 'Forte' : n >= 5 ? 'Moyenne' : 'Faible', E]),
    );
  if (S.vue === 'contrib')
    return [['Date', 'Type', 'Nom', 'Commune', 'Fonction vérifiée', 'Latitude', 'Longitude', 'Détails']].concat(
      contribs().map((c) => [
        c.date,
        c.type,
        c.nom,
        zoneOf(c.lat, c.lng),
        c.profil,
        c.lat,
        c.lng,
        Object.entries(c.d || {})
          .map(([k, v]) => (LB[k] || k) + ' : ' + (Array.isArray(v) ? v.join(', ') : v))
          .join(' | '),
      ]),
    );
  if (S.vue === 'cour')
    return [['Couronne', 'Distance', 'Bassins cités', 'Transport', 'Source']].concat(
      RG.map((g) => [g.k, g.km, g.t, g.m, 'Rapport final, p. 18-19']),
    );
  if (S.vue === 'phase')
    return [
      [
        'Phase',
        'Années',
        'Ajouts',
        'Arrondissements',
        'Usagères (cumul)',
        'Entreprises certifiées (cumul)',
        'Pertes évitées t/an (cumul)',
        'Emplois salariés (cumul)',
        'Investissement phase M FCFA',
        'Source',
      ],
    ].concat(PH.map((p) => [p.n, p.y, p.add, p.a.join(', '), p.u, p.mp, p.t1, p.e, p.c, 'Rapport final, p. 71-72']));
  const r = [
    [
      'Marché',
      'Commune',
      'Gestion',
      'Droit de place',
      'Équipements',
      'Conservation',
      'Stockage sur place',
      'Latitude',
      'Longitude',
      'Source',
    ],
  ].concat(mks().map((m) => [m.n, m.z, m.ge, m.fe, m.eq, m.co, m.st, m.la, m.lo, E]));
  if (S.vue === 'gestion')
    contribs().forEach((c) =>
      r.push([
        c.nom,
        zoneOf(c.lat, c.lng),
        (c.d || {}).gestion || '',
        '',
        '',
        '',
        '',
        c.lat,
        c.lng,
        'Contribution validée, ' + c.date + (c.profil ? ', ' + c.profil : ''),
      ]),
    );
  return r;
}
function csv() {
  const q = (v) => {
    const s = String(v ?? '');
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const t =
    '﻿' +
    rows()
      .map((r) => r.map(q).join(';'))
      .join('\r\n');
  save(new Blob([t], { type: 'text/csv;charset=utf-8' }), `agrosouk_${S.vue}_${today()}.csv`);
  dmsg('Tableur téléchargé');
}
const VN = {
  gestion: 'Gestion des marchés',
  flux: 'Flux d’approvisionnement',
  cons: 'Conservation et stockage',
  hm: 'Vente hors marché',
  contrib: 'Contributions validées',
  cour: 'Couronnes d’approvisionnement',
  phase: 'Déploiement 2027-2031',
};
async function png() {
  try {
    const svg = $('map'),
      cl = svg.cloneNode(true);
    const P = [
      'fill',
      'fill-opacity',
      'stroke',
      'stroke-width',
      'stroke-dasharray',
      'stroke-opacity',
      'font-family',
      'font-size',
      'font-weight',
      'text-anchor',
      'dominant-baseline',
      'paint-order',
      'stroke-linejoin',
    ];
    const a = [svg, ...svg.querySelectorAll('*')],
      b = [cl, ...cl.querySelectorAll('*')];
    a.forEach((el, i) => {
      const cs = getComputedStyle(el);
      b[i].setAttribute('style', P.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'));
    });
    cl.querySelectorAll('.fp,.fp2,title').forEach((e) => e.remove());
    cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    cl.setAttribute('width', W);
    cl.setAttribute('height', HH);
    cl.removeAttribute('class');
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl));
    await img.decode();
    const c = document.createElement('canvas'),
      k = 2,
      H2 = HH + 118;
    c.width = W * k;
    c.height = H2 * k;
    const x = c.getContext('2d');
    x.scale(k, k);
    x.fillStyle = getComputedStyle(svg.parentElement).backgroundColor || '#f2f2f2';
    x.fillRect(0, 0, W, H2);
    x.drawImage(img, 0, 0, W, HH);
    const ink = getComputedStyle(document.body).color;
    x.fillStyle = '#1F7A44';
    x.fillRect(0, HH, W, 4);
    x.fillStyle = ink;
    x.font = 'bold 24px Arial';
    x.fillText('AgroSouk · ' + VN[S.vue], 16, HH + 38);
    x.font = '15px Arial';
    x.fillText(($('leg').innerText || '').replace(/\s*\n\s*/g, ' · ').slice(0, 150), 16, HH + 66);
    x.fillText(
      $('cnt').textContent + ' · Limites des communes indicatives · image du ' + new Date().toLocaleDateString('fr-FR'),
      16,
      HH + 92,
    );
    c.toBlob((bl) => {
      if (bl) {
        save(bl, `agrosouk_carte_${S.vue}_${today()}.png`);
        dmsg('Image téléchargée');
      } else dmsg('Image impossible sur ce navigateur');
    }, 'image/png');
  } catch (e) {
    dmsg('Image impossible sur ce navigateur');
  }
}
function dmsg(t) {
  $('dl-msg').textContent = t;
  setTimeout(() => {
    if ($('dl-msg').textContent === t) $('dl-msg').textContent = '';
  }, 4000);
}
async function lnk() {
  const u = location.href.split('#')[0] + '#carte?' + qs();
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {
    try {
      await navigator.share({ title: 'AgroSouk · ' + VN[S.vue], url: u });
      return;
    } catch (e) {}
  }
  try {
    await navigator.clipboard.writeText(u);
    dmsg('Lien copié : il ouvre la carte avec ces filtres');
  } catch (e) {
    $('dl-msg').textContent = u;
  }
}
