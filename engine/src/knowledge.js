// Couche de requêtes partagée : serveur MCP (pour Claude) et panneaux de l'app.
import { openPlayerDB, openGameDB, openPlayerDBReadOnly } from "./db.js";
import fs from "node:fs";

let P, G;
export function closeGameDB() { try { G?.close(); } catch {} G = null; }

// Continent d'une carte (uiMapID) : remonte les parents jusqu'au type 2 (continent)
export function continentOf(mapID) {
  let id = mapID, guard = 0, last = null;
  while (id && guard++ < 10) {
    const r = dbs().G.prepare("SELECT id, name, parent_id, type FROM uimap WHERE id = ?").get(id);
    if (!r) break;
    last = r;
    if (r.type === 2) return { id: r.id, name: r.name };
    id = r.parent_id;
  }
  return last ? { id: last.id, name: last.name } : null;
}

export function dbs() {
  if (!P) P = openPlayerDB();
  return { P, get G() { return (G ||= openGameDB({ readOnly: true })); } }; // les personnages se lisent aussi sans base du jeu
}

// PNJ par nom, en mémoire : la table npc n'a pas d'index sur les noms, chaque recherche la relisait en entier.
// Le plus petit identifiant d'abord, comme « LIMIT 1 » sur la table.
let NPC_EN = null, NPC_FR = null;
function npcNames() {
  if (NPC_EN) return;
  const en = new Map(), fr = new Map();
  for (const r of dbs().G.prepare("SELECT id, name, name_en FROM npc ORDER BY id").iterate()) {
    if (r.name_en != null && !en.has(r.name_en)) en.set(r.name_en, r.id);
    if (r.name != null && !fr.has(r.name)) fr.set(r.name, r.id);
  }
  NPC_EN = en; NPC_FR = fr;
}
export function npcIdByEn(name) { npcNames(); return NPC_EN.get(name) ?? null; }
export function npcIdByName(name) { // nom anglais ou français
  npcNames();
  const a = NPC_EN.get(name), b = NPC_FR.get(name);
  return a == null ? b ?? null : b == null ? a : Math.min(a, b);
}

// ------------------------------------------------------------------ utilitaires
export function money(c) {
  if (c === null || c === undefined) return null;
  c = c > 0 && c < 1 ? 1 : Math.round(c); // prix à l'unité d'un lot : fraction de cuivre
  const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cu = c % 100;
  return [g && `${g} po`, s && `${s} pa`, (cu || (!g && !s)) && `${cu} pc`].filter(Boolean).join(" ");
}

export function parseLink(link) {
  if (typeof link !== "string") return null;
  const m = /\|H(item|spell|quest|enchant):(-?\d+)[^|]*\|h\[([^\]]*)\]/.exec(link);
  if (!m) return null;
  const q = /\|cnIQ(\d)/.exec(link) || /\|cff([0-9a-f]{6})/i.exec(link);
  return { type: m[1], id: Number(m[2]), name: m[3], quality: q && q[0].startsWith("|cnIQ") ? Number(q[1]) : undefined };
}

const SCAN_DAY_0 = new Date(2020, 0, 1, 0, 0, 0).getTime() / 1000; // comme Auctionator (heure locale)
export const dayToDate = (d) => { const t = new Date((d * 86400 + SCAN_DAY_0 + 43200) * 1000); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; }; // jour local, comme le scan
export const today = () => Math.floor((Date.now() / 1000 - SCAN_DAY_0) / 86400);

const areaName = (id) => (id ? dbs().G.prepare("SELECT name FROM area WHERE id = ?").get(id)?.name : null) ?? null;

function spawnsSummary(spawns, max = 3) {
  if (!spawns || typeof spawns !== "object") return [];
  return Object.entries(spawns).map(([zone, pts]) => ({
    zone: areaName(Number(zone)) || `zone ${zone}`,
    zoneId: Number(zone),
    coords: (Array.isArray(pts) ? pts : []).slice(0, max).map((p) => (Array.isArray(p) ? `${p[0]}, ${p[1]}` : p)),
    total: Array.isArray(pts) ? pts.length : 0,
  }));
}

// objectifs d'une quête (base Questie) : liste [mobs, objets du décor, objets, réputation] si complète, sinon table aux index du Lua
const qObjList = (o) => (Array.isArray(o) ? o : o && typeof o === "object" ? [o["1"], o["2"], o["3"], o["4"]] : []);
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
// id : un nombre ; certaines données de quêtes donnent une liste d'identifiants (plusieurs objets possibles) : le premier
const nameOf = (table, id) => { if (Array.isArray(id)) id = id.find((x) => Number.isFinite(Number(x))); id = Number(id); return id ? dbs().G.prepare(`SELECT name FROM ${table} WHERE id = ?`).get(id)?.name ?? null : null; };
// PNJ (0), objets du décor (1) ou objets de sac (2) qui donnent ou reprennent une quête : la base les écrit en tableau, ou par numéro (« 3 » : [id])
const cote = (v, k) => { const x = Array.isArray(v) ? v[k] : v?.[String(k + 1)]; return Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : []; };
const listNames = (table, ids, max = 25) => (Array.isArray(ids) ? ids : []).slice(0, max)
  .map((id) => ({ id, name: nameOf(table, id) }));

// ------------------------------------------------------------------ persos
export function listCharacters() {
  return dbs().P.prepare("SELECT key, name, realm, class, race, faction, level, updated, data FROM character ORDER BY updated DESC")
    .all().map((r) => {
      const d = jparse(r.data) || {};
      return { key: r.key, name: r.name, realm: r.realm, class: r.class, race: r.race, faction: r.faction, level: r.level,
        zone: d.position?.zone, subzone: d.position?.subzone, money: money(d.money), moneyCopper: d.money,
        xp: d.xp, guild: d.guild?.name, updated: r.updated ? new Date(r.updated * 1000).toISOString() : null };
    });
}

