// Quêtes de donjon et leurs chaînes : pour un donjon et un perso, toutes les quêtes du donjon (faction, race, classe),
// chacune avec la chaîne complète des quêtes à faire avant, l'état de chaque quête et la prochaine étape.
// Liste des donjons et entrées : QuestieDB (support\Forever\Zones\dungeons.lua).
// Quêtes : relevé Dungeon Journal (dungeon-journal.js), sinon la zone des quêtes dans la base du jeu.
import fs from "node:fs";
import path from "node:path";
import { dbs } from "./knowledge.js";
import { packDir } from "./packs.js";
import { toWorld } from "./travel.js";
import { journal, pagesFor } from "./dungeon-journal.js";

const INSTANCES = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8")).instances;

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const RACE_IDS = { Human: 1, Orc: 2, Dwarf: 3, NightElf: 4, Scourge: 5, Tauren: 6, Gnome: 7, Troll: 8, Goblin: 9, BloodElf: 10, Draenei: 11 };
const CLASS_IDS = { WARRIOR: 1, PALADIN: 2, HUNTER: 3, ROGUE: 4, PRIEST: 5, SHAMAN: 7, MAGE: 8, WARLOCK: 9, DRUID: 11 };
const norm = (s) => String(s || "").replace(/[’‘`´]/g, "'").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();

// ---- liste des donjons (avec les zones où Questie range leurs quêtes)
let DUNGEONS = null;
// liste de base (QuestieDB) complétée par le journal : nombre de quêtes, et les raids que QuestieDB ne connaît pas
export function dungeonList() {
  const list = baseList().map((d) => { const n = journalIds(d.name_en).length; return n ? { ...d, quests: n, journal: true } : d; });
  for (const i of INSTANCES) {
    if (list.some((d) => d.name_en === i.en)) continue;
    const n = journalIds(i.en).length;
    if (n) list.push({ area: 0, name_en: i.en, name: i.nom, zones: [], parent: 0, entrances: [], quests: n, levels: i.niveaux, journal: true });
  }
  return list;
}
// identifiants des quêtes du journal pour une instance (toutes ses pages), filtrés par faction si donnée
function journalIds(nameEn, side) {
  const seen = new Set(), out = [];
  for (const p of pagesFor(nameEn)) for (const q of p.quests) {
    if (seen.has(q.id) || (side && q.faction && q.faction !== side)) continue;
    seen.add(q.id); out.push(q);
  }
  return out;
}
let dungeonsUntil = 0;
function baseList() {
  if (DUNGEONS && Date.now() < dungeonsUntil) return DUNGEONS;
  const { G } = dbs();
  const qdb = packDir("questiedb"), file = qdb && path.join(qdb, "support", "Forever", "Zones", "dungeons.lua");
  const src = file && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  // QuestieDB pas encore téléchargée : liste fournie avec l'app
  const rows = src ? [...src.matchAll(/\[(\d+)\]\s*=\s*\{"([^"]+)",(nil|\{[\d,\s]*\}),(\d+),\{((?:\{[^}]*\},?\s*)*)\}\}/g)].map((m) => {
    const area = Number(m[1]), alts = m[3] === "nil" ? [] : m[3].replace(/[{}]/g, "").split(",").map(Number).filter(Boolean);
    return [area, m[2], [area, ...alts], Number(m[4]), [...m[5].matchAll(/\{(\d+),\s*([\d.]+),\s*([\d.]+)\}/g)].map((e) => [Number(e[1]), Number(e[2]), Number(e[3])])];
  }) : JSON.parse(fs.readFileSync(new URL("../data/donjons.json", import.meta.url), "utf8")).donjons;
  const areaName = G.prepare("SELECT name FROM area WHERE id = ?");
  // quêtes par zone en une lecture : nombre, niveaux (au-dessus de 5)
  const byZone = new Map(G.prepare("SELECT zone_id z, count(*) c, min(CASE WHEN level > 5 THEN level END) a, max(CASE WHEN level > 5 THEN level END) b FROM quest GROUP BY zone_id").all().map((r) => [r.z, r]));
  const uimapOf = G.prepare("SELECT uimap_id FROM uimap_area WHERE area_id = ?");
  const out = [];
  for (const [area, en, zones, parent, doors] of rows) {
    const quests = zones.reduce((n, z) => n + (byZone.get(z)?.c || 0), 0);
    const lvs = zones.map((z) => byZone.get(z)).filter((r) => r?.a != null);
    const lv = lvs.length ? { a: Math.min(...lvs.map((r) => r.a)), b: Math.max(...lvs.map((r) => r.b)) } : null;
    if (!quests && area < 15000) continue; // donjon d'une autre extension (aucune quête dans Forever)
    if (en === "Deeprun Tram") continue; // pas un donjon
    const entrances = doors.map(([a, x, y]) => ({ area: a, uimap: uimapOf.get(a)?.uimap_id ?? null, x, y }));
    out.push({ area, name_en: en, name: areaName.get(area)?.name || en, zones, parent, entrances, quests, levels: lv?.a ? [lv.a, lv.b] : null });
  }
  // un même donjon peut avoir plusieurs entrées (Hache-tripes Est/Ouest/Nord) : on garde chaque aile
  if (out.length) { DUNGEONS = out; dungeonsUntil = src ? Infinity : Date.now() + 60e3; } // en cours de téléchargement : relu une minute plus tard
  return out;
}

export function findDungeon(query) {
  const q = norm(query);
  if (!q) return null;
  const list = dungeonList();
  return list.find((d) => norm(d.name) === q || norm(d.name_en) === q)
    || list.find((d) => norm(d.name).includes(q) || norm(d.name_en).includes(q))
    || list.find((d) => q.includes(norm(d.name)) || q.includes(norm(d.name_en)));
}

// ---- état des quêtes d'un perso
export function charState(charKey) {
  const { P } = dbs();
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data) || {};
  return {
    level: d.level || 1, side: d.faction === "Horde" ? "H" : d.faction === "Alliance" ? "A" : null, race: RACE_IDS[d.raceFile] || 0, skyborne: /Skyborne/.test(d.raceFile || ""), cls: CLASS_IDS[d.classFile] || 0,
    done: new Set(Array.isArray(d.completedQuests) ? d.completedQuests : Object.values(d.completedQuests || {})),
    log: new Map((d.quests || []).map((q) => [q.id, q])),
  };
}
// masque de races Questie : bits 0-10, et 32 / 33 pour les Skyborne de l'Alliance / de la Horde (hors des 32 bits de « & »)
export const raceOK = (qd, st) => {
  const m = Number(qd.requiredRaces) || 0;
  if (!m) return true;
  if (st.skyborne) return !st.side || !!(Math.floor(m / 4294967296) & (st.side === "H" ? 2 : 1));
  return !st.race || !!(m & (1 << (st.race - 1)));
};
export const classOK = (qd, st) => !qd.requiredClasses || !st.cls || !!(qd.requiredClasses & (1 << (st.cls - 1)));

// ---- où se fait une étape : le PNJ/objet (premier point connu), avec la zone en clair
// startedBy / finishedBy : [pnj, objets, objets du sac] en tableau, ou table Lua clairsemée ({"3": [...]}) quand seule la 3e est remplie
export const by = (v) => (Array.isArray(v) ? [v[0] || [], v[1] || [], v[2] || []] : v && typeof v === "object" ? [v[1] || v["1"] || [], v[2] || v["2"] || [], v[3] || v["3"] || []] : [[], [], []]);
export function placeOf(kind, ids) {
  const { G } = dbs();
  for (const id of ids || []) {
    const row = G.prepare(`SELECT id, name, data FROM ${kind} WHERE id = ?`).get(id);
    const d = jparse(row?.data);
    for (const [z, pts] of Object.entries(d?.spawns || {})) {
      const p = (pts || []).find((x) => Array.isArray(x) && x[0] >= 0);
      if (!p) continue;
      const w = toWorld({ area: Number(z), x: p[0], y: p[1] });
      return { type: kind, id, name: row.name, zone: w?.zone || null, uimap: w?.uimap || null, x: +p[0].toFixed(1), y: +p[1].toFixed(1) };
    }
    if (row) return { type: kind, id, name: row.name, zone: null, uimap: null, x: null, y: null };
  }
  return null;
}

// ---- une quête, avec ses infos utiles
const QUESTS = new Map(); let questsG = null; // relues des milliers de fois par la page des accès
export function questInfo(id) {
  const { G } = dbs();
  if (questsG !== G) { QUESTS.clear(); questsG = G; }
  if (QUESTS.has(id)) return QUESTS.get(id);
  if (QUESTS.size > 3000) QUESTS.clear();
  const q = readQuest(G, id);
  QUESTS.set(id, q);
  return q;
}
function readQuest(G, id) {
  const r = G.prepare("SELECT id, name, level, req_level, zone_id, objectives_fr, data FROM quest WHERE id = ?").get(id);
  if (!r) return null;
  const qd = jparse(r.data) || {};
  return { id, name: r.name, level: qd.questLevel > 0 ? qd.questLevel : r.level, req: qd.requiredLevel || r.req_level || null, zone: r.zone_id, qd,
    objectives: jparse(r.objectives_fr) || qd.objectivesText || null };
}

// Chaîne de prérequis d'une quête, de la première à faire jusqu'à elle (ordre topologique, sans doublon).
// preQuestSingle = une seule des quêtes suffit (on prend celle déjà faite, sinon la première jouable) ; preQuestGroup = toutes.
export function chainOf(id, st, seen = new Set(), out = []) {
  if (seen.has(id)) return out;
  seen.add(id);
  const q = questInfo(id);
  if (!q) return out;
  // quête déjà faite ou dans le journal : ses prérequis sont forcément remplis (ou facultatifs)
  if (st.done.has(id) || st.log.has(id)) { out.push(id); return out; }
  const single = (q.qd.preQuestSingle || []).filter(Boolean);
  if (single.length && !single.some((p) => st.done.has(p))) {
    const pick = single.map(questInfo).find((p) => p && raceOK(p.qd, st) && classOK(p.qd, st));
    if (pick) chainOf(pick.id, st, seen, out);
  }
  for (const p of (q.qd.preQuestGroup || []).filter(Boolean)) {
    const pq = questInfo(p);
    if (pq && raceOK(pq.qd, st) && classOK(pq.qd, st)) chainOf(p, st, seen, out);
  }
  out.push(id);
  return out;
}

// Variante exclusive, ou introduction vers une quête déjà prise ou rendue : plus disponible, pour de bon
export const fermee = (d, faites, journal) => [...(d?.exclusiveTo || []), ...(d?.breadcrumbForQuestId ? [d.breadcrumbForQuestId] : [])].map(Number).some((x) => x && (faites.has(x) || journal.has(x)));
export function statusOf(q, st) {
  if (st.done.has(q.id)) return "faite";
  const inLog = st.log.get(q.id);
  if (inLog) return inLog.complete ? "à rendre" : "en cours";
  if (q.req && q.req > st.level) return "niveau trop bas";
  return "à prendre";
}

// Toutes les quêtes d'un donjon pour ce perso, avec chaînes, états et prochaine étape de chacune
// light : sans les lieux ni les objectifs (comptes pour le tableau des accès)
export function dungeonQuests(charKey, query, { light = false, state = null } = {}) {
  const dg = typeof query === "object" ? query : findDungeon(query);
  if (!dg) return { error: `Donjon introuvable : « ${query} ». Donjons connus : ${dungeonList().map((d) => d.name).join(", ")}` };
  const { G } = dbs();
  const st = state || charState(charKey); // state : déjà lu par l'appelant (tableau de tous les persos)
  const jq = journalIds(dg.name_en, st.side);
  const jreq = new Map(jq.map((q) => [q.id, q.requires]));
  const ids = jq.length ? jq.map((q) => q.id)
    : dg.zones.length ? G.prepare(`SELECT id FROM quest WHERE zone_id IN (${dg.zones.map(() => "?").join(",")})`).all(...dg.zones).map((r) => r.id) : [];
  const jchains = journal()?.chains || {};
  const ent = dg.entrances[0];
  const entW = ent ? toWorld({ area: ent.area, x: ent.x, y: ent.y }) : null;
  const entrance = entW ? { zone: entW.zone, uimap: entW.uimap, x: ent.x, y: ent.y } : null;
  const quests = [];
  for (const id of ids) {
    const q = questInfo(id);
    if (!q || !raceOK(q.qd, st) || !classOK(q.qd, st)) continue;
    if (!st.done.has(id) && !st.log.has(id) && fermee(q.qd, st.done, st.log)) continue;
    // chaîne : celle du journal (prérequis vérifiés en jeu par son auteur) complétée par celle de la base
    const base = chainOf(id, st);
    const jc = !st.done.has(id) && !st.log.has(id) ? jchains[id] : null;
    const chainIds = jc ? [...new Set([...jc.filter((p) => { const c = p !== id && questInfo(p); return c && (st.done.has(p) || st.log.has(p) || raceOK(c.qd, st) && classOK(c.qd, st)); }), ...base])] : base;
    const chain = chainIds.map(questInfo).filter(Boolean).map((c) => (c.req ? c : { ...c, req: jreq.get(c.id) || null })).map((c) => {
      const status = statusOf(c, st);
      const [sNpc, sObj] = by(c.qd.startedBy);
      const [eNpc, eObj] = by(c.qd.finishedBy);
      return { id: c.id, name: c.name, level: c.level, req: c.req, status, inDungeon: dg.zones.includes(c.zone),
        start: light ? null : placeOf("npc", sNpc) || placeOf("object", sObj), end: light ? null : placeOf("npc", eNpc) || placeOf("object", eObj),
        objectives: Array.isArray(c.objectives) ? c.objectives : c.objectives ? [c.objectives] : [] };
    });
    const target = chain[chain.length - 1];
    if (!target) continue;
    const todo = chain.filter((c) => c.status !== "faite");
    const next = todo[0] || null;
    // PNJ placé dans l'instance (pas de position) : on envoie à l'entrée du donjon
    const inside = (p) => (p && !p.zone ? { ...p, dungeon: dg.name, ...(entrance || {}) } : p);
    for (const c of chain) { c.start = inside(c.start); c.end = inside(c.end); }
    quests.push({ id, name: target.name, level: target.level, status: target.status, steps: chain.length, todo: todo.length,
      next: next && { quest: next.id, name: next.name, action: next.status === "à rendre" ? "rendre" : next.status === "en cours" ? "faire" : next.status === "niveau trop bas" ? `attendre le niveau ${next.req}` : "prendre",
        where: next.status === "à rendre" ? next.end : next.status === "en cours" ? (next.inDungeon ? { name: dg.name, dungeon: dg.name, ...(entrance || {}) } : null) : next.start },
      chain });
  }
  quests.sort((a, b) => (a.status === "faite") - (b.status === "faite") || a.level - b.level);
  return { dungeon: dg.name, dungeon_en: dg.name_en, level: st.level, entrance, source: jq.length ? `Dungeon Journal (${journal()?.source})` : "base du jeu (zone des quêtes)",
    quests, summary: { total: quests.length, done: quests.filter((q) => q.status === "faite").length } };
}
