// Contrôle des données perso : AUCUNE info du joueur ne sort du PC (dépôt public, versions publiées).
// Bloquant : lancé par « npm run verifier » (donc avant chaque construction de l'app) et par le crochet git pre-push
// (engine\tools\controle-perso.mjs --installer le pose). Code de sortie 1 = au moins une donnée perso trouvée.
//
// La liste de ce qu'on cherche est construite ICI, sur le PC, et n'est jamais écrite dans le dépôt :
//  - persos de l'app (data\bigitools.db) : clé « Nom-Royaume », nom, royaume (sauf mot du jeu, ex. « Rogue »), guilde ;
//  - comptes du jeu (dossiers de WTF\Account) ;
//  - chemins du PC : dossier de l'utilisateur, dossier du projet ;
//  - adresse e-mail de git (sauf l'adresse anonyme de GitHub) ;
//  - data\prive.txt : un mot ou une expression par ligne, ajoutés à la main (prénom, nom, pseudos d'amis…).
//
// Usage : node engine/tools/controle-perso.mjs            fichiers suivis par git + nouveaux fichiers non ignorés
//         node engine/tools/controle-perso.mjs --ref <sha> contenu d'un commit (crochet pre-push)
//         node engine/tools/controle-perso.mjs --dossier <chemin> un dossier hors de git (paquet BigiUI avant une construction) :
//                                                          mêmes règles ; base des persos absente (clone neuf) : avertissement, le reste est cherché
//         node engine/tools/controle-perso.mjs --installer pose le crochet pre-push du dépôt
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DATA = process.env.BIGITOOLS_DATA || path.join(ROOT, "data");
const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8", maxBuffer: 1 << 28 });

if (process.argv.includes("--installer")) {
  const hook = path.join(ROOT, ".git", "hooks", "pre-push");
  fs.writeFileSync(hook, `#!/bin/sh
# Contrôle des données perso avant tout envoi sur GitHub (engine/tools/controle-perso.mjs) : bloque l'envoi s'il trouve quelque chose.
while read local_ref local_sha remote_ref remote_sha; do
  case "$local_sha" in 0000000000000000000000000000000000000000) continue ;; esac
  node "$(git rev-parse --show-toplevel)/engine/tools/controle-perso.mjs" --ref "$local_sha" || exit 1
done
exit 0
`);
  fs.chmodSync(hook, 0o755);
  console.log(`crochet posé : ${hook}`);
  process.exit(0);
}

// ---------------------------------------------------------------- ce qu'on cherche (construit sur ce PC)
const words = new Set(), exact = new Set(); // words : mots entiers ; exact : texte tel quel (chemins, e-mail)
const reasons = new Map();
const addWord = (w, why) => { w = String(w || "").trim(); if (w.length >= 3) { words.add(w); reasons.set(w, why); } };
const addExact = (s, why) => { s = String(s || "").trim(); if (s.length >= 5) { exact.add(s); reasons.set(s, why); } };

// mots du jeu : un royaume qui s'appelle comme une classe ou un mot courant du jeu n'est pas cherché seul
let gameText = "";
try { gameText = fs.readFileSync(path.join(DATA, "game.db")).toString("latin1"); } catch { /* sans base du jeu : tout est cherché */ }
const inGame = (w) => gameText && new RegExp(`(^|[^A-Za-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`).test(gameText);

