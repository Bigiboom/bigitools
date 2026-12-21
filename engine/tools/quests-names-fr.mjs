// Noms français des quêtes des guides que la base du jeu n'a pas (contenu neuf de Forever) ou n'a qu'en anglais :
// infobulles Wowhead Forever (locale française). Sortie : engine/data/quests/noms-fr.json { id: { nom, texte } }. Reprise possible.
// Usage : node engine/tools/quests-names-fr.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const DIR = path.join(ROOT, "engine/data/quests");
const OUT = path.join(DIR, "noms-fr.json");
const issues = JSON.parse(fs.readFileSync(path.join(DIR, "alignement.json"), "utf8"));
const ids = [...new Set(issues.filter((x) => x.type === "quete_inconnue" || x.type === "nom_non_traduit" || x.type === "objectif_sans_texte_fr").map((x) => Math.abs(x.quest)))];
const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const text = (html) => String(html || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\n\s+/g, "\n").trim();
let n = 0, miss = 0;
for (const id of ids) {
  if (done[id]) continue;
  try {
    const r = await fetch(`https://nether.wowhead.com/forever/tooltip/quest/${id}?locale=2`, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    if (r.ok) { const d = await r.json(); if (d.name) { done[id] = { nom: d.name, texte: text(d.tooltip).slice(0, 600) }; n++; } else miss++; } else miss++;
  } catch { miss++; }
  if ((n + miss) % 25 === 0) fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
  await new Promise((res) => setTimeout(res, 300));
}
fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
console.log(`${ids.length} quêtes, ${n} noms trouvés, ${miss} sans réponse`);
