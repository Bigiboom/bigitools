// Minicarte d'un donjon, d'après les fichiers du jeu : le jeu cache la position du joueur aux addons dans une instance, mais il dessine
// la minicarte du joueur, centrée sur le joueur. L'app la retrouve dans cette image (comparaison d'images, sur le PC, sans IA) : la position du joueur.
//  - Carte de l'instance (table Map) -> son fichier WDT -> les images de minicarte de chaque case de terrain (bloc MAID).
//  - Images téléchargées une fois (wago.tools, comme la carte du monde), réduites et assemblées en PNG dans data\dungeon-minimap.
// Seuls les donjons à terrain ont ces images ; ceux faits d'un seul bâtiment (WMO) n'en ont pas : null.
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, RAW_DIR } from "./paths.js";
import { decodeBLP, encodePNG } from "../tools/blp2png.js";
import { fetchCasc } from "./maps.js";
import { saveFile } from "./files.js";

const OUT = path.join(DATA_DIR, "dungeon-minimap");
const YARDS_PER_TILE = 1600 / 3; // une case de terrain : 533,33 mètres (yards) de côté

// ligne CSV (champs entre guillemets possibles)
const cells = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((s) => s.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));
function wdtOf(instId) {
  const lines = fs.readFileSync(path.join(RAW_DIR, "wago", "Map.csv"), "utf8").split(/\r?\n/);
  const h = cells(lines[0]), iW = h.indexOf("WdtFileDataID");
  const row = lines.find((l) => l.startsWith(`${instId},`));
  return row ? Number(cells(row)[iW]) || null : null;
}
// WDT : blocs (identifiant à l'envers, taille, données) ; MAID = 4096 × 8 identifiants, le 8e = image de minicarte
function minimapTiles(wdt) {
  const tiles = [];
  let o = 0;
  while (o + 8 <= wdt.length) {
    const id = wdt.toString("ascii", o, o + 4), n = wdt.readUInt32LE(o + 4);
    if (id === "DIAM") for (let i = 0; i < 4096 && i * 32 + 32 <= n; i++) { const fdid = wdt.readUInt32LE(o + 8 + i * 32 + 28); if (fdid) tiles.push({ x: i % 64, y: Math.floor(i / 64), fdid }); }
    o += 8 + n;
  }
  return tiles;
}

const building = new Map();
// { src (PNG), w, h, tile (px par case), x0, y0 (première case) } ; null si le donjon n'a pas de minicarte de terrain
export async function dungeonMinimap(instId) {
  instId = Number(instId);
  const meta = path.join(OUT, `${instId}.json`), png = path.join(OUT, `${instId}.png`);
  if (!fs.existsSync(meta)) {
    if (!building.has(instId)) building.set(instId, build(instId, meta, png).finally(() => building.delete(instId)));
    await building.get(instId);
  }
  const m = JSON.parse(fs.readFileSync(meta, "utf8"));
  if (!m.tiles) return null;
  return { ...m, src: `data:image/png;base64,${fs.readFileSync(png).toString("base64")}` };
}

async function build(instId, meta, png) {
  fs.mkdirSync(OUT, { recursive: true });
  const wdtId = wdtOf(instId);
  const tiles = wdtId ? minimapTiles(await fetchCasc(wdtId)) : [];
  if (!tiles.length) { saveFile(meta, JSON.stringify({ tiles: 0 })); return; }
  const xs = tiles.map((t) => t.x), ys = tiles.map((t) => t.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), nx = Math.max(...xs) - x0 + 1, ny = Math.max(...ys) - y0 + 1;
  // taille d'une case dans l'image : 256 px (128 pour les très grands donjons, l'image reste raisonnable)
  const T = nx * ny > 100 ? 128 : 256;
  const W = nx * T, H = ny * T, out = Buffer.alloc(W * H * 4);
  for (const t of tiles) {
    let img;
    try { img = decodeBLP(await fetchCasc(t.fdid)); } catch { continue; }
    const f = img.w / T; // réduction par moyenne de blocs
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) {
        const s = ((Math.floor(y * f) + dy) * img.w + Math.floor(x * f) + dx) * 4;
        r += img.rgba[s]; g += img.rgba[s + 1]; b += img.rgba[s + 2]; n++;
      }
      const d = (((t.y - y0) * T + y) * W + (t.x - x0) * T + x) * 4;
      out[d] = r / n; out[d + 1] = g / n; out[d + 2] = b / n; out[d + 3] = 255;
    }
  }
  saveFile(png, encodePNG(W, H, out));
  saveFile(meta, JSON.stringify({ tiles: tiles.length, w: W, h: H, tile: T, x0, y0, yardsPerPx: YARDS_PER_TILE / T }));
}
