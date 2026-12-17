// Transports de Forever (bateaux, zeppelins, dirigeables, tram) et portails : table de Polestar (Polestar/Nav/TravelData.lua, GPL-3,
// d'après les tables du client Forever, CMaNGOS classic-db et Shortest Path Forever de Cillian Berragan, GPL-3).
// Sortie : engine/data/transports.json (même licence, voir engine/data/guides/polestar/LICENSE).
// Usage : node engine/tools/transports-build.mjs [dossier AddOns]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LuaReader } from "../src/lua.js";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ADDONS = process.argv[2] || "C:/Program Files (x86)/World of Warcraft/_forever_/Interface/AddOns";
const src = fs.readFileSync(path.join(ADDONS, "Polestar", "Nav", "TravelData.lua"), "utf8");
const block = (name) => { const i = src.indexOf(`\t${name} = {`); if (i < 0) throw new Error(`section ${name} absente`); const j = src.indexOf("\n\t},", i); return src.slice(src.indexOf("\n", i) + 1, j); };
const end = (e) => ({ name: e[0], cont: e[1], wx: e[2], wy: e[3], uimap: e[4], x: e[5], y: e[6], area: e[8] ?? null }); // tableau Lua lu à partir de 0
const rows = (name) => block(name).split("\n").map((l) => l.trim()).filter((l) => l.startsWith("{")).map((l) => { const r = new LuaReader(l.replace(/,$/, "")); return r.readValue(); });
const transports = rows("transports").map((t) => ({ id: t.id, kind: t.kind, faction: t.faction ?? 3, a: end(t.a), b: end(t.b), ab: t.ab, ba: t.ba, waitA: t.waitA ?? 0, waitB: t.waitB ?? 0 }));
const portals = rows("portals").map((p) => ({ id: p.id, name: p.name, a: end(p.a), b: end(p.b), seconds: p.seconds ?? 5, item: p.item ?? null, npc: p.npc ?? null, faction: p.faction ?? 3, race: p.race ?? null }));
const out = { _source: "Polestar (Nav/TravelData.lua), GPL-3 ; tables du client Forever, CMaNGOS classic-db, Shortest Path Forever (Cillian Berragan, GPL-3)", transports, portals };
fs.writeFileSync(path.join(ROOT, "engine", "data", "transports.json"), JSON.stringify(out, null, 1));
console.log(`${transports.length} transports (${[...new Set(transports.map((t) => t.kind))].join(", ")}), ${portals.length} portails`);
