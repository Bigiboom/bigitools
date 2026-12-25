// Prépare BigiUI pour l'installeur : app\paquet-bigiui, embarqué par electron-builder dans payload\bigiui.
// La version livrée est écrite à un seul endroit, app\bigiui.json : dépôt public, commit complet, numéro de version. Un clone neuf
// suffit donc, sous Windows comme sur Mac. Appelé avant chaque construction (beforePack) : au moindre défaut, elle s'arrête.
//   node app/outils/paquet-bigiui.mjs     à la main
//   BIGITOOLS_BIGIUI=<dossier du dépôt>   développement : dernière version validée du dépôt local, à la place de app\bigiui.json
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTROLE = path.join(APP, "..", "engine", "tools", "controle-perso.mjs");
const git = (dir, ...a) => execFileSync("git", ["-c", "core.autocrlf=false", "-C", dir, ...a], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }).trim();

function fichiers(dir, rel = "", l = []) {
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) fichiers(dir, r, l); else if (e.isFile()) l.push(r); else throw new Error(`BigiUI : ${r} n'est pas un fichier ordinaire.`);
  }
  return l;
}
export function empreinte(dir) {
  const h = createHash("sha256");
  for (const f of fichiers(dir)) h.update(`${f}\0`).update(createHash("sha256").update(fs.readFileSync(path.join(dir, f))).digest());
  return h.digest("hex");
}
// base : dossier qui contient BIGILUA et ses addons de données (relief, encyclopédie). « relief » : ceux qui doivent s'y trouver.
const reliefs = (base) => fs.readdirSync(base).filter((n) => /^BIGILUA_(?:Relief_\w+|Encyclopedie)$/.test(n)).sort();
const empreintes = (base) => ["BIGILUA", ...reliefs(base)].map((n) => `${n}:${empreinte(path.join(base, n))}`).join(" ");
function verifieTout(base, version, relief) {
  const absents = relief.filter((n) => !fs.existsSync(path.join(base, n)));
  if (absents.length) throw new Error(`BigiUI : relief absent : ${absents.join(", ")}`);
  for (const n of reliefs(base)) verifie(path.join(base, n), null, n);
  return verifie(path.join(base, "BIGILUA"), version);
}
function verifie(dir, version, nom = "BIGILUA") {
  let toc;
  try { toc = fs.readFileSync(path.join(dir, `${nom}.toc`), "utf8"); } catch { throw new Error(`BigiUI : ${nom}.toc absent.`); }
  const v = /^## Version:\s*(\S+)/m.exec(toc)?.[1];
  if (!v || (version && v !== version)) throw new Error(`BigiUI : version ${v || "absente"}, attendue ${version || "un numéro"} (app\\bigiui.json).`);
  const manque = toc.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !fs.existsSync(path.join(dir, l.replace(/\\/g, "/"))));
  if (manque.length) throw new Error(`BigiUI incomplet : ${manque.join(", ")}`);
  if (nom === "BIGILUA" && !fs.existsSync(path.join(dir, "LICENSE"))) throw new Error("BigiUI : LICENSE absent.");
  const intrus = fichiers(dir).filter((f) => /\.(exe|dll|bat|cmd|ps1|vbs|js|sh|zip|db|log)$/i.test(f));
  if (intrus.length) throw new Error(`BigiUI : fichiers inattendus dans un addon : ${intrus.slice(0, 5).join(", ")}`);
  return v;
}
function controlePerso(dir, log) {
  const r = spawnSync(process.execPath, ["--no-warnings", CONTROLE, "--dossier", dir], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } });
  if (r.status !== 0) throw new Error(`BigiUI : construction arrêtée.\n${r.stderr || r.error?.message || ""}`);
  if (r.stderr.trim()) log(r.stderr.trim()); // base des persos absente : dit à chaque construction
}

export function prepare({ app = APP, local = process.env.BIGITOOLS_BIGIUI, log = console.log } = {}) {
  const dst = path.join(app, "paquet-bigiui"), source = path.join(dst, "source.json"), fixe = JSON.parse(fs.readFileSync(path.join(app, "bigiui.json"), "utf8"));
  if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(fixe.depot) || !/^[0-9a-f]{40}$/.test(fixe.commit) || !fixe.version) throw new Error("app\\bigiui.json : dépôt GitHub, commit complet (40 caractères) et version attendus."); // une étiquette peut changer de commit
  // déjà prêt et intact (constructions pour plusieurs machines) : revérifié, pas retéléchargé
  if (!local) try {
    const s = JSON.parse(fs.readFileSync(source, "utf8"));
    if (!s.local && s.commit === fixe.commit && s.empreinte === empreintes(dst)) { verifieTout(dst, fixe.version, fixe.relief || []); controlePerso(dst, log); log(`BigiUI ${s.version} déjà prêt (${s.commit.slice(0, 7)})`); return s; }
  } catch (e) { if (/construction arrêtée/.test(e.message)) throw e; /* absent, incomplet ou modifié : refait */ }
  fs.rmSync(dst, { recursive: true, force: true }); // un échec ne laisse jamais un ancien paquet derrière lui
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bigiui-paquet-"));
  try {
    let depot = tmp, commit = fixe.commit;
    if (local) {
      depot = path.resolve(local);
      const modifs = git(depot, "status", "--porcelain", "--", "addon");
      if (modifs) throw new Error(`BigiUI : modifications non validées dans ${depot} :\n${modifs}`);
      commit = git(depot, "rev-parse", "HEAD");
    } else {
      git(tmp, "init", "-q");
      try { git(tmp, "fetch", "-q", "--depth", "1", fixe.depot, commit); } catch (e) { throw new Error(`BigiUI : commit ${commit} introuvable sur ${fixe.depot} (non envoyé, ou pas de réseau).\n${e.stderr || ""}`); }
      if (git(tmp, "rev-parse", "FETCH_HEAD") !== commit) throw new Error("BigiUI : le dépôt n'a pas rendu le commit demandé.");
    }
    const x = path.join(tmp, "x"), tar = path.join(tmp, "p.tar");
    fs.mkdirSync(x);
    git(depot, "archive", "--format=tar", "-o", tar, commit, "addon", "LICENSE");
    execFileSync(process.platform === "win32" ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar", ["-xf", tar, "-C", x]);
    const pret = path.join(x, "addon");
    for (const n of fs.readdirSync(pret)) if (n !== "BIGILUA" && !/^BIGILUA_(?:Relief_\w+|Encyclopedie)$/.test(n)) throw new Error(`BigiUI : dossier inattendu : addon/${n}`);
    fs.renameSync(path.join(x, "LICENSE"), path.join(pret, "BIGILUA", "LICENSE"));
    const version = verifieTout(pret, local ? null : fixe.version, local ? [] : fixe.relief || []);
    controlePerso(pret, log);
    const s = { depot: fixe.depot, commit, version, local: !!local, empreinte: empreintes(pret) };
    fs.cpSync(pret, dst, { recursive: true });
    if (empreintes(dst) !== s.empreinte) throw new Error("BigiUI : copie incomplète.");
    fs.writeFileSync(source, JSON.stringify(s, null, 1));
    log(`BigiUI ${version} prêt (${commit.slice(0, 7)}${local ? `, dépôt local ${depot} : ne pas publier` : ""})`);
    return s;
  } catch (e) { fs.rmSync(dst, { recursive: true, force: true }); throw e; }
  finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { prepare(); } catch (e) { console.error(e.message); process.exit(1); }
}