export function resolveChar(key) {
  const { P } = dbs();
  if (key) {
    const exact = P.prepare("SELECT key FROM character WHERE key = ? COLLATE NOCASE").get(key);
    if (exact) return exact.key;
    const like = P.prepare("SELECT key FROM character WHERE key LIKE ? OR realm LIKE ? ORDER BY updated DESC").get(`%${key}%`, `%${key}%`);
    if (like) return like.key;
  }
  // sans perso nommé : celui affiché dans l'app (BIGITOOLS_SHOWN) ; le dernier mis à jour seulement hors de l'app
  const shown = shownChar();
  if (shown === false) return null; // le personnage qui joue n'est pas encore enregistré : jamais un autre à sa place
  if (shown) { const r = P.prepare("SELECT key FROM character WHERE key = ?").get(shown); if (r) return r.key; }
  return P.prepare("SELECT key FROM character ORDER BY updated DESC LIMIT 1").get()?.key ?? null;
}
// Personnage nommé dans une demande : un seul doit correspondre, sinon refus. Jamais de repli sur le personnage affiché, une faute de
// frappe modifierait sa progression. Sans nom : le personnage affiché.
export function charNomme(nom) {
  const plat = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s-]+/g, " ").trim();
  const n = plat(nom);
  if (!n) { if (shownChar() === false) throw new Error("Le personnage en jeu n'est pas encore enregistré (il le sera au prochain /reload) : aucune donnée sur lui. Ne pas répondre avec celles d'un autre. Rien n'a été fait."); return resolveChar(); }
  const tous = dbs().P.prepare("SELECT key, name FROM character ORDER BY updated DESC").all();
  const exact = tous.filter((r) => r.key === String(nom).trim());
  let l = exact.length ? exact : tous.filter((r) => plat(r.key) === n);
  if (!l.length) l = tous.filter((r) => plat(r.name) === n);
  if (!l.length) l = tous.filter((r) => plat(r.key).includes(n));
  if (l.length === 1) return l[0].key;
  throw new Error(l.length ? `Plusieurs personnages correspondent à « ${nom} » : ${l.map((r) => r.key).join(", ")}. Préciser la clé complète. Rien n'a été fait.`
    : `Aucun personnage ne correspond à « ${nom} ». Personnages connus : ${tous.map((r) => r.key).join(", ") || "aucun"}. Rien n'a été fait.`);
}
// clé ; false : « aucun », écrit par l'app quand le personnage qui joue n'est pas enregistré ; null : rien d'indiqué
export function shownChar() {
  const f = process.env.BIGITOOLS_SHOWN;
  if (!f) return null;
  try { const s = JSON.parse(fs.readFileSync(f, "utf8")); return s.aucun ? false : s.key || null; } catch { return null; }
}

const SLOT_NAMES = { 0: "Munitions", 1: "Tête", 2: "Cou", 3: "Épaules", 4: "Chemise", 5: "Torse", 6: "Taille", 7: "Jambes",
  8: "Pieds", 9: "Poignets", 10: "Mains", 11: "Doigt 1", 12: "Doigt 2", 13: "Bijou 1", 14: "Bijou 2", 15: "Dos",
  16: "Main droite", 17: "Main gauche", 18: "À distance", 19: "Tabard" };
export { SLOT_NAMES };

// base du jeu, ou rien tant qu'elle n'est pas construite : le personnage s'affiche quand même
const jeu = () => { try { return dbs().G; } catch { return null; } };
function itemFromLink(link, extra = {}) {
  const p = parseLink(link);
  if (!p) return null;
  const row = jeu()?.prepare("SELECT quality, ilvl, req_level, inv_type FROM item WHERE id = ?").get(p.id);
  return { id: p.id, name: p.name, quality: p.quality ?? row?.quality, ilvl: row?.ilvl, reqLevel: row?.req_level, ...extra };
}

// objet d'un sac : son lien, ou à défaut son numéro (déplacé ou ramassé depuis le relevé : la liaison directe n'envoie que le numéro)
function objet(it, extra) {
  const x = itemFromLink(it?.link, extra); if (x) return x;
  const id = Number(it?.id), row = id > 0 && jeu()?.prepare("SELECT name, quality, ilvl, req_level FROM item WHERE id = ?").get(id);
  return id > 0 ? { id, name: row?.name || it.name || `Objet ${id}`, quality: row?.quality, ilvl: row?.ilvl, reqLevel: row?.req_level, ...extra } : null;
}
export function getCharacter(key, sections) {
  const k = resolveChar(key);
  if (!k) return null;
  const r = dbs().P.prepare("SELECT * FROM character WHERE key = ?").get(k);
  const d = jparse(r.data) || {};
  const out = { key: k, name: d.name, realm: d.realm, class: d.class, race: d.race, faction: d.faction, level: d.level,
    guild: d.guild, hearthstone: d.bind, money: money(d.money), xp: d.xp && {
      ...d.xp, percent: d.xp.max ? Math.round((d.xp.cur / d.xp.max) * 1000) / 10 : null,
      restedPercentOfLevel: d.xp.rested && d.xp.max ? Math.round((d.xp.rested / d.xp.max) * 1000) / 10 : 0 },
    position: d.position, updated: new Date((d.updated || r.updated) * 1000).toISOString(),
    lastSeenBySection: Object.fromEntries(Object.entries(d.ts || {}).map(([s, t]) => [s, new Date(t * 1000).toISOString()])) };
  const want = (s) => !sections || sections.length === 0 || sections.includes(s);
  if (want("equipment")) {
    out.equipment = Object.entries(d.equipment || {}).map(([slot, link]) => ({
      slot: Number(slot), slotName: SLOT_NAMES[slot], ...itemFromLink(link),
      durability: d.durability?.[slot] ? `${d.durability[slot][0]}/${d.durability[slot][1]}` : undefined,
    })).sort((a, b) => a.slot - b.slot);
  }
  const flatBags = (bags) => Object.entries(bags || {}).flatMap(([bag, b]) =>
    (b?.items ? (Array.isArray(b.items) ? b.items : Object.values(b.items)) : [])
      .map((it) => objet(it, { count: it.count, bag: Number(bag) })).filter(Boolean));
  if (want("bags")) out.bags = flatBags(d.bags);
  if (want("bank")) out.bank = flatBags(d.bank);
  if (want("mail")) out.mail = courrier(d).map(({ daysNow, ...m }) => ({ ...m, daysLeft: daysNow == null ? null : Math.max(0, Math.round(daysNow * 10) / 10), money: money(m.money),
    items: (Array.isArray(m.items) ? m.items : []).map((it) => objet(it, { count: it.count })).filter(Boolean) }));
  if (want("quests")) out.quests = questLogEnriched(d);
  if (want("reputations")) out.reputations = d.reputations;
  if (want("skills")) out.skills = d.skills;
  if (want("talents")) out.talents = d.talents && summarizeTalents(d.talents);
  if (want("spells")) out.spells = (d.spells || []).map((s) => `${s.name}${s.rank ? ` (${s.rank})` : ""}`);
  if (want("professions")) out.professions = Object.fromEntries(Object.entries(currentProfessions(d)).map(([n, p]) => [n, {
    rank: p.rank, max: p.max, recipes: (p.recipes || []).map((x) => x.name), recordedAt: p.t ? new Date(p.t * 1000).toISOString() : null }]));
  if (want("stats")) out.stats = d.stats ?? "Pas encore enregistrées (addon 0.1.3+, faire /reload en jeu).";
  if (want("completedQuests")) out.completedQuestsCount = (d.completedQuests || []).length;
  return out;
}

