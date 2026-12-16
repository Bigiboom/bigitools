// Télécharge les textures d'interface de WoW Forever (wago.tools) et les convertit en PNG pour l'app.
import fs from "node:fs";
import path from "node:path";
import { decodeBLP, encodePNG } from "./blp2png.js";

const OUT = path.resolve(import.meta.dirname, "..", "..", "app", "renderer", "assets", "ui");
fs.mkdirSync(OUT, { recursive: true });

const FILES = {
  "bg-eastern-kingdoms": 7963776, "bg-kalimdor": 7963779, "bg-zephras": 7950679,
  "gold-border": 131076, "tooltip-border": 137057, "dialog-bg-dark": 312922, "rock-bg": 374155,
  "parchment": 530420, "xp-bar": 386851, "quickslot": 130841, "empty-slot": 130764,
  "slot-ammo": 136510, "slot-bag": 136511, "slot-chest": 136512, "slot-feet": 136513, "slot-finger": 136514,
  "slot-hands": 136515, "slot-head": 136516, "slot-legs": 136517, "slot-mainhand": 136518, "slot-neck": 136519,
  "slot-ranged": 136520, "slot-back": 136521, "slot-relic": 136522, "slot-rfinger": 136523, "slot-offhand": 136524,
  "slot-shirt": 136525, "slot-shoulder": 136526, "slot-tabard": 136527, "slot-trinket": 136528, "slot-waist": 136529,
  "slot-wrists": 136530, "slot-background": 136531,
};

for (const [name, id] of Object.entries(FILES)) {
  const file = path.join(OUT, name + ".png");
  if (fs.existsSync(file)) continue;
  const res = await fetch(`https://wago.tools/api/casc/${id}?download&product=wowf`);
  if (!res.ok) { console.log("ÉCHEC", name, res.status); continue; }
  try {
    let { w, h, rgba } = decodeBLP(Buffer.from(await res.arrayBuffer()));
    if (name.startsWith("bg-")) ({ h, rgba } = cropLetterbox(w, h, rgba));
    fs.writeFileSync(file, encodePNG(w, h, rgba));
    console.log(name, `${w}x${h}`);
  } catch (e) {
    console.log("ÉCHEC", name, e.message);
  }
  await new Promise((r) => setTimeout(r, 1500)); // wago limite le débit
}

// Les écrans de chargement ont des bandes grises en haut et en bas : on les retire
function cropLetterbox(w, h, rgba) {
  const uniform = (y) => {
    const o = y * w * 4, r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
    for (let x = 0; x < w; x += 7) {
      const p = o + x * 4;
      if (Math.abs(rgba[p] - r) > 6 || Math.abs(rgba[p + 1] - g) > 6 || Math.abs(rgba[p + 2] - b) > 6) return false;
    }
    return true;
  };
  let top = 0, bot = h - 1;
  while (top < h / 3 && uniform(top)) top++;
  while (bot > (2 * h) / 3 && uniform(bot)) bot--;
  top += 2; bot -= 2;
  return { h: bot - top + 1, rgba: rgba.subarray(top * w * 4, (bot + 1) * w * 4) };
}
