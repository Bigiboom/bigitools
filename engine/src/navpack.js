// Cartes de marche pour l'addon : la flèche calcule elle-même le chemin depuis la position du joueur, en jeu, avec les mêmes cartes et les
// mêmes règles que l'app (navgrid.js ; le moteur en Lua est addon\BigiTools\Nav.lua, contrôlé par tests\nav-jeu.test.mjs).
// Écrit un addon de données par carte (BigiTools_Nav_EK, _Kalimdor, _Zephras), chargé à la demande sur son continent.
// Source : engine\data\nav (cartes de Leffe et de Polestar, GPL-3.0-or-later) + sentiers de BigiTools.
// Pages gardées compressées (zlib) : le jeu les ouvre une à une (C_EncodingUtil.DecompressString).
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { nav } from "./navgrid.js";

const { ascenseurs: LIFTS, sousterre: UNDER } = JSON.parse(fs.readFileSync(new URL("../data/sorties.json", import.meta.url), "utf8"));

export const NAV_ADDONS = { 0: "BigiTools_Nav_EK", 1: "BigiTools_Nav_Kalimdor", 2991: "BigiTools_Nav_Zephras" };
const TITLES = { 0: "Royaumes de l'Est", 1: "Kalimdor", 2991: "île de Zéphras" };
const FIELDS = ["grid", "height", "floor", "class", "graph"]; // graph : points de passage entre grappes (longues distances)
const FILE_MAX = 2 * 1024 * 1024; // octets de données par fichier Lua

// chaîne Lua pour des octets quelconques : seuls \0, retour à la ligne, guillemet et barre oblique sont échappés
export function luaBytes(buf) {
  const out = [Buffer.from('"')];
  let from = 0;
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === 0 || b === 10 || b === 13 || b === 34 || b === 92) {
      if (i > from) out.push(buf.subarray(from, i));
      out.push(Buffer.from(`\\${String(b).padStart(3, "0")}`));
      from = i + 1;
    }
  }
  if (from < buf.length) out.push(buf.subarray(from));
  out.push(Buffer.from('"'));
  return Buffer.concat(out);
}

// sentiers relevés par BigiTools (engine\data\trails-<carte>.bin), remis dans l'ordre des cases de chaque grappe : bit u = case u
export function trailPages(cont, meta) {
  const N = 128, m = new Map();
  try {
    const b = zlib.gunzipSync(fs.readFileSync(new URL(`../data/trails-${cont}.bin`, import.meta.url))), L = 2 + ((N * N) >> 3);
    for (let o = 4; o + L <= b.length; o += L) m.set(`${b[o]}_${b[o + 1]}`, b.subarray(o + 2, o + L));
  } catch { return new Map(); }
  const out = new Map();
  for (let k = 0; k < meta.nx * meta.ny; k++) {
    const t = m.get(`${31 - (meta.cy0 + (k % meta.ny))}_${31 - (meta.cx0 + Math.floor(k / meta.ny))}`);
    if (!t) continue;
    const bits = Buffer.alloc(2048);
    let any = false;
    for (let u = 0; u < N * N; u++) {
      const i = (127 - (u >> 7)) * N + 127 - (u & 127);
      if ((t[i >> 3] >> (i & 7)) & 1) { bits[u >> 3] |= 1 << (u & 7); any = true; }
    }
    if (any) out.set(k, bits);
  }
  return out;
}

