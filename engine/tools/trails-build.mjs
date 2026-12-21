// Chemins de terre d'un continent : pathing.js ne connaissait que les textures nommées « road » (pavés, routes), pas les sentiers,
// peints avec la terre battue de la zone (20/12/2026 : le chemin des Maleterres de l'Ouest vers l'Âtre, ignoré par l'itinéraire).
// Une texture de terre sert aussi à de grandes plaques de sol : on ne garde que les RUBANS, étroits (moins de 30 m) et longs (190 m).
// Entrée : fichiers de textures du terrain lus dans le jeu installé (tools/trails-extract.cjs), listfile « tileset » (id;nom).
// Résultat : engine/data/trails-<continent>.bin (gzip) : « TRL1 », puis pour chaque bloc qui en a : x, y, 128 × 128 bits.
// Usage : node engine/tools/trails-build.mjs <continent> <dossier des .tex> <tileset.txt>
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const [cont, DIR, NAMES] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROADS = new Set(JSON.parse(fs.readFileSync(path.join(HERE, "..", "data", "road-textures.json"), "utf8")).ids);
const names = new Map(fs.readFileSync(NAMES, "utf8").trim().split(/\r?\n/).map((l) => [Number(l.split(";")[0]), l.split(";")[1].toLowerCase().split("/").pop()]));
const DIRT = /dirt|mud|sand|gravel|path|trail|dust|soil/, NOT = /grass|rock|moss|lea[fv]|root|crack|creep|snow|ice|lava|crop|footprint|bone|shell|brush|scrub|flower|weed|coral|seabed|ocean|beach/;
const isDirt = (id) => { const n = names.get(id); return !!n && !ROADS.has(id) && DIRT.test(n) && !NOT.test(n); };
const N = 128, MIN = 0.35, CORE = 3.5, LONG = 45, WIDE = 8; // cases de 4,17 m

// relief et eau déjà connus (data/pathing) : un sentier n'est ni sur une pente raide, ni sur une berge, ni dans l'eau
const P = await import("../src/pathing.js");
const { DATA_DIR } = await import("../src/paths.js");
const SLOPE = 28, WATER = 4, FULL = 0.2, WIN = 18; // degrés, cases, part de terre dans une fenêtre de 150 m (au-delà : taches, pas un sentier)
const BAD = new Map();
async function bad(x, y) { // bloc -> 1 = case écartée
  const k = `${x}_${y}`;
  if (BAD.has(k)) return BAD.get(k);
  const b = new Uint8Array(N * N), f = path.join(DATA_DIR, "pathing", `v2_${cont}_${k}.bin`), nf = path.join(DATA_DIR, "pathing", `nav-${cont}-${k}.bin`);
  if (fs.existsSync(f)) { const { H } = await P.tileData(cont, x, y); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const h = (dx, dy) => H[Math.min(128, Math.max(0, j + dy)) * 129 + Math.min(128, Math.max(0, i + dx))];
    const s = Math.hypot(h(2, 0) - h(-1, 0), h(0, 2) - h(0, -1)) / (3 * 4.1667); if (Math.atan(s) * 180 / Math.PI > SLOPE) b[j * N + i] = 1; } }
  else b.fill(1);
  if (fs.existsSync(nf)) { const m = fs.readFileSync(nf); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (m[j * N + i] === 2) for (let dy = -WATER; dy <= WATER; dy++) for (let dx = -WATER; dx <= WATER; dx++) { const X = i + dx, Y = j + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) b[Y * N + X] = 1; } }
  BAD.set(k, b); return b;
}

