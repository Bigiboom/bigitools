// Convertit TOUS les guides RestedXP (RXPGuides, dossier Guides/forever) en guides BigiTools (engine/data/guides/rxp).
// Les guides RestedXP sont sous licence CC BY-NC-SA 4.0 : la sortie l'est aussi (LICENSE copiée dans le dossier).
// Sémantique reprise du code de l'addon (GuideLoader.lua : applies, parseLine, ParseGuide ; functions.lua : une fonction par commande).
// Usage : node engine/tools/guides-build.mjs [dossier RXPGuides] [game.db]
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const RXP = process.argv[2] || "C:/Program Files (x86)/World of Warcraft/_forever_/Interface/AddOns/RXPGuides";
const GAMEDB = process.argv[3] || path.join(ROOT, "data/game.db");
const OUT = path.join(ROOT, "engine/data/guides/rxp");
const G = new DatabaseSync(GAMEDB, { readOnly: true });

// noms de zone anglais -> carte d'interface (table addon.mapId de RXPGuides/DB/forever/db.lua)
const MAPID = {};
{
  const src = fs.readFileSync(path.join(RXP, "DB/forever/db.lua"), "utf8");
  const blk = src.slice(src.indexOf("addon.mapId = {"), src.indexOf("}", src.indexOf("addon.mapId = {")));
  for (const m of blk.matchAll(/\["([^"]+)"\]\s*=\s*(\d+)/g)) MAPID[m[1]] = Number(m[2]);
}
const uimapRect = G.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?");

// ------------------------------------------------------------------ lecture d'un bloc RegisterGuide
// codes de couleur : « |cRXP_FRIENDLY_ » (étiquettes RestedXP, suivies du nom) ou « |cFFRRGGBB »
const clean = (s) => String(s || "").replace(/\|c(?:RXP_[A-Z]+_|[0-9a-fA-F]{8})/g, "").replace(/\|r/g, "").replace(/\|T[^|]*\|t/g, "").replace(/\|[Hh][^|]*\|h/g, "").replace(/\s+/g, " ").trim();
// « code << condition » : la condition s'arrête aux commentaires « -- »
function splitCond(line) {
  const i = line.indexOf("<<");
  if (i < 0) return [line, null];
  const c = line.slice(i + 2).replace(/--.*$/, "").trim();
  return [line.slice(0, i).trimEnd(), c || null];
}
const num = (x) => (x != null && x !== "" && !isNaN(Number(x)) ? Number(x) : null);

function parseGoto(args, cond) {
  // « carte/continent, Y, X[, rayon[, 0]] » (mètres du monde) ou « zone|carte, x%, y%[, rayon[, 0]] »
  const a = args.map((s) => s.trim());
  const m = /^(\d+)\/(\d+)$/.exec(a[0]);
  const r = num(a[3]), pass = a[4] === "0" || a[3] === "0";
  if (m) return { map: Number(m[1]), cont: Number(m[2]), Y: Number(a[1]), X: Number(a[2]), r: r || null, pass, cond };
  const uimap = /^\d+$/.test(a[0]) ? Number(a[0]) : MAPID[a[0]];
  const rect = uimap && uimapRect.get(uimap);
  if (!rect) return { bad: a.join(","), cond };
  const x = Number(a[1]), y = Number(a[2]);
  // repère des cartes : x% vers l'est (Y du monde décroît), y% vers le sud (X du monde décroît)
  return { map: uimap, cont: rect.map_id, X: rect.max_x - (y / 100) * (rect.max_x - rect.min_x), Y: rect.max_y - (x / 100) * (rect.max_y - rect.min_y), r: r || null, pass, pct: [x, y], cond };
}

// une commande « .tag arg1,arg2 >> texte » -> action (arguments bruts gardés + champs utiles)
function parseAction(tag, argstr, text, cond) {
  // arguments positionnels : un argument vide garde sa place (« .collect 123,,456 »)
  const args = argstr.trim() === "" ? [] : argstr.replace(/\s*,\s*/g, ",").split(",").map((x) => x.trim());
  const a = { t: tag, args, cond };
  if (text) a.text = clean(text);
  const n0 = num(args[0]);
  switch (tag) {
    // identifiant négatif = « passe si la quête n'est pas dans le journal » (functions.lua : skipIfMissing)
    case "accept": case "turnin": case "abandon": case "dailyturnin": a.id = n0 != null ? Math.abs(n0) : n0; if (n0 < 0) a.skipIfMissing = true; break;
    case "complete": a.id = n0 != null ? Math.abs(n0) : n0; if (n0 < 0) a.skipIfMissing = true; a.obj = num(args[1]) || 1; break;
    case "xp": { // functions.lua : « (<?)%s*(%d+)([%+%.%-]?%d*) » ; « 4+1720 » (XP dans le niveau), « 10.5 » (50 %), « 12-300 » (300 XP avant 12)
      const raw = (args[0] || "").replace(/\s/g, "");
      const x = /(<?)(\d+)([+.-]?\d*)/.exec(raw) || [];
      a.level = Number(x[2]); a.xp = x[3] && x[3] !== "+" && x[3] !== "-" && x[3] !== "." ? Number(x[3].startsWith(".") ? "0" + x[3] : x[3]) : 0;
      a.reverse = x[1] === "<";
      const sk = num(args[1]);
      if (sk != null) { a.skipstep = true; if (sk < 0) a.reverse = true; }
      break;
    }
    case "train": a.spell = n0; break;
    case "money": { const s = (args[0] || "").trim(); a.op = /^[<>]/.test(s) ? s[0] : ">"; a.gold = Number(s.replace(/[<>=\s]/g, "")); break; }
    case "collect": a.item = n0; a.count = num(args[1]) ?? 1; a.quest = num(args[2]) != null ? Math.abs(num(args[2])) : null; a.obj = num(args[3]); break;
    case "itemcount": { a.item = n0; const s = (args[1] || "1").trim(); a.op = /^[<>]/.test(s) ? s[0] : ">="; a.count = Number(s.replace(/[<>=]/g, "")); break; }
    case "isOnQuest": case "isQuestTurnedIn": case "isQuestComplete": case "isQuestAvailable": case "isNotOnQuest": case "isQuestNotComplete": case "isQuestNotTurnedIn":
      a.ids = args.map(num).filter((x) => x != null); break;
    case "equip": a.slot = n0; a.item = num(args[1]); a.items = [a.item]; break; // « emplacement, objet »
    case "use": case "destroy": case "bankdeposit": case "bankwithdraw": case "addquestitem":
      a.items = args.map(num).filter((x) => x != null); a.item = a.items[0]; break;
    case "target": case "mob": case "unitscan":
      a.names = args.map((s) => s.replace(/^\+/, "").replace(/:.*$/, "").trim()).filter(Boolean); a.name = a.names[0]; break;
    case "zone": case "zoneskip": {
      const z = (args[0] || "").trim();
      a.zones = z.split(/[+/]/).map((s) => MAPID[s.trim()] ?? num(s)).filter((x) => x != null); a.zoneName = z; a.flags = num(args[1]) || 0; break;
    }
    case "subzone": case "subzoneskip": case "bindlocation": a.area = n0; a.flags = num(args[1]) || 0; break;
    case "fly": a.dest = (args[0] || "").trim() || null; break;
    case "maxlevel": a.level = n0; break;
    case "itemStat": { a.slot = n0; a.stat = args[1]; const s = (args[2] || "").trim(); a.op = /^[<>]/.test(s) ? s[0] : "="; a.value = Number(s.replace(/[<>]/g, "")) || s.replace(/[<>]/g, ""); break; }
    case "cooldown": { a.kind = args[0]; a.cdId = num(args[1]); const m = /([<>]?)\s*(\d+\.?\d*)\s*([ms]?)/.exec(args[2] || "") || []; a.op = m[1] || ">"; a.secs = Math.max(2, Number(m[2] || 0) * (m[3] === "m" ? 60 : 1)); break; }
    case "skill": { a.skill = (args[0] || "").trim().toLowerCase(); const m = /(<?)\s*(\d+)/.exec(args[1] || "") || []; a.value = Number(m[2]); a.below = m[1] === "<"; a.skipstep = num(args[2]) != null; break; }
    case "dungeon": { const d = (args[0] || "").trim(); a.dungeon = d.replace(/^!/, ""); a.not = d.startsWith("!"); break; }
    case "group": a.size = n0; break;
    case "cast": a.spell = n0; break;
    case "timer": a.secs = n0; break;
    case "reputation": a.faction = n0; a.standing = args[1]; break;
    case "aura": a.spell = num((args[0] || "").replace(/^-/, "")); a.neg = (args[0] || "").startsWith("-"); break;
    case "spellmissing": a.spell = n0; break;
  }
  return a;
}

function parseBlock(text, file) {
  // comme GuideLoader.lua (ligne 1134) : tout ce qui suit « -- » sur une ligne est un commentaire
  const lines = text.replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/--.*$/, ""));
  const headers = {}; let guideCond = null, i = 0;
  for (; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t.startsWith("step")) break;
    if (!t) continue;
    const [code, c] = splitCond(t);
    if (!code && c) { guideCond = c; continue; } // ligne « << Horde » : le guide entier
    const m = /^#(\S+)\s*(.*)$/.exec(code);
    if (m) (headers[m[1]] ||= []).push({ v: m[2].trim(), cond: c });
  }
  const steps = [];
  let st = null;
  for (; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith("--")) continue;
    if (/^step\b/.test(raw)) {
      const [, c] = splitCond(raw);
      st = { cond: c ? [c] : [], tags: {}, gotos: [], actions: [], notes: [] };
      steps.push(st);
      continue;
    }
    if (!st) continue;
    let [line, c] = splitCond(raw);
    let m;
    if ((m = /^#(\S+)\s*(.*)$/.exec(line))) { (st.tags[m[1]] ||= []).push({ v: m[2].trim().replace(/\s*--.*$/, ""), cond: c }); continue; }
    let text = null;
    line = line.replace(/\s*>>\s*(.*)$/, (_, t) => { if (t) text = t; return ""; });
    if ((m = /^\.(\S+)\s*(.*)$/.exec(line))) {
      if (m[1] === "goto") { const g = parseGoto(m[2].replace(/\s*,\s*/g, ",").split(","), c); if (text) g.text = clean(text); st.gotos.push(g); }
      else st.actions.push(parseAction(m[1], m[2], text, c));
      continue;
    }
    if (line.startsWith("+")) { st.notes.push({ text: clean(line.slice(1)), obj: true, cond: c }); continue; }
    if (line.startsWith("*")) { st.notes.push({ text: clean(line.slice(1)), tip: true, cond: c }); continue; }
    if (text) st.notes.push({ text: clean(text), cond: c });
  }
  // montants en cuivre écrits dans les notes (« …until you have 10 copper worth… ») : la vraie somme voulue, par classe
  for (let k = 0; k < steps.length; k++) {
    const cu = steps[k].notes.map((n) => ({ cond: n.cond, m: /(\d+)\s*copper/i.exec(n.text) })).filter((x) => x.m);
    if (!cu.length) continue;
    const byClass = cu.map((x) => ({ cond: x.cond, copper: Number(x.m[1]) }));
    const gold = steps[k].actions.find((a) => a.t === "money")?.gold;
    for (let j = k; j < Math.min(steps.length, k + 6); j++) {
      for (const a of steps[j].actions) if (a.t === "money" && a.op === ">" && (gold == null || a.gold === gold)) a.byClass = byClass;
      if (j > k && steps[j].notes.some((n) => /copper/i.test(n.text))) break;
    }
  }
  return { headers, guideCond, steps, file };
}

