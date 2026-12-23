/* AgroSouk : contrôle de syntaxe des scripts en ligne de la page unique (sans les exécuter).
   Vérifie aussi que le bloc de données JSON (data-agro) est valide. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const page = new URL('../site/index.html', import.meta.url);
const html = fs.readFileSync(page, 'utf8');
const blocs = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agrosouk-'));
let erreurs = 0;
let scripts = 0;
let donnees = 0;

for (const [, attrs, code] of blocs) {
  if (/type="application\/json"/.test(attrs)) {
    donnees++;
    try {
      JSON.parse(code);
    } catch (e) {
      erreurs++;
      console.error(`données JSON : ${e.message}`);
    }
    continue;
  }
  scripts++;
  const fichier = path.join(tmp, `script-${scripts}.js`);
  fs.writeFileSync(fichier, code);
  try {
    execFileSync(process.execPath, ['--check', fichier], { stdio: 'pipe' });
  } catch (e) {
    erreurs++;
    console.error(`script ${scripts} : ${e.stderr}`);
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(
  erreurs ? `${erreurs} erreur(s).` : `Syntaxe correcte (${scripts} script(s), ${donnees} bloc(s) de données).`,
);
process.exit(erreurs ? 1 : 0);
