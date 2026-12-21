// Itinéraire à pied qui suit les routes, d'après le terrain du jeu (fichiers ADT de chaque bloc de 533,33 m) :
//  - hauteurs (MCVT) : une pente de plus de 50° ne se monte pas ;
//  - textures du sol (MCLY + MCAL) : là où une texture de route est peinte, marcher coûte moins cher ;
//  - trous du terrain (entrées de grotte) : passables.
// Grille de 128 × 128 cases par bloc (4,17 m). Recherche du chemin le moins coûteux (A*) : il prend la route quand elle
// fait gagner du temps, et coupe à travers champ quand c'est plus court. Fichiers du jeu téléchargés une fois (wago.tools),
// grilles gardées dans data\pathing. Repère : blocs du continent (x vers l'est, y vers le sud), comme la carte de l'app.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { DATA_DIR, RAW_DIR, WOW_DIR } from "./paths.js";
import { buildNav } from "../tools/nav-build.mjs";
import { fetchCasc } from "./maps.js";
import * as GRID from "./navgrid.js";

const OUT = path.join(DATA_DIR, "pathing");
const N = 128, CELL = 533.33333 / N; // mètres par case
const MAX_SLOPE = 50; // degrés
const ROAD_GAIN = 0.55; // sur une route, une case coûte 45 % du prix normal
// textures de route (FileDataID) de toutes les zones : listfile communautaire (engine/data/road-textures.json)
const ROADS = new Set([186918, 187035]);
try { for (const id of JSON.parse(fs.readFileSync(new URL("../data/road-textures.json", import.meta.url), "utf8")).ids) ROADS.add(id); } catch { /* fichier absent : Durotar et Tarides seulement */ }
const CACHE_V = "v2"; // v2 : routes de toutes les zones (les grilles v1 n'avaient que Durotar et les Tarides)

const chunks = (buf, o0 = 0, end = buf.length) => {
  const out = [];
  let o = o0;
  while (o + 8 <= end) { const id = buf.toString("ascii", o, o + 4), n = buf.readUInt32LE(o + 4); out.push({ id, o: o + 8, n }); o += 8 + n; }
  return out;
};
const cells = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((s) => s.replace(/,$/, "").replace(/^"|"$/g, ""));

// fichier WDT du continent (carte 0 ou 1) : liste des fichiers de chaque bloc
const WDT = new Map();
async function wdtOf(cont) {
  if (WDT.has(cont)) return WDT.get(cont);
  const lines = fs.readFileSync(path.join(RAW_DIR, "wago", "Map.csv"), "utf8").split(/\r?\n/);
  const h = cells(lines[0]), row = cells(lines.find((l) => l.startsWith(`${cont},`)));
  const buf = await fetchCasc(Number(row[h.indexOf("WdtFileDataID")]));
  const cs = chunks(buf), mphd = cs.find((c) => c.id === "DHPM"), maid = cs.find((c) => c.id === "DIAM");
  const fl = buf.readUInt32LE(mphd.o);
  const w = { buf, maid, bigAlpha: !!(fl & 0x4 || fl & 0x80) };
  WDT.set(cont, w);
  return w;
}