// ------------------------------------------------------------------ tous les fichiers
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".lua")) files.push(p); } })(path.join(RXP, "Guides/forever"));
const blocks = [];
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/RegisterGuide\(\s*(?:"[^"]*"\s*,\s*)?\[(=*)\[([\s\S]*?)\]\1\]/g)) blocks.push(parseBlock(m[2], path.relative(path.join(RXP, "Guides"), f).replace(/\\/g, "/")));
}

const hv = (b, tag) => (b.headers[tag] || []).map((x) => x.v);
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function groupTag(group) {
  const f = /\(H\)|Horde/.test(group) ? "h" : /\(A\)|Alliance/.test(group) ? "a" : "x";
  if (/Dungeon Quests/.test(group)) return f + "-donjon-quetes";
  if (/Dungeon Guide/.test(group)) return f + "-avec-donjons";
  if (/ADV AoE/.test(group)) return f + "-mage-aoe-avance";
  if (/AoE/.test(group)) return f + "-mage-aoe";
  if (/Mage/.test(group)) return f + "-mage";
  if (/Riverglades/.test(group)) return f + "-riverglades";
  return f;
}
const guides = [];
const used = new Set();
for (const b of blocks) {
  const name = hv(b, "name")[0];
  if (!name) continue;
  const groups = b.headers.group || [];
  const facOf = (g) => (/\(H\)|Horde/.test(g.v) || /Horde/.test(g.cond || "") ? "Horde" : /\(A\)|Alliance/.test(g.v) || /Alliance/.test(g.cond || "") ? "Alliance" : null);
  const facs = [...new Set(groups.map(facOf))];
  const faction = facs.length === 1 ? facs[0] : null; // Zephras : même guide pour les deux factions
  const tag = faction ? groupTag(groups[0].v) : "les-deux" + groupTag(groups[0]?.v || "").slice(1);
  let id = `${tag}--${slug(name)}`;
  for (let k = 2; used.has(id); k++) id = `${tag}--${slug(name)}-${k}`;
  used.add(id);
  const range = /^(?:\d+-\d+_)*(\d+)-(\d+)/.exec(name); // « 41-400_41-41 Swamp of Sorrows » : préfixe de tri de RestedXP, le vrai niveau est le dernier
  guides.push({
    id, src: "rxp", file: b.file, name, faction, cond: b.guideCond,
    group: groups.map((g) => ({ v: g.v, cond: g.cond })), subgroup: b.headers.subgroup || [], display: b.headers.displayname || [],
    next: (b.headers.next || []).map((n) => ({ alts: n.v.split(";").map((s) => s.trim()).filter(Boolean), cond: n.cond })),
    defaultfor: hv(b, "defaultfor")[0] || null, disabledungeons: !!b.headers.disabledungeons,
    range: range ? [Number(range[1]), Number(range[2])] : null, version: Number(hv(b, "version")[0]) || 0,
    steps: b.steps,
  });
}
// ------------------------------------------------------------------ #include : on recopie les étapes du guide visé (entre deux repères)
// récursif (un guide inclus peut en inclure un autre), cycles évités ; la condition de la directive (« #include X << Mage ») et celle de
// l'étape qui la porte s'ajoutent à chaque étape recopiée
const byName = (name, group) => guides.find((g) => g.name === name && (!group || g.group.some((x) => x.v === group))) || guides.find((g) => g.name === name);
let includes = 0;
const missingIncludes = [];
function expand(g, stack = []) {
  if (g._expanded) return g.steps;
  if (stack.includes(g.id)) return g.steps; // cycle
  const out = [];
  for (const st of g.steps) {
    const incs = (st.tags.include || []).filter((x) => x.v && !x.v.startsWith("*"));
    if (!incs.length) { out.push(st); continue; }
    if (st.actions.length || st.gotos.length) out.push(st);
    for (const inc of incs) {
      const mm = /^(?:(.*?)\s*\\\\?\s*)?([^\\]+)$/.exec(inc.v);
      let [, grp, nm] = mm;
      const at = /^(.*?)@([^@-]+)-?([^@-]*)$/.exec(nm);
      let from = null, to = null;
      if (at) { nm = at[1]; from = at[2] || null; to = at[3] || null; }
      const src = byName(nm.trim(), grp && grp.trim());
      if (!src) { missingIncludes.push(`${g.id} -> ${inc.v}`); continue; }
      const steps = expand(src, [...stack, g.id]);
      let on = !from;
      for (const s2 of steps) {
        const lab = s2.tags.label?.[0]?.v;
        if (!on && lab === from) on = true;
        else if (on && to && lab === to) break;
        if (!on) continue;
        out.push({ ...structuredClone(s2), cond: [...st.cond, ...(inc.cond ? [inc.cond] : []), ...s2.cond], from: src.id });
      }
      includes++;
    }
  }
  g.steps = out; g._expanded = true;
  return out;
}
for (const g of guides) expand(g);
for (const g of guides) delete g._expanded;
// ------------------------------------------------------------------ #next : noms -> identifiants
for (const g of guides) {
  for (const n of g.next) n.ids = n.alts.map((alt) => {
    const mm = /^(?:(.*)\\)?([^\\]+)$/.exec(alt);
    const grp = mm[1]?.trim(), nm = mm[2].trim();
    // même groupe d'abord (le guide « avec donjons » enchaîne sur la suite « avec donjons »)
    const same = guides.find((x) => x.name === nm && x.group.some((y) => g.group.some((z) => z.v === y.v)) && (!grp || x.group.some((y) => y.v === grp)));
    return (same || byName(nm, grp))?.id || null;
  });
}

