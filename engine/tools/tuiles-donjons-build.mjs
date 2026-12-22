// Identifiants des fichiers de carte des donjons classiques (12 tuiles par étage), d'après l'index de wago.tools, trop lent pour l'affichage.
// Sortie : engine/data/tuiles-donjons.json { "interface/worldmap/x/x1_": [12 identifiants] }. Usage : node engine/tools/tuiles-donjons-build.mjs
import fs from "node:fs";
import path from "node:path";
import { packDir } from "../src/packs.js";

const src = fs.readFileSync(path.join(packDir("journal"), "Core", "Journal.lua"), "utf8");
const r = await fetch("https://wago.tools/api/files?search=interface/worldmap/&product=wowf", { headers: { "User-Agent": "bigitools-local/0.1" } });
if (!r.ok) throw new Error(`wago.tools ${r.status}`);
const ids = new Map(Object.entries(await r.json()).map(([id, f]) => [String(f).toLowerCase(), Number(id)]));
const prefixes = [...new Set([...src.matchAll(/tiles = "([^"]+)"/g)].map((m) => m[1].replace(/\\+/g, "/").toLowerCase()))].sort();
const rows = prefixes.map((p) => [p, Array.from({ length: 12 }, (_, k) => ids.get(`${p}${k + 1}.blp`) || null)]);
fs.writeFileSync(new URL("../data/tuiles-donjons.json", import.meta.url), `{\n${rows.map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
console.log(`${rows.length} étages, incomplets : ${rows.filter(([, v]) => v.includes(null)).map(([k]) => k).join(", ") || "aucun"}`);