// grille d'un bloc : H (129 × 129 hauteurs), R (128 × 128, part de route 0..1), HOLE (128 × 128)
const TILES = new Map();
async function tile(cont, tx, ty) {
  const key = `${CACHE_V}_${cont}_${tx}_${ty}`;
  if (TILES.has(key)) return TILES.get(key);
  const file = path.join(OUT, `${key}.bin`);
  let t;
  if (fs.existsSync(file)) {
    const b = fs.readFileSync(file);
    t = { H: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + 129 * 129 * 4)), R: new Uint8Array(b.subarray(129 * 129 * 4, 129 * 129 * 4 + N * N)), HOLE: new Uint8Array(b.subarray(129 * 129 * 4 + N * N)) };
  } else {
    t = await readTile(cont, tx, ty);
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(file, Buffer.concat([Buffer.from(t.H.buffer), Buffer.from(t.R), Buffer.from(t.HOLE)]));
  }
  TILES.set(key, t);
  return t;
}
async function readTile(cont, tx, ty) {
  const w = await wdtOf(cont), i = ty * 64 + tx;
  const H = new Float32Array(129 * 129).fill(NaN), R = new Uint8Array(N * N), HOLE = new Uint8Array(N * N);
  const rootId = w.buf.readUInt32LE(w.maid.o + i * 32), texId = w.buf.readUInt32LE(w.maid.o + i * 32 + 12);
  if (!rootId) return { H, R, HOLE }; // pas de terrain (mer)
  const root = await fetchCasc(rootId);
  for (const c of chunks(root).filter((c) => c.id === "KNCM")) {
    const ix = root.readUInt32LE(c.o + 4), iy = root.readUInt32LE(c.o + 8), holes = root.readUInt16LE(c.o + 0x3C), z = root.readFloatLE(c.o + 0x68 + 8);
    for (const s of chunks(root, c.o + 128, c.o + c.n)) {
      if (s.id !== "TVCM") continue;
      let k = 0;
      for (let r = 0; r < 17; r++) {
        const outer = r % 2 === 0, n = outer ? 9 : 8;
        for (let q = 0; q < n; q++, k++) if (outer) H[(iy * 8 + r / 2) * 129 + ix * 8 + q] = z + root.readFloatLE(s.o + k * 4);
      }
    }
    for (let b = 0; b < 16; b++) if (holes & (1 << b)) {
      const hx = b % 4, hy = Math.floor(b / 4);
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) HOLE[(iy * 8 + hy * 2 + yy) * N + ix * 8 + hx * 2 + xx] = 1;
    }
  }
  if (!texId) return { H, R, HOLE };
  const tex = await fetchCasc(texId), tc = chunks(tex), mdid = tc.find((c) => c.id === "DIDM");
  const texIds = mdid ? [...Array(mdid.n / 4)].map((_, k) => tex.readUInt32LE(mdid.o + k * 4)) : [];
  tc.filter((c) => c.id === "KNCM").forEach((c, idx) => {
    const ix = idx % 16, iy = Math.floor(idx / 16);
    const sub = chunks(tex, c.o, c.o + c.n), mcly = sub.find((s) => s.id === "YLCM"), mcal = sub.find((s) => s.id === "LACM");
    if (!mcly) return;
    const nl = mcly.n / 16, wts = Array.from({ length: nl }, () => new Float32Array(4096));
    wts[0].fill(1);
    for (let l = 1; l < nl; l++) {
      const fl = tex.readUInt32LE(mcly.o + l * 16 + 4), off = tex.readUInt32LE(mcly.o + l * 16 + 8), a = new Float32Array(4096);
      if (!(fl & 0x100) || !mcal) continue;
      let p = mcal.o + off;
      if (fl & 0x200) { // compressé : octet de tête (bit 7 = répéter la valeur suivante, 7 bits = nombre)
        let n = 0;
        while (n < 4096) { const b = tex[p++], cnt = b & 127; if (b & 128) { const v = tex[p++]; for (let k = 0; k < cnt && n < 4096; k++) a[n++] = v / 255; } else for (let k = 0; k < cnt && n < 4096; k++) a[n++] = tex[p++] / 255; }
      } else if (w.bigAlpha) { for (let n = 0; n < 4096; n++) a[n] = tex[p + n] / 255; }
      else { for (let n = 0; n < 2048; n++) { const b = tex[p + n]; a[n * 2] = (b & 15) / 15; a[n * 2 + 1] = (b >> 4) / 15; } }
      for (let n = 0; n < 4096; n++) { for (let q = 0; q < l; q++) wts[q][n] *= 1 - a[n]; wts[l][n] = a[n]; }
    }
    for (let cy = 0; cy < 8; cy++) for (let cx = 0; cx < 8; cx++) {
      let s = 0;
      for (let l = 0; l < nl; l++) {
        if (!ROADS.has(texIds[tex.readUInt32LE(mcly.o + l * 16)])) continue;
        for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++) s += wts[l][(cy * 8 + yy) * 64 + cx * 8 + xx];
      }
      R[(iy * 8 + cy) * N + ix * 8 + cx] = Math.round((s / 64) * 255);
    }
  });
  return { H, R, HOLE };
}

