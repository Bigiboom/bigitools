// Cartes de donjon (onglet Carte). Le client Forever n'en a pas dans ses tables (UiMap) : plans et repères de
// Dungeon Journal, par Exehn (FDJ.DUNGEON_MAPS dans Core\Journal.lua), téléchargés à la source (packs.js).
//  - Donjons classiques : tuiles de la carte du monde du jeu (Interface\WorldMap\...), téléchargées comme pour la carte
//    du monde (wago.tools), avec les retouches de l'addon par-dessus (Media\MapPatches, changements de Forever).
//  - Donjons propres à Forever : image de l'addon (Media\...Map.blp).
//  - Boss : position sur l'étage (fractions de l'image), nom traduit d'après la base du jeu (PNJ, nom anglais -> français).
// Images assemblées et gardées en PNG dans data\dungeon-maps.
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths.js";
import { packDir, mediaPath } from "./packs.js";
import { decodeBLP, encodePNG } from "../tools/blp2png.js";
import { LuaReader } from "./lua.js";
import { dbs } from "./knowledge.js";
import { dungeonList, } from "./dungeons.js";
import { fetchCasc } from "./maps.js";
import { fetchT, hasFile, saveFile } from "./files.js";

const journalFile = () => { const d = packDir("journal"); return d && path.join(d, "Core", "Journal.lua"); };
const OUT_DIR = path.join(DATA_DIR, "dungeon-maps");
const slug = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
// chemin du jeu (Interface\AddOns\ForeverDungeonJournal\...) -> fichier du paquet
const addonFile = (p) => { const rel = mediaPath(p); if (!rel) throw new Error(`Image refusée : ${p}`); return path.join(packDir("journal"), rel); };

// ---------------------------------------------------------------- lecture de FDJ.DUNGEON_MAPS
let CACHE = null;
function readMaps() {
  const file = journalFile();
  if (!file) return null;
  const st = fs.statSync(file);
  if (CACHE && CACHE.file === file && CACHE.mtime === st.mtimeMs) return CACHE.maps;
  const src = fs.readFileSync(file, "utf8");
  const at = src.indexOf("FDJ.DUNGEON_MAPS = {");
  if (at < 0) return null;
  // bloc jusqu'à l'accolade de fin en début de ligne ; les fractions écrites en calcul (683 / 1024) sont évaluées
  const start = src.indexOf("{", at), end = src.indexOf("\n}", start);
  const block = src.slice(start, end + 2).replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g, (_, a, b) => String(Number(a) / Number(b)));
  const r = new LuaReader(block);
  const maps = r.readValue();
  CACHE = { file, mtime: st.mtimeMs, maps };
  return maps;
}
const list = (v) => Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : [];

// ---------------------------------------------------------------- noms français
const WING = { Library: "Bibliothèque", Armory: "Armurerie", Cathedral: "Cathédrale", Graveyard: "Cimetière", North: "Nord", West: "Ouest",
  East: "Est", Living: "côté vivant", Undead: "côté mort-vivant", Wetlands: "les Paluns" };
const ALIAS = { "Sunken Temple": "The Temple of Atal'Hakkar", "Lower Blackrock Spire": "Blackrock Spire", "Upper Blackrock Spire": "Blackrock Spire",
  "Shaper's Terrace": "The Shaper's Terrace", "Hall of Thanes": "The Hall of Thanes" };
function frenchName(key) {
  const [base, wing] = key.split(/:\s*/);
  const en = ALIAS[base] || base;
  const d = dungeonList().find((x) => x.name_en === en || x.name_en === key);
  let name = d?.name || key;
  if (base === "Lower Blackrock Spire") name += " inférieur";
  if (base === "Upper Blackrock Spire") name += " supérieur";
  if (wing && d && d.name_en !== key) name += ` : ${WING[wing] || wing}`;
  return { name, en: d?.name_en || en };
}
function bossFr(nameEn) {
  try {
    const { G } = dbs();
    const r = G.prepare("SELECT id, name FROM npc WHERE name_en = ? ORDER BY rank DESC, max_level DESC LIMIT 1").get(String(nameEn).replace(/^"|"$/g, ""));
    return r ? { id: r.id, name: r.name || nameEn } : { id: null, name: nameEn };
  } catch { return { id: null, name: nameEn }; }
}

