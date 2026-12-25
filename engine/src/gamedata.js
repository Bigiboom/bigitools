// Construit game.db : la connaissance du jeu WoW Forever, en français.
// Sources :
//  - QuestieDB (GitHub, saveur Forever) : quêtes, PNJ, objets au sol, objets (butin, vendeurs, quêtes)
//  - wago.tools (tables du client, produit « wowf », locale frFR) : objets, zones, vols, factions, sorts…
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { extractAssignment, LuaReader } from "./lua.js";
import { RAW_DIR, GAME_DB } from "./paths.js";
import { bakedAvailable, loadBaked } from "./questiedb-baked.js";
import { packDir } from "./packs.js";

import { tx } from "./db.js";
import { fetchT, saveFile, renomme } from "./files.js";
import { SPELL_TABLES, buildSpellInfo } from "./spelldata.js";

const QUESTIE_BASE = "https://raw.githubusercontent.com/Questie/QuestieDB/HEAD/";
const QUESTIE_FILES = {
  quest: "data/Forever/foreverQuestDB.lua",
  npc: "data/Forever/foreverNpcDB.lua",
  object: "data/Forever/foreverObjectDB.lua",
  item: "data/Forever/foreverItemDB.lua",
  questFr: "l10n/Forever/lookupQuests/frFR.lua",
  npcFr: "l10n/Forever/lookupNpcs/frFR.lua",
  objectFr: "l10n/Forever/lookupObjects/frFR.lua",
  itemFr: "l10n/Forever/lookupItems/frFR.lua",
};
// Version du schéma de game.db : l'augmenter force une reconstruction chez tout le monde (updates.js la compare).
// 2 : catégorie et sous-catégorie de chaque objet tirées de la table Item du client (consommables compris).
// 3 : quêtes absentes du client retirées (QuestV2 = liste des quêtes qui existent dans Forever) ; nom anglais des objets tiré du client.
// 4 : tables de la carte et des métiers téléchargées.
// 5 : sorts et talents complets (descriptions chiffrées, niveaux, coûts, classes) : spelldata.js.
// 6 : plus de 700 vraies quêtes rétablies (filtre du client complété par la liste des quêtes de Forever).
// 7 : prix du marchand à l'unité (le jeu donne celui du lot : 5 fioles, 200 flèches).
export const GAMEDATA_SCHEMA = 7;
const WAGO_TABLES = ["Item", "ItemSparse", "TaxiNodes", "TaxiPath", "AreaTable", "Faction", "SpellName", "Map",
  "UiMap", "UiMapAssignment", "SkillLine", "ChrClasses", "ChrRaces", "ItemSet", "QuestV2",
  // lues directement par la carte (maps.js : image du monde) et les métiers (professions.js : recettes et composants)
  "UiMapArt", "UiMapArtStyleLayer", "UiMapArtTile", "UiMapXMapArt",
  "SkillLineAbility", "SpellReagents", "SpellEffect", "ItemEffect", "ItemXItemEffect",
  // sorts et talents (spelldata.js)
  ...SPELL_TABLES];
// tables du client téléchargées aussi en anglais (fichier <table>.enUS.csv)
const WAGO_EN = ["ItemSparse"];
// nombre de fichiers téléchargés par downloadSources (pour afficher la progression : « téléchargement 12/48 »)
export const SOURCE_COUNT = Object.keys(QUESTIE_FILES).length + WAGO_TABLES.length + WAGO_EN.length + 1; // + paquet QuestieDB

const qDir = path.join(RAW_DIR, "questie");
const wDir = path.join(RAW_DIR, "wago");

