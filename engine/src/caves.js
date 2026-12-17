// Grottes et mines (micro-cartes du jeu) pour l'onglet Carte : image tirée des fichiers du jeu (12 tuiles de 256 px, partie
// visible 1002 × 668), posée à sa place sur son continent. Positions : données d'OpenMap (licence MIT, voir data/caves.json).
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths.js";
import { decodeBLP, encodePNG } from "../tools/blp2png.js";
import { fetchCasc } from "./maps.js";

const DATA = JSON.parse(fs.readFileSync(new URL("../data/caves.json", import.meta.url), "utf8"));
const OUT = path.join(DATA_DIR, "caves");

// liste pour l'app : rectangle en blocs de terrain (x0, y0, x1, y1) sur le continent
export function caves() {
  return DATA.caves.map(({ id, nameFr, cont, rect }) => ({ id, name: nameFr, cont, rect }));
}

const building = new Map();
export async function caveImage(id) {
  const c = DATA.caves.find((x) => x.id === Number(id));
  if (!c) throw new Error(`Grotte inconnue : ${id}`);
  const file = path.join(OUT, `${c.id}.png`);
  if (!fs.existsSync(file)) {
    if (!building.has(file)) building.set(file, (async () => {
      const W = 1002, H = 668, out = Buffer.alloc(W * H * 4);
      for (let k = 0; k < 12; k++) {
        let t;
        try { t = decodeBLP(await fetchCasc(c.tiles[k])); } catch { continue; }
        const col = k % 4, row = Math.floor(k / 4);
        for (let y = 0; y < t.h && row * 256 + y < H; y++) {
          const n = Math.min(t.w, W - col * 256);
          if (n > 0) t.rgba.copy(out, ((row * 256 + y) * W + col * 256) * 4, y * t.w * 4, (y * t.w + n) * 4);
        }
      }
      fs.mkdirSync(OUT, { recursive: true });
      fs.writeFileSync(file, encodePNG(W, H, out));
    })().finally(() => building.delete(file)));
    await building.get(file);
  }
  return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
}
