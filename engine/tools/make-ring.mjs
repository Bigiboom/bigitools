// Images de l'anneau (addon/BigiTools/Ring*.tga) : blanches, teintées en jeu. Usage : node engine/tools/make-ring.mjs
import fs from "node:fs";
const OUT = new URL("../../addon/BigiTools/", import.meta.url);
function tga(name, size, alpha) {
  const h = Buffer.alloc(18); h[2] = 2; h.writeUInt16LE(size, 12); h.writeUInt16LE(size, 14); h[16] = 32; h[17] = 0x28; // origine en haut à gauche
  const px = Buffer.alloc(size * size * 4, 255), S = 6;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { // moyenne de 36 mesures par pixel : bords lisses
    let a = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) a += alpha(x + (i + 0.5) / S - size / 2, y + (j + 0.5) / S - size / 2);
    px[(y * size + x) * 4 + 3] = Math.round((a / (S * S)) * 255);
  }
  fs.writeFileSync(new URL(name, OUT), Buffer.concat([h, px]));
}
const line = (x, y, r, w) => Math.max(0, Math.min(1, w / 2 + 0.5 - Math.abs(Math.hypot(x, y) - r)));
tga("RingDot.tga", 16, (x, y) => (Math.hypot(x, y) <= 7.4 ? 1 : 0));
tga("RingLine.tga", 256, (x, y) => line(x, y, 122, 1.1));
tga("RingArc.tga", 256, (x, y) => { // trois traînées de lumière, tête vive et queue qui s'efface
  const t = ((Math.atan2(y, x) / (2 * Math.PI) + 1) * 3) % 1;
  return line(x, y, 122, 1.5) * Math.max(0, 1 - t / 0.66) ** 1.6;
});
tga("RingNorth.tga", 32, (x, y) => (y < 11 && y > -13 && Math.abs(x) < (y + 13) * 0.42 && Math.abs(x) > (y - 5) * 1.1 ? 1 : 0));
