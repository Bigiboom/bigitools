// Cartes des zones pour l'onglet Carte de l'app.
// - Image : tuiles BLP de la carte du monde du client Forever (tables UiMapXMapArt / UiMapArtTile de wago.tools),
//   téléchargées une fois par zone, assemblées et gardées en PNG dans data\maps.
// - Points : quêtes du journal (objectifs, PNJ de retour), quêtes disponibles (donneurs), maîtres de vol, position du perso.
//   Coordonnées Questie = pourcentage de la carte de la zone, comme la carte du jeu : elles se posent telles quelles.
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, RAW_DIR } from "./paths.js";
import { decodeBLP, encodePNG } from "../tools/blp2png.js";
import { dbs, knownTaxi } from "./knowledge.js";
import { questObjectives } from "./lua.js";
import { fetchT, hasFile, saveFile } from "./files.js";
import { raceOK, dungeonList } from "./dungeons.js";
// startedBy / finishedBy : tableau [pnj, objets, objets du sac], ou table Lua clairsemée ({"3": [...]})
// Points de vol : zone d'après le nom du point. Les noms du client sont courts, parfois en anglais (« Tarides », « Hillsbrad »).
const CITY_MAPS = new Set([1453, 1454, 1455, 1456, 1457, 1458]); // Hurlevent, Orgrimmar, Forgefer, Thunder Bluff, Darnassus, Fossoyeuse
const TAXI_ALIAS = { hillsbrad: 1424, ashenvale: 1440 };
const normZ = (s) => String(s || "").replace(/[’‘`´]/g, "'").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
let ZONES = null, ZG = null;
export function taxiZone(t) {
  const { G } = dbs();
  if (!ZONES || ZG !== G) { ZG = G; ZONES = G.prepare("SELECT id, name FROM uimap WHERE type = 3 AND parent_id IN (1414, 1415, 1945, 947)").all().map((u) => ({ id: u.id, n: normZ(u.name) })); }
  const part = normZ(t.name.includes(",") ? t.name.slice(t.name.lastIndexOf(",") + 1) : t.name);
  if (TAXI_ALIAS[part]) return TAXI_ALIAS[part];
  const exact = ZONES.find((z) => z.n === part);
  if (exact) return exact.id;
  const hit = ZONES.filter((z) => !CITY_MAPS.has(z.id) && (z.n.includes(part) || part.includes(z.n)));
  return hit.length === 1 ? hit[0].id : null;
}
const byQ = (v) => (Array.isArray(v) ? [v[0] || [], v[1] || []] : v && typeof v === "object" ? [v[1] || v["1"] || [], v[2] || v["2"] || []] : [[], []]);

const MAPS_DIR = path.join(DATA_DIR, "maps");
const WAGO = path.join(RAW_DIR, "wago");
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

// ---------------------------------------------------------------- tables des tuiles (CSV simples, tout numérique)
let ART = null;
function art() {
  if (ART) return ART;
  if (!fs.existsSync(path.join(WAGO, "UiMapArtStyleLayer.csv"))) throw new Error("Base du jeu absente : à télécharger dans Réglages > État de BigiTools.");
  const csv = (t) => {
    const [head, ...lines] = fs.readFileSync(path.join(WAGO, `${t}.csv`), "utf8").trim().split(/\r?\n/);
    const cols = head.split(",");
    return lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], Number(v)])));
  };
  const style = new Map(csv("UiMapArtStyleLayer").filter((r) => r.LayerIndex === 0).map((r) => [r.UiMapArtStyleID, r]));
  const artStyle = new Map(csv("UiMapArt").map((r) => [r.ID, r.UiMapArtStyleID]));
  const tiles = new Map();
  for (const t of csv("UiMapArtTile")) {
    if (t.LayerIndex !== 0) continue;
    if (!tiles.has(t.UiMapArtID)) tiles.set(t.UiMapArtID, []);
    tiles.get(t.UiMapArtID).push(t);
  }
  const byMap = new Map();
  for (const r of csv("UiMapXMapArt")) if (r.PhaseID === 0 && !byMap.has(r.UiMapID)) byMap.set(r.UiMapID, r.UiMapArtID);
  ART = { style, artStyle, tiles, byMap };
  return ART;
}

// Carte du monde d'un seul tenant : où chaque continent se place sur la carte d'Azeroth (UiMap 947, 1002 × 668),
// d'après UiMapAssignment. Repère « monde » : 1 unité = 1 bloc de terrain de Kalimdor. Pour un continent c,
// monde = ox + k × bloc (k ≈ 1 : les deux continents sont à la même échelle à 0,4 % près). period = largeur du monde
// (on fait le tour : à l'est des Royaumes de l'Est, on retombe sur Kalimdor).
export function mapWorld() {
  const T = 533.33333, W = 1002, H = 668;
  const [head, ...lines] = fs.readFileSync(path.join(WAGO, "UiMapAssignment.csv"), "utf8").trim().split(/\r?\n/);
  const cols = head.split(",");
  const rows = lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], Number(v)]))).filter((r) => r.UiMapID === 947 && r.AreaID === 0);
  const place = {};
  for (const r of rows) {
    const ppy = ((r.UiMax_0 - r.UiMin_0) * W) / (r.Region_4 - r.Region_1); // px de la carte du monde par mètre
    place[r.MapID] = { ppy, ux: r.UiMin_0 * W + (r.Region_4 - 32 * T) * ppy, uy: r.UiMin_1 * H + (r.Region_3 - 32 * T) * ppy };
  }
  const ref = place[1] || Object.values(place)[0];
  const unit = T * ref.ppy; // px de la carte du monde par unité « monde »
  const conts = {};
  for (const [c, p] of Object.entries(place)) conts[c] = { ox: p.ux / unit, oy: p.uy / unit, k: p.ppy / ref.ppy };
  return { period: W / unit, height: H / unit, conts };
}

// Zones qui ont une carte, pour le sélecteur de l'app
export function mapZones() {
  const { byMap } = art();
  // Rectangle de la zone sur son continent, en blocs de terrain (533,33 m) : x vers l'est, y vers le sud (comme terrain.mjs)
  const T = 533.33333;
  return dbs().G.prepare(`SELECT u.id, u.name, u.parent_id AS parent, u.type, a.map_id AS cont, a.min_x, a.min_y, a.max_x, a.max_y
    FROM uimap u LEFT JOIN uimap_area a ON a.uimap_id = u.id WHERE u.type IN (3, 6) ORDER BY u.name`).all()
    .filter((z) => byMap.has(z.id))
    .map(({ min_x, min_y, max_x, max_y, ...z }) => ({ ...z,
      rect: min_x == null ? null : [32 - max_y / T, 32 - max_x / T, 32 - min_y / T, 32 - min_x / T] })); // x0, y0, x1, y1
}

// ---------------------------------------------------------------- image de la carte
const building = new Map();
export async function mapImage(uimapID) {
  uimapID = Number(uimapID);
  const file = path.join(MAPS_DIR, `${uimapID}.png`);
  if (!hasFile(file)) {
    if (!building.has(uimapID)) building.set(uimapID, buildImage(uimapID, file).finally(() => building.delete(uimapID)));
    await building.get(uimapID);
  }
  return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
}

async function buildImage(uimapID, file) {
  const { style, artStyle, tiles, byMap } = art();
  const artID = byMap.get(uimapID);
  const st = style.get(artStyle.get(artID));
  const list = tiles.get(artID);
  if (!artID || !st || !list?.length) throw new Error(`Pas de carte pour la zone ${uimapID}`);
  const W = st.LayerWidth, H = st.LayerHeight, TW = st.TileWidth, TH = st.TileHeight;
  const out = Buffer.alloc(W * H * 4);
  for (const t of list) {
    const blp = await fetchCasc(t.FileDataID);
    const { w, h, rgba } = decodeBLP(blp);
    const x0 = t.ColIndex * TW, y0 = t.RowIndex * TH;
    for (let y = 0; y < h && y0 + y < H; y++) {
      const n = Math.min(w, W - x0);
      if (n <= 0) break;
      rgba.copy(out, ((y0 + y) * W + x0) * 4, y * w * 4, (y * w + n) * 4);
    }
  }
  fs.mkdirSync(MAPS_DIR, { recursive: true });
  saveFile(file, encodePNG(W, H, out));
}

// Fichier du client via wago.tools (débit limité : on espace les requêtes et on réessaie sur 429)
let lastFetch = 0;
export async function fetchCasc(fdid) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const wait = lastFetch + 900 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastFetch = Date.now();
    const res = await fetchT(`https://wago.tools/api/casc/${fdid}?download&product=wowf`, {}, 60000);
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status !== 429 && res.status < 500) throw new Error(`wago.tools ${res.status} pour le fichier ${fdid}`);
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  throw new Error(`wago.tools indisponible (fichier ${fdid})`);
}

