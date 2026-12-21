// Noms français des objets du monde (coffres, plans, feux…) cités par les guides, que la base du jeu n'a pas en français (contenu neuf de
// Forever) : infobulles Wowhead Forever (locale française). Sortie : engine/data/guides/objets-fr.json { id: nom }. Reprise possible.
// Usage : node engine/tools/objects-names-fr.mjs
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GD = path.join(ROOT, "engine/data/guides"), OUT = path.join(GD, "objets-fr.json");
const db = new DatabaseSync(path.join(process.env.BIGITOOLS_DATA || path.join(ROOT, "data"), "game.db"), { readOnly: true });
const ids = new Set();
for (const src of ["rxp", "polestar"]) for (const f of fs.readdirSync(path.join(GD, src)).filter((f) => f.endsWith(".json") && f !== "index.json")) {
  const t = fs.readFileSync(path.join(GD, src, f), "utf8");
  for (const m of t.matchAll(/\{object:(\d+)\}|"object":(\d+)|"fromKind":"object","fromId":(\d+)/g)) ids.add(Number(m[1] || m[2] || m[3]));
}
// noms anglais des lieux (repères des guides Polestar) : pour traduire les panneaux (« Boat to Auberdine », « Old Town »)
const areasEn = {};
for (const f of fs.readdirSync(path.join(GD, "polestar")).filter((f) => f.endsWith(".json") && f !== "index.json")) {
  const g = JSON.parse(fs.readFileSync(path.join(GD, "polestar", f), "utf8"));
  for (const [k, v] of Object.entries(g.names || {})) { const m = /^(area|zone):(\d+)$/.exec(k); if (m && v && !areasEn[v]) areasEn[v] = `${m[1]}:${m[2]}`; }
}
fs.writeFileSync(path.join(GD, "lieux-en.json"), JSON.stringify(areasEn));
console.log(`${Object.keys(areasEn).length} noms de lieux anglais`);
const q = db.prepare("SELECT name, name_en FROM object WHERE id = ?");
const todo = [...ids].filter((id) => { const r = q.get(id); return !r || !r.name || r.name === r.name_en; });
const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
let n = 0, miss = 0;
for (const id of todo) {
  if (done[id] !== undefined) continue;
  try {
    const r = await fetch(`https://nether.wowhead.com/forever/tooltip/object/${id}?locale=2`, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    const d = r.ok ? await r.json() : null;
    if (d?.name) { done[id] = d.name.replace(/\u00a0/g, " ").replace(/’/g, "'"); n++; } else { done[id] = null; miss++; }
  } catch { miss++; }
  if ((n + miss) % 50 === 0) fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
  await new Promise((res) => setTimeout(res, 250));
}
fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
console.log(`${ids.size} objets cités, ${todo.length} sans nom français en base, ${n} trouvés, ${miss} sans réponse`);