function summarizeTalents(t) {
  const groups = (t.groups || []).map((g) => ({ name: g.name, points: 0, talents: [] }));
  const byId = Object.fromEntries((t.groups || []).map((g, i) => [g.id, groups[i]]));
  for (const n of t.nodes || []) {
    if (!n.rank) continue;
    const g = byId[n.group] || (byId.other ||= { name: "Autre", points: 0, talents: [] });
    g.points += n.rank;
    g.talents.push(`${n.name ?? n.spellID} ${n.rank}/${n.max}`);
  }
  return { pointsFree: t.free ?? null, trees: Object.values(byId) };
}

function questLogEnriched(d) {
  const G = jeu();
  return (d.quests || []).map((q) => {
    const row = q.id && G ? G.prepare("SELECT data FROM quest WHERE id = ?").get(q.id) : null;
    const qd = jparse(row?.data);
    // « level » du journal = niveau de la QUÊTE (difficulté), pas le minimum pour la prendre : les deux, nommés sans ambiguïté
    const out = { id: q.id, title: q.title, niveau_quete: q.level, niveau_requis: qd?.requiredLevel || null, zone: q.header, complete: q.complete, failed: q.failed || undefined,
      objectives: (q.objectives || []).map((o) => `${o.done ? "✔" : "•"} ${o.text}`) };
    if (qd) {
      const starters = cote(qd.startedBy, 0);
      const enders = cote(qd.finishedBy, 0);
      out.giver = starters.slice(0, 2).map((id) => npcBrief(id));
      out.turnIn = enders.slice(0, 2).map((id) => npcBrief(id));
      if (qd.nextQuestInChain) out.next = { id: qd.nextQuestInChain, name: nameOf("quest", qd.nextQuestInChain) };
    } else {
      out.note = !G ? "Base du jeu en construction." : "Quête absente de la base du jeu (nouveau contenu Forever) : voir fiche Wowhead.";
    }
    return out;
  });
}

function npcBrief(id) {
  if (Array.isArray(id)) id = id.find((x) => Number.isFinite(Number(x))); // liste d'identifiants : le premier
  const r = dbs().G.prepare("SELECT id, name, subname, data FROM npc WHERE id = ?").get(id);
  if (!r) return { id };
  const d = jparse(r.data);
  return { id, name: r.name, title: r.subname || undefined, where: spawnsSummary(d?.spawns, 1)[0] };
}

export function characterHistory(key, section, sinceDays = 30) {
  const k = resolveChar(key);
  const since = Math.floor(Date.now() / 1000) - sinceDays * 86400;
  return dbs().P.prepare("SELECT t, data FROM section_history WHERE char_key = ? AND section = ? AND t >= ? ORDER BY t")
    .all(k, section, since).map((r) => ({ at: new Date(r.t * 1000).toISOString(), value: jparse(r.data) }));
}

export function charEvents(key, sinceDays = 30) {
  const k = resolveChar(key);
  const since = Math.floor(Date.now() / 1000) - sinceDays * 86400;
  return dbs().P.prepare("SELECT t, kind, data FROM char_event WHERE char_key = ? AND t >= ? ORDER BY t DESC LIMIT 500")
    .all(k, since).map((r) => {
      const d = jparse(r.data) || {};
      if (d.questID) d.questName = nameOf("quest", d.questID);
      return { at: new Date(r.t * 1000).toISOString(), kind: r.kind, ...d };
    });
}

// Texte comparé sans accents, majuscules ni forme d'apostrophe (la base écrit « Sac d’orge », le clavier « Sac d'orge »)
export const clair = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").toLowerCase();
// Courrier : « daysLeft » date de l'ouverture de la boîte ; daysNow = ce qu'il reste aujourd'hui
export function courrier(d, now = Date.now() / 1000) {
  const at = d?.ts?.mail || null;
  return (Array.isArray(d?.mail) ? d.mail : []).map((m) => ({ ...m, daysNow: m.daysLeft != null && at ? m.daysLeft - (now - at) / 86400 : m.daysLeft }));
}
// Où est un objet, sur tous les persos
export function findItem(query) {
  const id = /^\d+$/.test(String(query)) ? Number(query) : null;
  const needle = clair(query);
  const hits = [];
  for (const c of dbs().P.prepare("SELECT key, data FROM character").all()) {
    const d = jparse(c.data) || {};
    const check = (link, place, count = 1, itemId) => {
      const p = parseLink(link) || (itemId ? { id: itemId, name: nameOf("item", itemId) || "" } : null);
      if (p && (p.id === id || (id == null && clair(p.name).includes(needle)))) hits.push({ character: c.key, place, id: p.id, name: p.name, count });
    };
    for (const [slot, link] of Object.entries(d.equipment || {})) check(link, `équipé (${SLOT_NAMES[slot]})`);
    for (const [src, label] of [[d.bags, "sacs"], [Object.fromEntries(Object.entries(d.bank || {}).filter(([b]) => b !== "-1")), "banque"]]) {
      for (const b of Object.values(src || {})) for (const it of Object.values(b?.items || {})) check(it.link, label, it.count, it.id);
    }
    for (const m of Array.isArray(d.mail) ? d.mail : []) for (const it of m.items || []) check(it.link, `courrier (${m.sender})`, it.count, it.id);
  }
  const total = hits.reduce((s, h) => s + (h.count || 1), 0);
  return { query, total, hits };
}

