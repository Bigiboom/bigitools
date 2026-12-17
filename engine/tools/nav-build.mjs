// Masques de marche par bloc de terrain, tirés des cartes de marche de Polestar installées chez le joueur (Polestar_Nav,
// GPL-3 ; format décrit en tête de Nav/Nav<carte>.lua : grappe k = bloc de terrain, 128 x 128 cases, 0 bloqué, 1 sol, 2 eau).
// Elles connaissent les bâtiments, rochers, arbres et falaises que la seule pente du terrain ignore.
// Sortie LOCALE (jamais publiée) : data/pathing/nav-<continent>-<tx>_<ty>.bin (16 384 octets, une case par octet, repère de pathing.js).
// Usage : node engine/tools/nav-build.mjs [dossier AddOns]
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { LuaReader } from "../src/lua.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
import { pathToFileURL } from "node:url";
const MAPS = [{ map: 1, parts: ["Polestar_Nav_Kalimdor"] }, { map: 0, parts: ["Polestar_Nav_EK"] }, { map: 2991, parts: ["Polestar_Nav"] }];
const B64 = {}; "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("").forEach((c, i) => (B64[c.charCodeAt(0)] = i));

function header(ADDONS, map) {
  const f = path.join(ADDONS, "Polestar_Nav", "Nav", `Nav${map}.lua`);
  if (!fs.existsSync(f)) return null;
  const s = fs.readFileSync(f, "latin1");
  const num = (k) => Number(new RegExp(`\\b${k}\\s*=\\s*(-?\\d+)`).exec(s)?.[1]);
  return { src: s, cx0: num("cx0"), cy0: num("cy0"), nx: num("nx"), ny: num("ny"), C: num("cells") || 128 };
}
// « data.packed.grid[57] = { "…", "…" } » (ou une chaîne seule) dans tous les fichiers d'une carte
function grids(files) {
  const out = new Map();
  for (const f of files) {
    const s = fs.readFileSync(f, "latin1");
    const re = /packed\.grid\[(\d+)\]\s*=\s*/g;
    let m;
    while ((m = re.exec(s))) {
      const r = new LuaReader(s, { bytes: true });
      r.i = m.index + m[0].length;
      let v;
      try { v = r.readValue(); } catch { continue; }
      const blocks = typeof v === "string" ? [v] : Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [];
      if (blocks.length && blocks.every((b) => typeof b === "string")) out.set(Number(m[1]), blocks);
    }
  }
  return out;
}
// étages (portes, tunnels, ponts, intérieurs) : pages « packed.floor » des régions (d.regions[N] = « champs:pages »), page = champ (1 octet,
// à partir de 1), clé = grappe + 1 (3), nombre de blocs (1 ; 0 = une seule chaîne), tailles (3 chacune), blocs zlib. Colonne du format 5 :
// n | n écarts de case | n nombres d'étages (1 symbole) | les valeurs des étages (1 symbole : 1 sol, 2 eau) | …
export function floorPages(files) {
  const out = new Map();
  for (const f of files) {
    const s = fs.readFileSync(f, "latin1");
    const re = /regions\[(\d+)\]\s*=\s*/g;
    let m;
    while ((m = re.exec(s))) {
      const r = new LuaReader(s, { bytes: true });
      r.i = m.index + m[0].length;
      let v; try { v = r.readValue(); } catch { continue; }
      if (typeof v !== "string") continue;
      const b = Buffer.from(v, "latin1"), colon = b.indexOf(58);
      if (colon < 0) continue;
      const fields = b.subarray(0, colon).toString("latin1").split(",");
      let o = colon + 1;
      while (o + 5 <= b.length) {
        const field = fields[b[o] - 1], key = (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3], nb = b[o + 4];
        o += 5;
        // chaque bloc : sa taille (3 octets) puis ses octets
        const parts = [];
        for (let k = 0; k < Math.max(1, nb); k++) { const L = (b[o] << 16) | (b[o + 1] << 8) | b[o + 2]; o += 3; parts.push(b.subarray(o, o + L)); o += L; }
        if (field !== "packed.floor") continue;
        // 0 bloc = une chaîne seule, non compressée ; sinon des blocs zlib
        try { out.set(key, nb === 0 ? Buffer.concat(parts).toString("latin1") : Buffer.concat(parts.map((x) => zlib.inflateSync(x))).toString("latin1")); }
        catch { try { out.set(key, Buffer.concat(parts).toString("latin1")); } catch { /* page illisible */ } }
      }
    }
  }
  return out;
}
export function floorCells(txt) {
  let p = 0;
  const sym = () => B64[txt.charCodeAt(p++)];
  const b32 = () => { let v = 0, sc = 1; for (;;) { const x = sym(); if (x === undefined) return v; if (x < 32) return v + x * sc; v += (x - 32) * sc; sc *= 32; } };
  const n = b32(), cells = [], counts = [];
  let prev = -1;
  for (let i = 0; i < n; i++) { prev = prev + b32() + 1; cells.push(prev); }
  for (let i = 0; i < n; i++) counts.push(sym());
  const walk = new Set();
  cells.forEach((c, i) => { for (let k = 0; k < counts[i]; k++) { const v = sym(); if (v === 1) walk.add(c); } });
  return walk;
}
function decode(blocks, C) {
  // blocs zlib (octets bruts) décompressés puis mis bout à bout : symboles base64 de la grille
  const txt = Buffer.concat(blocks.map((b) => zlib.inflateSync(Buffer.from(b, "latin1")))).toString("latin1");
  const V = new Uint8Array(C * C);
  let n = 0, val = 0;
  for (let i = 0; i < txt.length && n < C * C; i++) {
    const sym = B64[txt.charCodeAt(i)];
    if (sym === undefined) continue;
    if (sym < 48) { val = Math.floor(sym / 16); V[n++] = val; }
    else for (let k = 48; k <= sym && n < C * C; k++) V[n++] = val;
  }
  return V;
}
// construit les masques (renvoie le nombre de blocs écrits)
export function buildNav(ADDONS, OUT, log = console.log) {
fs.mkdirSync(OUT, { recursive: true });
let total = 0;
for (const { map, parts } of MAPS) {
  const h = header(ADDONS, map);
  if (!h) { log(`carte ${map} : pas de Polestar_Nav`); continue; }
  const files = [path.join(ADDONS, "Polestar_Nav", "Nav", `Nav${map}.lua`)];
  for (const p of parts) { const d = path.join(ADDONS, p); if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith(".lua")) files.push(path.join(d, f)); }
  const g = grids(files);
  const floors = floorPages(files);
  const T = 1600 / 3;
  let n = 0, walk = 0, passages = 0;
  for (const [k1, blocks] of g) {
    const k = k1 - 1;
    let V;
    try { V = decode(blocks, h.C); } catch { continue; }
    // grappe -> bloc : X du monde dans [(cx0 + k div ny) T, +T), Y dans [(cy0 + k mod ny) T, +T)
    const i = h.cx0 + Math.floor(k / h.ny), j = h.cy0 + (k % h.ny);
    const ty = 31 - i, tx = 31 - j; // repère de pathing.js : bx = 32 - Y/T, by = 32 - X/T
    // case (cx, cy) de pathing.js (cx vers l'est, cy vers le sud) = case locale (lx, ly) = (C-1-cy, C-1-cx), rangée x d'abord
    const out = new Uint8Array(h.C * h.C);
    for (let cy = 0; cy < h.C; cy++) for (let cx = 0; cx < h.C; cx++) { const v = V[(h.C - 1 - cy) * h.C + (h.C - 1 - cx)]; out[cy * h.C + cx] = v; if (v === 1) walk++; }
    // case bloquée au sol mais avec un étage marchable (porte, tunnel, pont) : 3 = passage
    const fl = floors.has(k1) ? floorCells(floors.get(k1)) : null;
    if (fl) for (const a of fl) { const lx = Math.floor(a / h.C), ly = a % h.C, cy = h.C - 1 - lx, cx = h.C - 1 - ly; if (cy >= 0 && cx >= 0 && out[cy * h.C + cx] === 0) { out[cy * h.C + cx] = 3; passages++; } }
    fs.writeFileSync(path.join(OUT, `nav-${map}-${tx}_${ty}.bin`), out);
    n++;
  }
  total += n;
  log(`carte ${map} : ${g.size} grappes lues, ${floors.size} pages d'étages, ${passages} cases de passage, ${n} blocs écrits, ${Math.round(walk / Math.max(1, n * h.C * h.C) * 100)} % de cases marchables (T=${T.toFixed(1)})`);
}
return total;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildNav(process.argv[2] || "C:/Program Files (x86)/World of Warcraft/_forever_/Interface/AddOns", path.join(process.env.BIGITOOLS_DATA || path.join(ROOT, "data"), "pathing"));
}
