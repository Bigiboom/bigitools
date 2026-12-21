// Guides de farm AoE BigiTools (données à nous : knowledge/farm-aoe.md, spots vérifiés) -> engine/data/guides/bt/bt-farm-<classe>.json
// Un spot = une étape : aller au groupe de monstres (position [B] de la fiche), les tuer jusqu'au niveau visé ; notes de la fiche.
// Usage : node engine/tools/farm-build.mjs
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const OUT = path.join(ROOT, "engine/data/guides/bt");
const G = new DatabaseSync(path.join(ROOT, "data/game.db"), { readOnly: true });
const md = fs.readFileSync(path.join(ROOT, "knowledge/farm-aoe.md"), "utf8");
const norm = (s) => String(s || "").replace(/[’‘`´]/g, "'").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const zones = G.prepare("SELECT u.id, u.name, a.map_id, a.min_x, a.min_y, a.max_x, a.max_y FROM uimap u JOIN uimap_area a ON a.uimap_id = u.id WHERE u.type = 3").all();
const zoneOf = (txt) => { const t = norm(txt); return zones.filter((z) => t.startsWith(norm(z.name))).sort((a, b) => b.name.length - a.name.length)[0] || zones.find((z) => t.includes(norm(z.name))) || null; };
const npcEn = G.prepare("SELECT id, name FROM npc WHERE name_en = ? LIMIT 1");

// tableau markdown sous un titre -> lignes
function table(title) {
  const i = md.indexOf(title);
  if (i < 0) return [];
  const rows = [];
  for (const line of md.slice(i).split("\n").slice(1)) {
    if (!line.startsWith("|")) { if (rows.length) break; continue; }
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (/^-+$/.test(cells[0]) || cells[0] === "Niveau") continue;
    rows.push(cells);
  }
  return rows;
}
function spots(rows) {
  const out = [];
  for (const [lvl, zone, mobs, pos, notes] of rows) {
    const m = /(\d+)(?:-(\d+))?/.exec(lvl);
    if (!m) continue;
    const z = zoneOf(zone);
    const pts = [...String(pos).matchAll(/(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)/g)].map((x) => [Number(x[1]), Number(x[2])]);
    if (!z || !pts.length || /guides/.test(pos) && !pts.length) continue;
    const [x, y] = pts[0];
    const w = { map: z.id, cont: z.map_id, X: z.max_x - (y / 100) * (z.max_x - z.min_x), Y: z.max_y - (x / 100) * (z.max_y - z.min_y) };
    const fac = /Horde seulement/i.test(notes + zone) ? "Horde" : /Alliance seulement|\(Alliance\)|Zone Alliance/i.test(notes + zone) ? "Alliance" : null;
    const mobsEn = [...String(mobs).matchAll(/\[([^\]]+)\]/g)].map((x) => x[1]);
    out.push({ lo: Number(m[1]), hi: Number(m[2] || m[1]), zone: z.name, x, y, w, fac, mobs: String(mobs).replace(/\s*\[[^\]]+\]/g, ""), mobsEn, notes: String(notes).replace(/\*\*/g, ""), alt: pts.slice(1) });
  }
  return out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
}
function guide(cls, title, list) {
  const steps = [];
  for (const s of list) {
    const cond = [s.fac, cls].filter(Boolean).join(" ");
    steps.push({
      cond: [cond], tags: { maxlevelNote: [{ v: String(s.hi), cond: null }] }, title: `${s.zone} (niveau ${s.lo}-${s.hi})`,
      gotos: [{ map: s.w.map, cont: s.w.cont, X: s.w.X, Y: s.w.Y, r: 40, pass: false, cond: null }],
      actions: [
        { t: "maxlevel", level: s.hi, cond: null, args: [] }, // au-delà du niveau du spot : on passe au suivant
        { t: "xp", level: s.hi, xp: 0, reverse: false, cond: null, args: [], note: `Tuer en AoE : ${s.mobs}` },
        ...s.mobsEn.map((n) => ({ t: "mob", name: n, names: [n], cond: null, args: [] })),
      ],
      notes: [{ text: `Monstres : ${s.mobs}`, cond: null }, { text: s.notes, cond: null }, ...(s.alt.length ? [{ text: `Autres groupes : ${s.alt.map(([a, b]) => `${a}, ${b}`).join(" ; ")}`, cond: null }] : [])],
    });
  }
  return { id: `bt-farm-${cls.toLowerCase()}`, src: "bigitools", name: title, faction: null, cond: cls, group: [], next: [], steps,
    source: "BigiTools, fiche knowledge/farm-aoe.md (spots vérifiés, positions [B] = centre du groupe de monstres dans la base du jeu)" };
}
const mage = spots(table("### Spots extérieurs par niveau"));
const pala = spots(table("### Spots extérieurs (paladin)"));
fs.mkdirSync(OUT, { recursive: true });
const gs = [guide("Mage", "Farm AoE mage (spots extérieurs)", mage), guide("Paladin", "Farm AoE paladin (spots extérieurs)", pala)];
for (const g of gs) fs.writeFileSync(path.join(OUT, g.id + ".json"), JSON.stringify(g));
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(gs.map((g) => ({ id: g.id, name: g.name, faction: null, cond: g.cond, group: [], subgroup: [], range: [Math.min(...g.steps.map((s) => Number(s.actions[0].level))), 60],
  next: [], steps: g.steps.length, category: "aoe" })), null, 1));
console.log(gs.map((g) => `${g.id} : ${g.steps.length} spots`).join(" ; "));