const chunks = (b, o = 0, e = b.length) => { const r = []; while (o + 8 <= e) { const n = b.readUInt32LE(o + 4); r.push({ id: b.toString("ascii", o, o + 4), o: o + 8, n }); o += 8 + n; } return r; };
const wdt = fs.readFileSync(path.join(DIR, "wdt.bin")), big = !!(wdt.readUInt32LE(chunks(wdt).find((c) => c.id === "DHPM").o) & 0x84);
// texture -> bloc -> masque 128 × 128 (poids de la texture dans la case)
const byTex = new Map();
for (const f of fs.readdirSync(DIR)) {
  const m = /^(\d+)_(\d+)\.tex$/.exec(f);
  if (!m) continue;
  const t = fs.readFileSync(path.join(DIR, f)), tc = chunks(t), md = tc.find((c) => c.id === "DIDM");
  if (!md) continue;
  const ids = Array.from({ length: md.n / 4 }, (_, k) => t.readUInt32LE(md.o + k * 4));
  if (!ids.some(isDirt)) continue;
  tc.filter((c) => c.id === "KNCM").forEach((c, idx) => {
    const s = chunks(t, c.o, c.o + c.n), ly = s.find((x) => x.id === "YLCM"), al = s.find((x) => x.id === "LACM");
    if (!ly) return;
    const nl = ly.n / 16, lid = Array.from({ length: nl }, (_, l) => ids[t.readUInt32LE(ly.o + l * 16)]);
    if (!lid.some(isDirt)) return;
    const wt = Array.from({ length: nl }, () => new Float32Array(4096)); wt[0].fill(1);
    for (let l = 1; l < nl; l++) {
      const fl = t.readUInt32LE(ly.o + l * 16 + 4), a = new Float32Array(4096);
      if (!(fl & 0x100) || !al) continue;
      let p = al.o + t.readUInt32LE(ly.o + l * 16 + 8);
      if (fl & 0x200) { let n = 0; while (n < 4096) { const b = t[p++], k = b & 127; if (b & 128) { const v = t[p++]; for (let q = 0; q < k && n < 4096; q++) a[n++] = v / 255; } else for (let q = 0; q < k && n < 4096; q++) a[n++] = t[p++] / 255; } }
      else if (big) for (let n = 0; n < 4096; n++) a[n] = t[p + n] / 255;
      else for (let n = 0; n < 2048; n++) { a[n * 2] = (t[p + n] & 15) / 15; a[n * 2 + 1] = (t[p + n] >> 4) / 15; }
      for (let n = 0; n < 4096; n++) { for (let q = 0; q < l; q++) wt[q][n] *= 1 - a[n]; wt[l][n] = a[n]; }
    }
    const ix = idx % 16, iy = idx >> 4;
    for (let l = 0; l < nl; l++) if (isDirt(lid[l])) {
      if (!byTex.has(lid[l])) byTex.set(lid[l], new Map());
      const tiles = byTex.get(lid[l]), k = `${m[1]}_${m[2]}`;
      if (!tiles.has(k)) tiles.set(k, new Float32Array(N * N));
      const o = tiles.get(k);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) o[(iy * 8 + (y >> 3)) * N + ix * 8 + (x >> 3)] += wt[l][y * 64 + x] / 64;
    }
  });
}
const out = new Map(); // bloc -> bits
let kept = 0;
for (const [id, tiles] of byTex) {
  // groupes de blocs voisins (une texture sert parfois à deux bouts du continent)
  const left = new Set(tiles.keys());
  while (left.size) {
    const grp = [], st = [left.values().next().value]; left.delete(st[0]);
    while (st.length) { const k = st.pop(); grp.push(k.split("_").map(Number)); const [x, y] = grp.at(-1); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = `${x + dx}_${y + dy}`; if (left.delete(q)) st.push(q); } }
    const x0 = Math.min(...grp.map((g) => g[0])), y0 = Math.min(...grp.map((g) => g[1])), W = (Math.max(...grp.map((g) => g[0])) - x0 + 1) * N + 2, H = (Math.max(...grp.map((g) => g[1])) - y0 + 1) * N + 2;
    const M = new Uint8Array(W * H), D = new Float32Array(W * H);
    for (const [x, y] of grp) { const t = tiles.get(`${x}_${y}`), no = await bad(x, y); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (t[j * N + i] > MIN && !no[j * N + i]) M[(1 + (y - y0) * N + j) * W + 1 + (x - x0) * N + i] = 1; }
    // distance au bord (chanfrein) : cœur des zones larges, puis zone large retirée
    const chamfer = (src, from) => { const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = src[i] === from ? 0 : 1e6;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - W] + 1, d[i - W - 1] + 1.414, d[i - W + 1] + 1.414); }
      for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1.414, d[i + W - 1] + 1.414); } return d; };
    D.set(chamfer(M, 0));
    const core = new Uint8Array(W * H); for (let i = 0; i < core.length; i++) core[i] = D[i] > CORE ? 1 : 0;
    const E = chamfer(core, 1);
    // part de terre autour de chaque case (image intégrale)
    const I = new Uint32Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += M[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
    const full = (x, y) => { const a = Math.max(0, x - WIN), b = Math.min(W, x + WIN + 1), c = Math.max(0, y - WIN), d = Math.min(H, y + WIN + 1); return (I[d * (W + 1) + b] - I[c * (W + 1) + b] - I[d * (W + 1) + a] + I[c * (W + 1) + a]) / ((b - a) * (d - c)); };
    const thin = new Uint8Array(W * H); for (let i = 0; i < thin.length; i++) thin[i] = M[i] && E[i] > CORE + 1 && full(i % W, Math.floor(i / W)) < FULL ? 1 : 0;
    for (let s = 0; s < thin.length; s++) if (thin[s] === 1) { // composantes : longues et étroites
      const comp = [s]; thin[s] = 2; let ax = 1e9, bx = 0, ay = 1e9, by = 0;
      for (let q = 0; q < comp.length; q++) { const c = comp[q], x = c % W, y = (c - x) / W; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = c + dy * W + dx; if (thin[n] === 1) { thin[n] = 2; comp.push(n); } } }
      const len = Math.hypot(bx - ax, by - ay);
      let wide = 0; for (const c of comp) if (D[c] > wide) wide = D[c];
      if (len < LONG || comp.length / len > WIDE * 2.5 || wide < 1) continue;
      kept++;
      for (const c of comp) { const x = (c % W) - 1, y = Math.floor(c / W) - 1, k = `${x0 + Math.floor(x / N)}_${y0 + Math.floor(y / N)}`; if (!out.has(k)) out.set(k, Buffer.alloc((N * N) >> 3)); const g = (y % N) * N + (x % N); out.get(k)[g >> 3] |= 1 << (g & 7); }
    }
  }
}
const parts = [Buffer.from("TRL1")];
for (const [k, b] of [...out].sort()) parts.push(Buffer.from(k.split("_").map(Number)), b);
const file = path.join(HERE, "..", "data", `trails-${cont}.bin`);
fs.writeFileSync(file, zlib.gzipSync(Buffer.concat(parts), { level: 9 }));
console.log(`continent ${cont} : ${byTex.size} textures de terre, ${kept} sentiers, ${out.size} blocs, ${Math.round(fs.statSync(file).size / 1024)} Ko`);
