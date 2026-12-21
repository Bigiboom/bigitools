// Convertit les guides Polestar (Polestar_Guides, _Horde, _Alliance) en guides BigiTools (engine/data/guides/polestar).
// Polestar est sous GPL-3 : la sortie l'est aussi (LICENSE et notices copiées dans le dossier). Lecture seule des tables
// (lecteur Lua maison, aucune exécution de code).
// Usage : node engine/tools/guides-build-polestar.mjs [dossier AddOns]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { LuaReader } from "../src/lua.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const ADDONS = process.argv[2] || "C:/Program Files (x86)/World of Warcraft/_forever_/Interface/AddOns";
const OUT = path.join(ROOT, "engine/data/guides/polestar");
const PACKS = ["Polestar_Guides", "Polestar_Guides_Horde", "Polestar_Guides_Alliance"];
const GDB = new DatabaseSync(process.argv[3] || path.join(ROOT, "data/game.db"), { readOnly: true });
const rectQ = GDB.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?");
// carte d'interface + x%,y% -> position du monde (même repère que les .goto de RestedXP)
function world(map, x, y) {
  const r = map != null && rectQ.get(map);
  if (!r || x == null || y == null) return null;
  return { map, cont: r.map_id, X: r.max_x - (y / 100) * (r.max_x - r.min_x), Y: r.max_y - (x / 100) * (r.max_y - r.min_y), pct: [x, y] };
}
// « only » de Polestar -> condition au format RestedXP (« / » = OU entre alternatives, espace = ET)
const CLS = (c) => c[0] + c.slice(1).toLowerCase();
function onlyCond(o) {
  if (!o) return null;
  const cls = (o.classes || []).map(CLS), races = (o.races || []).map((r) => (r === "Scourge" ? "Undead" : r)), fac = o.factions || [];
  const alts = [];
  for (const c of cls.length ? cls : [null]) for (const r of races.length ? races : [null]) for (const f of fac.length ? fac : [null]) {
    const t = [c, r, f].filter(Boolean).join(" ");
    if (t) alts.push(t);
  }
  return alts.length ? alts.join("/") : null;
}
// un objectif Polestar -> action du suiveur (mêmes noms que RestedXP quand ils existent ; tous les champs d'origine gardés)
const KIND = { accept: "accept", turnin: "turnin", kill: "complete", complete: "complete", collect: "collect", use: "use", talk: "talk", interact: "interact",
  fly: "fly", getfp: "fp", sethome: "home", train: "trainer", vendor: "vendor", buy: "buy", auction: "auction", craft: "craft", learn: "learn", skill: "skill",
  level: "xp", rep: "rep", money: "money", explore: "explore", enter: "enter", die: "deathskip", equip: "equip", cast: "cast", buff: "buff", abandon: "abandon",
  note: "note", task: "task", spec: "spec", way: "way", goto: "goto" };
function convertStep(s) {
  const st = { title: s.title || null, note: s.note || null, label: s.label || null, section: s.section ?? null, cond: [], tags: {}, gotos: [], actions: [], notes: [], ps: {} };
  for (const k of ["only", "when", "via", "keep", "along", "skipto"]) if (s[k] != null) st.ps[k] = s[k];
  const sc = onlyCond(s.only);
  if (sc) st.cond.push(sc);
  for (const g of s.goals) {
    const a = { ...g, t: KIND[g.t] || g.t, pst: g.t, cond: onlyCond(g.only) };
    delete a.only;
    if (g.quest != null) a.id = g.quest;
    if (g.oi != null) a.obj = g.oi;
    if (g.t === "kill") { a.mobs = [g.target].filter(Boolean); a.name = g.target; if (g.quest == null) a.t = "killfor"; } // sans quête : réputation, butin…
    if (g.t === "collect" && g.quest != null && g.oi != null) a.t = "complete"; // objet de quête : objectif de la quête
    if (g.t === "collect" && a.t === "collect") a.count = g.count ?? 1;
    if (g.t === "level") { a.level = g.level + (g.frac || 0); a.plus = 0; }
    if (g.t === "money") { a.op = ">"; a.gold = (g.money || 0) / 10000; }
    if (g.t === "fly") a.dest = g.location || null;
    if (g.t === "skill") a.value = g.level;
    // fabrication : « count » = objets produits ; le nombre de fabrications est celui du titre (« Smelt 70 Bronze Bars » -> 70)
    // le nombre de fabrications n'est pris dans le titre que juste après le verbe (« Smelt 70 Bronze Bars ») : pas une tranche « 125-150 »
    if (g.t === "craft") { const n = Number(/^\s*(?:Craft|Smelt|Make|Cook|Create|Brew|Sew|Forge|Enchant|Mix|Tailor)\s+(\d+)\b(?!\s*-)/i.exec(s.title || "")?.[1]); a.casts = n && n <= (g.count || n) ? n : g.count || 1; }
    const w = world(g.map, g.x, g.y);
    if (w) { a.at = { ...w, r: g.r || null }; }
    if (g.t === "goto" && w && !g.candidates?.length) { st.gotos.push({ ...w, r: g.r || null, pass: false, cond: a.cond, text: g.text || null }); if (g.text) st.notes.push({ text: g.text, cond: a.cond }); continue; }
    if (g.t === "note") { st.notes.push({ text: g.text, cond: a.cond }); continue; }
    st.actions.push(a);
  }
  return st;
}

