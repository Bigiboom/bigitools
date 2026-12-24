// Mode donjon : dans une instance (détectée par la liaison en direct), tout ce qui compte pour CE perso ici.
//  - accès (clés, harmonisations) et ce qu'il reste à faire ;
//  - quêtes du donjon à faire, avec ce qui se fait sur place ;
//  - boss dans l'ordre du journal, leur butin, avec la BiS du perso repérée et les objets de quête ;
//  - objets BiS qui tombent ici (tous boss confondus).
import fs from "node:fs";
import { dbs, resolveChar } from "./knowledge.js";
import { dungeonList, dungeonQuests, findDungeon } from "./dungeons.js";
import { pagesFor } from "./dungeon-journal.js";
import { evalAccess, charData } from "./acces.js";
import { bisForChar } from "./bis.js";
import path from "node:path";
import { RAW_DIR } from "./paths.js";
import { questObjectives } from "./lua.js";

const DATA = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8"));
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

// instance du jeu (identifiant envoyé par la liaison en direct : 60 000 + ID de la table Map) -> donjon
let MAPS = null;
function mapsTable() {
  if (MAPS) return MAPS;
  MAPS = new Map();
  try {
    const lines = fs.readFileSync(path.join(RAW_DIR, "wago", "Map.csv"), "utf8").split(/\r?\n/);
    const h = lines[0].split(",");
    const iA = h.indexOf("AreaTableID");
    for (const l of lines.slice(1)) {
      const m = /^(\d+),[^,]*,("([^"]*)"|[^,]*),/.exec(l);
      if (!m) continue;
      const cells = l.split(",");
      MAPS.set(Number(m[1]), { name: (m[3] ?? m[2]).replace(/^"|"$/g, ""), area: Number(cells[cells.length - (h.length - iA)]) || null });
    }
  } catch { /* table absente */ }
  return MAPS;
}
const normName = (s) => String(s || "").replace(/[’‘]/g, "'").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/^(les|la|le|l')\s*/, "");
export function dungeonForInstance(mapId) {
  const m = mapsTable().get(Number(mapId));
  if (!m) return null;
  const list = dungeonList();
  const dg = (m.area && list.find((d) => d.zones?.includes(m.area))) || list.find((d) => normName(d.name) === normName(m.name) || normName(d.name_en) === normName(m.name))
    || (() => { const i = DATA.instances.find((x) => normName(x.nom) === normName(m.name)); return i && list.find((d) => d.name_en === i.en); })();
  return dg ? { name: dg.name, name_en: dg.name_en, map: Number(mapId) } : { name: m.name, name_en: null, map: Number(mapId), unknown: true };
}

// carte du jeu (uiMapID) -> instance (nom anglais), d'après les zones des donjons
export function dungeonAt(uimap) {
  const { G } = dbs();
  const areas = G.prepare("SELECT area_id FROM uimap_area WHERE uimap_id = ?").all(Number(uimap)).map((r) => r.area_id);
  if (!areas.length) {
    // carte d'instance sans zone connue : on essaie le nom de la carte
    const name = G.prepare("SELECT name FROM uimap WHERE id = ?").get(Number(uimap))?.name;
    const dg = name && dungeonList().find((d) => d.name === name || d.name_en === name);
    return dg ? { name: dg.name, name_en: dg.name_en } : null;
  }
  const dg = dungeonList().find((d) => d.zones?.some((z) => areas.includes(z)));
  return dg ? { name: dg.name, name_en: dg.name_en } : null;
}

export async function dungeonMode(charKey, nameEn) {
  const key = resolveChar(charKey);
  const { G, P } = dbs();
  const dg = dungeonList().find((d) => d.name_en === nameEn || d.name === nameEn) || findDungeon(nameEn); // apostrophe et espace diffèrent d'une liste à l'autre
  if (!dg || !key) return { error: "Instance ou perso inconnu." };
  const inst = DATA.instances.find((i) => i.en === dg.name_en) || null;
  const cd = charData(key);
  // accès de cette instance
  const access = inst && cd ? DATA.acces.filter((a) => a.inst === inst.key).map((a) => evalAccess(a, cd, true)).filter((r) => r.statut !== "autre faction") : [];
  // quêtes du donjon
  let quests = [];
  try {
    const r = dungeonQuests(key, dg, { light: true });
    quests = (r.quests || []).filter((q) => q.status !== "faite").map((q) => ({ id: q.id, name: q.name, level: q.level, status: q.status,
      next: q.next ? `${q.next.action} « ${q.next.name} »` : null, inDungeon: q.chain?.[q.chain.length - 1]?.inDungeon ?? null }));
  } catch { /* pas de quêtes */ }
  // objets de quête à ramasser ici : objectifs « objet » des quêtes du journal en cours
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {};
  const questItems = new Map();
  for (const q of d.quests || []) {
    const qd = jparse(G.prepare("SELECT data FROM quest WHERE id = ?").get(q.id)?.data);
    for (const it of questObjectives(qd?.objectives)[2]) if (Array.isArray(it) && it[0]) questItems.set(it[0], q.title);
  }
  // BiS (pré-raid et raid) : id -> case
  const bis = new Map();
  for (const phase of ["preraid", "raid"]) {
    try {
      const b = await bisForChar(key, { phase });
      for (const s of b.slots || []) for (const c of s.list || []) if (!bis.has(c.id)) bis.set(c.id, { slot: s.label, rank: c.rank, phase, worn: c.worn, owned: c.owned });
    } catch { /* pas de liste */ }
  }
  const itemRow = G.prepare("SELECT id, name, quality, ilvl, req_level, inv_type FROM item WHERE id = ?");
  const bosses = [];
  for (const p of pagesFor(dg.name_en)) {
    for (const b of p.bosses || []) {
      const loot = b.loot.map((id) => {
        const it = itemRow.get(id);
        const bi = bis.get(id);
        return { id, name: it?.name || `#${id}`, quality: it?.quality ?? null, ilvl: it?.ilvl ?? null,
          bis: bi && !bi.worn ? bi : null, quest: questItems.get(id) || null };
      });
      bosses.push({ wing: pagesFor(dg.name_en).length > 1 ? p.name : null, name: b.name, npc: b.npc, loot,
        interest: loot.filter((x) => x.bis || x.quest).length });
    }
  }
  const npcName = G.prepare("SELECT name FROM npc WHERE id = ?");
  for (const b of bosses) if (b.npc) b.nameFr = npcName.get(b.npc)?.name || null;
  const bisHere = bosses.flatMap((b) => b.loot.filter((x) => x.bis).map((x) => ({ ...x, boss: b.nameFr || b.name })));
  // prêt à partir ? quêtes à prendre dehors avant d'entrer, accès bloquants, usure, place, consommables, composants
  const prep = { take: [], blockers: [], checks: [] };
  try {
    const full = dungeonQuests(key, dg);
    for (const q of full.quests || []) {
      const n = q.next;
      if (!n || n.action !== "prendre" || !n.where || n.where.dungeon) continue;
      prep.take.push({ id: n.quest, name: n.name, forQuest: q.name, where: n.where });
    }
  } catch { /* pas de quêtes */ }
  for (const a of access) if (a.obligatoire && a.statut !== "acquis") prep.blockers.push({ nom: a.nom, statut: a.statut, ouvre: a.ouvre, prochaine: a.prochaine?.texte || null });
  const lvl = d.level || 1;
  if (inst) {
    const [lo, hi] = inst.niveaux;
    prep.checks.push({ ok: lvl >= lo - 1, text: lvl < lo - 1 ? `niveau ${lvl} : un peu bas (donjon ${lo}-${hi})` : `niveau ${lvl} pour un donjon ${lo}-${hi}` });
    prep.checks.push({ ok: true, text: `groupe de ${inst.joueurs}` });
  }
  const dura = Object.values(d.durability || {}).filter((x) => Array.isArray(x) && x[1]).map((x) => x[0] / x[1]);
  if (dura.length) { const m = Math.round(Math.min(...dura) * 100); prep.checks.push({ ok: m > 40, text: m > 40 ? `équipement à ${m} % au pire` : `équipement à ${m} % : réparer avant d'entrer` }); }
  const bagsFree = Object.entries(d.bags || {}).filter(([k]) => Number(k) !== -2).reduce((t, [, b]) => t + (b?.size || 0) - Object.values(b?.items || {}).length, 0);
  prep.checks.push({ ok: bagsFree >= 8, text: bagsFree >= 8 ? `${bagsFree} places libres` : `seulement ${bagsFree} places libres : vider les sacs (onglet Sacs)` });
  const counts = { conso: 0, reag: 0 };
  const it = G.prepare("SELECT class, subclass, req_level FROM item WHERE id = ?");
  for (const [bag, b] of Object.entries(d.bags || {})) for (const x of Object.values(b?.items || {})) {
    const r = x.id && it.get(x.id);
    if (!r) continue;
    if (r.class === 0 && [1, 2, 3, 5, 7].includes(r.subclass) && (r.req_level || 0) >= lvl - 15) counts.conso += x.count || 1;
    if (r.class === 15 && r.subclass === 1) counts.reag += x.count || 1;
  }
  prep.checks.push({ ok: counts.conso >= 5, text: counts.conso >= 5 ? `${counts.conso} consommables adaptés au niveau (potions, nourriture…)` : `peu de consommables adaptés au niveau (${counts.conso}) : prendre potions et nourriture` });
  if (counts.reag) prep.checks.push({ ok: true, text: `${counts.reag} composants de sort` });

  return { key, instance: dg.name, instance_en: dg.name_en, type: inst?.type || "donjon", access, quests, bosses, bisHere, prep,
    questItems: bosses.flatMap((b) => b.loot.filter((x) => x.quest).map((x) => ({ ...x, boss: b.nameFr || b.name }))) };
}
