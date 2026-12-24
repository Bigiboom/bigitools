// Écritures et téléchargements sûrs, communs au moteur.
import fs from "node:fs";
import path from "node:path";

const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// Journaux de reprise seulement (lent) : contenu écrit pour de bon avant le renommage. Une coupure de courant pourrait sinon laisser
// un fichier au bon nom, vide ou rempli de zéros.
function force(file) { try { const fd = fs.openSync(file, "r+"); try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); } } catch { /* disque qui ne sait pas le faire */ } }
// Renommage refusé un instant (antivirus, fichier lu par un autre programme) : une dizaine d'essais, puis l'erreur.
export function renomme(de, vers) {
  for (let i = 0; ; i++) try { return fs.renameSync(de, vers); } catch (e) { if (i >= 10 || !/^(EPERM|EACCES|EBUSY)$/.test(e.code)) throw e; nap(40); }
}
// écrit à côté puis renomme : jamais de fichier tronqué, même disque plein. Fichier tenu par un autre programme : l'original reste et l'erreur est rendue.
export function saveFile(file, data, { journal = false } = {}) {
  const tmp = `${file}.${process.pid}.tmp`;
  try { fs.writeFileSync(tmp, data); if (journal) force(tmp); renomme(tmp, file); }
  catch (e) { try { fs.rmSync(tmp, { force: true }); } catch { /* fichier provisoire occupé */ } throw e; }
}
// copie d'un fichier par-dessus un autre, sans jamais laisser une copie coupée
export const copieFichier = (de, vers) => saveFile(vers, fs.readFileSync(de));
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