// Masques de marche par bloc tirés de Polestar installé chez le joueur (outil engine/tools/nav-build.mjs ; 0 bloqué, 1 sol, 2 eau)
const SWIM = 3; // nager coûte trois fois la marche (comme Polestar)
const BLOCKED = 30; // case bloquée (mur, bâtiment) : seulement si rien d'autre ne passe (portes et ponts = valeur 3 du masque)
const NAV = new Map();
let NAV_READY = false;
function navMask(cont, tx, ty) {
  if (!NAV_READY) { // premier calcul : masques construits une fois depuis Polestar installé (moins d'une seconde), s'il est là
    NAV_READY = true;
    const ps = path.join(WOW_DIR, "Interface", "AddOns", "Polestar_Nav");
    try { if (fs.existsSync(ps) && !fs.readdirSync(OUT).some((f) => f.startsWith("nav-"))) buildNav(path.join(WOW_DIR, "Interface", "AddOns"), OUT, () => {}); } catch { /* sans masques : la pente seule */ }
  }
  const k = `${cont}-${tx}_${ty}`;
  if (!NAV.has(k)) { const f = path.join(OUT, `nav-${k}.bin`); NAV.set(k, fs.existsSync(f) ? new Uint8Array(fs.readFileSync(f)) : null); }
  return NAV.get(k);
}
// chemins de terre (engine/data/trails-<continent>.bin, outil tools/trails-build.mjs) : 1 bit par case, par bloc
const TRAILS = new Map();
function trailsOf(cont, tx, ty) {
  if (!TRAILS.has(cont)) {
    const m = new Map();
    try { const b = zlib.gunzipSync(fs.readFileSync(new URL(`../data/trails-${cont}.bin`, import.meta.url))), L = 2 + ((N * N) >> 3); for (let o = 4; o + L <= b.length; o += L) m.set(`${b[o]}_${b[o + 1]}`, b.subarray(o + 2, o + L)); } catch { /* île, instance : pas de sentiers relevés */ }
    TRAILS.set(cont, m);
  }
  return TRAILS.get(cont).get(`${tx}_${ty}`) || null;
}
// murailles et villes sous terre (engine/data/sorties.json)
const { murs: WALLS, sousterre: UNDER } = JSON.parse(fs.readFileSync(new URL("../data/sorties.json", import.meta.url), "utf8"));
function raiseWalls(cont, G) {
  for (const line of WALLS[cont] || []) for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * N * 2);
    for (let k = 0; k <= n; k++) { const x = Math.floor((ax + ((bx - ax) * k) / n - G.tx0) * N), y = Math.floor((ay + ((by - ay) * k) / n - G.ty0) * N);
      for (const [X, Y] of [[x, y], [x + 1, y], [x, y + 1]]) if (X >= 0 && Y >= 0 && X < G.W && Y < G.H) G.cost[Y * G.W + X] = Infinity; }
  }
}

