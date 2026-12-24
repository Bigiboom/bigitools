// Écritures et téléchargements sûrs, communs au moteur.
import fs from "node:fs";
import path from "node:path";

const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// Journaux de reprise seulement (lent) : contenu écrit pour de bon avant le renommage. Une coupure de courant pourrait sinon laisser
// un fichier au bon nom, vide ou rempli de zéros.
function force(file) { try { const fd = fs.openSync(file, "r+"); try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); } } catch { /* disque qui ne sait pas le faire */ } }
// écrit à côté puis renomme : jamais de fichier tronqué après une coupure. Renommage refusé un instant (antivirus) : quelques essais.
export function saveFile(file, data, { journal = false } = {}) {
  const tmp = `${file}.${process.pid}.tmp`;
  try { fs.writeFileSync(tmp, data); if (journal) force(tmp); } catch (e) { fs.rmSync(tmp, { force: true }); throw e; }
  for (let i = 0; ; i++) {
    try { fs.renameSync(tmp, file); return; }
    catch {
      if (i < 5) { nap(40); continue; }
      try { fs.writeFileSync(file, data); if (journal) force(file); } finally { fs.rmSync(tmp, { force: true }); }
      return;
    }
  }
}
// nom de fichier d'un personnage, sans perte : « Aléa-X » et « Alèa-X » ont chacun le leur. Lettres simples : nom inchangé.
export const cleFichier = (key) => encodeURIComponent(String(key)).replace(/[*'()!.~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
// ancien nom : toute lettre accentuée devenait « _ »
export const ancienneCle = (key) => String(key).replace(/[^\w-]+/g, "_");
// un fichier vide (disque plein, coupure) compte comme absent
export const hasFile = (file) => { try { return fs.statSync(file).size > 0; } catch { return false; } };
// un serveur qui accepte sans répondre ne bloque pas l'appelant (délai corps compris)
export const fetchT = (url, opts = {}, ms = 15000) => fetch(url, { ...opts, signal: AbortSignal.timeout(ms) });

// Copie d'un dossier entier, ou d'un fichier. fs.cpSync arrête Node 24.13 d'un coup, sans erreur, dès qu'un chemin contient un accent.
export function copieDossier(src, dst) {
  if (!fs.statSync(src).isDirectory()) return fs.copyFileSync(src, dst);
  fs.mkdirSync(dst, { recursive: true });
  for (const n of fs.readdirSync(src)) copieDossier(path.join(src, n), path.join(dst, n));
}
