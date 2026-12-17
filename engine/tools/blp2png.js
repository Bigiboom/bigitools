// Convertit une texture BLP2 de WoW (palette, DXT1/3/5, ARGB) en PNG. Usage : node blp2png.js in.blp out.png
import fs from "node:fs";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";

export function decodeBLP(buf) {
  if (buf.toString("ascii", 0, 4) !== "BLP2") throw new Error("Pas un BLP2");
  const enc = buf[8], alphaSize = buf[9], pref = buf[10];
  const w = buf.readUInt32LE(12), h = buf.readUInt32LE(16);
  const off = buf.readUInt32LE(20), size = buf.readUInt32LE(20 + 64);
  const data = buf.subarray(off, off + size);
  const out = Buffer.alloc(w * h * 4);
  if (enc === 1) {
    const pal = buf.subarray(148, 148 + 1024);
    for (let i = 0; i < w * h; i++) {
      const p = data[i] * 4;
      out[i * 4] = pal[p + 2]; out[i * 4 + 1] = pal[p + 1]; out[i * 4 + 2] = pal[p];
      let a = 255;
      if (alphaSize === 8) a = data[w * h + i];
      else if (alphaSize === 1) a = (data[w * h + (i >> 3)] >> (i & 7)) & 1 ? 255 : 0;
      else if (alphaSize === 4) a = ((data[w * h + (i >> 1)] >> ((i & 1) * 4)) & 15) * 17;
      out[i * 4 + 3] = a;
    }
  } else if (enc === 3) {
    for (let i = 0; i < w * h; i++) {
      out[i * 4] = data[i * 4 + 2]; out[i * 4 + 1] = data[i * 4 + 1]; out[i * 4 + 2] = data[i * 4]; out[i * 4 + 3] = data[i * 4 + 3];
    }
  } else if (enc === 2) {
    const kind = alphaSize <= 1 ? 1 : pref === 7 ? 5 : 3;
    const bs = kind === 1 ? 8 : 16;
    let p = 0;
    for (let by = 0; by < Math.max(1, h / 4); by++) for (let bx = 0; bx < Math.max(1, w / 4); bx++) {
      const blk = data.subarray(p, p + bs); p += bs;
      const cOff = kind === 1 ? 0 : 8;
      const c0 = blk.readUInt16LE(cOff), c1 = blk.readUInt16LE(cOff + 2);
      const rgb = (c) => [((c >> 11) & 31) * 255 / 31, ((c >> 5) & 63) * 255 / 63, (c & 31) * 255 / 31];
      const a0 = rgb(c0), a1 = rgb(c1);
      const cols = [a0, a1];
      if (kind !== 1 || c0 > c1) {
        cols.push(a0.map((v, k) => (2 * v + a1[k]) / 3), a0.map((v, k) => (v + 2 * a1[k]) / 3));
      } else {
        cols.push(a0.map((v, k) => (v + a1[k]) / 2), [0, 0, 0]);
      }
      const bits = blk.readUInt32LE(cOff + 4);
      let alphas = null;
      if (kind === 5) {
        const al0 = blk[0], al1 = blk[1];
        const tbl = [al0, al1];
        if (al0 > al1) for (let k = 1; k < 7; k++) tbl.push(((7 - k) * al0 + k * al1) / 7);
        else { for (let k = 1; k < 5; k++) tbl.push(((5 - k) * al0 + k * al1) / 5); tbl.push(0, 255); }
        let ab = 0n;
        for (let k = 0; k < 6; k++) ab |= BigInt(blk[2 + k]) << BigInt(8 * k);
        alphas = []; for (let k = 0; k < 16; k++) alphas.push(tbl[Number((ab >> BigInt(3 * k)) & 7n)]);
      } else if (kind === 3) {
        alphas = []; for (let k = 0; k < 16; k++) alphas.push(((blk[k >> 1] >> ((k & 1) * 4)) & 15) * 17);
      }
      for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
        const x = bx * 4 + px, y = by * 4 + py;
        if (x >= w || y >= h) continue;
        const k = py * 4 + px;
        const ci = (bits >> (2 * k)) & 3;
        const c = cols[ci];
        const o = (y * w + x) * 4;
        out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2];
        out[o + 3] = alphas ? alphas[k] : kind === 1 && c0 <= c1 && ci === 3 ? 0 : 255;
      }
    }
  } else throw new Error("Encodage BLP inconnu " + enc);
  return { w, h, rgba: out };
}

export function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// ligne de commande seulement quand ce fichier est lancé lui-même (pas quand un autre module l'importe avec ses propres arguments)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv[2] && process.argv[3]) {
  const { w, h, rgba } = decodeBLP(fs.readFileSync(process.argv[2]));
  fs.writeFileSync(process.argv[3], encodePNG(w, h, rgba));
  console.log(`${process.argv[3]} ${w}x${h}`);
}
