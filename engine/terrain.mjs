// Carte en relief : la minicarte du jeu (terrain vu du dessus) en mosaïque, pour l'onglet Carte.
// Chargé par le processus principal de l'app (main.js), qui fournit nativeImage pour l'encodage JPEG.
//
// - Tuiles source : une par bloc de terrain du jeu (533,33 m de côté, 512 px), file IDs dans data/minimap-wowf.json
//   (liste reprise d'OpenMap, MIT). Téléchargées une fois depuis wago.tools, au plus près du perso d'abord.
// - Mosaïque : data\terrain\<continent>\<niveau>\<x>_<y>.jpg. Niveau 0 = un bloc par tuile de 512 px ;
//   niveau n = 2^n × 2^n blocs réduits dans 512 px. Les niveaux 1 à 6 se refont au fil des arrivées.
// - Repère : x vers l'est, y vers le sud, en blocs (0 à 64). Bloc d'un point du monde : x = 32 − Y/533,33, y = 32 − X/533,33.
import fs from "node:fs";
import path from "node:path";
import { decodeBLP } from "./tools/blp2png.js";
import { fetchT, hasFile, saveFile } from "./src/files.js";

const LEVELS = 6;
const PX = 512;
const SEA = [11, 17, 22]; // couleur de la mer : celle de l'eau du large sur la minicarte du jeu (le fond de l'onglet Carte est la même)
// Version du rendu : la changer refait toute la mosaïque au prochain lancement (lecture des fichiers du jeu, ~35 s)
const VERSION = 3; // 3 : mer = couleur de l'eau du jeu ; le noir des tuiles du jeu y est fondu (océan uni avec le fond de la carte)
const list = JSON.parse(fs.readFileSync(new URL("./data/minimap-wowf.json", import.meta.url), "utf8")).continents;

let NI = null, DIR = null, emit = () => {};
const state = { failed: {}, total: 0, ready: 0, running: false };
const queue = []; // { cont, idx, fdid }
let focus = { cont: 1, x: 32, y: 32 };
const dirty = new Map(); // "c/L/x_y" -> { c, L, x, y }
const fresh = new Set(); // tuiles prêtes depuis le dernier envoi à l'app

const tileFile = (c, L, x, y) => path.join(DIR, String(c), String(L), `${x}_${y}.jpg`);
const stateFile = () => path.join(DIR, "state.json");

export function init({ nativeImage, dataDir, onEvent }) {
  NI = nativeImage;
  DIR = path.join(dataDir, "terrain");
  emit = onEvent || emit;
  fs.mkdirSync(path.join(DIR, "raw"), { recursive: true });
  let saved = null;
  try { saved = JSON.parse(fs.readFileSync(stateFile(), "utf8")); } catch { /* premier lancement, ou fichier abîmé : les tuiles restent */ }
  if (saved && saved.version !== VERSION) { // rendu changé : on repart de zéro
    for (const c of Object.keys(list)) fs.rmSync(path.join(DIR, c), { recursive: true, force: true });
    saved = {};
  }
  Object.assign(state.failed, saved?.failed || {});
  writeState();
  for (const [c, tiles] of Object.entries(list)) {
    for (const [idx, fdid] of Object.entries(tiles)) {
      state.total++;
      const x = Math.floor(idx / 64), y = idx % 64;
      if (fs.existsSync(tileFile(c, 0, x, y)) || state.failed[fdid]) { state.ready++; continue; }
      queue.push({ cont: Number(c), idx: Number(idx), fdid });
    }
  }
  // Niveaux réduits manquants ou plus vieux que ce qu'ils montrent (ex. arrêt de l'app en cours de route) : on les refait depuis le niveau 0
  for (const c of Object.keys(list)) {
    const la = Array.from({ length: LEVELS + 1 }, (_, L) => { const d = path.join(DIR, c, String(L)); try { return new Map(fs.readdirSync(d).map((f) => [f, fs.statSync(path.join(d, f)).mtimeMs])); } catch { return new Map(); } });
    for (const f of la[0].keys()) {
      const [x, y] = f.replace(".jpg", "").split("_").map(Number);
      const age = (L) => la[L].get(path.basename(tileFile(c, L, x >> L, y >> L)));
      for (let L = 1; L <= LEVELS; L++) if (!(age(L) >= age(L - 1))) { markParent(Number(c), L - 1, x >> (L - 1), y >> (L - 1)); break; } // les suivants en découlent
    }
  }
}

