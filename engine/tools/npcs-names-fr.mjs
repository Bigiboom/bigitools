// Noms français des PNJ cités par les guides que la base n'a qu'en anglais : infobulles Wowhead Forever (locale française).
// Sortie : engine/data/quests/pnj-fr.json { "nom anglais": "nom français" }. Reprise possible. Usage : node engine/tools/npcs-names-fr.mjs
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GD = path.join(ROOT, "engine/data/guides");
const OUT = path.join(ROOT, "engine/data/quests/pnj-fr.json");
const G = new DatabaseSync(path.join(ROOT, "data/game.db"), { readOnly: true });
const names = new Set();
for (const src of ["rxp", "polestar"]) for (const f of fs.readdirSync(path.join(GD, src)).filter((f) => f.endsWith(".json") && f !== "index.json")) {
  const g = JSON.parse(fs.readFileSync(path.join(GD, src, f), "utf8"));
  for (const s of g.steps) for (const a of s.actions) { if (["target", "mob", "unitscan"].includes(a.t)) for (const n of a.names || [a.name]) if (n) names.add(n); if (a.npc) names.add(`#${a.npc}`); }
}
const byEn = G.prepare("SELECT id, name, name_en FROM npc WHERE name_en = ? LIMIT 1"), byId = G.prepare("SELECT id, name, name_en FROM npc WHERE id = ?");
const todo = new Map();
for (const n of names) { const r = n.startsWith("#") ? byId.get(Number(n.slice(1))) : byEn.get(n); if (r && r.name === r.name_en) todo.set(r.name_en, r.id); }
const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
let ok = 0, same = 0, miss = 0;
for (const [en, id] of todo) {
  if (done[en]) continue;
  try {
    const r = await fetch(`https://nether.wowhead.com/forever/tooltip/npc/${id}?locale=2`, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    const d = r.ok ? await r.json() : null;
    if (d?.name && d.name !== en && !d.name.startsWith("[")) { done[en] = d.name; ok++; } else if (d?.name) same++; else miss++;
  } catch { miss++; }
  if ((ok + same + miss) % 50 === 0) fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
  await new Promise((res) => setTimeout(res, 300));
}
fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
console.log(`${todo.size} PNJ : ${ok} noms français, ${same} identiques en français, ${miss} sans réponse`);