const dossier = process.argv.includes("--dossier") ? path.resolve(process.argv[process.argv.indexOf("--dossier") + 1] || "") : null;
let persos = 0;
const BASE = path.join(DATA, "bigitools.db"), sansBase = !!dossier && !fs.existsSync(BASE);
try {
  if (sansBase) throw new Error("absente");
  const db = new DatabaseSync(BASE, { readOnly: true });
  for (const r of db.prepare("SELECT key, name, realm, data FROM character").all()) {
    persos++;
    addWord(r.key, "perso");
    addWord(r.name, "nom de perso");
    if (r.realm && !inGame(r.realm)) addWord(r.realm, "royaume");
    try {
      const d = JSON.parse(r.data || "{}");
      for (const g of [d.guild, d.guildName, d.guild?.name]) if (typeof g === "string") addWord(g, "guilde");
    } catch { /* données illisibles */ }
  }
} catch { /* pas de base des persos */ }
const WTF = [process.env.BIGITOOLS_WOW_DIR, "C:/Program Files (x86)/World of Warcraft/_forever_", "/Applications/World of Warcraft/_forever_"].filter(Boolean);
for (const w of WTF) {
  try { for (const a of fs.readdirSync(path.join(w, "WTF", "Account"))) if (a !== "SavedVariables") { addWord(a.split("#")[0], "compte du jeu"); addExact(a, "compte du jeu"); } } catch { /* pas de jeu ici */ }
}
const home = os.homedir(), user = os.userInfo().username;
for (const p of [home, ROOT, path.dirname(ROOT)]) for (const v of [p, p.replace(/\\/g, "/"), p.replace(/\\/g, "\\\\")]) addExact(v, "chemin du PC");
addExact(`Users\\${user}`, "chemin du PC"); addExact(`Users/${user}`, "chemin du PC"); addExact(`Users\\\\${user}`, "chemin du PC");
for (const seg of path.dirname(ROOT).split(/[\\/]/)) if (seg.length >= 8 && !/^(bigitools|Documents|Desktop|Program Files.*|Users)$/i.test(seg)) addWord(seg, "dossier du PC");
for (const scope of ["--global", "--local"]) {
  try { const m = execFileSync("git", ["-C", ROOT, "config", scope, "user.email"], { encoding: "utf8" }).trim(); if (m && !/users\.noreply\.github\.com$/i.test(m)) { addExact(m, "e-mail"); addWord(m.split("@")[0], "e-mail"); } } catch { /* pas réglé */ }
}
try { for (const l of fs.readFileSync(path.join(DATA, "prive.txt"), "utf8").split(/\r?\n/)) if (l.trim() && !l.startsWith("#")) addWord(l.trim(), "data\\prive.txt"); } catch { /* pas de liste à la main */ }

if (sansBase) console.error(`ATTENTION : ${BASE} absente, noms de persos et de guildes NON cherchés dans ${dossier}.`);
else if (!persos) {
  console.error("Contrôle des données perso : aucun perso dans data\\bigitools.db, la liste est incomplète. Contrôle refusé (lance l'app une fois).");
  process.exit(1);
}

// ---------------------------------------------------------------- recherche
const ref = process.argv.includes("--ref") ? process.argv[process.argv.indexOf("--ref") + 1] : null;
const pat = (list) => list.flatMap((w) => ["-e", w]);
function search(list, wordMode) {
  if (!list.length) return [];
  // noms : majuscules comprises, comme en jeu (une étiquette de guide en capitales n'est pas un royaume) ; chemins, e-mail : sans
  // dossier à part : chemins et e-mail cherchés aussi dans les fichiers binaires (métadonnées d'image)
  if (dossier) {
    try { return git("-C", dossier, "grep", "--no-index", "-n", "-F", ...(wordMode ? ["-I", "-w"] : ["-a", "-i"]), ...pat(list), "--", ".").split("\n").filter(Boolean); } catch (e) { if (e.status === 1) return []; throw e; }
  }
  const args = ["grep", "-I", "-n", "-F", ...(wordMode ? ["-w"] : ["-i"]), ...pat(list)];
  if (ref) args.push(ref); else args.push("--untracked");
  args.push("--", ".");
  try { return git(...args).split("\n").filter(Boolean); } catch (e) { if (e.status === 1) return []; throw e; }
}
const hits = [...search([...words], true), ...search([...exact], false)];
const found = [];
for (const h of hits) {
  const term = [...words].find((w) => h.includes(w)) || [...exact].find((w) => h.toLowerCase().includes(w.toLowerCase()));
  // « BigiTools » contient un nom de perso, mais pas en mot entier : git grep -w l'a déjà écarté
  const rest = ref ? h.slice(h.indexOf(":") + 1) : h; // « commit:fichier:ligne:texte » ou « fichier:ligne:texte »
  found.push({ where: rest.split(":").slice(0, 2).join(":"), why: reasons.get(term) || "?" });
}
const n = words.size + exact.size;
if (found.length) {
  console.error(`Contrôle des données perso : ${found.length} ligne(s) avec une donnée perso. Rien ne doit sortir.`);
  for (const f of found.slice(0, 50)) console.error(`  ${f.where}  (${f.why})`);
  process.exit(1);
}
console.log(`Contrôle des données perso : rien trouvé (${n} mots et chemins cherchés, ${sansBase ? "sans la base des persos" : `${persos} perso(s)`}${ref ? `, commit ${ref.slice(0, 7)}` : ""}).`);