export function status() {
  return { total: state.total, ready: state.ready, done: !queue.length && !active, pending: queue.length, plein };
}

// L'app dit où regarde le joueur : ces tuiles passent en tête de file
export function setFocus(f) {
  if (f && list[f.cont]) focus = { cont: Number(f.cont), x: Number(f.x) || 32, y: Number(f.y) || 32 };
  sortQueue();
}
function sortQueue() {
  const d = (t) => (t.cont === focus.cont ? 0 : 10000) + Math.hypot(Math.floor(t.idx / 64) - focus.x, (t.idx % 64) - focus.y);
  queue.sort((a, b) => d(a) - d(b));
}

// Fichier d'une tuile de la mosaïque (null si elle n'existe pas encore)
export function tilePath(c, L, x, y) {
  const f = tileFile(c, L, x, y);
  return hasFile(f) ? f : null;
}

// ---------------------------------------------------------------- source : les fichiers du jeu installé
// Les tuiles sont dans les fichiers du jeu (CASC). On les lit avec le moteur de wow.export (déjà intégré pour la 3D),
// dans une fenêtre cachée qui se ferme à la fin. wago.tools ne sert qu'en secours, pour une tuile illisible.
let active = 0;
export function start() {
  if (state.running) return;
  state.running = true;
  sortQueue();
  setInterval(() => { try { buildDirty(); } catch (e) { console.error("[terrain]", e.message); } }, 700);
  setInterval(flush, 800);
  if (WEX && queue.length) startLocal().catch((e) => { console.error("[terrain] lecture locale", e); startWago(); });
  else startWago();
}
function startWago() { for (let i = 0; i < 8; i++) worker(); }

// wow.export annonce un échec par un message d'erreur : inutile alors d'attendre la fin du délai
const ECHEC = `require('./js/core').view.toast?.type === 'error'`, OUVERT = `require('./js/core').view.installType > 0 || ${ECHEC}`;
let WEX = null, BW = null;
export function useGameFiles({ BrowserWindow, src, shim, installPath, product }) { BW = BrowserWindow; WEX = { src, shim, installPath, product }; }

async function startLocal() {
  const win = new BW({ show: false, webPreferences: { preload: WEX.shim, nodeIntegration: true, contextIsolation: false, sandbox: false,
    webSecurity: false, backgroundThrottling: false } });
  const js = (code) => win.webContents.executeJavaScript(code);
  const until = async (code, ms) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(code)) return true; } catch { /* pas prête */ } await sleep(300); } return false; };
  try {
    emit("terrain:status", { ...status(), phase: "Ouverture des fichiers du jeu…" });
    await win.loadURL(WEX.src);
    if (!await until(`!!document.querySelector('#module-container')?.firstElementChild?.__vueParentComponent`, 30000)) throw new Error("wow.export n'a pas démarré");
    await js(`document.querySelector('#module-container').firstElementChild.__vueParentComponent.proxy
      .open_local_install(${JSON.stringify(WEX.installPath)}, ${JSON.stringify(WEX.product)}); 1`);
    if (!await until(OUVERT, 240000) || await js(ECHEC)) throw new Error("fichiers du jeu illisibles");
    const fallback = [];
    while (queue.length && !plein) {
      // par lots de 16 : un aller-retour vers la fenêtre par lot
      const batch = queue.splice(0, 16);
      const res = await js(`(async () => { const casc = require('./js/core').view.casc, out = [];
        for (const id of ${JSON.stringify(batch.map((t) => t.fdid))}) {
          try { const r = await casc.getFile(id, false, true); r.processAllBlocks(); out.push(r.raw); } catch (e) { out.push(null); }
        } return out; })()`);
      batch.forEach((t, i) => {
        if (!res[i]) { fallback.push(t); return; }
        if (plein) return;
        try { writeLevel0(t, Buffer.from(res[i])); } catch (e) { if (e.code === "ENOSPC") disquePlein(); else fallback.push(t); }
      });
    }
    if (!plein) queue.push(...fallback);
  } finally {
    win.destroy();
  }
  batit();
  if (plein) return;
  emit("terrain:status", status());
  if (queue.length) startWago(); // le reste (rare) depuis wago.tools
}

