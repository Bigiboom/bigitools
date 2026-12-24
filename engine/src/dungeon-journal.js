// Quêtes, boss et butin des donjons et raids, d'après l'addon Dungeon Journal (Exehn). Deux sources, la plus récente gagne :
//  1. le relevé livré avec BigiTools (engine/data/donjons-journal.json, outil donjons-journal-build.mjs) ;
//  2. la copie faite en jeu si l'addon est installé (data/dungeon-journal.json, écrite à l'ingestion).
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths.js";
import { saveFile } from "./files.js";

export const JOURNAL_FILE = path.join(DATA_DIR, "dungeon-journal.json");
const SHIPPED = new URL("../data/donjons-journal.json", import.meta.url);
const SIDE = { Alliance: "A", Horde: "H", A: "A", H: "H" };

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

const newer = (a, b) => { const x = String(a || 0).split(".").map(Number), y = String(b || 0).split(".").map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let cache = null, sig = null, shipped = null;
export function journal() {
  let s = 0;
  try { s = fs.statSync(JOURNAL_FILE).mtimeMs; } catch { /* aucune copie en jeu */ }
  if (cache && s === sig) return cache;
  sig = s;
  cache = shipped ||= JSON.parse(fs.readFileSync(SHIPPED, "utf8"));
  try {
    const j = JSON.parse(fs.readFileSync(JOURNAL_FILE, "utf8"));
    if (newer(j.version, shipped.version) && Object.values(j.pages || {}).some((p) => p.bosses?.length)) cache = { source: "copie en jeu", ...j };
  } catch { /* aucune copie en jeu */ }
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
  saveFile(JOURNAL_FILE, out);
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