// ---------------------------------------------------------------- liste et détail
export function dungeonMaps() {
  const maps = readMaps();
  if (!maps) return { error: "Plans de donjon pas encore téléchargés.", list: [] };
  return {
    list: Object.entries(maps).filter(([, d]) => list(d.floors).length).map(([key, d]) => ({ key, ...frenchName(key), floors: list(d.floors).length, bosses: list(d.bosses).length }))
      .sort((a, b) => a.name.localeCompare(b.name, "fr")),
  };
}
export function dungeonMap(key) {
  const d = readMaps()?.[key];
  if (!d) return { error: `Pas de carte pour ${key}` };
  const floors = list(d.floors).map((f, i) => ({ floor: i + 1, label: f.label || `Étage ${i + 1}` }));
  const bosses = list(d.bosses).filter((b) => b && b.x != null).map((b, i) => ({ n: i + 1, en: b.name, ...bossFr(b.name), floor: Number(b.floor) || 1, x: b.x * 100, y: b.y * 100 }));
  // passages d'un étage à l'autre : dans l'étage (links) ou au niveau du donjon (transitions, avec leur étage)
  const links = [];
  list(d.floors).forEach((f, i) => list(f.links).forEach((l) => l?.to && l.x != null && links.push({ floor: i + 1, to: Number(l.to), x: l.x * 100, y: l.y * 100 })));
  list(d.transitions).forEach((t) => t?.to && t.x != null && links.push({ floor: Number(t.floor) || 1, to: Number(t.to), x: t.x * 100, y: t.y * 100 }));
  return { key, ...frenchName(key), floors, bosses, links };
}
// instance du jeu (nom anglais du donjon) -> première carte qui lui correspond
export function dungeonMapFor(nameEn) {
  const maps = readMaps();
  if (!maps || !nameEn) return null;
  const keys = Object.keys(maps);
  const k = keys.find((x) => x === nameEn) || keys.find((x) => (ALIAS[x.split(/:\s*/)[0]] || x.split(/:\s*/)[0]) === nameEn) || keys.find((x) => x.startsWith(nameEn));
  return k || null;
}

