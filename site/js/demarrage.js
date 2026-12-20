/* AgroSouk : mise en route de la page. Chargé en dernier. */

function initAffichage() {
  $('bars').innerHTML = barsHtml();
  $('ftog').addEventListener('click', () => {
    const o = $('bar1').classList.toggle('open');
    $('ftog').setAttribute('aria-expanded', o);
  });
  $('c-rep').addEventListener('change', (e) => {
    const m = M.find((x) => x.id === e.target.value);
    if (!m) return;
    pos = [m.la, m.lo];
    meth = 'repere';
    $('c-pos').textContent = `Lieu placé au marché ${m.n}. Touchez la carte pour préciser.`;
    drawPick();
    control();
  });
  $('c-duree').textContent = DUREE_CONTACT;
  $('c-eff').textContent = CONTACT_EFFACEMENT
    ? `Pour les faire effacer plus tôt : ${CONTACT_EFFACEMENT}.`
    : 'Pour les faire effacer plus tôt, envoyez une fiche « Une correction » avec la remarque « effacer mes coordonnées » et le même nom ou numéro.';
  if (!CAN) {
    $('cf').hidden = true;
    document.querySelector('#contribuer .how').hidden = true;
    $('c-off').hidden = false;
    document.querySelectorAll('a[href="#contribuer"]').forEach((a) => (a.hidden = true));
    const ct = document.querySelector('.cont');
    if (ct) ct.hidden = true;
  }
  lastSC = SC();
  addEventListener('resize', () => {
    const s = SC();
    if (s !== lastSC) {
      lastSC = s;
      draw();
    }
  });
  $('cle-f').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      sessionStorage.setItem('as-cle', $('cle').value.trim());
    } catch (err) {}
    $('cle').value = '';
    audience();
  });
  cindex();
}
function initCommandes() {
  $('cmp-tg').innerHTML = Object.entries(IND)
    .map(
      ([k, I]) =>
        `<button type="button" data-k="${k}" aria-pressed="false"${I.a ? ` aria-label="${esc(I.a)}"` : ''}>${esc(I.l)}</button>`,
    )
    .join('');
  $('cmp-tg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (b) cmp(b.dataset.k);
  });
  cmp(S.ind);
  document.querySelectorAll('#phc [data-ph]').forEach((b) =>
    b.addEventListener('click', () => {
      stop();
      setPh(+b.dataset.ph);
    }),
  );
  $('play').addEventListener('click', () => {
    if (PT) {
      stop();
      return;
    }
    setPh(1);
    $('play').textContent = 'Arrêter';
    $('play').setAttribute('aria-label', 'Arrêter la séquence des phases');
    PT = setInterval(() => {
      if (S.ph >= 3) {
        stop();
        return;
      }
      setPh(S.ph + 1);
    }, 2600);
  });
  $('dl-csv').addEventListener('click', csv);
  $('dl-png').addEventListener('click', png);
  $('dl-lnk').addEventListener('click', lnk);
  $('c-gps').addEventListener('click', useGps);
  $('cf').addEventListener('input', () => control());
  $('cf').addEventListener('change', () => control());
  try {
    $('nc').checked = ncSet();
  } catch (e) {}
  $('nc').addEventListener('change', (e) => {
    try {
      e.target.checked ? localStorage.setItem('as-nc', '1') : localStorage.removeItem('as-nc');
    } catch (err) {}
  });
  if (/^[a-z0-9-]+$/.test(GC)) {
    window.goatcounter = { no_onload: true };
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${GC}.goatcounter.com/count`;
    s.onload = () => {
      if (gcq && !ncSet() && window.goatcounter.count)
        window.goatcounter.count({ path: '/' + gcq, title: document.title });
    };
    document.head.appendChild(s);
  }
  reveal(document);
}
initCarte();
fields();
route();
load();
addEventListener('hashchange', () => route());
