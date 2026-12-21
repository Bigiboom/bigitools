// Vérifie des monstres cités par des guides : nom FR/EN, niveaux, zones, nombre de points d'apparition, centre du groupe le plus dense.
// Usage : node tools/mobcheck.mjs "Crimson Monk" "Scarlet Monk" ...   (correspondance exacte, puis partielle)
import { DatabaseSync } from "node:sqlite";
import { GAME_DB, PLAYER_DB } from "../src/paths.js";
const G = new DatabaseSync(GAME_DB, { readOnly: true });
const zname = new Map(G.prepare("SELECT a.area_id, u.name FROM uimap_area a JOIN uimap u ON u.id = a.uimap_id").all().map((r) => [r.area_id, r.name]));
for (const q of process.argv.slice(2)) {
  let rows = G.prepare("SELECT id, name, name_en, min_level, max_level, rank, friendly, data FROM npc WHERE name_en = ? COLLATE NOCASE OR name = ? COLLATE NOCASE").all(q, q);
  if (!rows.length) rows = G.prepare("SELECT id, name, name_en, min_level, max_level, rank, friendly, data FROM npc WHERE name_en LIKE ? OR name LIKE ? LIMIT 6").all(`%${q}%`, `%${q}%`);
  if (!rows.length) { console.log(`✗ ${q} : introuvable`); continue; }
  for (const r of rows) {
    const d = JSON.parse(r.data || "{}");
    const zs = Object.entries(d.spawns || {}).map(([z, pts]) => {
      pts = (pts || []).filter((p) => p[0] >= 0);
      if (!pts.length) return null;
      // centre du groupe le plus dense : point qui a le plus de voisins à moins de 5 % de la carte
      let best = pts[0], bn = 0;
      for (const p of pts) { const n = pts.filter((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < 5).length; if (n > bn) { bn = n; best = p; } }
      return `${zname.get(Number(z)) || "zone " + z} : ${pts.length} pts, groupe dense ${bn} autour de ${best[0].toFixed(1)}, ${best[1].toFixed(1)}`;
    }).filter(Boolean);
    const rank = ["", " élite", " rare élite", " boss", " rare"][r.rank] || "";
    console.log(`✓ ${q} -> ${r.name} [${r.name_en}] #${r.id} niv. ${r.min_level}${r.max_level !== r.min_level ? "-" + r.max_level : ""}${rank}${r.friendly ? " (" + r.friendly + ")" : ""}\n    ${zs.join("\n    ") || "pas de position"}`);
  }
}