// ---------------------------------------------------------------- images
// Targa 24/32 bits, brut (2) ou compressé (10) -> { w, h, rgba }
function decodeTGA(buf) {
  const idLen = buf[0], type = buf[2], w = buf.readUInt16LE(12), h = buf.readUInt16LE(14), bpp = buf[16] >> 3, desc = buf[17];
  if (type !== 2 && type !== 10) throw new Error("TGA non géré");
  const px = Buffer.alloc(w * h * 4);
  let i = 18 + idLen, n = 0;
  const put = (o) => { px[n * 4] = buf[o + 2]; px[n * 4 + 1] = buf[o + 1]; px[n * 4 + 2] = buf[o]; px[n * 4 + 3] = bpp === 4 ? buf[o + 3] : 255; n++; };
  while (n < w * h) {
    if (type === 2) { put(i); i += bpp; continue; }
    const c = buf[i++], cnt = (c & 127) + 1;
    if (c & 128) { for (let k = 0; k < cnt; k++) put(i); i += bpp; } else { for (let k = 0; k < cnt; k++) { put(i); i += bpp; } }
  }
  if (!(desc & 32)) { // origine en bas : on retourne
    const row = w * 4, out = Buffer.alloc(px.length);
    for (let y = 0; y < h; y++) px.copy(out, (h - 1 - y) * row, y * row, (y + 1) * row);
    return { w, h, rgba: out };
  }
  return { w, h, rgba: px };
}
function readImage(p) {
  for (const f of [p, p + ".blp", p + ".tga", p + ".BLP", p + ".TGA"]) {
    const file = addonFile(f);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) continue;
    const b = fs.readFileSync(file);
    return /\.tga$/i.test(file) ? decodeTGA(b) : decodeBLP(b);
  }
  throw new Error(`Image introuvable dans l'addon : ${p}`);
}
// colle src (w×h) dans dst (W×H) sur le rectangle donné, mis à l'échelle (au plus proche), avec sa transparence
function blit(dst, W, H, src, x0, y0, x1, y1) {
  const rw = Math.max(1, Math.round(x1 - x0)), rh = Math.max(1, Math.round(y1 - y0));
  for (let y = 0; y < rh; y++) {
    const dy = Math.round(y0) + y; if (dy < 0 || dy >= H) continue;
    const sy = Math.min(src.h - 1, Math.floor((y / rh) * src.h));
    for (let x = 0; x < rw; x++) {
      const dx = Math.round(x0) + x; if (dx < 0 || dx >= W) continue;
      const sx = Math.min(src.w - 1, Math.floor((x / rw) * src.w));
      const s = (sy * src.w + sx) * 4, d = (dy * W + dx) * 4, a = src.rgba[s + 3] / 255;
      for (let c = 0; c < 3; c++) dst[d + c] = Math.round(src.rgba[s + c] * a + dst[d + c] * (1 - a));
      dst[d + 3] = 255;
    }
  }
}
// identifiants des tuiles d'une carte du monde (Interface\WorldMap\X\X1_ -> 1 à 12), relevés (outil tuiles-donjons-build.mjs), sinon index de wago.tools
const FDID = new Map();
let TILES = null;
async function tileIds(prefix) {
  const p = String(prefix).replace(/\\/g, "/").toLowerCase();
  TILES ||= JSON.parse(fs.readFileSync(new URL("../data/tuiles-donjons.json", import.meta.url), "utf8"));
  if (TILES[p]) return TILES[p];
  if (!FDID.has(p)) {
    const res = await fetchT(`https://wago.tools/api/files?search=${encodeURIComponent(p)}&product=wowf`, { headers: { "User-Agent": "bigitools-local/0.1" } }, 60000);
    if (!res.ok) throw new Error(`wago.tools ${res.status} (index des fichiers)`);
    const j = await res.json();
    FDID.set(p, new Map(Object.entries(j).map(([id, f]) => [String(f).toLowerCase(), Number(id)])));
  }
  const m = FDID.get(p);
  return Array.from({ length: 12 }, (_, k) => m.get(`${p}${k + 1}.blp`) || null);
}
async function buildFloor(f) {
  if (f.texture) { // image de l'addon, cadrée
    const img = readImage(f.texture);
    const W = Math.round(img.w * (f.texRight || 1)), H = Math.round(img.h * (f.texBottom || 1));
    const out = Buffer.alloc(W * H * 4);
    for (let y = 0; y < H; y++) img.rgba.copy(out, y * W * 4, y * img.w * 4, y * img.w * 4 + W * 4);
    return { W, H, out };
  }
  if (!f.tiles) throw new Error("Étage sans image");
  // carte du monde du jeu : 4 × 3 tuiles de 256, partie visible 1002 × 668
  const ids = await tileIds(f.tiles);
  if (!ids.some(Boolean)) throw new Error(`Tuiles introuvables : ${f.tiles}`);
  const W = 1002, H = 668, out = Buffer.alloc(W * H * 4);
  for (let k = 0; k < 12; k++) {
    if (!ids[k]) continue;
    const t = decodeBLP(await fetchCasc(ids[k]));
    const col = k % 4, row = Math.floor(k / 4);
    blit(out, W, H, { w: t.w, h: t.h, rgba: t.rgba }, col * 256, row * 256, col * 256 + 256, row * 256 + 256);
  }
  for (const p of list(f.patches)) { // retouches de l'addon (changements de Forever)
    try { blit(out, W, H, readImage(p.tex), p.x0 * W, p.y0 * H, p.x1 * W, p.y1 * H); } catch { /* retouche absente : carte d'origine */ }
  }
  return { W, H, out };
}
const building = new Map();
export async function dungeonMapImage(key, floor = 1) {
  const d = readMaps()?.[key];
  const f = list(d?.floors)[Number(floor) - 1];
  if (!f) throw new Error(`Pas d'étage ${floor} pour ${key}`);
  const st = fs.statSync(journalFile());
  const file = path.join(OUT_DIR, `${slug(key)}-${floor}-${Math.round(st.mtimeMs / 1000)}.png`); // refait si les plans changent
  if (!hasFile(file)) {
    if (!building.has(file)) building.set(file, (async () => {
      const { W, H, out } = await buildFloor(f);
      fs.mkdirSync(OUT_DIR, { recursive: true });
      saveFile(file, encodePNG(W, H, out));
    })().finally(() => building.delete(file)));
    await building.get(file);
  }
  const img = fs.readFileSync(file);
  return { src: `data:image/png;base64,${img.toString("base64")}`, w: img.readUInt32BE(16), h: img.readUInt32BE(20) };
}
