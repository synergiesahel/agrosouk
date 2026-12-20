/* AgroSouk : formulaire « Contribuer » (champs, placement sur la carte, contrôles, envoi). */

const opts = (a) => a.map((o) => `<option>${esc(o)}</option>`).join('');
const T = {
  marche:
    () => `<div class="two"><div><label for="d-nom">Nom du marché</label><input id="d-nom" required maxlength="80"></div><div><label for="d-quartier">Quartier</label><input id="d-quartier" maxlength="60"></div></div>
  <div class="two"><div><label for="d-gestion">Gestion</label><select id="d-gestion"><option value="">Ne sait pas</option>${opts(['Mairie centrale', 'Commune d’arrondissement', 'Comité ou association', 'Privé', 'Aucune'])}</select></div><div><label for="d-droit">Droit de place (FCFA par jour)</label><input id="d-droit" inputmode="numeric" maxlength="6"></div></div>
  <fieldset class="fs0"><legend>Équipements présents</legend><div class="chk">${['Hangar', 'Eau', 'Latrines', 'Magasin de stockage', 'Chambre froide', 'Gardiennage', 'Ramassage des ordures'].map((e) => `<label><input type="checkbox" name="equip" value="${e}">${e}</label>`).join('')}</div></fieldset>
  <div><label for="d-jours">Jours et horaires</label><input id="d-jours" maxlength="80"></div>`,
  hors: () => `<div class="two"><div><label for="d-nom">Lieu (repère)</label><input id="d-nom" required maxlength="80"></div><div><label for="d-quartier">Quartier</label><input id="d-quartier" maxlength="60"></div></div>
  <div><label for="d-produit">Produits vendus</label><select id="d-produit">${optsP()}</select></div><div><label for="d-description">Description</label><input id="d-description" maxlength="120"></div>`,
  flux: () => `<div class="two"><div><label for="d-origine">Origine</label><input id="d-origine" required maxlength="60" list="dl-orig"></div><div><label for="d-dest">Destination</label><select id="d-dest">${M.map((m) => `<option value="${m.id}">${esc(m.n)}</option>`).join('')}</select></div></div>
  <div class="two"><div><label for="d-mode">Transport</label><select id="d-mode">${opts(['Camion', 'Pick-up', 'Taxi', 'Tricycle', 'Moto', 'Pousse-pousse', 'Charrette', 'Autre'])}</select></div><div><label for="d-produit">Produits</label><select id="d-produit">${optsP()}</select></div></div>
  <datalist id="dl-orig">${[...new Set(F.map((f) => f.o))].map((o) => `<option value="${esc(o)}">`).join('')}</datalist>`,
  maj: () => `<div class="two"><div><label for="d-marche">Marché</label><select id="d-marche">${M.filter((m) => !m.dep)
    .map((m) => `<option value="${m.id}">${esc(m.n)}</option>`)
    .join(
      '',
    )}</select></div><div><label for="d-champ">Ce qui change</label><select id="d-champ">${opts(['Gestion', 'Droit de place', 'Équipements', 'Conservation', 'Horaires', 'Approvisionnement', 'Autre'])}</select></div></div>
  <div><label for="d-info">Information exacte</label><input id="d-info" required maxlength="200"></div>`,
  prix: () => `<div class="proto"><b>Comment relever un prix</b><ol><li>Un même produit, de la qualité la moins chère.</li><li>L’unité locale (tas, koro, sac…) et, si possible, son poids.</li><li>Trois ou quatre prix, chez des vendeuses différentes.</li><li>L’heure du relevé.</li></ol></div>
  <div class="two"><div><label for="d-marche">Marché</label><select id="d-marche">${M.filter((m) => !m.dep)
    .map((m) => `<option value="${m.id}">${esc(m.n)}</option>`)
    .join(
      '',
    )}</select></div><div><label for="d-produit_nom">Produit</label><input id="d-produit_nom" required maxlength="40" placeholder="Tomate"></div></div>
  <div class="two"><div><label for="d-unite">Unité</label><select id="d-unite">${opts(UNITS)}</select></div><div><label for="d-poids">Poids de l’unité, si connu</label><input id="d-poids" maxlength="20" placeholder="1,5 kg"></div></div>
  <div><label for="p-1">Prix relevés (FCFA), un par vendeuse</label><div class="p4"><input id="p-1" required inputmode="numeric" maxlength="7" aria-label="Prix chez la vendeuse 1"><input id="p-2" inputmode="numeric" maxlength="7" aria-label="Prix chez la vendeuse 2"><input id="p-3" inputmode="numeric" maxlength="7" aria-label="Prix chez la vendeuse 3"><input id="p-4" inputmode="numeric" maxlength="7" aria-label="Prix chez la vendeuse 4"></div></div>
  <div><label for="d-heure">Heure du relevé</label><input id="d-heure" type="time"></div>`,
};
function fields() {
  const t = $('c-type').value;
  $('c-fields').innerHTML = T[t]();
  $('c-pickt').textContent =
    t === 'prix' || t === 'maj'
      ? 'Le lieu est celui du marché choisi'
      : t === 'flux'
        ? 'Touchez la carte au point d’arrivée, si différent du marché'
        : 'Touchez la carte pour placer le lieu';
  drawPick();
  const hr = $('d-heure');
  if (hr) {
    const n = new Date();
    hr.value = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }
  control();
}
function drawPick() {
  const svg = $('pmap');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`);
  let s = base('');
  M.forEach((m) => {
    const [x, y] = xy(m.la, m.lo);
    s += `<circle cx="${x}" cy="${y}" r="8" fill="#141414"/>`;
  });
  if (pos) {
    const [x, y] = xy(pos[0], pos[1]);
    s += `<circle cx="${x}" cy="${y}" r="16" fill="#1F7A44" stroke="#fff" stroke-width="4"/>`;
  }
  svg.innerHTML = s;
}
$('pmap').addEventListener('click', (e) => {
  const svg = $('pmap');
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  pos = ll(p.x, p.y);
  const z = zoneOf(pos[0], pos[1]);
  $('c-pos').textContent = `Lieu placé : ${pos[0]}, ${pos[1]}${z ? ' · commune du ' + z : ''}`;
  drawPick();
  meth = 'carte';
  control();
});
$('c-type').addEventListener('change', fields);
$('cf').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('c-msg');
  const t = $('c-type').value;
  if ($('c-hp').value) return;
  const d = {};
  $('c-fields')
    .querySelectorAll('input[id^=d-],select[id^=d-]')
    .forEach((el) => {
      d[el.id.slice(2)] = el.value.trim();
    });
  const eq = [...$('c-fields').querySelectorAll('input[name=equip]:checked')].map((x) => x.value);
  if (eq.length) d.equip = eq;
  if (t === 'prix') {
    const pv = prices();
    if (pv.some((v) => !(v > 0))) {
      msg.className = 'msg err';
      msg.textContent = 'Les prix doivent être des nombres, en FCFA.';
      return;
    }
    if (pv.length) {
      d.prix = String(med(pv));
      d.prix_releves = pv.join(' ; ');
      d.nb_prix = String(pv.length);
    }
  }
  let lat = pos && pos[0],
    lng = pos && pos[1];
  if (t === 'prix' || t === 'maj' || (t === 'flux' && !pos)) {
    const m = M.find((x) => x.id === (d.marche || d.dest));
    lat = m.la;
    lng = m.lo;
  }
  const miss =
    !$('c-profil').value ||
    [...$('c-fields').querySelectorAll('[required]')].some((el) => !el.value.trim()) ||
    lat == null;
  if (miss) {
    msg.className = 'msg err';
    msg.textContent = lat == null ? 'Placez le lieu sur la carte.' : 'Complétez les champs obligatoires.';
    return;
  }
  const nm = $('c-nom').value.trim(),
    tl = $('c-tel').value.trim();
  if ((nm || tl) && !$('c-ok').checked) {
    msg.className = 'msg err';
    msg.textContent =
      'Cochez la case d’accord pour envoyer votre nom ou votre téléphone, ou laissez ces deux champs vides.';
    return;
  }
  const rec = {
    type: t,
    nom:
      d.nom ||
      d.produit_nom ||
      (t === 'maj' ? (M.find((m) => m.id === d.marche) || {}).n : '') ||
      (d.origine ? d.origine + ' → ' + (M.find((m) => m.id === d.dest) || {}).n : ''),
    lat,
    lng,
    profil: $('c-profil').value,
    d,
    remarque: $('c-com').value.trim(),
    contact: [nm, tl].filter(Boolean).join(' · '),
    consentement: nm || tl ? 1 : 0,
    commune: zoneOf(lat, lng),
    controle: control(),
    piege: $('c-hp').value,
  };
  msg.className = 'msg';
  msg.textContent = 'Envoi…';
  const done = () => {
    $('cf').reset();
    pos = null;
    gps = null;
    meth = '';
    fields();
    $('c-pos').textContent = 'Aucun lieu placé.';
  };
  const res = await sendRec(rec);
  if (res.ok) {
    msg.className = 'msg ok';
    msg.textContent = `Merci. Fiche ${res.id} reçue : elle est en attente de validation et apparaîtra sur la carte après vérification.`;
    done();
  } else if (res.net) {
    qSet(qGet().concat([rec]));
    msg.className = 'msg ok';
    msg.textContent =
      'Pas de réseau pour le moment. La fiche est gardée sur ce téléphone et partira dès que la connexion reviendra.';
    done();
  } else {
    msg.className = 'msg err';
    msg.textContent = `La fiche n’a pas été enregistrée : ${res.raison}. Vérifiez les champs et réessayez.`;
  }
});
function prices() {
  return [1, 2, 3, 4]
    .map((i) => $('p-' + i))
    .filter((el) => el && el.value.trim())
    .map((el) => num(el.value));
}
function control() {
  const t = $('c-type').value,
    out = [];
  let warn = '';
  const mkid = t === 'flux' ? ($('d-dest') || {}).value : ($('d-marche') || {}).value,
    m = M.find((x) => x.id === mkid);
  out.push(
    t === 'prix' || t === 'maj'
      ? 'lieu du marché choisi'
      : meth === 'telephone'
        ? `lieu donné par le téléphone (précision ${gps ? gps.acc : '?'} m)`
        : pos
          ? 'lieu placé sur la carte'
          : t === 'flux'
            ? 'lieu du marché de destination'
            : '',
  );
  if ((t === 'prix' || t === 'maj') && m && gps) {
    const d = km(gps.la, gps.lo, m.la, m.lo);
    out.push(`téléphone à ${fmtd(d)} du marché`);
    if (d > 1) {
      out.push('ALERTE distance au marché');
      warn = `Votre téléphone est à ${fmtd(d)} de ${m.n}. Si vous n’êtes pas sur place, dites-le dans la remarque.`;
    }
  }
  if (t === 'flux' && m && pos) {
    const d = km(pos[0], pos[1], m.la, m.lo);
    if (d > 1) {
      out.push(`ALERTE point d’arrivée à ${fmtd(d)} du marché`);
      warn = `Le point placé est à ${fmtd(d)} de ${m.n}. Vérifiez le point d’arrivée.`;
    }
  }
  if (t === 'marche' && pos) {
    const n = M.filter((x) => !x.dep)
      .map((x) => [x, km(pos[0], pos[1], x.la, x.lo)])
      .sort((a, b) => a[1] - b[1])[0];
    if (n && n[1] < 0.3) {
      out.push(`ALERTE à ${fmtd(n[1])} de ${n[0].n}`);
      warn = `Ce lieu est à ${fmtd(n[1])} de ${n[0].n}, déjà sur la carte. S’il s’agit du même marché, choisissez plutôt « Une correction ».`;
    }
  }
  if ((t === 'marche' || t === 'hors') && meth === 'telephone' && pos && !zoneOf(pos[0], pos[1])) {
    out.push('ALERTE hors du tracé de la ville');
    if (!warn) warn = 'Votre position est en dehors du tracé de N’Djamena. Vérifiez le lieu sur la carte.';
  }
  if (t === 'prix') {
    const nb = prices().length;
    if (nb && nb < 3) {
      out.push(`ALERTE ${nb} prix seulement`);
      if (!warn)
        warn = `Le protocole demande trois ou quatre prix ; vous en avez saisi ${nb}. La fiche peut partir quand même.`;
    }
  }
  const c = $('c-ctl');
  c.className = 'ctl' + (warn ? ' w' : '');
  c.textContent = warn;
  return out.filter(Boolean).join(' ; ');
}
function useGps() {
  const c = $('c-ctl');
  if (!navigator.geolocation) {
    c.className = 'ctl w';
    c.textContent = 'Ce navigateur ne donne pas la position. Placez le lieu à la main sur la carte.';
    return;
  }
  c.className = 'ctl';
  c.textContent = 'Recherche de la position…';
  navigator.geolocation.getCurrentPosition(
    (p) => {
      const la = +p.coords.latitude.toFixed(5),
        lo = +p.coords.longitude.toFixed(5);
      gps = { la, lo, acc: Math.round(p.coords.accuracy) };
      const t = $('c-type').value;
      if (t === 'marche' || t === 'hors' || t === 'flux') {
        pos = [la, lo];
        meth = 'telephone';
        const z = zoneOf(la, lo);
        $('c-pos').textContent =
          `Lieu donné par le téléphone : ${la}, ${lo}${z ? ' · commune du ' + z : ''} (précision ${gps.acc} m)`;
        drawPick();
      }
      control();
      if (!c.textContent) {
        c.className = 'ctl';
        c.textContent =
          t === 'prix' || t === 'maj'
            ? 'Position vérifiée : vous êtes près du marché choisi.'
            : 'Lieu placé avec la position du téléphone.';
      }
    },
    () => {
      c.className = 'ctl w';
      c.textContent = 'Position non obtenue. Placez le lieu à la main sur la carte.';
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
  );
}