// Grille de coûts d'une région (blocs tx0..tx1 × ty0..ty1) : coût d'une case (Infinity = infranchissable)
async function regionGrid(cont, tx0, ty0, tx1, ty1) {
  const W = (tx1 - tx0 + 1) * N, Hh = (ty1 - ty0 + 1) * N, cost = new Float32Array(W * Hh), road = new Uint8Array(W * Hh);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = await tile(cont, tx, ty), ox = (tx - tx0) * N, oy = (ty - ty0) * N;
    const nav = navMask(cont, tx, ty), trail = trailsOf(cont, tx, ty);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const h00 = t.H[y * 129 + x], h10 = t.H[y * 129 + x + 1], h01 = t.H[(y + 1) * 129 + x], h11 = t.H[(y + 1) * 129 + x + 1];
      const g = (oy + y) * W + ox + x;
      const v = nav ? nav[y * N + x] : -1;
      if (Number.isNaN(h00) && v < 0) { cost[g] = Infinity; continue; } // pas de terrain ni de carte de marche : infranchissable
      const hs = [h00, h10, h01, h11];
      const slope = hs.some(Number.isNaN) ? 0 : Math.atan(Math.max(Math.abs(h10 - h00), Math.abs(h01 - h00), Math.abs(h11 - h10), Math.abs(h11 - h01)) / CELL) * 180 / Math.PI;
      const tr = trail && (trail[(y * N + x) >> 3] >> ((y * N + x) & 7)) & 1;
      const r = Number.isNaN(h00) ? 0 : Math.max(t.R[y * N + x] / 255, tr ? 0.75 : 0); // sentier : presque aussi bon qu'une route
      road[g] = r > 0.35 ? 1 : 0;
      const walk = (1 - ROAD_GAIN * Math.min(1, r * 1.3)) * (1 + (Math.min(slope, MAX_SLOPE) / MAX_SLOPE) * 0.6);
      // carte de marche Polestar (bâtiments, rochers, falaises, eau) quand elle existe, sinon la seule pente du terrain
      // bloqué chez Polestar mais praticable d'après le relief : un bâtiment, un rocher… ou une porte, un tunnel (étages de bâtiment
      // que la surface de base ne montre pas) -> très cher plutôt qu'interdit : on contourne quand on peut, on passe quand il le faut
      // sans terrain (ville bâtie, porte) : le bâtiment peut avoir un sol -> filet de sécurité ×8 aussi
      if (v === 0) cost[g] = !Number.isNaN(h00) && !t.HOLE[y * N + x] && slope > MAX_SLOPE ? Infinity : walk * BLOCKED;
      else if (v === 3) cost[g] = walk * 1.2; // passage par un étage (porte, tunnel, pont) : Polestar le connaît
      else if (v === 2) cost[g] = SWIM;
      else if (v === 1) cost[g] = walk;
      else cost[g] = !t.HOLE[y * N + x] && slope > MAX_SLOPE ? Infinity : walk;
      if (!(cost[g] > 0)) cost[g] = Infinity; // jamais de coût NaN ou nul : il casserait l'ordre de la recherche
    }
  }
  const G = { W, H: Hh, cost, road, tx0, ty0 };
  raiseWalls(cont, G);
  return G;
}

// tas binaire pour A*
class Heap {
  constructor() { this.k = []; this.v = []; }
  push(key, val) { const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val); while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; }
  pop() { const k = this.k, v = this.v, top = v[0], lk = k.pop(), lv = v.pop(); if (k.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= k.length) break; if (c + 1 < k.length && k[c + 1] < k[c]) c++; if (lk <= k[c]) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = lk; v[i] = lv; } return top; }
  get size() { return this.k.length; }
}

// case franchissable la plus proche (point de départ ou d'arrivée posé sur un rocher, dans une grotte…)
function nearestOpen(G, x, y) {
  if (G.cost[y * G.W + x] < Infinity) return [x, y];
  for (let r = 1; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const X = x + dx, Y = y + dy;
    if (X >= 0 && Y >= 0 && X < G.W && Y < G.H && G.cost[Y * G.W + X] < Infinity) return [X, Y];
  }
  return [x, y];
}