// Une cinquantaine de fichiers à la suite : une erreur passagère du serveur (503, 429) ou une coupure brève est réessayée, une adresse absente (404) non.
export async function recupere(url, { pauses = [1000, 3000, 8000], va = fetchT } = {}) {
  for (let k = 0; ; k++) {
    let erreur, passagere = true;
    try {
      const res = await va(url, { headers: { "User-Agent": "bigitools-local/0.1" } }, 180000);
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      erreur = new Error(`${res.status} ${url}`); passagere = res.status >= 500 || res.status === 429 || res.status === 408;
    } catch (e) { erreur = e; }
    if (!passagere || k >= pauses.length) throw erreur;
    await new Promise((r) => setTimeout(r, pauses[k]));
  }
}
async function download(url, file) {
  const buf = await recupere(url);
  const head = buf.subarray(0, 4000).toString("utf8");
  if (!buf.length || /^\s*</.test(head) || (file.endsWith(".csv") && !/\bID\b/.test(head.split("\n")[0]))) throw new Error(`Réponse inattendue : ${url}`); // page d'erreur : l'ancienne table reste
  saveFile(file, buf, { journal: true }); // écrit sur le disque pour de bon : « complet » ne doit jamais précéder une table encore en mémoire
}

// Tous les fichiers téléchargés sont là. Faux après un premier téléchargement coupé.
export const sourcesCompletes = () => [...Object.keys(QUESTIE_FILES).map((k) => path.join(qDir, k + ".lua")), ...WAGO_TABLES.map((t) => path.join(wDir, t + ".csv")), ...WAGO_EN.map((t) => path.join(wDir, t + ".enUS.csv"))].every((f) => fs.existsSync(f));
// Tout est d'abord téléchargé à part : un arrêt au milieu ne mélange jamais des tables de deux versions du client. « complet » autorise la bascule.
const NOUVEAU = path.join(RAW_DIR, ".nouveau"), COMPLET = path.join(NOUVEAU, "complet");
// Bascule du lot complet, fichier par fichier. Coupée : reprise au lancement suivant et avant toute construction de la base.
export function termineSources() {
  if (!fs.existsSync(COMPLET)) return false;
  for (const [nom, dir] of [["questie", qDir], ["wago", wDir]]) {
    fs.mkdirSync(dir, { recursive: true });
    for (const f of fs.existsSync(path.join(NOUVEAU, nom)) ? fs.readdirSync(path.join(NOUVEAU, nom)) : []) renomme(path.join(NOUVEAU, nom, f), path.join(dir, f));
  }
  try { fs.rmSync(NOUVEAU, { recursive: true, force: true }); } catch { /* occupé : vide, retiré au prochain téléchargement */ }
  return true;
}
export async function downloadSources(log = console.log) {
  termineSources();
  fs.rmSync(NOUVEAU, { recursive: true, force: true }); // téléchargement précédent coupé
  const q = path.join(NOUVEAU, "questie"), w = path.join(NOUVEAU, "wago");
  for (const d of [q, w]) fs.mkdirSync(d, { recursive: true });
  try {
    for (const [k, rel] of Object.entries(QUESTIE_FILES)) {
      await download(QUESTIE_BASE + rel, path.join(q, k + ".lua"));
      log?.("[gamedata] Questie", k);
    }
    for (const t of WAGO_TABLES) {
      await download(`https://wago.tools/db2/${t}/csv?product=wowf&locale=frFR`, path.join(w, t + ".csv"));
      log?.("[gamedata] wago", t);
    }
    for (const t of WAGO_EN) {
      await download(`https://wago.tools/db2/${t}/csv?product=wowf&locale=enUS`, path.join(w, t + ".enUS.csv"));
      log?.("[gamedata] wago (anglais)", t);
    }
    saveFile(COMPLET, "1", { journal: true });
  } catch (e) { try { fs.rmSync(NOUVEAU, { recursive: true, force: true }); } catch { /* retiré au prochain téléchargement */ } throw e; }
  termineSources();
}