// Disque plein : tout s'arrête, le relief déjà prêt reste. Nouvel essai au prochain lancement.
let plein = false;
function disquePlein() { if (plein) return; plein = true; queue.length = 0; console.error("[terrain] disque plein"); emit("terrain:status", status()); }
function batit() { try { buildDirty(true); } catch (e) { console.error("[terrain]", e.message); } }

// ---------------------------------------------------------------- secours : wago.tools (débit limité)
async function worker() {
  while (queue.length && !plein) {
    const t = queue.shift();
    active++;
    try {
      const res = await fetchT(`https://wago.tools/api/casc/${t.fdid}?download&product=wowf`, {}, 60000);
      if (res.status === 429 || res.status >= 500) { queue.unshift(t); await sleep(2500 + Math.random() * 2000); continue; }
      if (!res.ok) { state.failed[t.fdid] = res.status; state.ready++; saveState(); continue; }
      const lu = Buffer.from(await res.arrayBuffer());
      try { writeLevel0(t, lu); } catch (e) { // tuile illisible : passée après trois essais
        if (e.code === "ENOSPC") { disquePlein(); return; }
        if ((t.essais = (t.essais || 0) + 1) < 3) throw e;
        console.error("[terrain] tuile", t.fdid, e.message);
        if (e.code !== "EACCES" && e.code !== "EPERM") { state.failed[t.fdid] = "illisible"; saveState(); }
        state.ready++;
      }
    } catch {
      if (!plein) queue.push(t); await sleep(3000); // réseau coupé : on réessaiera
    } finally { active--; }
  }
  if (!active && !plein) { batit(); emit("terrain:status", status()); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeState, 2000);
}
function writeState() { try { saveFile(stateFile(), JSON.stringify({ version: VERSION, failed: state.failed })); } catch (e) { console.error("[terrain]", e.message); } }

function writeLevel0(t, blp) {
  const x = Math.floor(t.idx / 64), y = t.idx % 64;
  const { w, h, rgba } = decodeBLP(blp);
  const bgra = Buffer.from(rgba);
  for (let i = 0; i < bgra.length; i += 4) {
    const r = bgra[i], g = bgra[i + 1], b = bgra[i + 2];
    if (r + g + b < 30) { // mer profonde (noire sur la minicarte) -> couleur de la mer de la carte, en douceur près du seuil
      const k = (r + g + b) / 30;
      bgra[i] = Math.round(SEA[2] * (1 - k) + b * k); bgra[i + 1] = Math.round(SEA[1] * (1 - k) + g * k); bgra[i + 2] = Math.round(SEA[0] * (1 - k) + r * k);
    } else { bgra[i] = b; bgra[i + 2] = r; }
    bgra[i + 3] = 255;
  }
  let img = NI.createFromBitmap(bgra, { width: w, height: h });
  if (w !== PX) img = img.resize({ width: PX, height: PX, quality: "best" });
  save(t.cont, 0, x, y, img.toJPEG(85));
  state.ready++;
  markParent(t.cont, 0, x, y);
}
function save(c, L, x, y, jpg) {
  const f = tileFile(c, L, x, y);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  saveFile(f, jpg);
  fresh.add(`${c}/${L}/${x}_${y}`);
}
function markParent(c, L, x, y) {
  if (L >= LEVELS) return;
  const p = { c, L: L + 1, x: x >> 1, y: y >> 1 };
  dirty.set(`${p.c}/${p.L}/${p.x}_${p.y}`, p);
}