// Itinéraire entre deux points (blocs du continent) : { points: [[bx, by]...], meters, roadShare } ou null
// maps : cartes du jeu du départ et de l'arrivée ({ from, to }) ; ville sous terre -> on passe par l'ascenseur et le portail, au lieu de
// partir à travers la muraille comme si on était dehors (20/12/2026, Fossoyeuse)
// Avec Polestar installé : cartes de navigation à étages (navgrid.js : murs, falaises, villes sous terre, tunnels, villes ennemies).
// horde : true / false (villes ennemies évitées), null = on ne sait pas ; z : hauteur connue de l'arrivée.
// Sans Polestar, ou point hors de ses cartes : l'ancien calcul sur le terrain (surface seulement).
const trailAt = (M, k, u) => { const { cx0, cy0, ny } = M.m, t = trailsOf(M.cont, 31 - (cy0 + (k % ny)), 31 - (cx0 + Math.floor(k / ny))), i = (127 - (u >> 7)) * N + 127 - (u & 127); return !!t && ((t[i >> 3] >> (i & 7)) & 1) === 1; };
export async function walkPath(cont, from, to, { from: mapFrom = null, to: mapTo = null, horde = null, z = null } = {}) {
  const maps = { from: mapFrom, to: mapTo };
  try { const r = GRID.walk(cont, from, to, { maps, horde, z, trail: trailAt }); if (r) return r; } catch { /* cartes abîmées : calcul de secours */ }
  return terrainPath(cont, from, to, maps);
}
// tous les chemins à pied vers une cible (arbre), pour la flèche en jeu : voir navgrid.funnel. null sans cartes Polestar.
export function funnelPath(cont, to, { from = null, to: mapTo = null, horde = null, z = null, radius, spacing, extra = [] } = {}) {
  try { return GRID.funnel(cont, to, { maps: { from, to: mapTo }, horde, z, trail: trailAt, radius, spacing, extra }); } catch { return null; }
}
export const _terrainPath = (...a) => terrainPath(...a); // tests
async function terrainPath(cont, from, to, maps = {}) {
  // arrivée sans carte connue (maître de vol, première étape d'un voyage) : dans l'emprise de la ville où on est = on y reste
  const z = maps.to == null && UNDER[maps.from]?.zone;
  if (z && to[0] > z[0] && to[0] < z[2] && to[1] > z[1] && to[1] < z[3]) return surfacePath(cont, from, to);
  const A = UNDER[maps.from]?.cont === cont && maps.from !== maps.to ? UNDER[maps.from] : null, B = UNDER[maps.to]?.cont === cont && maps.from !== maps.to ? UNDER[maps.to] : null;
  if (!A && !B) return surfacePath(cont, from, to);
  const near = (l, p) => l.reduce((m, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(m[0] - p[0], m[1] - p[1]) ? q : m));
  const head = A ? [from, near(A.ascenseurs, from), ...A.passage] : [from], tail = B ? [...B.passage.slice().reverse(), near(B.ascenseurs, to), to] : [to];
  const r = await surfacePath(cont, head.at(-1), tail[0]);
  if (!r) return null;
  const len = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) * 533.33 : 0), 0);
  return { ...r, points: [...head.slice(0, -1), ...r.points, ...tail.slice(1)], meters: Math.round(r.meters + len(head) + len(tail)) };
}
async function surfacePath(cont, from, to) {
  const pad = 0.35; // marge autour des deux points (en blocs) pour pouvoir contourner
  const tx0 = Math.max(0, Math.floor(Math.min(from[0], to[0]) - pad)), ty0 = Math.max(0, Math.floor(Math.min(from[1], to[1]) - pad));
  const tx1 = Math.min(63, Math.floor(Math.max(from[0], to[0]) + pad)), ty1 = Math.min(63, Math.floor(Math.max(from[1], to[1]) + pad));
  if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) > 16) return null; // trop loin pour un trajet à pied (au-delà, vol ou autre moyen)
  const G = await regionGrid(cont, tx0, ty0, tx1, ty1);
  const toCell = (p) => [Math.min(G.W - 1, Math.max(0, Math.floor((p[0] - tx0) * N))), Math.min(G.H - 1, Math.max(0, Math.floor((p[1] - ty0) * N)))];
  const [sx, sy] = nearestOpen(G, ...toCell(from)), [ex, ey] = nearestOpen(G, ...toCell(to));
  const W = G.W, size = W * G.H, dist = new Float64Array(size).fill(Infinity), prev = new Int32Array(size).fill(-1);
  const start = sy * W + sx, goal = ey * W + ex, heap = new Heap();
  const hmin = 1 - ROAD_GAIN; // coût le plus bas possible par case (heuristique admissible)
  dist[start] = 0; heap.push(0, start);
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  let pops = 0, cut = false;
  while (heap.size) {
    if (++pops > size * 8) { cut = true; break; } // garde-fou : la recherche ne peut pas tourner sans fin
    const cur = heap.pop();
    if (cur === goal) break;
    const cx = cur % W, cy = (cur - cx) / W, dc = dist[cur];
    for (const [dx, dy, len] of D) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= G.H) continue;
      const n = ny * W + nx, c = G.cost[n];
      if (c === Infinity) continue;
      if (dx && dy && (G.cost[cy * W + nx] === Infinity || G.cost[ny * W + cx] === Infinity)) continue; // pas de coin coupé contre une paroi
      const nd = dc + len * (c + G.cost[cur]) / 2;
      if (nd < dist[n]) { dist[n] = nd; prev[n] = cur; heap.push(nd + Math.hypot(ex - nx, ey - ny) * hmin, n); }
    }
  }
  // cible injoignable à la surface (dans une grotte, sous la roche) : on va au point atteint le plus proche (l'entrée)
  let end = goal, indoor = false;
  if (dist[goal] === Infinity) {
    let best = Infinity;
    for (let c = 0; c < size; c++) {
      if (dist[c] === Infinity) continue;
      const d = Math.hypot((c % W) - ex, Math.floor(c / W) - ey);
      if (d < best) { best = d; end = c; }
    }
    if (best === Infinity) return null;
    indoor = true;
  }
  const raw = [];
  for (let c = end; c !== -1; c = prev[c]) raw.push(c);
  raw.reverse();
  // simplification : on garde les virages (le tracé reste sur la route)
  const pts = raw.map((c) => [c % W, Math.floor(c / W)]);
  const keep = straighten(G, pts);
  let onRoad = 0;
  for (const c of raw) onRoad += G.road[c];
  return {
    points: keep.map(([x, y]) => [tx0 + (x + 0.5) / N, ty0 + (y + 0.5) / N]),
    meters: Math.round(raw.length * CELL * 1.08),
    roadShare: raw.length ? Math.round((onRoad / raw.length) * 100) : 0,
    indoor, // vrai : le dernier point est l'entrée ; la cible est plus loin, à l'intérieur
    cut, // vrai : recherche interrompue (garde-fou) -> trajet incertain
  };
}
// La recherche avance de case en case (8 directions) : tracé en escalier. On tend le fil : d'un point au plus loin possible en ligne
// droite, tant que la ligne ne coûte pas plus cher que le chemin trouvé (elle ne quitte donc pas une route, ne coupe ni mur ni falaise).
function straighten(G, pts) {
  const at = (x, y) => G.cost[y * G.W + x];
  const acc = [0];
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; acc.push(acc[i - 1] + Math.hypot(c - a, d - b) * (at(a, b) + at(c, d)) / 2); }
  const line = ([ax, ay], [bx, by]) => { const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2); let s = 0; for (let k = 0; k <= n; k++) { const c = at(Math.round(ax + ((bx - ax) * k) / n), Math.round(ay + ((by - ay) * k) / n)); if (c === Infinity) return Infinity; s += c; } return (s / (n + 1)) * L; };
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1;) {
    let best = i + 1;
    for (let j = i + 2, miss = 0; j < pts.length && j - i < 400 && miss < 40; j += j - i < 30 ? 1 : 3) { if (line(pts[i], pts[j]) <= (acc[j] - acc[i]) * 1.03 + 0.4) { best = j; miss = 0; } else miss++; }
    out.push(pts[best]); i = best;
  }
  return out;
}
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1], L = Math.hypot(bx - ax, by - ay) || 1;
  let best = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs((by - ay) * pts[i][0] - (bx - ax) * pts[i][1] + bx * ay - by * ax) / L;
    if (d > best) { best = d; idx = i; }
  }
  if (best <= eps) return [pts[0], pts[pts.length - 1]];
  return [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)];
}
// ---------------------------------------------------------------- longs trajets (plusieurs zones)
// walkPath s'arrête à 16 blocs (au-delà, l'itinéraire estimait la monture à vol d'oiseau, à travers les montagnes : « 5 min du
// Sommet d'Éternité à Reflet-de-Lune », alors qu'on n'y entre que par le tunnel des Grumegueules). Ici : les cartes de marche de
// Polestar seules (pas de terrain à télécharger), en cases de 8 m (64 par bloc : une case est praticable si une de ses 4 cases fines
// l'est ; assez fin pour ne pas sauter par-dessus une crête, assez pour garder les tunnels), sur la région du trajet seulement.
// Recherche du plus court chemin depuis un point jusqu'aux points demandés (elle s'arrête quand ils sont tous atteints).
const RN = 64, RYD = 533.33333 / RN; // cases par bloc, yards par case
const STEEP = 200; // coût d’une case trop raide (normale : 1) : presque interdite, franchie seulement sans autre voie (tunnel)
const NAV_TILES = new Map(); // continent -> blocs qui ont une carte de marche
function navTiles(cont) {
  if (!NAV_TILES.has(cont)) {
    navMask(cont, 0, 0); // construit les masques depuis Polestar au premier appel, s'il le faut
    let files = [];
    try { files = fs.readdirSync(OUT).filter((f) => f.startsWith(`nav-${cont}-`)); } catch { /* pas de dossier */ }
    NAV_TILES.set(cont, new Set(files.map((f) => f.slice(`nav-${cont}-`.length, -4))));
  }
  return NAV_TILES.get(cont);
}
// pentes infranchissables (engine/data/slope-<continent>.bin, outil tools/slope-build.mjs) : 1 bit par case de 8 m
const SLOPES = new Map();
function slopeBits(cont) {
  if (!SLOPES.has(cont)) {
    let v = null;
    try { const b = fs.readFileSync(new URL(`../data/slope-${cont}.bin`, import.meta.url)); if (b.toString("ascii", 0, 4) === "SLP1") v = { W: b.readUInt16LE(4), bits: b.subarray(8) }; } catch { /* pas livré : relief ignoré */ }
    SLOPES.set(cont, v);
  }
  return SLOPES.get(cont);
}
export const hasSlopes = (cont) => !!GRID.nav(cont) || !!slopeBits(cont);
const REGIONS = new Map();
function navRegion(cont, tx0, ty0, tx1, ty1) {
  const key = `${cont}:${tx0}:${ty0}:${tx1}:${ty1}`;
  if (REGIONS.has(key)) return REGIONS.get(key);
  const have = navTiles(cont), W = (tx1 - tx0 + 1) * RN, H = (ty1 - ty0 + 1) * RN, cost = new Float32Array(W * H).fill(Infinity), k = N / RN, SL = slopeBits(cont);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (!have.has(`${tx}_${ty}`)) continue; // pas de carte de marche : infranchissable (mer, hors du monde)
    const m = navMask(cont, tx, ty);
    if (!m) continue;
    for (let cy = 0; cy < RN; cy++) for (let cx = 0; cx < RN; cx++) {
      let land = false, floor = false, water = false;
      for (let y = cy * k; y < (cy + 1) * k; y++) for (let x = cx * k; x < (cx + 1) * k; x++) { const v = m[y * N + x]; if (v === 1) land = true; else if (v === 3) floor = true; else if (v === 2) water = true; }
      // trop raide pour la monture (relief du terrain) : très cher plutôt qu'interdit. Le trajet contourne la montagne dès qu'un chemin
      // existe ; il ne passe « dessous » que s'il n'y a pas d'autre voie : c'est un tunnel (la surface au-dessus est raide, pas le sol
      // du tunnel ; ex. le tunnel ouest de la Gorge du Sombre murmure vers le Mont Hyjal).
      const steep = SL && (SL.bits[((ty * RN + cy) * SL.W + tx * RN + cx) >> 3] >> (((ty * RN + cy) * SL.W + tx * RN + cx) & 7)) & 1;
      cost[((ty - ty0) * RN + cy) * W + (tx - tx0) * RN + cx] = floor ? 1.2 : land ? (steep ? STEEP : 1) : water ? SWIM : Infinity;
    }
  }
  const G = { W, H, cost, tx0, ty0 };
  if (REGIONS.size > 6) REGIONS.clear();
  REGIONS.set(key, G);
  return G;
}
// distances par les chemins depuis `from` ([bx, by]) jusqu'à chacun des `points` : [{ yards, pts }] (yards Infinity si injoignable ;
// null si le continent n'a pas de cartes de marche ou si la région est trop grande). pts : le tracé simplifié, de `from` vers le point.
// maps : { from, to: [carte de chaque point] } ; pts est une fonction (le tracé n'est calculé que pour le trajet retenu).
export function groundDists(cont, from, points, { maps = {}, horde = null } = {}) {
  const M = GRID.nav(cont);
  if (M) { try { const r = GRID.far(M, from, points, { maps: { from: maps.from ?? null }, toMaps: maps.to || null, opt: { horde, trail: trailAt } }); if (r) return r.map((x) => ({ yards: x.yards, pts: () => x.full()?.points || null, settle: () => x.full()?.meters ?? x.yards })); } catch { /* calcul de secours */ } }
  const r = slopeDists(cont, from, points);
  return r && r.map((x) => ({ yards: x.yards, pts: () => x.pts }));
}
function slopeDists(cont, from, points) {
  const have = navTiles(cont);
  if (have.size < 20) return null;
  const all = [from, ...points];
  const tx0 = Math.max(0, Math.floor(Math.min(...all.map((p) => p[0]))) - 2), ty0 = Math.max(0, Math.floor(Math.min(...all.map((p) => p[1]))) - 2);
  const tx1 = Math.min(63, Math.floor(Math.max(...all.map((p) => p[0]))) + 2), ty1 = Math.min(63, Math.floor(Math.max(...all.map((p) => p[1]))) + 2);
  if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) > 576) return null; // plus de 24 × 24 blocs : trop loin pour la monture (vol, bateau…)
  const G = navRegion(cont, tx0, ty0, tx1, ty1);
  const { W, H, cost } = G, size = W * H;
  const cellOf = (p) => { const x = Math.floor((p[0] - G.tx0) * RN), y = Math.floor((p[1] - G.ty0) * RN); return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
  const open = (c) => { // case praticable la plus proche (point posé sur un rocher, dans un bâtiment)
    if (c < 0) return -1;
    if (cost[c] < Infinity) return c;
    const x0 = c % W, y0 = (c - x0) / W;
    for (let r = 1; r <= 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = x0 + dx, y = y0 + dy;
      if (x >= 0 && y >= 0 && x < W && y < H && cost[y * W + x] < Infinity) return y * W + x;
    }
    return -1;
  };
  const s = open(cellOf(from));
  const goals = points.map((p) => open(cellOf(p)));
  if (s < 0) return points.map(() => ({ yards: Infinity, pts: null }));
  const dist = new Float32Array(size).fill(Infinity), prev = new Int32Array(size).fill(-1), heap = new Heap();
  const want = new Set(goals.filter((g) => g >= 0));
  dist[s] = 0; heap.push(0, s);
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  while (heap.size && want.size) {
    const cur = heap.pop(), dc = dist[cur];
    if (want.has(cur)) want.delete(cur);
    const cx = cur % W, cy = (cur - cx) / W;
    for (const [dx, dy, len] of D) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const n = ny * W + nx, c = cost[n];
      if (c === Infinity || (dx && dy && (cost[cy * W + nx] === Infinity || cost[ny * W + cx] === Infinity))) continue;
      const nd = dc + len * (c + cost[cur]) / 2;
      if (nd < dist[n] - 1e-4) { dist[n] = nd; prev[n] = cur; heap.push(nd, n); }
    }
  }
  const toBlock = (x, y) => [G.tx0 + (x + 0.5) / RN, G.ty0 + (y + 0.5) / RN];
  return goals.map((g) => {
    if (g < 0 || dist[g] === Infinity) return { yards: Infinity, pts: null };
    const raw = [];
    for (let c = g; c !== -1; c = prev[c]) raw.push([c % W, Math.floor(c / W)]);
    raw.reverse();
    // longueur réelle du trajet (pas son coût : une case raide ou à la nage coûte plus cher sans être plus longue)
    let len = 0;
    for (let i = 1; i < raw.length; i++) len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    return { yards: len * RYD, pts: rdp(raw, 3).map(([x, y]) => toBlock(x, y)) };
  });
}

// point du monde du jeu (X vers le nord, Y vers l'ouest, en mètres) -> blocs du continent
export const worldToBlock = (X, Y) => [32 - Y / 533.33333, 32 - X / 533.33333];
// diagnostic (outils) : hauteurs et trous d'un bloc
export const tileData = (cont, tx, ty) => tile(cont, tx, ty);
export const _regionGrid = (...a) => regionGrid(...a); // diagnostic (outils)