// ------------------------------------------------------------------ écriture
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json")) fs.unlinkSync(path.join(OUT, f));
for (const g of guides) fs.writeFileSync(path.join(OUT, g.id + ".json"), JSON.stringify(g));
const index = guides.map((g) => ({ id: g.id, name: g.name, faction: g.faction, cond: g.cond, group: g.group, subgroup: g.subgroup, range: g.range, next: g.next.map((n) => ({ ids: n.ids, cond: n.cond })), defaultfor: g.defaultfor, steps: g.steps.length, file: g.file }));
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 1));
fs.copyFileSync(path.join(RXP, "LICENSE"), path.join(OUT, "LICENSE"));

// bilan
const kinds = {}, bad = [];
for (const g of guides) for (const s of g.steps) { for (const a of s.actions) kinds[a.t] = (kinds[a.t] || 0) + 1; for (const go of s.gotos) if (go.bad) bad.push(`${g.id}: ${go.bad}`); }
const brokenNext = guides.flatMap((g) => g.next.flatMap((n) => n.ids.map((id, k) => (id ? null : `${g.id} -> ${n.alts[k]}`)).filter(Boolean)));
console.log(`${blocks.length} blocs, ${guides.length} guides, ${guides.reduce((n, g) => n + g.steps.length, 0)} étapes, ${includes} #include développés -> ${OUT}`);
console.log("points illisibles :", bad.length, bad.slice(0, 5));
console.log("suites introuvables :", brokenNext.length, brokenNext.slice(0, 10));
console.log("inclusions introuvables :", missingIncludes.length, missingIncludes.slice(0, 10));
console.log(Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ":" + v).join("  "));
