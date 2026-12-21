// Carte des pentes infranchissables d'un continent, pour les longs trajets (pathing.js, groundDists).
// Les cartes de marche de Polestar ne connaissent que les bâtiments, l'eau et les obstacles : elles laissent passer à travers les
// montagnes (18/12/2026 : tracé de Long-Guet à Reflet-de-Lune par-dessus la chaîne de Berceau-de-l'Hiver). Le relief vient du
// terrain du jeu (blocs téléchargés une fois et gardés dans data\pathing par pathing.js).
// Résultat : engine/data/slope-<continent>.bin, livré avec l'app (les joueurs n'ont rien à télécharger) :
//   en-tête 8 octets (« SLP1 », largeur et hauteur en cases sur 2 octets), puis 1 bit par case de 8 m (64 par bloc) : 1 = trop raide.
// Usage : node engine/tools/slope-build.mjs 1   (Kalimdor ; 0 = Royaumes de l'Est)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cont = Number(process.argv[2] ?? 1);
const P = await import("../src/pathing.js");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { DATA_DIR } = await import("../src/paths.js");
const RN = 64, N = 128, MAX_SLOPE = 50, CELL = 533.33333 / N;
const tiles = fs.readdirSync(path.join(DATA_DIR, "pathing")).filter((f) => f.startsWith(`nav-${cont}-`)).map((f) => f.slice(`nav-${cont}-`.length, -4).split("_").map(Number));
const W = 64 * RN, H = 64 * RN, bits = new Uint8Array((W * H) >> 3);
let done = 0, failed = 0;
const t0 = Date.now();
for (const [tx, ty] of tiles) {
  let t;
  try { t = await P.tileData(cont, tx, ty); } catch (e) { failed++; console.log(`bloc ${tx}_${ty} : ${e.message}`); continue; }
  for (let cy = 0; cy < RN; cy++) for (let cx = 0; cx < RN; cx++) {
    // une case de 8 m est trop raide si TOUTES ses 4 cases fines le sont (et ne sont pas des trous de terrain, entrées de grotte)
    let ok = false;
    for (let y = cy * 2; y < cy * 2 + 2 && !ok; y++) for (let x = cx * 2; x < cx * 2 + 2 && !ok; x++) {
      const h00 = t.H[y * 129 + x], h10 = t.H[y * 129 + x + 1], h01 = t.H[(y + 1) * 129 + x], h11 = t.H[(y + 1) * 129 + x + 1];
      if ([h00, h10, h01, h11].some(Number.isNaN) || t.HOLE[y * N + x]) { ok = true; break; } // pas de terrain (bâtiment, grotte) : la carte de marche décide
      const slope = Math.atan(Math.max(Math.abs(h10 - h00), Math.abs(h01 - h00), Math.abs(h11 - h10), Math.abs(h11 - h01)) / CELL) * 180 / Math.PI;
      if (slope <= MAX_SLOPE) ok = true;
    }
    if (!ok) { const g = (ty * RN + cy) * W + tx * RN + cx; bits[g >> 3] |= 1 << (g & 7); }
  }
  if (++done % 25 === 0) console.log(`${done}/${tiles.length} blocs (${Math.round((Date.now() - t0) / 1000)} s)`);
}
const head = Buffer.alloc(8); head.write("SLP1", 0, "ascii"); head.writeUInt16LE(W, 4); head.writeUInt16LE(H, 6);
const out = path.join(HERE, "..", "data", `slope-${cont}.bin`);
fs.writeFileSync(out, Buffer.concat([head, Buffer.from(bits)]));
console.log(`${done} blocs, ${failed} en échec. ${out} (${Math.round((8 + bits.length) / 1024)} Ko)`);
