// Quêtes de donjon et de raid de l'addon Dungeon Journal (ForeverDungeonJournal, par Exehn), installé chez le joueur.
// Deux sources, la première trouvée gagne :
//  1. la copie faite en jeu par l'addon BigiTools (data/dungeon-journal.json, écrite à l'ingestion) : la liste finale,
//     corrections de l'addon et pages de raid comprises ;
//  2. les fichiers de l'addon (Data\Dungeons.lua et Data\QuestChains.lua) : la base, sans les corrections.
// Rien de l'addon n'est copié dans le dépôt de BigiTools.
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, WOW_DIR } from "./paths.js";

export const JOURNAL_FILE = path.join(DATA_DIR, "dungeon-journal.json");
const ADDON = path.join(WOW_DIR, "Interface", "AddOns", "ForeverDungeonJournal");
const SIDE = { Alliance: "A", Horde: "H", A: "A", H: "H" };

// lecteur de tables Lua tolérant : commentaires, identifiants (valeur nulle), concaténation de chaînes
function luaParse(t, start = 0) {
  let i = start;
  const ws = () => {
    for (;;) {
      while (i < t.length && /\s/.test(t[i])) i++;
      if (t[i] === "-" && t[i + 1] === "-") { const e = t.indexOf("\n", i); i = e < 0 ? t.length : e + 1; continue; }
      break;
    }
  };
  function str() {
    const q = t[i]; let out = ""; i++;
    while (t[i] !== q) { if (i >= t.length) throw new Error("Lua : texte non fermé"); if (t[i] === "\\") { i++; out += t[i] === "n" ? "\n" : t[i]; } else out += t[i]; i++; }
    i++; return out;
  }
  function val() {
    ws();
    let v;
    if (t[i] === "{") v = table();
    else if (t[i] === '"' || t[i] === "'") v = str();
    else {
      const m = /^(-?\d+(?:\.\d+)?(?:e-?\d+)?|true|false|nil|[A-Za-z_][\w.]*)/.exec(t.slice(i, i + 80));
      if (!m) throw new Error("Lua : valeur inattendue « " + t.slice(i, i + 20) + " »");
      i += m[0].length;
      v = m[0] === "true" ? true : m[0] === "false" ? false : /^-?\d/.test(m[0]) ? Number(m[0]) : null;
    }
    ws();
    if (t[i] === "." && t[i + 1] === ".") { i += 2; const r = val(); return `${v ?? ""}${r ?? ""}`; }
    return v;
  }
  function table() {
    i++;
    const arr = [], obj = {};
    let isObj = false;
    for (;;) {
      ws();
      if (t[i] === "}") { i++; break; }
      let key = null;
      const m = /^([A-Za-z_]\w*)\s*=(?!=)/.exec(t.slice(i, i + 60));
      if (m) { key = m[1]; i += m[0].length; } else if (t[i] === "[") { i++; key = val(); ws(); i++; ws(); i++; }
      const v = val();
      if (key === null) arr.push(v); else { obj[key] = v; isObj = true; }
      ws();
      if (t[i] === "," || t[i] === ";") i++;
    }
    if (!isObj) return arr;
    arr.forEach((v, k) => (obj[k + 1] = v));
    return obj;
  }
  return val();
}

// données d'un addon tiers : seulement des nombres (et un nom texte), rien qui puisse finir tel quel dans la page
const num = (v) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : null);
// boss : { name, npc, loot: [ids] } ; le butin du journal est { id, nom, type, qualité } ou une table à clés
const lootId = (x) => (Array.isArray(x) ? num(x[0]) : x && typeof x === "object" ? num(x.id ?? x.itemID ?? x[1] ?? x["1"]) : num(x));
const boss = (b) => b && typeof b === "object" && { name: typeof b.name === "string" ? b.name.slice(0, 80) : typeof b.n === "string" ? b.n.slice(0, 80) : null, npc: num(b.npcID ?? b.npc),
  loot: (Array.isArray(b.loot ?? b.l) ? (b.loot ?? b.l) : Object.values(b.loot ?? b.l ?? {})).map(lootId).filter(Boolean).slice(0, 60) };
const quest = (q) => {
  const id = q && num(q.id);
  return id ? { id, faction: SIDE[q.faction] || null, level: num(q.level), requires: num(q.requires), name: typeof q.name === "string" ? q.name.slice(0, 120) : null } : null;
};

