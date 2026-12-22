// Quêtes, boss et butin des donjons et raids : identifiants relevés dans l'addon Dungeon Journal (Exehn), copie faite en jeu par
// l'addon BigiTools (data/dungeon-journal.json, corrections de l'addon comprises). Sortie : engine/data/donjons-journal.json.
// Usage : node engine/tools/donjons-journal-build.mjs
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DATA_DIR, GAME_DB } from "../src/paths.js";

const j = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "dungeon-journal.json"), "utf8"));
const known = new DatabaseSync(GAME_DB, { readOnly: true }).prepare("SELECT 1 FROM quest WHERE id = ?");
const pages = {};
for (const name of Object.keys(j.pages).sort()) {
  const p = j.pages[name];
  // nom de quête gardé seulement si la base du jeu ne connaît pas la quête
  pages[name] = { level: p.level, quests: p.quests.map((q) => ({ ...q, name: known.get(q.id) ? null : q.name })), bosses: p.bosses };
}
const out = new URL("../data/donjons-journal.json", import.meta.url);
fs.writeFileSync(out, `{"source":"relevé ${j.version}, par Exehn","version":"${j.version}","pages":{\n${Object.entries(pages).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n")}},\n"chains":${JSON.stringify(j.chains)}}\n`);
console.log(`${Object.keys(pages).length} pages, ${Object.values(pages).reduce((n, p) => n + p.quests.length, 0)} quêtes, ${Object.keys(j.chains).length} chaînes`);