// un addon de données pour une carte ; renvoie { dossier, fichiers, octets } ou null sans cartes
export function packMap(cont, addonsDir) {
  const M = nav(cont);
  if (!M) return null;
  const meta = M.m, name = NAV_ADDONS[cont], dir = path.join(addonsDir, name);
  const parts = [];
  for (const f of FIELDS) for (const key of Object.keys(meta.pages[f] || {})) {
    const k = Number(key) - 1, raw = M.page(f, k);
    if (raw) parts.push(Buffer.concat([Buffer.from(`P.${f}[${k}]=`), luaBytes(zlib.deflateSync(raw, { level: 9 })), Buffer.from("\n")]));
  }
  for (const [k, bits] of trailPages(cont, meta)) parts.push(Buffer.concat([Buffer.from(`P.trail[${k}]=`), luaBytes(zlib.deflateSync(bits, { level: 9 })), Buffer.from("\n")]));
  const head = `local D = BigiToolsNavData and BigiToolsNavData[${cont}]\nif not D then return end\nlocal P = D.pages\n`;
  const files = [];
  for (let i = 0, cur = [], size = 0; i <= parts.length; i++) {
    if (i === parts.length || (size + parts[i].length > FILE_MAX && cur.length)) {
      if (cur.length) files.push(Buffer.concat([Buffer.from(head), ...cur]));
      cur = []; size = 0;
      if (i === parts.length) break;
    }
    cur.push(parts[i]); size += parts[i].length;
  }
  for (const f of fs.readdirSync(addonsDir)) if (f.startsWith(`${name}.`) && f.endsWith(".tmp")) fs.rmSync(path.join(addonsDir, f), { recursive: true, force: true }); // écriture interrompue
  const tmp = `${dir}.${process.pid}.tmp`;
  fs.mkdirSync(tmp, { recursive: true });
  const names = files.map((_, i) => `Data${i + 1}.lua`);
  files.forEach((b, i) => fs.writeFileSync(path.join(tmp, names[i]), b));
  const m = { cont, ver: meta.ver, cx0: meta.cx0, cy0: meta.cy0, nx: meta.nx, ny: meta.ny, zstep: meta.zstep };
  // ascenseurs et villes sous terre de cette carte (engine\data\sorties.json), comme navgrid.js
  const lifts = LIFTS.filter((l) => l.cont === cont).map((l) => `{ X = ${l.X}, Y = ${l.Y}, bas = ${l.bas}, haut = ${l.haut}, secs = ${l.secs} }`);
  const under = Object.entries(UNDER).filter(([, u]) => u.cont === cont).map(([id, u]) => `[${id}] = { monde = { ${u.monde.join(", ")} }, hauteur = { ${u.hauteur.join(", ")} } }`);
  fs.writeFileSync(path.join(tmp, "Meta.lua"), `-- Écrit par BigiTools (engine\\src\\navpack.js) : cartes de marche de la flèche. Ne pas modifier.\n`
    + `-- Cartes de navigation de Leffe, via Polestar_Nav (GPL-3.0-or-later, github.com/fitzforge/polestar) ; sentiers relevés par BigiTools.\n`
    + `BigiToolsNavData = BigiToolsNavData or {}\nBigiToolsNavData[${cont}] = { ${Object.entries(m).map(([k, v]) => `${k} = ${typeof v === "string" ? JSON.stringify(v) : v}`).join(", ")},\n  lifts = { ${lifts.join(", ")} },\n  under = { ${under.join(", ")} },\n  pages = { grid = {}, height = {}, floor = {}, class = {}, graph = {}, trail = {} } }\n`);
  fs.writeFileSync(path.join(tmp, `${name}.toc`), ["## Interface: 16001", `## Title: BigiTools - cartes de marche (${TITLES[cont]})`,
    `## Notes: Cartes de marche de la flèche BigiTools, chargées sur ce continent. Cartes de Leffe via Polestar_Nav (GPL-3).`,
    "## Author: BigiTools", `## Version: ${meta.ver}`, "## LoadOnDemand: 1", "## Dependencies: BigiTools", "", "Meta.lua", ...names, ""].join("\n"));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.renameSync(tmp, dir);
  return { dir, files: names.length, bytes: files.reduce((s, b) => s + b.length, 0) };
}

// toutes les cartes ; refait seulement si les cartes de Polestar ont changé (version notée dans Meta.lua)
export function packAll(addonsDir, { force = false } = {}) {
  const out = {};
  for (const cont of Object.keys(NAV_ADDONS).map(Number)) {
    const M = nav(cont);
    if (!M) { out[cont] = null; continue; }
    const meta = path.join(addonsDir, NAV_ADDONS[cont], "Meta.lua");
    let same = false;
    try { const t = fs.readFileSync(meta, "utf8"); same = t.includes(`ver = ${JSON.stringify(M.m.ver)}`) && t.includes("graph = {}"); } catch { /* pas encore écrit */ }
    out[cont] = !force && same ? { same: true } : packMap(cont, addonsDir);
  }
  return out;
}