// ---------------------------------------------------------------- points de la carte
const RACE_IDS = { Human: 1, Orc: 2, Dwarf: 3, NightElf: 4, Scourge: 5, Tauren: 6, Gnome: 7, Troll: 8, Goblin: 9, BloodElf: 10, Draenei: 11 };
const CLASS_IDS = { WARRIOR: 1, PALADIN: 2, HUNTER: 3, ROGUE: 4, PRIEST: 5, DEATHKNIGHT: 6, SHAMAN: 7, MAGE: 8, WARLOCK: 9, MONK: 10, DRUID: 11 };
const FLIGHT_MASTER = 8; // drapeau PNJ « maître de vol » (Questie Classic ; 8192 = maître des écuries)
const HORDE_RACES = new Set([2, 5, 6, 8, 9, 10]);

// Quête « grise » : trop basse pour rapporter de l'XP (même règle que l'app)
function isGrey(qLevel, pLevel) {
  const gray = pLevel <= 5 ? 5 : pLevel <= 39 ? Math.floor(pLevel / 10) + 5 : pLevel <= 59 ? Math.floor(pLevel / 5) + 1 : 9;
  return pLevel - qLevel > gray;
}

// PNJ de chaque zone : donneurs de quêtes et maîtres de vol. Index construit une fois (un seul passage sur les
// 10 000 PNJ) au lieu d'une recherche texte par zone : les points d'une zone sortent en quelques millisecondes.
let NPC_BY_ZONE = null;
function zoneNpcs(zone) {
  if (!NPC_BY_ZONE) {
    NPC_BY_ZONE = new Map();
    for (const n of dbs().G.prepare("SELECT id, name, subname, friendly, npc_flags, data FROM npc").all()) {
      const d = jparse(n.data);
      if (!d?.spawns || (!d.questStarts?.length && !(n.npc_flags & FLIGHT_MASTER))) continue;
      for (const z of Object.keys(d.spawns)) {
        if (!NPC_BY_ZONE.has(Number(z))) NPC_BY_ZONE.set(Number(z), { givers: [], fms: [] });
        const e = NPC_BY_ZONE.get(Number(z));
        if (d.questStarts?.length) e.givers.push(n);
        if (n.npc_flags & FLIGHT_MASTER) e.fms.push(n);
      }
    }
  }
  return NPC_BY_ZONE.get(Number(zone)) || { givers: [], fms: [] };
}

