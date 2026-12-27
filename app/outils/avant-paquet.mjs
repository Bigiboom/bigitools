// beforePack d'electron-builder : appelé pour chaque machine visée, quel que soit le chemin de construction (npm run dist:win,
// npx electron-builder, GitHub Actions). Sans BigiUI complet et contrôlé, pas d'installeur.
import fs from "node:fs";
import { prepare } from "./paquet-bigiui.mjs";
// Bibliothèques chargées par l'app une fois installée. Sans elles, l'installeur se construit quand même, mais la carte en relief,
// le personnage en 3D, les images et les sons du jeu ne marchent pas (cas des versions Windows jusqu'à la 1.0.5).
export const REQUIS = ["vendor/wow.export/node_modules/vue/dist/vue.cjs.js", "vendor/wow.export/node_modules/webp-wasm/package.json", "engine/node_modules/@modelcontextprotocol/server/package.json", "engine/node_modules/wasmoon/dist/glue.wasm", "addon/BigiTools/Nav3D/Backend3D.lua"];
export function exigeBibliotheques(racine = new URL("../../", import.meta.url)) {
  const manque = REQUIS.filter((f) => !fs.existsSync(new URL(f, racine)));
  if (manque.length) throw new Error(`Bibliothèques absentes, à installer avec « npm install » à la racine : ${manque.join(", ")}`);
}
export default async function avantPaquet() { exigeBibliotheques(); prepare(); }
