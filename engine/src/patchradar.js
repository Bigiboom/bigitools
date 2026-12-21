// Radar des patchs : dans le journal des hotfixes (knowledge/hotfixes.md, tenu à jour tout seul par updates.js),
// seulement ce qui touche CHAQUE perso : sa classe, ses talents et sorts, son équipement et sa BiS, ses métiers,
// les donjons et raids où il a à faire.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dbs, listCharacters, parseLink } from "./knowledge.js";

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "knowledge", "hotfixes.md");
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const norm = (s) => String(s || "").replace(/[’‘]/g, "'").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const CLASS = { WARRIOR: ["guerrier", "warrior"], PALADIN: ["paladin"], HUNTER: ["chasseur", "hunter"], ROGUE: ["voleur", "rogue"], PRIEST: ["pretre", "priest"],
  SHAMAN: ["chaman", "shaman"], MAGE: ["mage"], WARLOCK: ["demoniste", "warlock"], DRUID: ["druide", "druid"] };

// sections du journal : [{ date, groups: [{ title, lines }] }]
function readHotfixes() {
  let src;
  try { src = fs.readFileSync(FILE, "utf8"); } catch { return []; }
  const out = [];
  let cur = null, grp = null;
  for (const l of src.split(/\r?\n/)) {
    const d = /^## (\d{1,2} \S+ \d{4})/.exec(l);
    if (d) { cur = { date: d[1], groups: [] }; out.push(cur); grp = null; continue; }
    if (/^## /.test(l)) { cur = null; continue; }
    if (!cur) continue;
    const g = /^### (.+)$/.exec(l);
    if (g) { grp = { title: g[1].trim(), lines: [] }; cur.groups.push(grp); continue; }
    if (/^\s*- /.test(l) && grp) grp.lines.push(l.replace(/^\s*- /, "").trim());
  }
  return out;
}

function keywordsOf(d, extra = []) {
  const kw = new Map(); // mot -> raison
  const add = (w, why) => { const n = norm(w).replace(/\s*\(.*\)$/, "").trim(); if (n.length >= 4 && !kw.has(n)) kw.set(n, why); };
  for (const n of d.talents?.nodes || []) if (n.rank && n.name) add(n.name, "talent");
  for (const s of d.spells || []) if (s.name) add(s.name, "sort");
  for (const link of Object.values(d.equipment || {})) { const p = parseLink(link); if (p?.name) add(p.name, "équipé"); }
  for (const name of Object.keys(d.professions || {})) add(name, "métier");
  for (const [w, why] of extra) add(w, why);
  return kw;
}

export function patchRadar({ sections = 3 } = {}) {
  const hf = readHotfixes().slice(0, sections);
  const { P } = dbs();
  // besoins (donjons utiles) et BiS : déjà calculés pour le radar de groupes, relus dans Needs.lua s'il existe
  const out = [];
  for (const c of listCharacters()) {
    const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(c.key)?.data) || {};
    const classWords = CLASS[d.classFile] || [];
    const kw = keywordsOf(d);
    const hits = [];
    for (const sec of hf) {
      for (const g of sec.groups) {
        const gt = norm(g.title);
        const classGroup = /classe/.test(gt);
        const forMyClass = classWords.some((w) => new RegExp("(^|[^a-zà-ÿ])" + w).test(gt));
        if (classGroup && !forMyClass && classWords.length && /classes? :/.test(gt)) continue; // section d'une autre classe
        for (const line of g.lines) {
          if (forMyClass) { hits.push({ date: sec.date, group: g.title, line, why: "classe du personnage" }); continue; }
          // seulement les noms mis en avant par le journal (en gras ou entre parenthèses), comparés tels quels :
          // « Éclair » ne doit pas répondre à « Éclair de givre », ni le sort Blizzard à « Blizzard s'est engagé »
          const names = [...line.matchAll(/\*\*([^*]+)\*\*|\(([^()]+)\)/g)].map((m) => norm(m[1] || m[2]).trim());
          const hit = names.map((n) => [n, kw.get(n)]).find(([, why]) => why);
          if (hit) hits.push({ date: sec.date, group: g.title, line, why: `${hit[1]} : ${hit[0]}` });
        }
      }
    }
    if (hits.length) out.push({ key: c.key, level: c.level, cls: c.class, hits });
  }
  return { dates: hf.map((s) => s.date), chars: out };
}