const arr = (v) => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).map((k) => v[k]) : []);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const guides = [];
for (const pack of PACKS) {
  const file = path.join(ADDONS, pack, "Guides.lua");
  if (!fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, "utf8");
  let at = 0, n = 0;
  for (;;) {
    const k = src.indexOf("Polestar.RegisterGuide(", at);
    if (k < 0) break;
    // tables locales du bloc (« local NOM = {…} » entre le « -- Source: » précédent et l'appel)
    const start = Math.max(0, src.lastIndexOf("-- Source:", k));
    const env = {};
    for (const m of src.slice(start, k).matchAll(/local\s+([A-Za-z_]\w*)\s*=\s*(?=[{"\d-])/g)) {
      const lr = new LuaReader(src, { env });
      lr.i = start + m.index + m[0].length;
      try { env[m[1]] = lr.readValue(); } catch { /* pas une donnée */ }
    }
    const r = new LuaReader(src, { env });
    r.i = k + "Polestar.RegisterGuide(".length;
    const g = r.readValue();
    at = r.i;
    n++;
    const id = "ps-" + slug(g.id.replace(/^forever\//, ""));
    // étapes écrites en texte Lua (« stepsSrc » : tables locales puis « return {…} ») : même lecture, sans rien exécuter
    if (!g.steps && typeof g.stepsSrc === "string") {
      const ss = g.stepsSrc, env2 = {};
      for (const m of ss.matchAll(/local\s+([A-Za-z_]\w*)\s*=\s*(?=[{"\d-])/g)) {
        const lr = new LuaReader(ss, { env: env2 }); lr.i = m.index + m[0].length;
        try { env2[m[1]] = lr.readValue(); } catch { /* pas une donnée */ }
      }
      const ret = Math.max(ss.lastIndexOf("\nreturn "), ss.lastIndexOf("\nreturn{"), ss.startsWith("return") ? 0 : -1);
      if (ret >= 0) { const lr = new LuaReader(ss, { env: env2 }); lr.i = ss.indexOf("return", ret) + 6; try { g.steps = lr.readValue(); } catch (e) { console.log("stepsSrc illisible", g.id, e.message.slice(0, 120)); } }
    }
    const steps = arr(g.steps).map((s) => convertStep({ ...s, goals: arr(s.goals).map((x) => ({ ...x })) }));
    guides.push({
      id, src: "polestar", psid: g.id, pack, title: g.title, faction: g.faction || null, races: arr(g.races), classes: arr(g.classes),
      minLevel: g.minLevel ?? null, maxLevel: g.maxLevel ?? null, factionLevels: g.factionLevels || null, category: g.category || null, folder: g.folder || null,
      zone: g.zone ?? null, zoneName: g.zoneName || null, next: g.next || null, nextChoices: arr(g.nextChoices), why: g.why || null,
      keywords: arr(g.keywords), sections: arr(g.sections), reward: arr(g.reward), names: g.names || {}, written: g.written || {}, version: g.version || 0,
      steps,
    });
  }
  console.log(pack, n, "guides");
}
// suites : identifiants Polestar -> nos identifiants
const map = new Map(guides.map((g) => [g.psid, g.id]));
for (const g of guides) { g.nextId = g.next ? map.get(g.next) || null : null; g.nextChoiceIds = g.nextChoices.map((x) => map.get(x) || null); }

// garde-fou AVANT d'écrire : un guide sans étape est une conversion ratée
const emptyFirst = guides.filter((g) => !g.steps.length).map((g) => g.psid);
if (emptyFirst.length) { console.error("GUIDES VIDES (conversion ratée), rien n'est écrit :", emptyFirst); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json")) fs.unlinkSync(path.join(OUT, f));
for (const g of guides) fs.writeFileSync(path.join(OUT, g.id + ".json"), JSON.stringify(g));
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(guides.map((g) => ({ id: g.id, psid: g.psid, title: g.title, zoneName: g.zoneName, faction: g.faction, races: g.races, classes: g.classes,
  minLevel: g.minLevel, maxLevel: g.maxLevel, factionLevels: g.factionLevels, category: g.category, folder: g.folder, next: g.nextId, nextChoices: g.nextChoiceIds, steps: g.steps.length, goals: g.steps.reduce((n, s) => n + s.actions.length, 0) })), null, 1));
// licences
const lic = [path.join(ADDONS, "Polestar/LICENSE"), ...PACKS.map((p) => path.join(ADDONS, p, "LICENSE-DATA.txt"))].filter((f) => fs.existsSync(f));
fs.copyFileSync(lic[0], path.join(OUT, "LICENSE"));
fs.writeFileSync(path.join(OUT, "NOTICES.txt"), [...new Set(lic.slice(1).map((f) => fs.readFileSync(f, "utf8")))].join("\n\n"));

const kinds = {}, cats = {};
for (const g of guides) { cats[g.category] = (cats[g.category] || 0) + 1; for (const s of g.steps) for (const x of s.actions) kinds[x.t] = (kinds[x.t] || 0) + 1; }
const missingNext = guides.filter((g) => g.next && !g.nextId).map((g) => g.id + " -> " + g.next);
// garde-fou : un guide sans étape est une conversion ratée, pas un guide vide
const empty = guides.filter((g) => !g.steps.length).map((g) => g.psid);
if (empty.length) { console.error("GUIDES VIDES (conversion ratée) :", empty); process.exitCode = 1; }
console.log(`${guides.length} guides, ${guides.reduce((n, g) => n + g.steps.length, 0)} étapes, ${Object.values(kinds).reduce((a, b) => a + b, 0)} objectifs`);
console.log("catégories", cats);
console.log("types", Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ":" + v).join("  "));
console.log("suites introuvables", missingNext.length, missingNext.slice(0, 8));
