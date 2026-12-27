// Grottes et mines pour l'onglet Carte, posées à leur place sur leur continent. Deux sortes :
//  - 38 grottes que Blizzard a dessinées (micro-cartes du jeu : 12 tuiles de 256 px, partie visible 1002 × 668) ;
//  - 250 autres, rebâties comme la minicarte du jeu les dessine à l'intérieur : les images de minicarte de la grotte
//    (fichiers du jeu), chacune un carré posé à sa place et tourné comme la grotte (image transparente autour).
// Images téléchargées une fois (wago.tools) et gardées en PNG dans data\caves. Places et assemblage : données d'OpenMap
// (licence MIT, voir data/caves.json et data/caves.LICENSE).
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths.js";
import { decodeBLP, encodePNG } from "../tools/blp2png.js";
import { fetchCasc } from "./maps.js";
import { hasFile, saveFile } from "./files.js";

const DATA = JSON.parse(fs.readFileSync(new URL("../data/caves.json", import.meta.url), "utf8"));
const OUT = path.join(DATA_DIR, "caves");
// Une image enregistrée pendant une coupure du réseau gardait des trous : le nom « v2 » les fait toutes refaire une fois.
const fichier = (id) => path.join(OUT, `${id}.v2.png`);
// Réseau coupé ou site en panne : rien n'est enregistré, la grotte sera redemandée. Image absente du jeu : la grotte se passe d'elle.
const passagere = (e) => /^(TypeError|TimeoutError|AbortError)$/.test(e?.name) || /indisponible/.test(e?.message);
const LOCAL = path.join(OUT, "blp"); // images lues dans le jeu installé par l'app (instantané), au démarrage
async function gameFile(fd) {
  const f = path.join(LOCAL, `${fd}.blp`);
  if (hasFile(f)) return fs.readFileSync(f);
  return fetchCasc(fd); // pas encore lue dans le jeu : téléchargée (plus lent)
}
// tous les fichiers du jeu dont les grottes ont besoin (l'app les lit dans le jeu installé et les range dans data\caves\blp)
export function caveFiles() {
  const s = new Set();
  for (const c of DATA.caves) c.tiles.forEach((x) => s.add(x));
  for (const c of DATA.mini || []) c.pics.forEach((p) => s.add(p[0]));
  return { dir: LOCAL, ids: [...s] };
}

// liste pour l'app : rectangle en blocs de terrain (x0, y0, x1, y1) sur le continent ; name null = grotte sans nom connu
export function caves() {
  return [
    ...DATA.caves.map(({ id, nameFr, cont, rect }) => ({ id, name: nameFr, cont, rect })),
    ...(DATA.mini || []).map(({ id, cont, rect }) => ({ id, name: null, cont, rect, mini: true })),
  ];
}

// grotte dessinée par Blizzard : tuiles assemblées
async function drawnCave(c) {
  const W = 1002, H = 668, out = Buffer.alloc(W * H * 4);
  for (let k = 0; k < 12; k++) {
    let t;
    try { t = decodeBLP(await gameFile(c.tiles[k])); } catch (e) { if (passagere(e)) throw e; continue; }
    const col = k % 4, row = Math.floor(k / 4);
    for (let y = 0; y < t.h && row * 256 + y < H; y++) {
      const n = Math.min(t.w, W - col * 256);
      if (n > 0) t.rgba.copy(out, ((row * 256 + y) * W + col * 256) * 4, y * t.w * 4, (y * t.w + n) * 4);
    }
  }
  return { W, H, out };
}
// grotte d'après la minicarte : chaque image [fichier, centre X, Y, côté (mètres), rotation, u1, v0] est un carré centré
// sur sa place, tourné (sens inverse des aiguilles à l'écran) ; partie de l'image : u de 0 à u1, v de v0 à 1, rien au-delà.
// Le noir ne compte pas (le jeu ajoute ces images : noir = rien). Repère : x vers l'est (Y décroît), y vers le sud (X décroît).
async function miniCave(c) {
  const [minX, minY, maxX, maxY] = c.yards;
  const P = Math.min(4, 1400 / Math.max(maxX - minX, maxY - minY)); // pixels par mètre
  const W = Math.ceil((maxY - minY) * P), H = Math.ceil((maxX - minX) * P), out = Buffer.alloc(W * H * 4);
  for (const [fd, X, Y, side, rot, u1, v0] of c.pics) {
    let t;
    try { t = decodeBLP(await gameFile(fd)); } catch (e) { if (passagere(e)) throw e; continue; }
    const co = Math.cos(rot), si = Math.sin(rot), cx = (maxY - Y) * P, cy = (maxX - X) * P, R = Math.ceil((side / 2) * 1.5 * P);
    for (let py = Math.max(0, Math.floor(cy - R)); py < Math.min(H, cy + R); py++) {
      for (let px = Math.max(0, Math.floor(cx - R)); px < Math.min(W, cx + R); px++) {
        const ex = (px + 0.5 - cx) / P, sy = (py + 0.5 - cy) / P;
        const a = (ex * co - sy * si) / side + 0.5, b = (ex * si + sy * co) / side + 0.5;
        if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
        const u = a * u1, v = v0 + b * (1 - v0);
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        const o = (Math.floor(v * t.h) * t.w + Math.floor(u * t.w)) * 4;
        if (t.rgba[o] + t.rgba[o + 1] + t.rgba[o + 2] < 12) continue;
        const d = (py * W + px) * 4;
        out[d] = t.rgba[o]; out[d + 1] = t.rgba[o + 1]; out[d + 2] = t.rgba[o + 2]; out[d + 3] = 255;
      }
    }
  }
  return { W, H, out };
}

const building = new Map();
// prépare en arrière-plan toutes les grottes dont les images sont déjà lues dans le jeu (rien à télécharger)
let prebuilding = false;
export async function cavesPrebuild() {
  if (prebuilding) return { busy: true };
  prebuilding = true;
  let built = 0;
  try {
    for (const c of [...DATA.caves, ...(DATA.mini || [])]) {
      if (hasFile(fichier(c.id))) continue;
      const ids = c.pics ? c.pics.map((p) => p[0]) : c.tiles;
      if (!ids.every((fd) => fs.existsSync(path.join(LOCAL, `${fd}.blp`)))) continue;
      await caveImage(c.id).catch(() => {});
      built++;
      await new Promise((r) => setImmediate(r)); // laisse passer les autres demandes entre deux grottes
    }
  } finally { prebuilding = false; }
  return { built };
}
// { src (PNG), w, h }
export async function caveImage(id) {
  id = Number(id);
  const c = DATA.caves.find((x) => x.id === id) || (DATA.mini || []).find((x) => x.id === id);
  if (!c) throw new Error(`Grotte inconnue : ${id}`);
  const file = fichier(id), ancien = path.join(OUT, `${id}.png`);
  if (!hasFile(file)) {
    if (!building.has(file)) building.set(file, (async () => {
      const { W, H, out } = c.pics ? await miniCave(c) : await drawnCave(c);
      fs.mkdirSync(OUT, { recursive: true });
      saveFile(file, encodePNG(W, H, out));
      try { fs.rmSync(ancien, { force: true }); } catch { /* ancienne image occupée */ }
    })().finally(() => building.delete(file)));
    try { await building.get(file); } catch (e) { if (!hasFile(ancien)) throw e; } // réseau coupé : l'image d'avant sert encore
  }
  const png = fs.readFileSync(hasFile(file) ? file : ancien);
  return { src: `data:image/png;base64,${png.toString("base64")}`, w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
}