// Niveaux réduits : 4 tuiles du niveau du dessous -> une tuile. Par petits lots pour ne pas bloquer l'app.
function buildDirty(all = false) {
  for (let L = 1; L <= LEVELS && !plein; L++) {
    const batch = [...dirty.values()].filter((t) => t.L === L);
    for (const t of batch.slice(0, all ? Infinity : 32)) {
      try { buildParent(t); } catch (e) { if (e.code === "ENOSPC") return disquePlein(); console.error("[terrain]", e.message); } // disque plein : refait au prochain lancement
      dirty.delete(`${t.c}/${t.L}/${t.x}_${t.y}`);
    }
  }
}
function buildParent({ c, L, x, y }) {
  const big = Buffer.alloc(PX * 2 * PX * 2 * 4);
  for (let i = 0; i < big.length; i += 4) { big[i] = SEA[2]; big[i + 1] = SEA[1]; big[i + 2] = SEA[0]; big[i + 3] = 255; }
  let any = false;
  for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
    const f = tilePath(c, L - 1, x * 2 + dx, y * 2 + dy);
    if (!f) continue;
    const img = NI.createFromPath(f);
    if (img.isEmpty()) continue;
    const { width, height } = img.getSize();
    const bmp = width === PX && height === PX ? img.toBitmap() : img.resize({ width: PX, height: PX }).toBitmap();
    for (let row = 0; row < PX; row++) bmp.copy(big, ((dy * PX + row) * PX * 2 + dx * PX) * 4, row * PX * 4, (row + 1) * PX * 4);
    any = true;
  }
  if (!any) return;
  const img = NI.createFromBitmap(big, { width: PX * 2, height: PX * 2 }).resize({ width: PX, height: PX, quality: "good" });
  save(c, L, x, y, img.toJPEG(82));
  markParent(c, L, x, y);
}

// L'app recharge les tuiles qui viennent d'arriver si elles sont à l'écran
function flush() {
  if (!fresh.size) return;
  emit("terrain:tiles", { tiles: [...fresh], status: status() });
  fresh.clear();
}

// ---------------------------------------------------------------- autres fichiers du jeu (voix de notification…)
// Lit des fichiers du jeu installé par leur FileDataID, avec le moteur de wow.export (fenêtre cachée, ouverte le temps du lot).
export async function gameFiles(ids) {
  if (!BW || !WEX) throw new Error("fichiers du jeu indisponibles");
  const win = new BW({ show: false, webPreferences: { preload: WEX.shim, nodeIntegration: true, contextIsolation: false, sandbox: false,
    webSecurity: false, backgroundThrottling: false } });
  const js = (code) => win.webContents.executeJavaScript(code);
  const until = async (code, ms) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(code)) return true; } catch { /* pas prête */ } await sleep(300); } return false; };
  try {
    await win.loadURL(WEX.src);
    if (!await until(`!!document.querySelector('#module-container')?.firstElementChild?.__vueParentComponent`, 30000)) throw new Error("wow.export n'a pas démarré");
    await js(`document.querySelector('#module-container').firstElementChild.__vueParentComponent.proxy
      .open_local_install(${JSON.stringify(WEX.installPath)}, ${JSON.stringify(WEX.product)}); 1`);
    if (!await until(OUVERT, 240000) || await js(ECHEC)) throw new Error("fichiers du jeu illisibles");
    // ID >= 100 000 000 : même fichier (ID - 100 000 000) dans sa version française (frFR, drapeau 0x10) ; sinon anglais (enUS, 0x2)
    const res = await js(`(async () => { const casc = require('./js/core').view.casc, out = [], keep = casc.locale;
      for (const id of ${JSON.stringify(ids)}) {
        casc.locale = id >= 100000000 ? 0x10 : 0x2;
        try { const r = await casc.getFile(id % 100000000, false, true); r.processAllBlocks(); out.push(r.raw); } catch (e) { out.push(null); }
      } casc.locale = keep; return out; })()`);
    return res.map((r) => (r ? Buffer.from(r) : null));
  } finally {
    win.destroy();
  }
}
