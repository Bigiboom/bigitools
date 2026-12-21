// Rythme estimé de chaque guide : XP des quêtes rendues, temps (marche entre les étapes, monstres à tuer, étapes) -> XP/heure.
// Sert à proposer « le plus rapide » quand plusieurs guides couvrent ta tranche de niveau. Sortie : engine/data/guides/stats.json
// Estimation volontairement simple (course 7 m/s, monture 60 % dès 40, ~12 s par monstre, 8 s par étape, 4 min par changement de continent).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const GD = path.join(ROOT, "engine/data/guides");
const Q = JSON.parse(fs.readFileSync(path.join(ROOT, "engine/data/quests/quests.json"), "utf8"));
const out = {};
for (const src of ["rxp", "polestar", "bt"]) {
  const dir = path.join(GD, src);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json")) {
    const g = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    let xp = 0, xpKnown = 0, turn = 0, meters = 0, hops = 0, kills = 0, conts = 0, last = null;
    const lo = Number(/^(\d+)/.exec(g.name || "")?.[1]) || g.minLevel || 1;
    for (const st of g.steps) {
      for (const a of st.actions) {
        if (a.t === "turnin" && a.id) { turn++; const x = Q[a.id]?.xp ?? a.xp; if (x) { xp += x; xpKnown++; } }
        if (a.t === "complete") kills += a.count || Q[a.id]?.comptes?.[a.obj || 1] || 6;
      }
      const go = [...(st.gotos || [])].reverse().find((x) => !x.pass && x.X != null) || st.actions.find((a) => a.at)?.at;
      if (!go) continue;
      if (last) { if (last.cont !== go.cont) conts++; else { const d = Math.hypot(last.X - go.X, last.Y - go.Y); if (d < 3000) { meters += d; hops++; } else conts++; } }
      last = go;
    }
    const speed = lo >= 40 ? 11.2 : 7;
    const secs = meters * 1.25 / speed + kills * 12 + g.steps.length * 8 + conts * 240;
    // XP inconnue pour certaines quêtes (base sans XP) : moyenne des connues
    const xpAll = turn ? (xpKnown ? (xp / xpKnown) * turn : 0) : 0;
    out[g.id] = { quetes: turn, xp: Math.round(xpAll), xp_connue: xpKnown, km: Math.round(meters / 100) / 10, monstres: kills, heures: Math.round((secs / 3600) * 10) / 10,
      xph: secs > 0 && xpAll ? Math.round(xpAll / (secs / 3600)) : null };
  }
}
fs.writeFileSync(path.join(GD, "stats.json"), JSON.stringify(out));
const ex = ["h--1-6-durotar", "h--12-17-the-barrens", "ps-horde-02-the-barrens", "h--40-41-stranglethorn-vale", "ps-horde-40-50-01-stranglethorn-vale"];
for (const id of ex) console.log(id, JSON.stringify(out[id]));
