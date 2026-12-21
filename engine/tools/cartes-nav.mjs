// Met à jour les cartes de marche livrées (engine/data/nav) depuis un Polestar_Nav plus récent, ainsi que sa licence et ses crédits.
// Usage : node engine/tools/cartes-nav.mjs "<dossier Interface/AddOns contenant Polestar_Nav>"
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { importPolestar, polestarVersion } from "../src/navgrid.js";

const ADDONS = process.argv[2];
if (!ADDONS || !polestarVersion(ADDONS)) { console.error("Indiquer le dossier AddOns qui contient Polestar_Nav."); process.exit(1); }
const OUT = fileURLToPath(new URL("../data/nav/", import.meta.url));
for (const cont of [0, 1, 2991]) { importPolestar(ADDONS, cont, OUT); console.log(`carte ${cont} : importée`); }
for (const f of ["LICENSE", "CREDITS.md"]) fs.copyFileSync(path.join(ADDONS, "Polestar_Nav", f), path.join(OUT, f));
console.log(`Polestar_Nav ${polestarVersion(ADDONS)} : cartes, licence et crédits copiés dans ${OUT}`);