export function mapMarkers(uimapID, charKey) {
  const { G, P } = dbs();
  uimapID = Number(uimapID);
  const zone = G.prepare("SELECT area_id FROM uimap_area WHERE uimap_id = ?").get(uimapID)?.area_id;
  const row = charKey ? P.prepare("SELECT data FROM character WHERE key = ?").get(charKey) : null;
  const d = jparse(row?.data) || {};
  const level = d.level || 1;
  const raceID = RACE_IDS[d.raceFile] || 0, classID = CLASS_IDS[d.classFile] || 0;
  const horde = d.faction ? d.faction === "Horde" : HORDE_RACES.has(raceID); // Skyborne : la faction, pas la race
  const who = { race: raceID, skyborne: /Skyborne/.test(d.raceFile || ""), side: d.faction === "Horde" ? "H" : d.faction === "Alliance" ? "A" : null };
  const done = new Set(Array.isArray(d.completedQuests) ? d.completedQuests : Object.values(d.completedQuests || {}));
  const inLog = new Map((d.quests || []).map((q) => [q.id, q]));

  const npcRow = G.prepare("SELECT id, name, subname, friendly, npc_flags, data FROM npc WHERE id = ?");
  const objRow = G.prepare("SELECT id, name, data FROM object WHERE id = ?");
  const itemRow = G.prepare("SELECT id, name, data FROM item WHERE id = ?");
  const questRow = G.prepare("SELECT id, name, level, data FROM quest WHERE id = ?");
  const friendlyOK = (f) => !f || f === "AH" || (horde ? f.includes("H") : f.includes("A"));
  const ptsIn = (data) => (zone ? (jparse(data)?.spawns?.[zone] || []).filter((p) => Array.isArray(p) && p[0] >= 0 && p[1] >= 0) : []);

  // Points regroupés par position (un PNJ qui donne trois quêtes = un seul point)
  const pins = new Map();
  const pin = (kind, x, y, info, quest) => {
    const k = `${kind}:${info.type}:${info.id}:${Math.round(x)}:${Math.round(y)}`;
    if (!pins.has(k)) pins.set(k, { kind, x, y, who: info, quests: [] });
    if (quest && !pins.get(k).quests.some((q) => q.id === quest.id)) pins.get(k).quests.push(quest);
  };
  const objectives = []; // zones d'objectifs : nuages de points par quête

  // Quêtes du journal : objectifs (créatures, objets au sol, butin) et PNJ de retour
  for (const q of inLog.values()) {
    const qd = jparse(questRow.get(q.id)?.data) || {};
    const ref = { id: q.id, title: q.title, level: q.level, complete: !!q.complete };
    const [enderNpcs, enderObjs] = byQ(qd.finishedBy);
    for (const id of enderNpcs || []) { const n = npcRow.get(id); if (n) for (const [x, y] of ptsIn(n.data)) pin(q.complete ? "turnin-done" : "turnin", x, y, { type: "npc", id, name: n.name, sub: n.subname }, ref); }
    for (const id of enderObjs || []) { const o = objRow.get(id); if (o) for (const [x, y] of ptsIn(o.data)) pin(q.complete ? "turnin-done" : "turnin", x, y, { type: "object", id, name: o.name }, ref); }
    if (q.complete) continue;
    const [creatures, objects, items] = questObjectives(qd.objectives);
    const spots = [];
    const add = (pts, label) => { for (const [x, y] of pts.slice(0, 80)) spots.push({ x, y, label }); };
    for (const [id] of (creatures || []).filter(Array.isArray)) { const n = npcRow.get(id); if (n) add(ptsIn(n.data), n.name); }
    for (const [id] of (objects || []).filter(Array.isArray)) { const o = objRow.get(id); if (o) add(ptsIn(o.data), o.name); }
    for (const [id] of (items || []).filter(Array.isArray)) {
      const it = jparse(itemRow.get(id)?.data) || {};
      for (const nid of (it.npcDrops || []).slice(0, 12)) { const n = npcRow.get(nid); if (n) add(ptsIn(n.data), `${n.name} (butin)`); }
      for (const oid of (it.objectDrops || []).slice(0, 12)) { const o = objRow.get(oid); if (o) add(ptsIn(o.data), o.name); }
    }
    if (spots.length) objectives.push({ quest: ref, spots: spots.slice(0, 200) });
  }

  // Quêtes disponibles : donneurs de la zone, quête ni faite ni en cours, conditions remplies, pas grise
  if (zone) {
    const givers = zoneNpcs(zone).givers;
    for (const n of givers) {
      if (!friendlyOK(n.friendly)) continue;
      const nd = jparse(n.data) || {};
      const pts = ptsIn(n.data);
      if (!pts.length) continue;
      for (const qid of nd.questStarts || []) {
        if (done.has(qid) || inLog.has(qid)) continue;
        const qr = questRow.get(qid);
        const qd = jparse(qr?.data);
        if (!qd) continue;
        const ql = qd.questLevel > 0 ? qd.questLevel : qr.level || level;
        if ((qd.requiredLevel || 0) > level || isGrey(ql, level)) continue;
        if (!raceOK(qd, who)) continue;
        if (qd.requiredClasses && classID && !(qd.requiredClasses & (1 << (classID - 1)))) continue;
        if (Array.isArray(qd.preQuestSingle) && qd.preQuestSingle.length && !qd.preQuestSingle.some((p) => done.has(p))) continue;
        if (Array.isArray(qd.preQuestGroup) && qd.preQuestGroup.length && !qd.preQuestGroup.every((p) => done.has(p))) continue;
        if (Array.isArray(qd.exclusiveTo) && qd.exclusiveTo.some((p) => done.has(p) || inLog.has(p))) continue;
        if (qd.requiredSkill) continue; // quêtes de métier : conditions qu'on ne sait pas vérifier ici
        const ref = { id: qid, title: qr.name || qd.name, level: ql, req: qd.requiredLevel || null };
        for (const [x, y] of pts.slice(0, 3)) pin("available", x, y, { type: "npc", id: n.id, name: n.name, sub: n.subname }, ref);
      }
    }
  }

  // Points de vol : table du client du jeu (taxi_node), complète et à jour, nouvelles zones de Forever comprises.
  // Marqueur de faction : 1 Alliance, 2 Horde. Sans lui : transports, trajets de quête, points de test.
  const rect = G.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?").get(uimapID);
  if (rect && rect.max_x > rect.min_x && rect.max_y > rect.min_y) {
    const known = knownTaxi(d);
    const nodes = G.prepare("SELECT * FROM taxi_node WHERE continent_id = ? AND x BETWEEN ? AND ? AND y BETWEEN ? AND ?")
      .all(rect.map_id, rect.min_x, rect.max_x, rect.min_y, rect.max_y);
    // Zone d'un point : écrite dans son nom (« La Croisée, Tarides »), car les rectangles des zones voisines se chevauchent.
    // Une capitale montre en plus les points situés dans son rectangle (« Orgrimmar, Durotar » apparaît sur Orgrimmar et Durotar).
    for (const t of nodes) {
      if (!(t.flags & (horde ? 2 : 1)) || /^(zz|Quest Path|Chemin de quête|Transport)/i.test(t.name)) continue;
      const home = taxiZone(t);
      if (home !== uimapID && !CITY_MAPS.has(uimapID)) continue;
      const x = ((rect.max_y - t.y) / (rect.max_y - rect.min_y)) * 100, y = ((rect.max_x - t.x) / (rect.max_x - rect.min_x)) * 100;
      const sub = known && !known.has(t.id) ? "Point de vol pas encore découvert" : "Point de vol";
      pin("flight", x, y, { type: "taxi", id: t.id, name: t.name.replace(/,.*$/, ""), sub });
    }
  }

  const me = d.position?.mapID === uimapID && d.position?.x != null ? { x: d.position.x, y: d.position.y, at: d.ts?.position ?? d.updated ?? null } : null;
  return { uimapID, zone, level, me, pins: [...pins.values()], objectives };
}

