// Liste des quêtes qui existent dans WoW Forever, tirée de la base de quêtes de Polestar (Polestar_QuestDB, GPL-3, compilée par
// ses auteurs à partir des données de Forever). Seulement les numéros de quête : sert à savoir si une quête existe (la table QuestV2
// du client est incomplète : elle omet des centaines de vraies quêtes). Lancer quand Polestar_QuestDB est mis à jour :
//   node engine/tools/forever-quests-build.mjs   (dossier du jeu : WOW_DIR de paths.js)
import fs from "node:fs";
import path from "node:path";
import { WOW_DIR } from "../src/paths.js";

const src = path.join(WOW_DIR, "Interface", "AddOns", "Polestar_QuestDB", "Quests.lua");
const s = fs.readFileSync(src, "utf8");
const ids = [...new Set([...s.matchAll(/^(\d+)\t/gm)].map((m) => Number(m[1])))].sort((a, b) => a - b);
if (ids.length < 5000) throw new Error(`Liste trop courte (${ids.length}) : format de Polestar_QuestDB changé ?`);
const out = new URL("../data/quests/forever-ids.json", import.meta.url);
fs.writeFileSync(out, JSON.stringify({ _source: "Polestar_QuestDB (Polestar, GPL-3) : numéros des quêtes de WoW Forever, compilés par ses auteurs. Numéros seulement.", ids }));
console.log(`${ids.length} quêtes -> ${out.pathname}`);
