/* AgroSouk : outils communs (géométrie de la carte, formats, produits). */

const [lon0, lon1, lat0, lat1] = Z.box,
  W = Z.W,
  HH = Z.H;
const xy = (la, lo) => [((lo - lon0) / (lon1 - lon0)) * W, ((lat1 - la) / (lat1 - lat0)) * HH];
const ll = (x, y) => [+(lat1 - (y / HH) * (lat1 - lat0)).toFixed(5), +(lon0 + (x / W) * (lon1 - lon0)).toFixed(5)];
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const inside = (x, y, d) => {
  const pts = d.split('M').filter(Boolean);
  let c = false;
  for (const p of pts) {
    const v = p
      .replace('Z', '')
      .split('L')
      .map((t) => t.split(',').map(Number));
    for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
      const [xi, yi] = v[i],
        [xj, yj] = v[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
  }
  return c;
};
const zoneOf = (la, lo) => {
  const [x, y] = xy(la, lo);
  for (const [k, v] of Object.entries(Z.z)) if (k !== 'Cameroun' && inside(x, y, v.d)) return k;
  return '';
};
const $ = (id) => document.getElementById(id);
const pn = (c) => (PRODS.find((p) => p.c === c) || {}).n || 'Non précisé';
const pc = (x) => {
  const s = String(x ?? '').trim();
  if (PRODS.some((p) => p.c === s)) return s;
  const p = PRODS.find((p) => p.n === s);
  return p ? p.c : 'NP';
};
const optsP = () =>
  PRODS.filter((p) => p.actif && p.c !== 'NP')
    .map((p) => `<option value="${esc(p.c)}">${esc(p.n)}</option>`)
    .join('');
const SC = () => (matchMedia('(max-width:600px)').matches ? 1.8 : 1);
const CK = () => Object.keys(Z.z).filter((k) => k !== 'Cameroun');
const cname = (k) => `${k} arrondissement`;
const nf = (n) => Number(n).toLocaleString('fr-FR');
const num = (s) =>
  Number(
    String(s ?? '')
      .replace(/[\s  .]/g, '')
      .replace(',', '.'),
  );
const med = (a) => {
  const s = [...a].sort((x, y) => x - y),
    n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
};
const km = (a, b, c, d) => {
  const r = Math.PI / 180,
    x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
const fmtd = (d) => (d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1).replace('.', ',') + ' km');
const ncSet = () => {
  try {
    return localStorage.getItem('as-nc') === '1';
  } catch (e) {
    return false;
  }
};

/* Champs calculés des marchés : arrondissement d'après la position (t), arrondissement retenu (z),
   écart entre l'arrondissement déclaré et la position (x). */
M.forEach((m) => {
  m.t = zoneOf(m.la, m.lo);
  m.z = m.a || m.t;
  m.x = m.a && m.t && m.a !== m.t;
});
