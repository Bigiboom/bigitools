// Environnement de test isolé : un dossier de données temporaire, jamais celui du joueur.
// - game.db (connaissance du jeu, lecture seule) et les dossiers de données fixes sont repris par lien depuis data\
// - bigitools.db est neuve et ne contient que les persos des fixtures (instantanés de vrais persos)
// - guides-progress, live.json, réglages : vides
// À importer AVANT tout module du moteur (paths.js lit BIGITOOLS_DATA au chargement).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const REAL = path.resolve(here, "..", "..", "data");
// données du joueur ou de la session en direct : jamais reprises
const SKIP = new Set(["bigitools.db", "bigitools.db-shm", "bigitools.db-wal", "guides-progress", "live.json", "live-geo.json", "updates.json", "screens", "shown-char.json", "sessions"]);

// Ménage sûr d'un dossier de test : les jonctions (vers les vraies données) sont retirées sans être suivies, puis le reste est
// supprimé seulement s'il n'en reste aucune. (18/12/2026 : des dossiers abandonnés par des tests plantés ont rempli le disque.)
export function purge(T) {
  const walk = (dir) => { for (const e of fs.readdirSync(dir)) { const p = path.join(dir, e); let st; try { st = fs.lstatSync(p); } catch { continue; } if (st.isSymbolicLink()) fs.unlinkSync(p); else if (st.isDirectory()) walk(p); } };
  const hasLink = (dir) => fs.readdirSync(dir).some((e) => { const p = path.join(dir, e); const st = fs.lstatSync(p); return st.isSymbolicLink() || (st.isDirectory() && hasLink(p)); });
  try { walk(T); if (!hasLink(T)) fs.rmSync(T, { recursive: true, force: true }); return true; } catch { return false; }
}
// dossiers de test abandonnés depuis plus de 10 minutes (test planté, arrêté) : supprimés au lancement suivant
for (const d of fs.readdirSync(os.tmpdir())) {
  if (!/^bigitools-(test|mutants)-/.test(d)) continue;
  const p = path.join(os.tmpdir(), d);
  try { if (Date.now() - fs.statSync(p).mtimeMs > 10 * 60e3) purge(p); } catch { /* déjà parti */ }
}

export const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-test-"));
process.on("exit", () => purge(TMP)); // même si le test plante
for (const name of fs.readdirSync(REAL)) {
  if (SKIP.has(name)) continue;
  const src = path.join(REAL, name), dst = path.join(TMP, name);
  const st = fs.statSync(src);
  if (st.isDirectory()) fs.symlinkSync(src, dst, "junction");
  // gros fichiers (game.db, 36 Mo) : lien physique, aucune copie (le moteur ne les ouvre qu'en lecture ; une reconstruction remplace
  // le fichier par renommage, donc le lien, jamais l'original). Sans ça, des centaines de processus de contrôle remplissaient le disque.
  else if (st.size > 1e6) { try { fs.linkSync(src, dst); } catch { fs.copyFileSync(src, dst); } }
  else fs.copyFileSync(src, dst);
}
process.env.BIGITOOLS_DATA = TMP;
process.env.BIGITOOLS_SHOWN = path.join(TMP, "shown-char.json");

// persos des fixtures -> bigitools.db neuve
export async function loadChars(file = "persos-2026-12-18.json", edit = {}) {
  const { openPlayerDB } = await import("../src/db.js");
  const db = openPlayerDB();
  const all = JSON.parse(fs.readFileSync(path.join(here, "fixtures", file), "utf8"));
  const ins = db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)");
  for (const [k, r] of Object.entries(all)) {
    const d = edit[k] ? edit[k](structuredClone(r.data)) : r.data;
    ins.run(k, r.name, r.realm, r.class, r.race, r.faction, r.level, r.updated, JSON.stringify(d));
  }
  db.close();
}

// perso affiché dans l'app (ce que l'app écrit à chaque changement de perso)
export const showChar = (key) => fs.writeFileSync(process.env.BIGITOOLS_SHOWN, JSON.stringify({ key, t: Date.now() }));

// Nettoyage prudent : les jonctions pointent vers les vraies données. Jamais de suppression récursive sur elles :
// on retire le lien seul, les fichiers un par un, puis les vrais dossiers créés pendant le test.
export async function cleanup() {
  try { const K = await import("../src/knowledge.js"); const { P, G } = K.dbs(); P.close(); G.close(); } catch { /* déjà fermées */ }
  for (const name of fs.readdirSync(TMP)) {
    const p = path.join(TMP, name), st = fs.lstatSync(p);
    if (st.isSymbolicLink()) fs.unlinkSync(p);
    else if (st.isFile()) { try { fs.unlinkSync(p); } catch { /* encore ouvert : reste dans le dossier temporaire */ } }
    // dossier créé pendant le test (progression, journal de session…) : un vrai dossier, pas une jonction (vérifié par lstat ci-dessus)
    else if (st.isDirectory() && fs.realpathSync(p).startsWith(fs.realpathSync(TMP))) fs.rmSync(p, { recursive: true, force: true });
  }
  try { fs.rmdirSync(TMP); } catch { /* reste : sans danger, dans le dossier temporaire */ }
}
