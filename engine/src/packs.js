// Données d'autres projets, téléchargées par BigiTools dans son propre dossier : aucun addon à installer.
//  - questiedb : paquet Forever de QuestieDB (GitHub, GPL-3), quêtes, PNJ, objets.
//  - journal : plans de donjon de Dungeon Journal, par Exehn (CurseForge). Sans licence libre : téléchargés à la source, jamais redistribués.
// À défaut de copie, l'addon installé dans le jeu sert de source.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DATA_DIR, WOW_DIR } from "./paths.js";
import { cfProject, pickForeverFile, githubLatest, downloadZip } from "./addons.js";
import { saveFile, renomme, copieDossier } from "./files.js";

const DIR = path.join(DATA_DIR, "packs");
const STATE = path.join(DIR, "etat.json");
const DAY = 24 * 3600e3;
const forge = (id, name) => `https://edge.forgecdn.net/files/${Math.floor(id / 1000)}/${id % 1000}/${encodeURIComponent(name)}`;

const PACKS = {
  questiedb: {
    addon: "QuestieDB", proof: "QuestieDB_Forever.toc", every: DAY,
    keep: ["QuestieDB_Forever.toc", "src/meta", "support/Forever/Zones"],
    latest: async () => { const r = await githubLatest({ repo: "Questie/QuestieDB", asset: "-Forever\\.zip$" }); return { id: r.id, version: r.display, url: r.url, name: r.name }; },
  },
  journal: {
    addon: "ForeverDungeonJournal", proof: "Core/Journal.lua", every: 7 * DAY, // 45 Mo
    keep: ["Core/Journal.lua", "ForeverDungeonJournal.toc"], images: true,
    latest: async () => {
      let f = { id: 10518881, name: "DungeonJournal3.0.15.zip", display: "3.0.15" }; // index injoignable : dernière version vérifiée
      try { f = pickForeverFile((await cfProject("1707971")).files) || f; } catch { /* index injoignable */ }
      return { id: f.id, version: /\d+(\.\d+)+/.exec(f.display)?.[0] || f.display, url: forge(f.id, f.name), name: f.name };
    },
  },
};

const state = () => { try { return JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { return {}; } };
const own = (key) => path.join(DIR, key);
const complete = (dir, p) => fs.existsSync(path.join(dir, p.proof));

// dossier à lire : la copie de BigiTools, sinon l'addon installé, sinon null
export function packDir(key) {
  const p = PACKS[key], addon = path.join(WOW_DIR, "Interface", "AddOns", p.addon);
  return complete(own(key), p) ? own(key) : complete(addon, p) ? addon : null;
}

// « Interface\AddOns\ForeverDungeonJournal\Media\X » -> « Media/X » ; null si le chemin sort de Media (paquet altéré)
export function mediaPath(p) {
  const parts = String(p).split(/[\\/]+/).filter(Boolean).slice(3);
  return parts.length > 1 && parts[0] === "Media" && parts.every((s) => /^[\w][\w .'-]*$/.test(s) && !s.includes("..")) ? parts.join("/") : null;
}

// images citées par les plans (« Interface\\AddOns\\ForeverDungeonJournal\\Media\\… ») présentes dans le paquet
function mapImages(root) {
  const src = fs.readFileSync(path.join(root, "Core", "Journal.lua"), "utf8");
  const at = src.indexOf("FDJ.DUNGEON_MAPS = {"), block = at < 0 ? "" : src.slice(at, src.indexOf("\n}", at));
  const out = new Set();
  for (const m of block.matchAll(/"(Interface[^"]+)"/g)) {
    const rel = mediaPath(m[1]);
    if (!rel) continue; // tuiles du jeu, ou chemin refusé
    for (const ext of ["", ".blp", ".tga"]) {
      if (!/\.(blp|tga)$/i.test(rel + ext)) continue;
      const st = fs.lstatSync(path.join(root, rel + ext), { throwIfNoEntry: false }); // un lien n'est pas suivi
      if (st?.isFile()) { out.add(rel + ext); break; }
    }
  }
  return [...out];
}

// remplacement coupé entre les deux renommages : la copie d'avant revient
function reprend(key) {
  const old = own(key) + ".ancien";
  if (!fs.existsSync(own(key)) && complete(old, PACKS[key])) renomme(old, own(key));
}
function place(key, root) {
  const p = PACKS[key], stage = own(key) + ".nouveau", old = own(key) + ".ancien";
  if (!complete(root, p)) throw new Error(`${p.addon} : contenu du paquet inattendu`);
  for (const d of [stage, old]) fs.rmSync(d, { recursive: true, force: true });
  for (const rel of [...p.keep, ...(p.images ? mapImages(root) : [])]) {
    const src = path.join(root, rel), dst = path.join(stage, rel);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    copieDossier(src, dst);
  }
  if (fs.existsSync(own(key))) fs.renameSync(own(key), old);
  try { fs.renameSync(stage, own(key)); } catch (e) { if (fs.existsSync(old)) fs.renameSync(old, own(key)); throw e; }
  try { fs.rmSync(old, { recursive: true, force: true }); } catch { /* fichier occupé : retiré la prochaine fois */ }
}

// Télécharge le paquet s'il manque ou si une version plus récente existe. Hors ligne : la copie en place reste.
const running = new Map();
export function refreshPack(key, { force = false, log, onDownload } = {}) {
  if (!running.has(key)) running.set(key, refresh(key, { force, log, onDownload }).finally(() => running.delete(key)));
  return running.get(key);
}
async function refresh(key, { force, log, onDownload }) {
  try { reprend(key); } catch { /* dossier occupé : au prochain contrôle */ }
  if (process.env.BIGITOOLS_OFFLINE === "1") return { changed: false };
  const p = PACKS[key], st = state()[key] || {}, have = complete(own(key), p);
  if (have && !force && Date.now() - (st.checked || 0) < p.every) return { changed: false, version: st.version };
  let tmp = null;
  try {
    const l = await p.latest();
    const changed = !have || st.id !== l.id;
    if (changed) {
      onDownload?.();
      tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-pack-"));
      place(key, path.join(await downloadZip(tmp, l.url, l.name), p.addon));
      log?.(`[données] ${p.addon} ${l.version}`);
    }
    saveFile(STATE, JSON.stringify({ ...state(), [key]: { id: l.id, version: l.version, checked: Date.now() } }));
    return { changed, version: l.version };
  } catch (e) {
    log?.(`[données] ${p.addon} : ${e.message}`);
    return { changed: false, version: st.version, error: String(e.message || e) };
  } finally {
    if (tmp) try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* dossier temporaire occupé */ }
  }
}