// Carte d'une quête : la zone où se trouve l'essentiel de ses objectifs, sinon son PNJ de retour, sinon sa zone
export function questMap(questID) {
  const { G } = dbs();
  const qd = jparse(G.prepare("SELECT data FROM quest WHERE id = ?").get(Number(questID))?.data) || {};
  const count = new Map(), needs = []; // needs : pour chaque objectif, les zones où il se fait
  const areasOf = (...datas) => new Set(datas.flatMap((x) => Object.keys(jparse(x)?.spawns || {}).map(Number)));
  const bump = (data, w = 1) => { for (const [z, pts] of Object.entries(jparse(data)?.spawns || {})) count.set(Number(z), (count.get(Number(z)) || 0) + w * (pts?.length || 0)); };
  const [creatures, objects, items] = questObjectives(qd.objectives);
  for (const [id] of (creatures || []).filter(Array.isArray)) { const x = G.prepare("SELECT data FROM npc WHERE id = ?").get(id)?.data; bump(x); needs.push(areasOf(x)); }
  for (const [id] of (objects || []).filter(Array.isArray)) { const x = G.prepare("SELECT data FROM object WHERE id = ?").get(id)?.data; bump(x); needs.push(areasOf(x)); }
  for (const [id] of (items || []).filter(Array.isArray)) {
    const it = jparse(G.prepare("SELECT data FROM item WHERE id = ?").get(id)?.data) || {};
    for (const n of (it.npcDrops || []).slice(0, 8)) bump(G.prepare("SELECT data FROM npc WHERE id = ?").get(n)?.data);
    for (const o of (it.objectDrops || []).slice(0, 8)) bump(G.prepare("SELECT data FROM object WHERE id = ?").get(o)?.data);
    needs.push(areasOf(...(it.npcDrops || []).slice(0, 60).map((n) => G.prepare("SELECT data FROM npc WHERE id = ?").get(n)?.data), ...(it.objectDrops || []).slice(0, 60).map((o) => G.prepare("SELECT data FROM object WHERE id = ?").get(o)?.data)));
  }
  // tout se fait dans la zone de la quête : c'est elle, même si les mêmes bêtes sont plus nombreuses ailleurs
  if (qd.zoneOrSort > 0 && needs.length && needs.every((s) => s.has(qd.zoneOrSort))) { count.clear(); count.set(qd.zoneOrSort, 1); }
  if (!count.size) for (const id of qd.finishedBy?.[0] || []) bump(G.prepare("SELECT data FROM npc WHERE id = ?").get(id)?.data, 1);
  if (!count.size && qd.zoneOrSort > 0) count.set(qd.zoneOrSort, 1);
  const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const uimap = (area) => (area ? G.prepare("SELECT uimap_id FROM uimap_area WHERE area_id = ?").get(area)?.uimap_id ?? null : null);
  if (uimap(best)) return uimap(best);
  // objectifs en donjon : zone de l'entrée, sinon zone de la personne à qui rendre la quête
  const dj = dungeonList().find((d) => d.area && (d.area === best || d.area === qd.zoneOrSort));
  if (dj?.entrances[0]?.uimap) return dj.entrances[0].uimap;
  const spawns = (qd.finishedBy?.[0] || []).flatMap((id) => Object.keys(jparse(G.prepare("SELECT data FROM npc WHERE id = ?").get(id)?.data)?.spawns || {}));
  return spawns.map((z) => uimap(Number(z))).find(Boolean) ?? null;
}