// --------------------------------------------------------------- lecture
export function readCSV(file) {
  const s = fs.readFileSync(file, "utf8");
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const head = rows.shift();
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

const num = (v) => (v === undefined || v === "" ? null : Number(v));

function questieTable(file, dataName, keysName) {
  const src = fs.readFileSync(file, "utf8");
  const keys = extractAssignment(src, keysName) || {};
  const raw = extractAssignment(src, dataName);
  const data = typeof raw === "string" ? new LuaReader(raw.replace(/^\s*return\s+/, "")).readValue() : raw;
  const names = Object.entries(keys).sort((a, b) => a[1] - b[1]);
  const out = new Map();
  for (const [id, rec] of Object.entries(data || {})) {
    const arr = Array.isArray(rec) ? rec : Object.keys(rec).map((k) => rec[k]);
    const o = {};
    for (const [name, idx] of names) {
      const v = Array.isArray(rec) ? rec[idx - 1] : rec[idx];
      if (v !== null && v !== undefined) o[name] = v;
    }
    if (!names.length) o.raw = arr;
    out.set(Number(id), o);
  }
  return out;
}

function questieLookup(file) {
  const src = fs.readFileSync(file, "utf8");
  const m = /\]\s*=\s*loadstring\(/.exec(src);
  if (!m) return {};
  const r = new LuaReader(src);
  r.i = m.index + m[0].length - "loadstring(".length;
  return r.readValue() || {};
}

// --------------------------------------------------------------- schéma
const SCHEMA = `
CREATE TABLE meta (k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE quest (id INTEGER PRIMARY KEY, name TEXT, name_en TEXT, level INTEGER, req_level INTEGER,
  zone_id INTEGER, objectives_fr TEXT, data TEXT);
CREATE TABLE npc (id INTEGER PRIMARY KEY, name TEXT, name_en TEXT, subname TEXT, min_level INTEGER, max_level INTEGER,
  rank INTEGER, zone_id INTEGER, friendly TEXT, npc_flags INTEGER, data TEXT);
CREATE TABLE object (id INTEGER PRIMARY KEY, name TEXT, name_en TEXT, zone_id INTEGER, data TEXT);
CREATE TABLE item (id INTEGER PRIMARY KEY, name TEXT, name_en TEXT, quality INTEGER, ilvl INTEGER, req_level INTEGER,
  inv_type INTEGER, class INTEGER, subclass INTEGER, sell_price INTEGER, buy_price INTEGER, allowable_class INTEGER,
  bonding INTEGER, sparse TEXT, data TEXT);
CREATE TABLE area (id INTEGER PRIMARY KEY, name TEXT, zone_name TEXT, parent_id INTEGER, continent_id INTEGER,
  exploration_level INTEGER, faction_mask INTEGER);
CREATE TABLE uimap (id INTEGER PRIMARY KEY, name TEXT, parent_id INTEGER, type INTEGER);
CREATE TABLE uimap_area (uimap_id INTEGER PRIMARY KEY, area_id INTEGER, map_id INTEGER, min_x REAL, min_y REAL, max_x REAL, max_y REAL);
CREATE TABLE map (id INTEGER PRIMARY KEY, name TEXT, directory TEXT, instance_type INTEGER, max_players INTEGER, area_id INTEGER);
CREATE TABLE taxi_node (id INTEGER PRIMARY KEY, name TEXT, continent_id INTEGER, x REAL, y REAL, z REAL, flags INTEGER,
  mount_horde INTEGER, mount_alliance INTEGER);
CREATE TABLE taxi_path (id INTEGER PRIMARY KEY, from_node INTEGER, to_node INTEGER, cost INTEGER);
CREATE TABLE faction (id INTEGER PRIMARY KEY, name TEXT, description TEXT, parent_id INTEGER);
CREATE TABLE spell (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE skill_line (id INTEGER PRIMARY KEY, name TEXT, category INTEGER);
CREATE TABLE class (id INTEGER PRIMARY KEY, name TEXT, file TEXT);
CREATE TABLE race (id INTEGER PRIMARY KEY, name TEXT, file TEXT);
CREATE TABLE item_set (id INTEGER PRIMARY KEY, name TEXT, items TEXT);
CREATE VIRTUAL TABLE search USING fts5(kind UNINDEXED, id UNINDEXED, name, name_en, tokenize = 'unicode61 remove_diacritics 2');
`;

// Carte du jeu (uiMapID) -> zone Questie (AreaID) + emprise en coordonnées monde (pour les distances en mètres).
// Seules les affectations « carte entière » (UiMin 0,0 / UiMax 1,1) sont gardées.
export function fillUiMapArea(db) {
  const file = path.join(wDir, "UiMapAssignment.csv");
  if (!fs.existsSync(file)) return 0;
  db.exec("CREATE TABLE IF NOT EXISTS uimap_area (uimap_id INTEGER PRIMARY KEY, area_id INTEGER, map_id INTEGER, min_x REAL, min_y REAL, max_x REAL, max_y REAL)");
  const ins = db.prepare("INSERT OR IGNORE INTO uimap_area VALUES (?, ?, ?, ?, ?, ?, ?)");
  let n = 0;
  for (const r of readCSV(file)) {
    if (Number(r.UiMin_0) !== 0 || Number(r.UiMin_1) !== 0 || Number(r.UiMax_0) !== 1 || Number(r.UiMax_1) !== 1) continue;
    if (Number(r.OrderIndex) !== 0) continue;
    ins.run(Number(r.UiMapID), Number(r.AreaID), Number(r.MapID), Number(r.Region_0), Number(r.Region_1), Number(r.Region_3), Number(r.Region_4));
    n++;
  }
  return n;
}

// met la base neuve en place ; l'ancienne n'est supprimée qu'après. Échec (fichier occupé) : l'ancienne reste, erreur marquée « swap ».
export function swapGameDB(tmp = GAME_DB + ".tmp") {
  const old = GAME_DB + ".old", had = fs.existsSync(GAME_DB);
  try {
    if (had) { fs.rmSync(old, { force: true }); fs.renameSync(GAME_DB, old); }
    try { fs.renameSync(tmp, GAME_DB); } catch (e) { if (had) fs.renameSync(old, GAME_DB); throw e; }
  } catch (e) { e.swap = true; throw e; }
  fs.rmSync(old, { force: true });
}
export function buildGameDB(log = console.log) {
  termineSources();
  const tmp = GAME_DB + ".tmp";
  for (const f of [tmp, tmp + "-journal"]) fs.rmSync(f, { force: true });
  const db = new DatabaseSync(tmp);
  try { fillGameDB(db, log); }
  catch (e) { // base incomplète : jetée, sinon l'essai suivant la trouverait occupée
    try { db.close(); } catch { /* déjà fermée */ }
    for (const f of [tmp, tmp + "-journal"]) try { fs.rmSync(f, { force: true }); } catch { /* au prochain essai */ }
    throw e;
  }
  db.close();
  swapGameDB(tmp);
  log?.("[gamedata] game.db prête");
}
function fillGameDB(db, log) {
  db.exec(SCHEMA);
  const searchIns = db.prepare("INSERT INTO search (kind, id, name, name_en) VALUES (?, ?, ?, ?)");
  const J = (o) => JSON.stringify(o);

  const qdb = packDir("questiedb"); // plus récente que les fichiers GitHub, avec le contenu neuf de Forever : prioritaire
  const baked = qdb && bakedAvailable(qdb) ? loadBaked(qdb, log) : null;
  // une fiche de la QuestieDB installée remplace celle de GitHub ; sa traduction aussi
  const merge = (map, T) => { if (baked) for (const [id, o] of baked[T].rows) map.set(id, o); return map; };
  const frOf = (lookup, T, id) => baked?.[T].fr.get(id) || lookup[id];
  tx(db, () => {
    // ---------- Questie
    const quests = merge(questieTable(path.join(qDir, "quest.lua"), "QuestieDB.questData", "QuestieDB.questKeys"), "Quest");
    // Quêtes de Classic que Questie garde mais que Forever a retirées : absentes à la fois de la table QuestV2 du client ET de la
    // liste des quêtes de Forever (Polestar, forever-ids.json). La table du client seule est incomplète : elle omettait plus de
    // 700 vraies quêtes (schéma 3 à 5). Sécurité : on ne filtre que si les deux listes sont là et complètes.
    const clientQuests = fs.existsSync(path.join(wDir, "QuestV2.csv")) ? new Set(readCSV(path.join(wDir, "QuestV2.csv")).map((r) => num(r.ID)).filter(Boolean)) : null;
    let foreverIds = null;
    try { foreverIds = new Set(JSON.parse(fs.readFileSync(new URL("../data/quests/forever-ids.json", import.meta.url), "utf8")).ids); } catch { /* liste absente */ }
    if (clientQuests && clientQuests.size > 5000 && foreverIds && foreverIds.size > 5000) {
      let gone = 0;
      for (const id of [...quests.keys()]) if (!clientQuests.has(id) && !foreverIds.has(id)) { quests.delete(id); gone++; }
      log?.("[gamedata] quêtes absentes du client retirées", gone);
    }
    const questFr = questieLookup(path.join(qDir, "questFr.lua"));
    const qi = db.prepare("INSERT INTO quest VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    for (const [id, q] of quests) {
      const fr = frOf(questFr, "Quest", id);
      const nameFr = Array.isArray(fr) ? fr[0] : fr?.[1];
      const objFr = Array.isArray(fr) ? fr[1] : fr?.[2];
      qi.run(id, nameFr || q.name || null, q.name ?? null, q.questLevel ?? null, q.requiredLevel ?? null,
        q.zoneOrSort ?? null, objFr ? J(objFr) : null, J(q));
      searchIns.run("quest", id, nameFr || q.name || "", q.name || "");
    }
    log?.("[gamedata] quêtes", quests.size);

    // apparitions { [zone] = { {x, y}… } } : une table dont les seules clés sont 1, 2… (Dun Morogh = zone 1) est lue comme une liste ;
    // on la remet en objet { "1": … } pour que toute l'app lise la zone (sinon les PNJ de Dun Morogh n'avaient plus de zone)
    const zoneKeyed = (sp) => (Array.isArray(sp) ? Object.fromEntries(sp.map((v, i) => [String(i + 1), v]).filter(([, v]) => v != null)) : sp);
    const fixSpawns = (t) => { for (const v of t.values()) { if (v && v.spawns) v.spawns = zoneKeyed(v.spawns); if (v && v.waypoints) v.waypoints = zoneKeyed(v.waypoints); } return t; };
    const npcs = fixSpawns(merge(questieTable(path.join(qDir, "npc.lua"), "QuestieDB.npcData", "QuestieDB.npcKeys"), "Npc"));
    const npcFr = questieLookup(path.join(qDir, "npcFr.lua"));
    const ni = db.prepare("INSERT INTO npc VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    for (const [id, n] of npcs) {
      const fr = frOf(npcFr, "Npc", id);
      const nameFr = Array.isArray(fr) ? fr[0] : fr?.[1];
      const subFr = Array.isArray(fr) ? fr[1] : fr?.[2];
      ni.run(id, nameFr || n.name || null, n.name ?? null, subFr || n.subName || null, n.minLevel ?? null, n.maxLevel ?? null,
        n.rank ?? null, n.zoneID ?? null, n.friendlyToFaction ?? null, n.npcFlags ?? null, J(n));
      searchIns.run("npc", id, nameFr || n.name || "", n.name || "");
    }
    log?.("[gamedata] PNJ", npcs.size);

    const objects = fixSpawns(merge(questieTable(path.join(qDir, "object.lua"), "QuestieDB.objectData", "QuestieDB.objectKeys"), "Object"));
    const objFr = questieLookup(path.join(qDir, "objectFr.lua"));
    const oi = db.prepare("INSERT INTO object VALUES (?, ?, ?, ?, ?)");
    for (const [id, o] of objects) {
      const ofr = frOf(objFr, "Object", id);
      const nameFr = typeof ofr === "string" ? ofr : Array.isArray(ofr) ? ofr[0] : null;
      oi.run(id, nameFr || o.name || null, o.name ?? null, o.zoneID ?? null, J(o));
      searchIns.run("object", id, nameFr || o.name || "", o.name || "");
    }
    log?.("[gamedata] objets au sol", objects.size);

    // ---------- Objets : Questie (butin, vendeurs) + ItemSparse (stats client)
    const qItems = merge(questieTable(path.join(qDir, "item.lua"), "QuestieDB.itemData", "QuestieDB.itemKeys"), "Item");
    const itemFr = questieLookup(path.join(qDir, "itemFr.lua"));
    const sparse = new Map(readCSV(path.join(wDir, "ItemSparse.csv")).map((r) => [Number(r.ID), r]));
    const sparseEn = fs.existsSync(path.join(wDir, "ItemSparse.enUS.csv")) ? new Map(readCSV(path.join(wDir, "ItemSparse.enUS.csv")).map((r) => [Number(r.ID), r.Display_lang])) : new Map();
    const itemCls = fs.existsSync(path.join(wDir, "Item.csv")) ? new Map(readCSV(path.join(wDir, "Item.csv")).map((r) => [Number(r.ID), r])) : new Map();
    const ii = db.prepare("INSERT INTO item VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    const ids = new Set([...qItems.keys(), ...sparse.keys()]);
    for (const id of ids) {
      const q = qItems.get(id) || {};
      const sp = sparse.get(id);
      const nameFr = sp?.Display_lang || ((v) => (typeof v === "string" ? v : Array.isArray(v) ? v[0] : null))(frOf(itemFr, "Item", id)) || q.name;
      let spJson = null;
      if (sp) {
        const stats = [];
        for (let k = 0; k < 10; k++) {
          const st = Number(sp[`StatModifier_bonusStat_${k}`]);
          if (st > 0) stats.push({ stat: st, alloc: num(sp[`StatPercentEditor_${k}`]) });
        }
        spJson = J({ stats, delay: num(sp.ItemDelay), dmgVariance: num(sp.DmgVariance), reqSkill: num(sp.RequiredSkill),
          reqSkillRank: num(sp.RequiredSkillRank), itemSet: num(sp.ItemSet), lot: num(sp.VendorStackCount) || 1, startQuest: num(sp.StartQuestID),
          description: sp.Description_lang || null });
      }
      ii.run(id, nameFr ?? null, sparseEn.get(id) || q.name || null, num(sp?.OverallQualityID), num(sp?.ItemLevel) ?? q.itemLevel ?? null,
        num(sp?.RequiredLevel) ?? q.requiredLevel ?? null, num(sp?.InventoryType) ?? num(itemCls.get(id)?.InventoryType),
        num(itemCls.get(id)?.ClassID) ?? q.class ?? null, num(itemCls.get(id)?.SubclassID) ?? q.subClass ?? null,
        num(sp?.SellPrice), sp?.BuyPrice ? num(sp.BuyPrice) / (num(sp.VendorStackCount) || 1) : null, num(sp?.AllowableClass), num(sp?.Bonding), spJson,
        Object.keys(q).length ? J(q) : null);
      searchIns.run("item", id, nameFr || "", q.name || "");
    }
    log?.("[gamedata] objets", ids.size);

    // ---------- Tables du client (wago)
    const area = db.prepare("INSERT INTO area VALUES (?, ?, ?, ?, ?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "AreaTable.csv"))) {
      area.run(num(r.ID), r.AreaName_lang, r.ZoneName, num(r.ParentAreaID), num(r.ContinentID),
        num(r.ExplorationLevel), num(r.FactionGroupMask));
      searchIns.run("area", num(r.ID), r.AreaName_lang || "", r.ZoneName || "");
    }
    const um = db.prepare("INSERT INTO uimap VALUES (?, ?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "UiMap.csv"))) um.run(num(r.ID), r.Name_lang, num(r.ParentUiMapID), num(r.Type));
    fillUiMapArea(db);
    const mp = db.prepare("INSERT INTO map VALUES (?, ?, ?, ?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "Map.csv"))) {
      mp.run(num(r.ID), r.MapName_lang, r.Directory, num(r.InstanceType), num(r.MaxPlayers), num(r.AreaTableID));
      if (Number(r.InstanceType) > 0) searchIns.run("instance", num(r.ID), r.MapName_lang || "", r.Directory || "");
    }
    const tn = db.prepare("INSERT INTO taxi_node VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "TaxiNodes.csv"))) {
      tn.run(num(r.ID), r.Name_lang, num(r.ContinentID), num(r.Pos_0), num(r.Pos_1), num(r.Pos_2), num(r.Flags),
        num(r.MountCreatureID_0), num(r.MountCreatureID_1));
      searchIns.run("taxi", num(r.ID), r.Name_lang || "", "");
    }
    const tp = db.prepare("INSERT INTO taxi_path VALUES (?, ?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "TaxiPath.csv"))) tp.run(num(r.ID), num(r.FromTaxiNode), num(r.ToTaxiNode), num(r.Cost));
    const fa = db.prepare("INSERT INTO faction VALUES (?, ?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "Faction.csv"))) {
      fa.run(num(r.ID), r.Name_lang, r.Description_lang || null, num(r.ParentFactionID));
      searchIns.run("faction", num(r.ID), r.Name_lang || "", "");
    }
    const sp = db.prepare("INSERT INTO spell VALUES (?, ?)");
    for (const r of readCSV(path.join(wDir, "SpellName.csv"))) sp.run(num(r.ID), r.Name_lang);
    const sl = db.prepare("INSERT INTO skill_line VALUES (?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "SkillLine.csv"))) sl.run(num(r.ID), r.DisplayName_lang, num(r.CategoryID));
    const cl = db.prepare("INSERT INTO class VALUES (?, ?, ?)");
    readCSV(path.join(wDir, "ChrClasses.csv")).forEach((r, i) => cl.run(num(r.ID) ?? i + 1, r.Name_lang, r.Filename));
    try { log?.(`[gamedata] sorts détaillés : ${buildSpellInfo(db, wDir, readCSV)}`); } catch (e) { log?.(`[gamedata] sorts détaillés impossibles : ${e.message}`); }
    const ra = db.prepare("INSERT OR IGNORE INTO race VALUES (?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "ChrRaces.csv"))) ra.run(num(r.ID), r.Name_lang, r.ClientFileString);
    const is = db.prepare("INSERT INTO item_set VALUES (?, ?, ?)");
    for (const r of readCSV(path.join(wDir, "ItemSet.csv"))) {
      const items = [];
      for (let k = 0; k < 17; k++) { const v = Number(r[`ItemID_${k}`]); if (v > 0) items.push(v); }
      is.run(num(r.ID), r.Name_lang, J(items));
      searchIns.run("item_set", num(r.ID), r.Name_lang || "", "");
    }
    const meta = db.prepare("INSERT INTO meta VALUES (?, ?)");
    meta.run("built_at", new Date().toISOString());
    meta.run("sources", `QuestieDB (Forever${baked ? `, paquet ${baked.version?.slice(0, 8) || ""}` : ", GitHub"}) + wago.tools wowf frFR`);
  });
}