function fromFiles() {
  const dfile = path.join(ADDON, "Data", "Dungeons.lua"), cfile = path.join(ADDON, "Data", "QuestChains.lua");
  if (!fs.existsSync(dfile)) return null;
  const src = fs.readFileSync(dfile, "utf8");
  const pages = {};
  // pages : ["Nom"] = { (dans FDJ.DB = {…}, indentation 4) ou DB["Nom"] = { / FDJ.DB["Nom"] = { en début de ligne
  const re = /^(?: {4}|(?:FDJ\.)?DB)\["([^"]+)"\] = \{/gm;
  let m;
  while ((m = re.exec(src))) {
    try {
      const p = luaParse(src, m.index + m[0].length - 1);
      const qs = (Array.isArray(p.quests) ? p.quests : Object.values(p.quests || {})).map(quest).filter(Boolean);
      const bosses = (Array.isArray(p.bosses) ? p.bosses : Object.values(p.bosses || {})).map(boss).filter((b) => b && b.name);
      if (qs.length || bosses.length) pages[m[1]] = { level: p.level || null, quests: qs, bosses };
    } catch {}
  }
  const chains = {};
  try {
    const c = fs.readFileSync(cfile, "utf8");
    const at = c.indexOf("FDJ.QUEST_PREREQ_CHAINS = {");
    const tbl = luaParse(c, at + "FDJ.QUEST_PREREQ_CHAINS = ".length);
    for (const [k, list] of Object.entries(tbl || {})) {
      const ids = (Array.isArray(list) ? list : Object.values(list || {})).map((x) => x?.id).filter(Number.isFinite);
      if (ids.length) chains[k] = ids;
    }
  } catch {}
  return Object.keys(pages).length ? { source: "fichiers de l'addon", version: null, pages, chains } : null;
}

let cache = null, sig = "";
export function journal() {
  const st = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
  const s = `${st(JOURNAL_FILE)}|${st(path.join(ADDON, "Data", "Dungeons.lua"))}`;
  if (cache !== null && s === sig) return cache;
  sig = s;
  cache = null;
  try {
    const j = JSON.parse(fs.readFileSync(JOURNAL_FILE, "utf8"));
    if (j?.pages && Object.keys(j.pages).length) cache = { source: "copie en jeu", ...j };
  } catch {}
  if (!cache) { try { cache = fromFiles(); } catch { cache = null; } }
  // copie en jeu faite par une version de l'addon sans les boss : on les reprend des fichiers de l'addon
  else if (Object.values(cache.pages).some((p) => !p.bosses?.length)) {
    try {
      const files = fromFiles();
      for (const [name, p] of Object.entries(cache.pages)) if (!p.bosses?.length && files?.pages?.[name]?.bosses?.length) p.bosses = files.pages[name].bosses;
    } catch { /* fichiers illisibles */ }
  }
  return cache;
}

// copie en jeu (BigiToolsDB.journal, écrite par l'addon) -> data/dungeon-journal.json
export function saveFromGame(j) {
  if (!j || typeof j !== "object" || !j.pages) return false;
  const pages = {};
  for (const [name, p] of Object.entries(j.pages)) {
    // une ligne = { id, faction, niveau, requis, nom } : tableau JS (index 0) ou, s'il a des trous, table à clés Lua "1".."5"
    const row = (q) => (Array.isArray(q) ? q : q && typeof q === "object" ? [1, 2, 3, 4, 5].map((k) => q[k] ?? null) : []);
    const qs = (Array.isArray(p.q) ? p.q : Object.values(p.q || {})).map(row).map(([id, faction, level, requires, name]) => quest({ id, faction, level, requires, name })).filter(Boolean);
    const bosses = (Array.isArray(p.b) ? p.b : Object.values(p.b || {})).map(boss).filter((b) => b && b.name);
    if (qs.length || bosses.length) pages[name] = { level: p.lv || null, quests: qs, bosses };
  }
  const chains = {};
  for (const [k, list] of Object.entries(j.chains || {})) {
    const ids = (Array.isArray(list) ? list : Object.values(list || {})).filter(Number.isFinite);
    if (!Number.isFinite(Number(k))) continue;
    if (ids.length) chains[k] = ids;
  }
  if (!Object.keys(pages).length) return false;
  const out = JSON.stringify({ version: j.v || null, t: j.t || null, pages, chains });
  try { if (fs.readFileSync(JOURNAL_FILE, "utf8") === out) return false; } catch {}
  fs.writeFileSync(JOURNAL_FILE, out);
  return true;
}

// pages du journal pour une instance (nom anglais) : « Dire Maul » -> les 3 ailes, « Blackrock Spire » -> haut et bas
const ALIAS = { "sunken temple": "the temple of atal'hakkar", "the temple of atal'hakkar": "the temple of atal'hakkar",
  "hall of thanes": "the hall of thanes", "shaper's terrace": "the shaper's terrace", "the stockade": "the stockade",
  "upper blackrock spire": "blackrock spire", "lower blackrock spire": "blackrock spire", "ahn'qiraj temple": "temple of ahn'qiraj" };
const base = (s) => { const n = String(s).toLowerCase().replace(/[’]/g, "'").split(":")[0].trim(); return ALIAS[n] || n; };
export function pagesFor(nameEn) {
  const j = journal();
  if (!j || !nameEn) return [];
  const want = base(nameEn), wantNoThe = want.replace(/^the /, "");
  return Object.entries(j.pages).filter(([k]) => { const b = base(k); return b === want || b.replace(/^the /, "") === wantNoThe; }).map(([name, p]) => ({ name, ...p }));
}
