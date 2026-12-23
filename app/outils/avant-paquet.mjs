// beforePack d'electron-builder : appelé pour chaque machine visée, quel que soit le chemin de construction (npm run dist:win,
// npx electron-builder, GitHub Actions). Sans BigiUI complet et contrôlé, pas d'installeur.
import { prepare } from "./paquet-bigiui.mjs";
export default async function avantPaquet() { prepare(); }
