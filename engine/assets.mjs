// Polices et textures d'interface de WoW : extraites du jeu installé du joueur au premier lancement (jamais distribuées
// avec BigiTools : ce sont des fichiers de Blizzard). Lecture par le moteur de wow.export (terrain.mjs gameFiles).
import fs from "node:fs";
import path from "node:path";
import { decodeBLP, encodePNG } from "./tools/blp2png.js";
import { hasFile, saveFile } from "./src/files.js";

// FileDataID (listfile communautaire wowdev) -> fichier de l'app
export const FONTS = { "FRIZQT__.TTF": 615960, "SKURRI.TTF": 615961, "MORPHEUS.TTF": 615962 };
export const TEXTURES = {
  "bg-eastern-kingdoms": 7963776, "bg-kalimdor": 7963779, "bg-zephras": 7950679,
  "gold-border": 131076, "tooltip-border": 137057, "dialog-bg-dark": 312922, "rock-bg": 374155,
  "parchment": 530420, "xp-bar": 386851, "quickslot": 130841, "empty-slot": 130764,
  "slot-ammo": 136510, "slot-bag": 136511, "slot-chest": 136512, "slot-feet": 136513, "slot-finger": 136514,
  "slot-hands": 136515, "slot-head": 136516, "slot-legs": 136517, "slot-mainhand": 136518, "slot-neck": 136519,
  "slot-ranged": 136520, "slot-back": 136521, "slot-relic": 136522, "slot-rfinger": 136523, "slot-offhand": 136524,
  "slot-shirt": 136525, "slot-shoulder": 136526, "slot-tabard": 136527, "slot-trinket": 136528, "slot-waist": 136529,
  "slot-wrists": 136530, "slot-background": 136531,
  "bug-help": 605711, "bug-micro-up": 130788, "bug-micro-down": 130787, // bouton « Signaler un bug » (icônes d'aide de Blizzard)
};

const fontPath = (dir, f) => path.join(dir, "fonts", f);
const texPath = (dir, n) => path.join(dir, "ui", n + ".png");

export function missingAssets(dir) {
  return [
    ...Object.keys(FONTS).filter((f) => !hasFile(fontPath(dir, f))).map((f) => ({ kind: "font", name: f, id: FONTS[f] })),
    ...Object.keys(TEXTURES).filter((n) => !hasFile(texPath(dir, n))).map((n) => ({ kind: "tex", name: n, id: TEXTURES[n] })),
  ];
}

// gameFiles(ids) -> Buffer[] (terrain.mjs) ; renvoie le nombre de fichiers écrits et ceux qui ont échoué
export async function extractAssets(dir, gameFiles) {
  const todo = missingAssets(dir);
  if (!todo.length) return { written: 0, failed: [] };
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });
  fs.mkdirSync(path.join(dir, "ui"), { recursive: true });
  const bufs = await gameFiles(todo.map((t) => t.id));
  let written = 0;
  const failed = [];
  todo.forEach((t, i) => {
    const b = bufs[i];
    if (!b?.length) { failed.push(t.name); return; }
    try {
      if (t.kind === "font") saveFile(fontPath(dir, t.name), b);
      else {
        let { w, h, rgba } = decodeBLP(b);
        if (t.name.startsWith("bg-")) ({ h, rgba } = cropLetterbox(w, h, rgba));
        saveFile(texPath(dir, t.name), encodePNG(w, h, rgba));
      }
      written++;
    } catch { failed.push(t.name); }
  });
  return { written, failed };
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