// ------------------------------------------------------------------ connaissance du jeu
export function search(text, kind, limit = 15) {
  const { G } = dbs();
  const q = String(text).replace(/["()*:^]/g, " ").trim().split(/\s+/).filter(Boolean).map((w) => `"${w}"*`).join(" ");
  if (!q) return [];
  // le nom exact d'abord, les objets retirés du jeu en dernier
  const order = "ORDER BY (name = ? COLLATE NOCASE OR name_en = ? COLLATE NOCASE) DESC, (name LIKE '[P_RIM_]%' OR name_en LIKE '%[DEPRECATED]%' OR name_en LIKE '%Deprecated%') ASC, rank LIMIT ?";
  const exact = String(text).trim(), args = [exact, exact, limit];
  const rows = kind
    ? G.prepare(`SELECT kind, id, name, name_en FROM search WHERE search MATCH ? AND kind = ? ${order}`).all(q, kind, ...args)
    : G.prepare(`SELECT kind, id, name, name_en FROM search WHERE search MATCH ? ${order}`).all(q, ...args);
  return rows.map((r) => ({ kind: r.kind, id: r.id, name: r.name, name_en: r.name_en || undefined }));
}

export function questInfo(id) {
  const r = dbs().G.prepare("SELECT * FROM quest WHERE id = ?").get(id);
  if (!r) return null;
  const d = jparse(r.data) || {};
  const obj = qObjList(d.objectives);
  return {
    id, name: r.name, name_en: r.name_en, level: r.level, requiredLevel: r.req_level, zone: areaName(d.zoneOrSort > 0 ? d.zoneOrSort : null),
    objectivesText: jparse(r.objectives_fr) || d.objectivesText,
    startedBy: { npcs: cote(d.startedBy, 0).map(npcBrief), objects: listNames("object", cote(d.startedBy, 1)), items: listNames("item", cote(d.startedBy, 2)) },
    finishedBy: { npcs: cote(d.finishedBy, 0).map(npcBrief), objects: listNames("object", cote(d.finishedBy, 1)) },
    objectives: {
      kill: (obj[0] || []).map((o) => ({ ...npcBrief(o[0]), text: o[1] || undefined })),
      objects: (obj[1] || []).map((o) => ({ id: o[0], name: nameOf("object", o[0]) })),
      items: (obj[2] || []).map((o) => ({ ...itemBrief(o[0]) })),
      reputation: obj[3] ? { faction: nameOf("faction", obj[3][0]), value: obj[3][1] } : undefined,
    },
    preQuests: listNames("quest", [...(d.preQuestGroup || []), ...(d.preQuestSingle || [])]),
    nextQuestInChain: d.nextQuestInChain ? { id: d.nextQuestInChain, name: nameOf("quest", d.nextQuestInChain) } : undefined,
    exclusiveTo: listNames("quest", d.exclusiveTo),
    reputationReward: (d.reputationReward || []).map(([f, v]) => ({ faction: nameOf("faction", f), value: v })),
    raw: d,
  };
}

function itemBrief(id) {
  if (Array.isArray(id)) id = id.find((x) => Number.isFinite(Number(x))); // liste d'identifiants : le premier
  const r = dbs().G.prepare("SELECT id, name, data FROM item WHERE id = ?").get(id);
  if (!r) return { id };
  const d = jparse(r.data) || {};
  return { id, name: r.name, droppedBy: listNames("npc", d.npcDrops, 5), fromObjects: listNames("object", d.objectDrops, 5) };
}

export function npcInfo(id) {
  const r = dbs().G.prepare("SELECT * FROM npc WHERE id = ?").get(id);
  if (!r) return null;
  const d = jparse(r.data) || {};
  const rank = { 0: "normal", 1: "élite", 2: "rare élite", 3: "boss", 4: "rare" }[r.rank] ?? r.rank;
  return { id, name: r.name, name_en: r.name_en, title: r.subname, level: r.min_level === r.max_level ? r.min_level : `${r.min_level}-${r.max_level}`,
    rank, friendlyTo: r.friendly, spawns: spawnsSummary(d.spawns, 5), startsQuests: listNames("quest", d.questStarts),
    endsQuests: listNames("quest", d.questEnds), sells: vendorItems(id), drops: npcDrops(id) };
}

// PNJ -> objets vendus et butin, en une lecture de la base (elle ne range que l'inverse)
let NPC_ITEMS = null, npcItemsG = null;
function npcItems() {
  const { G } = dbs();
  if (NPC_ITEMS && npcItemsG === G) return NPC_ITEMS;
  const sells = new Map(), drops = new Map();
  const put = (m, list, id) => { for (const n of Array.isArray(list) ? list : []) { const a = m.get(n); if (!a) m.set(n, [id]); else if (a.length < 40) a.push(id); } };
  for (const r of G.prepare("SELECT id, data FROM item WHERE data LIKE '%\"vendors\"%' OR data LIKE '%\"npcDrops\"%' ORDER BY id").iterate()) {
    const d = jparse(r.data) || {};
    put(sells, d.vendors, r.id); put(drops, d.npcDrops, r.id);
  }
  npcItemsG = G;
  return (NPC_ITEMS = { sells, drops });
}
const namesOf = (ids) => (ids || []).map((id) => ({ id, name: nameOf("item", id) }));
function vendorItems(npcId) {
  return namesOf(npcItems().sells.get(npcId));
}

function npcDrops(npcId) {
  return namesOf(npcItems().drops.get(npcId));
}

export function objectInfo(id) {
  const r = dbs().G.prepare("SELECT * FROM object WHERE id = ?").get(id);
  if (!r) return null;
  const d = jparse(r.data) || {};
  return { id, name: r.name, name_en: r.name_en, spawns: spawnsSummary(d.spawns, 5),
    startsQuests: listNames("quest", d.questStarts), endsQuests: listNames("quest", d.questEnds) };
}

export function itemInfo(id) {
  const r = dbs().G.prepare("SELECT * FROM item WHERE id = ?").get(id);
  if (!r) return null;
  const d = jparse(r.data) || {};
  const sp = jparse(r.sparse) || {};
  const QUAL = ["Médiocre", "Commun", "Inhabituel", "Rare", "Épique", "Légendaire", "Artefact", "Héritage"];
  return { id, name: r.name, name_en: r.name_en, quality: QUAL[r.quality] ?? r.quality, itemLevel: r.ilvl, requiredLevel: r.req_level,
    sellToVendor: money(r.sell_price), buyFromVendor: r.buy_price && (d.vendors || []).length ? money(r.buy_price) : undefined,
    droppedBy: listNames("npc", d.npcDrops, 15).map((n) => ({ ...n, ...npcBrief(n.id) })),
    fromObjects: listNames("object", d.objectDrops, 10), fromItems: listNames("item", d.itemDrops, 10),
    soldBy: listNames("npc", d.vendors, 10).map((n) => npcBrief(n.id)),
    startsQuest: d.startQuest ? { id: d.startQuest, name: nameOf("quest", d.startQuest) } : undefined,
    rewardFrom: listNames("quest", d.questRewards, 10), relatedQuests: listNames("quest", d.relatedQuests, 10),
    itemSet: sp.itemSet ? nameOf("item_set", sp.itemSet) : undefined, description: sp.description || undefined,
    ah: priceSummary(id) };
}

export function flights(query) {
  const { G } = dbs();
  const nodes = G.prepare("SELECT * FROM taxi_node WHERE name LIKE ? ORDER BY name LIMIT 30").all(`%${query || ""}%`);
  const conn = G.prepare("SELECT p.cost, n.id, n.name FROM taxi_path p JOIN taxi_node n ON n.id = p.to_node WHERE p.from_node = ?");
  // Maîtres de vol : drapeau PNJ 8 (FLIGHTMASTER) dans les données Questie
  const masters = G.prepare("SELECT id, name, subname, friendly, data FROM npc WHERE (npc_flags & 8) = 8").all()
    .map((m) => ({ id: m.id, name: m.name, title: m.subname, faction: m.friendly, where: spawnsSummary(jparse(m.data)?.spawns, 1)[0] }))
    .filter((m) => m.where);
  return nodes.map((n) => {
    const zone = (n.name.split(",").slice(1).join(",") || n.name).trim().toLowerCase();
    const side = n.mount_horde > 0 && !(n.mount_alliance > 0) ? "H" : n.mount_alliance > 0 && !(n.mount_horde > 0) ? "A" : null;
    return { id: n.id, name: n.name, horde: n.mount_horde > 0, alliance: n.mount_alliance > 0,
      flightMasters: masters.filter((m) => m.where.zone.toLowerCase().startsWith(zone.split(" (")[0]) &&
        (!side || !m.faction || m.faction.includes(side))).slice(0, 4),
      connections: conn.all(n.id).map((c) => ({ to: c.name, cost: money(c.cost) })) };
  });
}

// ------------------------------------------------------------------ HV
export function ahList() {
  return dbs().P.prepare("SELECT ah, COUNT(DISTINCT item_key) items, MAX(day) last FROM ah_price GROUP BY ah ORDER BY last DESC").all()
    .map((r) => ({ ah: r.ah, items: r.items, lastScan: dayToDate(r.last) }));
}

const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

export function priceSummary(itemId, { days = 60, ah } = {}) {
  const { P } = dbs();
  const from = today() - days;
  const rows = ah
    ? P.prepare("SELECT ah, item_key, day, low, high, available FROM ah_price WHERE item_id = ? AND ah = ? AND day >= ? ORDER BY day").all(itemId, ah, from)
    : P.prepare("SELECT ah, item_key, day, low, high, available FROM ah_price WHERE item_id = ? AND day >= ? ORDER BY day").all(itemId, from);
  if (!rows.length) return null;
  const byAh = {};
  for (const r of rows) (byAh[r.ah] ||= []).push(r);
  const lastDay = (l) => l[l.length - 1].day; // marché relevé le plus récemment en premier
  return Object.entries(byAh).sort((x, y) => lastDay(y[1]) - lastDay(x[1])).map(([a, list]) => {
    const latest = list[list.length - 1];
    const lows = (n) => list.filter((r) => r.day >= today() - n).map((r) => r.low).filter((v) => v > 0);
    const m7 = median(lows(7)), m30 = median(lows(30));
    return { ah: a, variants: [...new Set(list.map((r) => r.item_key))].length,
      latest: { date: dayToDate(latest.day), price: money(latest.low), copper: latest.low, available: latest.available },
      median7d: money(m7), median30d: money(m30), min30d: lows(30).length ? money(Math.min(...lows(30))) : null, max30d: lows(30).length ? money(Math.max(...lows(30))) : null,
      vsMedian30d: m30 ? `${Math.round(((latest.low - m30) / m30) * 100)} %` : null,
      history: list.slice(-30).map((r) => ({ date: dayToDate(r.day), low: r.low, high: r.high, available: r.available })) };
  });
}

export function priceLookup(query, opts) {
  // plusieurs objets portent parfois le même nom : celui qui a un prix
  const hits = /^\d+$/.test(String(query)) ? [{ id: Number(query) }] : search(query, "item", 10);
  const id = (hits.filter((h) => h.name === hits[0].name).find((h) => priceSummary(h.id, opts)) || hits[0])?.id;
  if (!id) return { error: `Objet introuvable : ${query}` };
  return { item: { id, name: nameOf("item", id) }, markets: priceSummary(id, opts) || "Aucun prix enregistré (pas encore scanné à l'HV)." };
}

export function deals({ ah, minDrop = 30, limit = 25 } = {}) {
  const { P } = dbs();
  const market = ah || ahList()[0]?.ah;
  if (!market) return { ah: null, deals: [], note: "Aucun relevé de l'hôtel des ventes sur ce poste." };
  const t = today();
  const rows = P.prepare(`SELECT l.item_id, l.item_key, l.price, l.last_day,
      (SELECT COUNT(*) FROM ah_price p WHERE p.ah = l.ah AND p.item_key = l.item_key AND p.day >= ?) n
    FROM ah_latest l WHERE l.ah = ? AND l.last_day >= ? AND l.item_key NOT LIKE 'g%'`).all(t - 30, market, t - 2);
  const out = [];
  const hist = P.prepare("SELECT low FROM ah_price WHERE ah = ? AND item_key = ? AND day >= ? AND day < ?");
  for (const r of rows) {
    if (r.n < 4) continue;
    const m = median(hist.all(market, r.item_key, t - 30, r.last_day).map((x) => x.low).filter((v) => v > 0));
    if (!m || m < 2000) continue;
    const drop = Math.round(((m - r.price) / m) * 100);
    if (drop >= minDrop) out.push({ id: r.item_id, name: nameOf("item", r.item_id), now: money(r.price), median30d: money(m), drop: `-${drop} %`, points: r.n });
  }
  return { ah: market, deals: out.sort((a, b) => parseInt(b.drop) - parseInt(a.drop)).slice(-limit).reverse().slice(0, limit) };
}

// ------------------------------------------------------------------ MP
// charKey : MP d'un seul perso (rangés d'après les sessions de jeu, voir logs.js) ; vide = tous
// exact : ce contact et lui seul (conversation ouverte à l'écran) ; sinon une partie du nom suffit (Conseiller)
const partie = (s) => `%${String(s).replace(/[\\%_]/g, "\\$&")}%`; // « % » et « _ » cherchés tels quels
export function whispers({ contact, text, sinceDays = 3650, limit = 100, charKey, exact } = {}) {
  const since = Math.floor(Date.now() / 1000) - sinceDays * 86400;
  const where = ["t >= ?"], args = [since];
  if (charKey) { where.push("char_key = ?"); args.push(charKey); }
  if (contact) { where.push(exact ? "contact = ?" : "contact LIKE ? ESCAPE '\\'"); args.push(exact ? contact : partie(contact)); }
  if (text) { where.push("msg LIKE ? ESCAPE '\\'"); args.push(partie(text)); }
  const rows = dbs().P.prepare(`SELECT realm, character, contact, t, inbound, sender, msg, char_key FROM whisper WHERE ${where.join(" AND ")} ORDER BY t DESC LIMIT ?`).all(...args, limit);
  return rows.reverse().map((r) => ({ at: new Date(r.t * 1000).toISOString(), me: r.char_key || null, contact: r.contact,
    direction: r.inbound ? "reçu" : "envoyé", msg: r.msg }));
}

export function whisperContacts({ charKey } = {}) {
  const rows = charKey ? dbs().P.prepare("SELECT contact, COUNT(*) n, MAX(t) last FROM whisper WHERE char_key = ? GROUP BY contact ORDER BY last DESC").all(charKey)
    : dbs().P.prepare("SELECT contact, COUNT(*) n, MAX(t) last FROM whisper GROUP BY contact ORDER BY last DESC").all();
  const unassigned = dbs().P.prepare("SELECT COUNT(*) n FROM whisper WHERE char_key IS NULL").get().n;
  return { contacts: rows.map((r) => ({ contact: r.contact, messages: r.n, last: new Date(r.last * 1000).toISOString() })), unassigned };
}

// ------------------------------------------------------------------ SQL libre (lecture seule)
export function sql(which, query) {
  if (!/^\s*(select|with)\b/i.test(query)) throw new Error("Lecture seule : SELECT ou WITH uniquement.");
  const db = which === "perso" ? (sql.ro ||= openPlayerDBReadOnly()) : dbs().G;
  const rows = [];
  for (const r of db.prepare(query).iterate()) { if (rows.length === 200) return { rows, truncated: true }; rows.push(r); }
  return { rows, truncated: false };
}

// ------------------------------------------------------------------ screens : faits calculés sans IA
// Données lues dans le code-barres de la bande BigiTools : { mapID, x, y (0-100), facing (0-7 : N, NO, O, SO, S, SE, E, NE), level, questID, questComplete }
const WINDS = ["nord", "nord-ouest", "ouest", "sud-ouest", "sud", "sud-est", "est", "nord-est"];
const voy = (w) => /^[eo]/.test(w);
const au = (w) => (voy(w) ? `à l'${w}` : `au ${w}`);
const vers = (w) => (voy(w) ? `vers l'${w}` : `vers le ${w}`);
const RELATIVE = ["devant", "devant, à gauche", "à gauche", "derrière, à gauche", "derrière", "derrière, à droite", "à droite", "devant, à droite"];

export function mapZone(mapID) {
  const { G } = dbs();
  let a = null;
  try { a = G.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?").get(mapID); } catch { /* table absente : base à reconstruire */ }
  const name = G.prepare("SELECT name FROM uimap WHERE id = ?").get(mapID)?.name ?? null;
  const areaId = a?.area_id ?? (name ? G.prepare("SELECT id FROM area WHERE name = ? AND parent_id = 0").get(name)?.id ?? null : null);
  return { mapID, name, areaId, width: a ? a.max_y - a.min_y : null, height: a ? a.max_x - a.min_x : null };
}

// Distance (mètres ≈ mètres du jeu), direction cardinale et position relative au regard du perso
function relate(zone, from, to, facing) {
  const out = {};
  if (zone.width && zone.height) {
    const east = ((to[0] - from.x) / 100) * zone.width;
    const north = ((from.y - to[1]) / 100) * zone.height;
    out.dist = Math.round(Math.hypot(east, north));
    const ang = Math.atan2(-east, north); // 0 = nord, sens inverse des aiguilles (comme GetPlayerFacing)
    const wind = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    out.wind = WINDS[wind];
    if (facing !== null && facing !== undefined && out.dist > 8) out.rel = RELATIVE[(wind - facing + 8) % 8];
  } else {
    out.score = Math.hypot(to[0] - from.x, to[1] - from.y);
  }
  return out;
}

function nearestSpawn(spawns, zone, pos, facing) {
  if (!spawns || typeof spawns !== "object") return null;
  const here = zone.areaId && Array.isArray(spawns[zone.areaId]) ? spawns[zone.areaId] : null;
  if (here?.length && pos) {
    let best = null;
    for (const p of here) {
      if (!Array.isArray(p)) continue;
      const r = relate(zone, pos, p, facing);
      const d = r.dist ?? r.score;
      if (!best || d < best.d) best = { d, p, r };
    }
    if (best) return { sameZone: true, coords: best.p, ...best.r, count: here.length };
  }
  const [zid, pts] = Object.entries(spawns).find(([, v]) => Array.isArray(v) && v.length) || [];
  if (!zid) return null;
  return { sameZone: false, zone: areaName(Number(zid)) || `zone ${zid}`, coords: pts[0], count: pts.length };
}

function whereText(w) {
  if (!w) return "position inconnue dans la base locale";
  const c = Array.isArray(w.coords) ? `${w.coords[0]}, ${w.coords[1]}` : "?";
  if (!w.sameZone) return `en ${w.zone} (${c})`;
  const parts = [`${c}`];
  if (w.dist !== undefined) parts.push(w.dist < 15 ? "juste là" : `à ${w.dist >= 1000 ? (w.dist / 1000).toFixed(1).replace(".", ",") + " km" : w.dist + " m"} ${au(w.wind)}`);
  if (w.rel) parts.push(w.rel);
  return parts.join(", ");
}

const spawnsOf = (table, id) => jparse(dbs().G.prepare(`SELECT data FROM ${table} WHERE id = ?`).get(id)?.data)?.spawns;

export function screenFacts(f, charKey) {
  const zone = mapZone(f.mapID);
  const pos = Number.isFinite(f.x) && Number.isFinite(f.y) ? { x: f.x, y: f.y } : null;
  const lines = [];
  const head = `${zone.name || `carte ${f.mapID}`}${pos ? ` (${f.x.toFixed(1)}, ${f.y.toFixed(1)})` : ""}${f.facing !== null && f.facing !== undefined ? `, orientation : ${vers(WINDS[f.facing])}` : ""}`;
  lines.push(`📍 ${head}`);
  const targets = [];
  if (f.questID) {
    const q = questInfo(f.questID);
    if (!q) {
      lines.push(`Quête suivie #${f.questID} : absente de la base locale (contenu Forever récent).`);
    } else if (f.questComplete) {
      lines.push(`Quête suivie : [${q.name}](wow:quest/${q.id}), **terminée**.`);
      for (const n of (q.raw.finishedBy?.[0] || []).slice(0, 2)) {
        const w = nearestSpawn(spawnsOf("npc", n), zone, pos, f.facing);
        targets.push({ kind: "rendre", label: `Rends-la à [${nameOf("npc", n)}](wow:npc/${n})`, w });
      }
      for (const o of (q.raw.finishedBy?.[1] || []).slice(0, 1)) {
        targets.push({ kind: "rendre", label: `Rends-la à ${nameOf("object", o)}`, w: nearestSpawn(spawnsOf("object", o), zone, pos, f.facing) });
      }
    } else {
      lines.push(`Quête suivie : [${q.name}](wow:quest/${q.id}), en cours.`);
      const obj = qObjList(q.raw.objectives);
      for (const o of (obj[0] || []).slice(0, 3)) {
        targets.push({ kind: "tuer", label: `[${nameOf("npc", o[0])}](wow:npc/${o[0]})`, w: nearestSpawn(spawnsOf("npc", o[0]), zone, pos, f.facing) });
      }
      for (const o of (obj[1] || []).slice(0, 2)) {
        targets.push({ kind: "objet", label: `${nameOf("object", o[0])}`, w: nearestSpawn(spawnsOf("object", o[0]), zone, pos, f.facing) });
      }
      for (const o of (obj[2] || []).slice(0, 3)) {
        const it = jparse(dbs().G.prepare("SELECT data FROM item WHERE id = ?").get(o[0])?.data) || {};
        // Source la plus proche parmi les PNJ et objets qui le donnent
        const cands = [...(it.npcDrops || []).slice(0, 8).map((id) => ({ t: "npc", id })), ...(it.objectDrops || []).slice(0, 4).map((id) => ({ t: "object", id }))]
          .map((c) => ({ ...c, w: nearestSpawn(spawnsOf(c.t, c.id), zone, pos, f.facing) })).filter((c) => c.w);
        cands.sort((a, b) => (b.w.sameZone - a.w.sameZone) || ((a.w.dist ?? a.w.score ?? 1e9) - (b.w.dist ?? b.w.score ?? 1e9)));
        const c = cands[0];
        const src = c ? (c.t === "npc" ? `sur [${nameOf("npc", c.id)}](wow:npc/${c.id})` : `dans ${nameOf("object", c.id)}`) : "";
        targets.push({ kind: "objet", label: `[${nameOf("item", o[0])}](wow:item/${o[0]})${src ? ` ${src}` : ""}`, w: c?.w });
      }
    }
  } else {
    lines.push("Aucune quête suivie.");
  }
  for (const t of targets) lines.push(`→ ${t.label} : ${whereText(t.w)}`);
  // Maître de vol le plus proche, de la faction du joueur
  const faction = charKey ? (jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data)?.faction || "") : "";
  const side = /horde/i.test(faction) ? "H" : /alliance/i.test(faction) ? "A" : null;
  if (zone.areaId && pos) {
    let best = null;
    for (const m of dbs().G.prepare("SELECT id, name, friendly, data FROM npc WHERE (npc_flags & 8) = 8").all()) {
      if (side && m.friendly && !m.friendly.includes(side)) continue;
      const w = nearestSpawn(jparse(m.data)?.spawns, zone, pos, f.facing);
      if (w?.sameZone && (!best || (w.dist ?? w.score) < (best.w.dist ?? best.w.score))) best = { m, w };
    }
    if (best) lines.push(`✈ Maître de vol le plus proche : [${best.m.name}](wow:npc/${best.m.id}), ${whereText(best.w)}`);
  }
  return { zone: zone.name, text: lines.join("\n"), targets: targets.length };
}

// ------------------------------------------------------------------ dossier envoyé à Claude en début de session (évite les appels « perso »)
export function brief(key) {
  const sheet = noteLines(key);
  const fiche = sheet.length
    ? `Fiche joueur (retenu d'une session à l'autre ; prioritaire sur tes connaissances générales) :\n${sheet.join("\n")}`
    : "Fiche joueur : vide pour l'instant.";
  const c = getCharacter(key, ["quests", "talents"]);
  if (!c) return fiche;
  if (!c.class) return `${fiche}\nPerso affiché : ${c.name || c.key}, pas encore relevé (aucune donnée de classe ni de niveau).`;
  const p = c.position || {};
  const out = [`Perso affiché : ${c.name} (${c.key}), ${c.race} ${c.class} niveau ${c.level}, ${c.faction}. XP ${c.xp?.percent ?? "?"} %${c.xp?.restedPercentOfLevel ? `, repos ${c.xp.restedPercentOfLevel} %` : ""}. Or : ${c.money}. Pierre de foyer : ${c.hearthstone || "?"}.`,
    `Dernière position connue : ${[p.subzone, p.zone].filter(Boolean).join(", ")}${p.x ? ` (${p.x}, ${p.y})` : ""}${p.inInstance ? " (en instance)" : ""}. Données du ${c.updated.slice(0, 16).replace("T", " ")} (${ageText(c.updated)}) : si le joueur dit autre chose (niveau, lieu, quête, stuff), c'est lui qui a raison, les données sont en retard.`,
    ...(c.talents?.trees?.length ? [`Talents (au même relevé) : ${c.talents.trees.map((t) => `${t.name} ${t.points}`).join(" / ")}${c.talents.pointsFree ? `, ${c.talents.pointsFree} point(s) libre(s)` : ""}. Détail : outil perso, section talents.`] : []),
    `Journal de quêtes (${c.quests.length}) :`];
  for (const q of c.quests) {
    const obj = q.complete ? "TERMINÉE" : q.objectives.map((o) => o.replace(/^[•✔] /, "").replace(/\|4([^:;]*):([^;]*);/g, "$2")).join(" ; ") || "—";
    const turn = q.turnIn?.[0]?.name ? ` → rendre à ${q.turnIn[0].name}${q.turnIn[0].where ? ` (${q.turnIn[0].where.zone} ${q.turnIn[0].where.coords[0] || ""})` : ""}` : "";
    out.push(`- [${q.id}] ${q.title} (niv ${q.niveau_quete ?? "?"}, ${q.zone}) : ${obj}${turn}${q.note ? " (hors base du jeu)" : ""}`);
  }
  return [fiche, "", ...out].join("\n");
}

// ------------------------------------------------------------------ fiche joueur (mémoire d'une session à l'autre)
const NOTE_KINDS = ["preference", "correction", "fait", "objectif"];
const KIND_LABEL = { preference: "Préférence", correction: "Correction", fait: "Fait", objectif: "Objectif" };

export function notes(key) {
  const k = key ? resolveChar(key) : null;
  const rows = dbs().P.prepare("SELECT * FROM player_note ORDER BY t").all();
  return rows.filter((r) => !k || !r.char_key || r.char_key === k).map((r) => ({
    id: r.id, kind: r.kind, perso: r.char_key || "tous", text: r.text, source: r.source, date: new Date(r.t > 1e11 ? r.t : r.t * 1000).toISOString().slice(0, 10) })); // anciennes notes en millisecondes
}

export function addNote({ text, kind = "fait", perso = null, source = "BigiTools" }) {
  text = String(text || "").trim();
  if (text.length < 5) throw new Error("Note trop courte.");
  if (!NOTE_KINDS.includes(kind)) kind = "fait";
  const k = perso && perso !== "tous" ? charNomme(perso) : null;
  const { P } = dbs();
  const dup = P.prepare("SELECT id FROM player_note WHERE text = ? AND IFNULL(char_key, '') = ?").get(text, k || "");
  if (dup) return { id: dup.id, deja: true };
  const r = P.prepare("INSERT INTO player_note (t, char_key, kind, text, source) VALUES (?, ?, ?, ?, ?)")
    .run(Math.floor(Date.now() / 1000), k, kind, text, source);
  return { id: Number(r.lastInsertRowid), perso: k || "tous", kind, text };
}

export function removeNote(id) {
  const r = dbs().P.prepare("DELETE FROM player_note WHERE id = ?").run(Number(id));
  return { supprimee: r.changes > 0, id: Number(id) };
}

function noteLines(key) {
  return notes(key).map((n) => `- #${n.id} ${KIND_LABEL[n.kind] || n.kind}${n.perso !== "tous" ? ` (${n.perso})` : ""} : ${n.text}`);
}

function ageText(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 60) return `il y a ${Math.max(min, 0)} min`;
  const h = Math.floor(min / 60);
  return h < 24 ? `il y a ${h} h` : `il y a ${Math.floor(h / 24)} j ${h % 24} h`;
}

// Métiers que le perso a VRAIMENT aujourd'hui : les recettes d'un métier oublié restent enregistrées par l'addon ;
// on ne garde que les métiers présents dans ses compétences (si elles sont connues).
export function currentProfessions(d) {
  const all = d?.professions || {};
  const skills = new Set((d?.skills || []).map((s) => s.name));
  if (!skills.size) return all;
  return Object.fromEntries(Object.entries(all).filter(([name]) => skills.has(name)));
}

// Points de vol connus du perso : relevés par l'addon (0.13.9+) quand la carte d'un maître de vol est ouverte (taxiMaps : par carte,
// taxiNames : noms, ancienne fenêtre de vol). L'ancien champ « taxi » est ignoré : relevé hors de la carte de vol, il contenait tous
// les points (même pour un perso de niveau 1). null = pas encore relevé.
export function knownTaxi(d) {
  const ids = [];
  if (d?.taxiMaps && typeof d.taxiMaps === "object") for (const v of Object.values(d.taxiMaps)) if (Array.isArray(v)) ids.push(...v.map(Number));
  if (Array.isArray(d?.taxiNames) && d.taxiNames.length) {
    const { G } = dbs();
    const horde = d.faction === "Horde";
    for (const n of d.taxiNames) for (const t of G.prepare("SELECT id, flags FROM taxi_node WHERE name = ? OR name LIKE ?").all(String(n), `${String(n)},%`))
      if (t.flags & (horde ? 2 : 1)) ids.push(t.id);
  }
  return ids.length ? new Set(ids) : null;
}
