// Images de la flèche du guide en jeu, style « Anneau » (addon\BigiTools\Arrow*.tga) : dessin original, calculé ici.
//  - ArrowRing : anneau fixe (cercle clair fin sur une ombre, point au centre) ; jamais teinté ;
//  - Arrow     : partie qui tourne et prend la couleur de la direction (vert = droit devant, rouge = derrière) :
//                arc lumineux sur l'anneau, pointe à l'extérieur, chevron au centre ; blanche, l'addon la teinte ;
//  - ArrowGlow : halo de cette partie (flou), teinté pareil, plus fort quand le joueur est dans l'axe.
// Tout pointe vers le haut, centré : ça tourne sans être coupé. 128 px, affiché en 64.
// Aperçu : node tools/make-arrow.mjs --apercu <dossier> écrit aussi les calques en RGBA brut pour un montage.
import fs from "node:fs";
import path from "node:path";

const N = 128, SS = 4; // 4 × 4 échantillons par pixel : bords lisses
const OUT = new URL("../../addon/BigiTools/", import.meta.url);
const clamp = (v) => Math.max(0, Math.min(1, v));
const seg = (x, y, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, k = clamp(((x - ax) * vx + (y - ay) * vy) / Math.max(1e-9, vx * vx + vy * vy)); return Math.hypot(x - ax - k * vx, y - ay - k * vy); };
const inTri = (x, y, [a, b, c]) => { const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); const d = [s(a, b), s(b, c), s(c, a)]; return d.every((v) => v >= 0) || d.every((v) => v <= 0); };

// calque : f(x, y) -> [blanc 0..1, opacité 0..1] ; x vers la droite, y vers le BAS, en [-1, 1]
function layer(f) {
  const v = new Float32Array(N * N), a = new Float32Array(N * N);
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    let sv = 0, sa = 0;
    for (let i = 0; i < SS; i++) for (let j = 0; j < SS; j++) {
      const r = f(((px + (i + 0.5) / SS) / N) * 2 - 1, ((py + (j + 0.5) / SS) / N) * 2 - 1);
      if (r) { sv += r[0] * r[1]; sa += r[1]; }
    }
    a[py * N + px] = sa / (SS * SS); v[py * N + px] = sa ? sv / sa : 0;
  }
  return { v, a };
}
// flou gaussien de l'opacité (halo)
function blur(a, sigma) {
  const R = Math.ceil(sigma * 3), K = [];
  let s = 0;
  for (let i = -R; i <= R; i++) { const w = Math.exp(-(i * i) / (2 * sigma * sigma)); K.push(w); s += w; }
  const k = K.map((w) => w / s), tmp = new Float32Array(N * N), out = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let i = -R; i <= R; i++) { const xx = x + i; if (xx >= 0 && xx < N) t += a[y * N + xx] * k[i + R]; } tmp[y * N + x] = t; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let i = -R; i <= R; i++) { const yy = y + i; if (yy >= 0 && yy < N) t += tmp[yy * N + x] * k[i + R]; } out[y * N + x] = t; }
  return out;
}
function tga({ v, a }) {
  const buf = Buffer.alloc(18 + N * N * 4);
  buf[2] = 2; buf.writeUInt16LE(N, 12); buf.writeUInt16LE(N, 14); buf[16] = 32; buf[17] = 0x28; // TGA 32 bits, origine en haut à gauche
  for (let i = 0; i < N * N; i++) { const o = 18 + i * 4, g = Math.round(clamp(v[i]) * 255); buf[o] = buf[o + 1] = buf[o + 2] = g; buf[o + 3] = Math.round(clamp(a[i]) * 255); }
  return buf;
}

// ---------------------------------------------------------------- formes
const RING = 0.76; // rayon de l'anneau
const TIP = [[0, -0.99], [0.13, -0.8], [-0.13, -0.8]]; // pointe hors de l'anneau
const lit = (x, y) => { // arc qui s'efface sur les côtés, pointe, chevron central : ce qui tourne et se teinte
  const r = Math.hypot(x, y), ang = Math.atan2(x, -y);
  let a = 0;
  if (Math.abs(r - RING) < 0.045) a = Math.max(a, clamp(1 - Math.abs(ang) / 0.75) ** 1.5);
  if (inTri(x, y, TIP)) a = 1;
  if (Math.min(seg(x, y, -0.2, 0.08, 0, -0.14), seg(x, y, 0, -0.14, 0.2, 0.08)) < 0.05) a = 1;
  return a > 0 ? [1, a] : null;
};
const ring = layer((x, y) => {
  const r = Math.hypot(x, y);
  if (r < 0.05) return [1, 0.9]; // point central
  if (Math.abs(r - RING) < 0.02) return [1, 0.45]; // cercle clair
  if (Math.abs(r - RING) < 0.05) return [0, 0.45]; // ombre de part et d'autre : lisible sur fond clair
  return null;
});
const needle = layer(lit);
const glow = { v: new Float32Array(N * N).fill(1), a: blur(needle.a, 3).map((x) => clamp(x * 0.9)) };

const LAYERS = { ArrowRing: ring, Arrow: needle, ArrowGlow: glow };
for (const [name, l] of Object.entries(LAYERS)) fs.writeFileSync(new URL(`${name}.tga`, OUT), tga(l));
console.log("flèche Anneau :", Object.keys(LAYERS).map((n) => `${n}.tga`).join(", "));

const i = process.argv.indexOf("--apercu");
if (i > 0) {
  const dir = process.argv[i + 1];
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, l] of Object.entries(LAYERS)) {
    const b = Buffer.alloc(N * N * 4);
    for (let k = 0; k < N * N; k++) { const g = Math.round(clamp(l.v[k]) * 255); b[k * 4] = b[k * 4 + 1] = b[k * 4 + 2] = g; b[k * 4 + 3] = Math.round(clamp(l.a[k]) * 255); }
    fs.writeFileSync(path.join(dir, `${name}.rgba`), b);
  }
}
