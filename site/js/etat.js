/* AgroSouk : état de la page partagé entre les fichiers. */

let C = [];
const S = {
  vue: 'gestion',
  zone: '',
  prod: '',
  mode: '',
  orig: '',
  sel: 'central',
  list: false,
  lay: {},
  ph: 1,
  rg: 0,
  fx: 1,
  ind: 'usag',
  ech: 'ville',
};
let pos = null;
let ROUTED = false,
  lastSC = 0;
let SYNC = () => {},
  SETVIEW = () => {},
  READY = false,
  PT = null,
  gps = null,
  meth = '',
  lastT = '',
  gcq = '';
const real = M.filter((m) => !m.dep);
/* Le formulaire s'affiche dès que le service est relié. */
const CAN = !!API;
