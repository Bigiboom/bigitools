// Faits tirés d'EG Link output (Efficient Games, CC BY 4.0, https://github.com/JIVESCORP/eg-link-output-wowf), téléchargés dans data/raw/eglink :
//  - XP payée par chaque quête (rendus relevés par les joueurs, toutes versions du jeu) -> engine/data/quests/xp.json { id: xp pleine }
//  - dégâts par seconde de chaque arme (infobulles du jeu, absents des fichiers du client) -> engine/data/items/armes-dps.json { id: dps }
// Usage : node engine/tools/eglink-build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const RAW = path.join(ROOT, "data/raw/eglink");
const NOTE = "Données d'Efficient Games (https://efficient.games), licence CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) : EG Link output, World of Warcraft: Forever. Réduites par BigiTools (XP pleine par quête, DPS par arme).";
// XP : la récompense pleine est la plus haute vue (au-delà de quelques niveaux au-dessus de la quête, le jeu la réduit)
const xp = {};
for (const f of fs.readdirSync(RAW).filter((f) => f.startsWith("turn_ins."))) {
  const d = JSON.parse(fs.readFileSync(path.join(RAW, f), "utf8"));
  for (const [id, rows] of Object.entries(d.quests || {})) for (const r of rows) if (r.xp > 0 && r.level < 60) xp[id] = Math.max(xp[id] || 0, r.xp);
}
const dps = {};
const tt = JSON.parse(fs.readFileSync(path.join(RAW, "tooltip_scan.enUS.json"), "utf8"));
for (const [id, it] of Object.entries(tt.items || {})) { const v = it.stats?.ITEM_MOD_DAMAGE_PER_SECOND_SHORT; if (v) dps[id] = Math.round(v * 100) / 100; }
fs.mkdirSync(path.join(ROOT, "engine/data/items"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "engine/data/quests/xp.json"), JSON.stringify({ _source: NOTE, xp }));
fs.writeFileSync(path.join(ROOT, "engine/data/items/armes-dps.json"), JSON.stringify({ _source: NOTE, dps }));
fs.writeFileSync(path.join(ROOT, "engine/data/items/README.md"), `# Données d'objets\n\n- \`armes-dps.json\` : ${NOTE}\n`);
console.log(`${Object.keys(xp).length} quêtes avec XP, ${Object.keys(dps).length} armes avec DPS`);
