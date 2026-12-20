/* AgroSouk : contrôle de syntaxe des scripts du site (sans les exécuter). */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const dossier = new URL('../site/js/', import.meta.url);
let erreurs = 0;
for (const f of fs.readdirSync(dossier).filter((f) => f.endsWith('.js'))) {
  try {
    execFileSync(process.execPath, ['--check', new URL(f, dossier).pathname], { stdio: 'pipe' });
  } catch (e) {
    erreurs++;
    console.error(`${f} : ${e.stderr}`);
  }
}
console.log(erreurs ? `${erreurs} script(s) en erreur.` : 'Syntaxe des scripts correcte.');
process.exit(erreurs ? 1 : 0);
