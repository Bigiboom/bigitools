// Points d'intérêt de la carte : services (boîte aux lettres, aubergiste, banque, HV…), maîtres, marchands, objets du
// monde (enclume, forge, feux, pierre de rencontre), filons et herbes, monstres rares ; et recherche par nom.
// Source : base Questie Forever (PNJ avec drapeaux de fonction et sous-titre, objets du monde avec positions).
// Drapeaux PNJ de Questie (Classic) : 1 dialogue, 2 quêtes, 4 marchand, 8 maître de vol, 16 maître, 32 esprit soigneur,
// 64 guide spirituel, 128 aubergiste, 256 banquier, 512 pétition, 1024 tabard, 2048 maître de guerre, 4096 HV,
// 8192 écuries, 16384 réparation.
import { dbs } from "./knowledge.js";
import { NODES } from "./gather.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const sp = (s) => String(s || "").replace(/[\s\u00a0\u202f]+/g, " "); // la base met des espaces insécables dans les sous-titres
const F = { VENDOR: 4, TRAINER: 16, SPIRIT: 32, INN: 128, BANK: 256, PETITION: 512, TABARD: 1024, BATTLE: 2048, AUCTION: 4096, STABLE: 8192, REPAIR: 16384 };

// Catégories : groupe, libellé, icône (base d'icônes du jeu), visible par défaut
export const CATS = [
  { key: "mail", group: "Services", label: "Boîtes aux lettres", icon: "inv_letter_15", on: true },
  { key: "inn", group: "Services", label: "Aubergistes", icon: "inv_misc_rune_01", on: true },
  { key: "bank", group: "Services", label: "Banque", icon: "inv_misc_bag_10_blue", on: true },
  { key: "auction", group: "Services", label: "Hôtel des ventes", icon: "inv_misc_coin_02", on: true },
  { key: "transport", group: "Services", label: "Zeppelins et bateaux", icon: "inv_misc_spyglass_02", on: true },
  { key: "repair", group: "Services", label: "Réparation", icon: "inv_hammer_20", on: false },
  { key: "stable", group: "Services", label: "Maîtres des écuries", icon: "ability_hunter_beasttaming", on: false },
  { key: "spirit", group: "Services", label: "Esprits soigneurs", icon: "spell_holy_resurrection", on: false },
  { key: "guild", group: "Services", label: "Guilde et tabards", icon: "inv_shirt_guildtabard_01", on: false },
  { key: "battle", group: "Services", label: "Maîtres de guerre", icon: "inv_bannerpvp_01", on: false },
  { key: "class", group: "Maîtres", label: "Maître de ma classe", icon: "class", on: true },
  { key: "prof", group: "Maîtres", label: "Maîtres de métier", icon: "trade_engineering", on: true },
  { key: "riding", group: "Maîtres", label: "Monte et montures", icon: "ability_mount_ridinghorse", on: false },
  { key: "v-food", group: "Marchands", label: "Nourriture et boissons", icon: "inv_drink_07", on: false },
  { key: "v-reagent", group: "Marchands", label: "Composants", icon: "inv_misc_powder_purple", on: false },
  { key: "v-poison", group: "Marchands", label: "Poisons", icon: "trade_brewpoison", on: false },
  { key: "v-ammo", group: "Marchands", label: "Munitions, arcs, fusils", icon: "inv_ammo_arrow_01", on: false },
  { key: "v-trade", group: "Marchands", label: "Fournitures de métier", icon: "inv_fabric_linen_01", on: false },
  { key: "v-gear", group: "Marchands", label: "Armes et armures", icon: "inv_sword_04", on: false },
  { key: "v-general", group: "Marchands", label: "Fournitures générales, sacs", icon: "inv_misc_bag_08", on: false },
  { key: "v-other", group: "Marchands", label: "Autres marchands", icon: "inv_misc_coin_05", on: false },
  { key: "anvil", group: "Objets", label: "Enclumes", icon: "inv_hammer_04", on: false },
  { key: "forge", group: "Objets", label: "Forges", icon: "spell_fire_incinerate", on: false },
  { key: "fire", group: "Objets", label: "Feux (cuisine)", icon: "spell_fire_fire", on: false },
  { key: "meeting", group: "Objets", label: "Pierres de rencontre", icon: "spell_shadow_twilight", on: false },
  { key: "ore", group: "Récolte", label: "Filons (minage)", icon: "trade_mining", on: false },
  { key: "herb", group: "Récolte", label: "Herbes", icon: "trade_herbalism", on: false },
  { key: "rare", group: "Créatures", label: "Monstres rares", icon: "inv_misc_head_dragon_01", on: false },
];

const PROF = [
  [/alchimi/i, "Alchimie", "trade_alchemy"], [/forgeron|fabricant d'arm|forge/i, "Forge", "trade_blacksmithing"],
  [/mineur|minage|\bmine\b/i, "Minage", "trade_mining"], [/herbor/i, "Herboristerie", "trade_herbalism"],
  [/tailleur|coutur|tisse/i, "Couture", "trade_tailoring"], [/cuir/i, "Travail du cuir", "inv_misc_armorkit_17"],
  [/dépeç|depec/i, "Dépeçage", "inv_misc_pelt_wolf_01"], [/ingénieur/i, "Ingénierie", "trade_engineering"],
  [/enchant/i, "Enchantement", "trade_engraving"], [/cuisin|boucher/i, "Cuisine", "inv_misc_food_15"],
  [/pêch/i, "Pêche", "trade_fishing"], [/premiers soins|médecin|chirurgien/i, "Secourisme", "spell_holy_sealofsacrifice"],
];
const CLASS_WORD = { WARRIOR: /guerrier/i, PALADIN: /paladin/i, HUNTER: /chasseur|familier/i, ROGUE: /voleur/i, PRIEST: /prêtre/i,
  SHAMAN: /chaman/i, MAGE: /mage|magicien|portail/i, WARLOCK: /démoniste|démons/i, DRUID: /druide/i };
const ANY_CLASS = /guerrier|paladin|chasseur|familier|voleur|prêtre|chaman|mage|magicien|portail|démoniste|druide/i;
const HERB_COLORS = ["#7be07b", "#a6e36a", "#5fd39a", "#c6e86b", "#3fbf7f", "#9be0b5"];

function vendorCat(sub) {
  const s = sp(sub);
  if (!s) return "v-other";
  if (/poison/i.test(s)) return "v-poison";
  if (/composant|réactif|parchemin/i.test(s)) return "v-reagent";
  if (/munition|\barcs?\b|armes? à feu|armes de jet/i.test(s)) return "v-ammo";
  if (/monture|cheva|kodo|éleveur|raptor|bélier|harnais|chenil/i.test(s)) return "riding";
  if (/fournitures? (de |d'|d’)(?!.*générales)|artisanat|appât|recette|outils/i.test(s) && !/générales|universelles|magiques|spéciales/i.test(s)) return "v-trade";
  if (/nourriture|boisson|boucher|boulang|pain|viande|fromage|fruit|champignon|tavern|aubergiste|serveu|\bvin\b|vigneron|tarte|gourmandise|glace|bonbon|poissons?\b|cuisinier/i.test(s)) return "v-food";
  if (/arme|armure|bouclier|lame|hache|masse|bâton|baguette|robe|cotte|épée|armurier|fabricant|forgeron/i.test(s)) return "v-gear";
  if (/général|universel|\bsacs?\b|commerçant|vannier|fournitures/i.test(s)) return "v-general";
  return "v-other";
}

// Index zone (areaID Questie) -> entrées {cats, type, id, name, sub, friendly, label, color, lvl, pts}
let INDEX = null;
function index() {
  if (INDEX) return INDEX;
  INDEX = new Map();
  const { G } = dbs();
  const add = (e, spawns) => {
    for (const [z, pts] of Object.entries(spawns || {})) {
      const ok = (pts || []).filter((p) => Array.isArray(p) && p[0] >= 0 && p[1] >= 0);
      if (!ok.length) continue;
      if (!INDEX.has(Number(z))) INDEX.set(Number(z), []);
      INDEX.get(Number(z)).push({ ...e, pts: ok });
    }
  };
  for (const n of G.prepare("SELECT id, name, subname, friendly, npc_flags f, rank, min_level, max_level, data FROM npc").all()) {
    const f = n.f || 0, sub = sp(n.subname);
    const cats = [];
    let label = "", icon = null;
    if (f & F.INN) cats.push("inn");
    if (f & F.BANK) cats.push("bank");
    if (f & F.AUCTION) cats.push("auction");
    if (f & F.STABLE) cats.push("stable");
    if (f & F.REPAIR) cats.push("repair");
    if (f & (F.SPIRIT | 64)) cats.push("spirit");
    if (f & (F.PETITION | F.TABARD)) cats.push("guild");
    if (f & F.BATTLE) cats.push("battle");
    if (/zeppelin|pilote de bateau/i.test(sub)) cats.push("transport");
    if (f & F.TRAINER) {
      const p = PROF.find(([re]) => re.test(sub));
      if (/monte|équitation/i.test(sub)) cats.push("riding");
      else if (p) { cats.push("prof"); label = p[1]; icon = p[2]; }
      else if (ANY_CLASS.test(sub) || /maître d'armes/i.test(sub)) cats.push("class");
    }
    if (f & F.VENDOR && !(f & F.TABARD)) {
      const v = vendorCat(sub);
      if (!cats.includes(v)) cats.push(v);
      if (v === "v-trade" && !label) { const p = PROF.find(([re]) => re.test(sub)); if (p) label = p[1]; }
    }
    if (n.rank === 4 || n.rank === 2) { cats.push("rare"); label = n.rank === 2 ? "Rare élite" : "Rare"; }
    if (!cats.length) continue;
    const d = jparse(n.data);
    if (!d?.spawns) continue;
    add({ cats: [...new Set(cats)], type: "npc", id: n.id, name: n.name, sub: n.subname, friendly: n.friendly, label, icon,
      lvl: n.min_level ? (n.max_level && n.max_level !== n.min_level ? `${n.min_level}-${n.max_level}` : String(n.min_level)) : null }, d.spawns);
  }
  const nodeOf = new Map();
  for (const n of NODES.Minage) for (const id of n.ids) nodeOf.set(id, { cat: "ore", label: n.name, color: n.color, req: n.req });
  NODES.Herboristerie.forEach((n, i) => { for (const id of n.ids) nodeOf.set(id, { cat: "herb", label: n.name, color: HERB_COLORS[i % HERB_COLORS.length], req: n.req }); });
  for (const o of G.prepare("SELECT id, name, name_en, data FROM object").all()) {
    const en = o.name_en || "";
    const node = nodeOf.get(o.id);
    let cat = node?.cat;
    if (!cat) {
      if (en === "Mailbox") cat = "mail";
      else if (/Anvil$/.test(en)) cat = "anvil";
      else if (/Forge$/.test(en) && en !== "Ironforge") cat = "forge";
      else if (/Campfire|Bonfire|Cooking|Brazier/i.test(en)) cat = "fire";
      else if (en === "Meeting Stone") cat = "meeting";
    }
    if (!cat) continue;
    const d = jparse(o.data);
    if (!d?.spawns) continue;
    add({ cats: [cat], type: "object", id: o.id, name: frObject(o, cat), sub: null, label: node ? `${node.label} (niv. ${node.req})` : "", color: node?.color || null }, d.spawns);
  }
  return INDEX;
}

// Objets sans nom français dans la base : nom générique en français
export const FR_OBJ = [[/^Mailbox$/, "Boîte aux lettres"], [/Anvil$/, "Enclume"], [/Forge$/, "Forge"], [/Meeting Stone/, "Pierre de rencontre"], [/Cooking/i, "Feu de cuisine"],
  [/Campfire/i, "Feu de camp"], [/Bonfire/i, "Feu de joie"], [/Brazier/i, "Brasero"]];
function frObject(o, cat) {
  if (o.name && o.name !== o.name_en) return o.name;
  const hit = FR_OBJ.find(([re]) => re.test(o.name_en || ""));
  return hit ? hit[1] : o.name;
}

const HORDE_RACES = new Set(["Orc", "Scourge", "Tauren", "Troll", "BloodElf", "Goblin"]);
function who(charKey) {
  if (!charKey) return {};
  const row = dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(charKey);
  const d = jparse(row?.data) || {};
  return { horde: d.faction ? d.faction === "Horde" : HORDE_RACES.has(d.raceFile), classFile: d.classFile };
}
const friendlyOK = (fr, horde) => !fr || fr === "AH" || horde == null || (horde ? fr.includes("H") : fr.includes("A"));

// Points d'intérêt d'une zone (uiMapID) pour ce perso : PNJ de l'autre faction et maîtres d'autres classes retirés
export function mapPois(uimapID, charKey) {
  const { G } = dbs();
  const zone = G.prepare("SELECT area_id FROM uimap_area WHERE uimap_id = ?").get(Number(uimapID))?.area_id;
  if (!zone) return { uimapID: Number(uimapID), pois: [] };
  const me = who(charKey);
  const horde = me.classFile ? me.horde : null;
  const mine = CLASS_WORD[me.classFile];
  const pois = [];
  for (const e of index().get(Number(zone)) || []) {
    if (e.type === "npc" && !e.cats.includes("rare") && !friendlyOK(e.friendly, horde)) continue;
    let cats = e.cats;
    if (cats.includes("class") && !/maître d'armes/i.test(e.sub || "") && mine && !mine.test(sp(e.sub))) cats = cats.filter((c) => c !== "class");
    if (!cats.length) continue;
    const pts = e.type === "npc" ? e.pts.slice(0, 12) : e.pts;
    for (const [x, y] of pts) pois.push({ cats, type: e.type, id: e.id, name: e.name, sub: e.sub, label: e.label, icon: e.icon, color: e.color, lvl: e.lvl, x, y });
  }
  return { uimapID: Number(uimapID), pois };
}

// noms comparés sans accents ni majuscules, une seule apostrophe : la base en mélange deux
const avecPlat = new WeakSet(), plat = (s) => sp(s).replace(/[’‘`´]/g, "'").replace(/œ/gi, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Recherche par nom (PNJ, monstre, objet) : toutes les zones où il apparaît, avec ses positions
export function mapSearch(q, charKey) {
  q = String(q || "").trim();
  if (q.length < 2) return { q, results: [] };
  const { G } = dbs();
  if (!avecPlat.has(G)) { G.function("plat", { deterministic: true }, plat); avecPlat.add(G); }
  const like = `%${plat(q).replace(/[%_]/g, "").replace(/\s+/g, "%")}%`; // espaces (insécables dans la base) = joker
  const uimapOf = new Map(G.prepare("SELECT area_id, uimap_id FROM uimap_area").all().map((r) => [r.area_id, r.uimap_id]));
  const zoneName = G.prepare("SELECT name FROM uimap WHERE id = ?");
  const rows = [
    ...G.prepare(`SELECT 'npc' type, id, name, subname sub, friendly, min_level, max_level, rank, data FROM npc
      WHERE (plat(name) LIKE ? OR plat(name_en) LIKE ? OR plat(subname) LIKE ?) AND data LIKE '%"spawns"%' LIMIT 400`).all(like, like, like),
    ...G.prepare(`SELECT 'object' type, id, name, NULL sub, NULL friendly, NULL min_level, NULL max_level, NULL rank, data FROM object
      WHERE (plat(name) LIKE ? OR plat(name_en) LIKE ?) AND data LIKE '%"spawns"%' LIMIT 200`).all(like, like),
  ];
  const ql = plat(q);
  const score = (r) => { const n = plat(r.name); return n === ql ? 0 : n.startsWith(ql) ? 1 : n.includes(ql) ? 2 : 3; };
  const results = [];
  for (const r of rows.sort((a, b) => score(a) - score(b) || (a.name || "").localeCompare(b.name || ""))) {
    const d = jparse(r.data);
    const zones = [];
    for (const [z, pts] of Object.entries(d?.spawns || {})) {
      const ok = (pts || []).filter((p) => Array.isArray(p) && p[0] >= 0 && p[1] >= 0);
      const um = uimapOf.get(Number(z));
      if (ok.length && um) zones.push({ uimap: um, name: zoneName.get(um)?.name || `Zone ${z}`, pts: ok.slice(0, 150) });
    }
    if (!zones.length) continue;
    const lvl = r.min_level ? (r.max_level && r.max_level !== r.min_level ? `${r.min_level}-${r.max_level}` : String(r.min_level)) : null;
    results.push({ type: r.type, id: r.id, name: r.name, sub: r.sub, friendly: r.friendly, lvl,
      rank: r.rank === 1 ? "Élite" : r.rank === 2 ? "Rare élite" : r.rank === 3 ? "Boss" : r.rank === 4 ? "Rare" : null,
      zones: zones.sort((a, b) => b.pts.length - a.pts.length) });
    if (results.length >= 40) break;
  }
  return { q, results };
}

// ---- « le plus proche » pour le Conseiller : une catégorie (« boîte aux lettres », « maître des mineurs », « forge »…)
// ou un nom (PNJ, monstre, objet), classé par distance à vol d'oiseau depuis la position du perso.
const ASK = [
  [/ma[iî]tres? de vol|point de vol|\bgriffons?\b|\bvols?\b/i, "flight"], [/ma[iî]tres? d.armes?/i, "weapon"],
  [/lettre|courrier|\bmails?\b/i, "mail"], [/auberg|taverne/i, "inn"], [/banqu/i, "bank"], [/hôtel des ventes|\bhv\b|enchère|commissaire/i, "auction"],
  [/zeppelin|bateau/i, "transport"], [/répar/i, "repair"], [/écurie/i, "stable"], [/esprit|soigneur|cimeti/i, "spirit"],
  [/guilde|tabard/i, "guild"], [/maître de guerre|champ de bataille|\bbg\b/i, "battle"], [/monte|équitation|montures?\b/i, "riding"],
  [/enclume/i, "anvil"], [/\bforges?\b/i, "forge"], [/^(?:(?:un|le|du|des|les)\s+)?feux?(?:\s+(?:le|la|les|plus|proche).*)?$|\bfeux? de (?:camp|joie)|cuisiner/i, "fire"], [/pierre de rencontre/i, "meeting"],
  [/\brares?\b/i, "rare"], [/poison/i, "v-poison"], [/composant|réactif/i, "v-reagent"], [/munition|flèche|balles?\b/i, "v-ammo"],
  [/nourriture|boisson|bouffe|à manger|à boire/i, "v-food"], [/\bsacs?\b|fournitures générales/i, "v-general"],
  [/vendeur d'arme|marchand d'arme|armurier|armure/i, "v-gear"], [/fournitures?/i, "v-trade"],
  [/maître de (ma )?classe|entraîneur de classe|apprendre (mes|des) sorts/i, "class"],
];
import { toWorld, playerWorld, zoneByName } from "./travel.js";
// maîtres de vol par zone (la carte les dessine à part, d'après les points de vol du client)
function flightMasters() {
  const m = new Map();
  for (const n of dbs().G.prepare("SELECT id, name, subname, friendly, data FROM npc WHERE (npc_flags & 8) = 8").all())
    for (const [z, pts] of Object.entries(jparse(n.data)?.spawns || {})) {
      const ok = (pts || []).filter((p) => Array.isArray(p) && p[0] >= 0 && p[1] >= 0);
      if (ok.length) m.set(Number(z), [...(m.get(Number(z)) || []), { cats: ["flight"], type: "npc", id: n.id, name: n.name, sub: n.subname, friendly: n.friendly, label: "", pts: ok }]);
    }
  return m;
}
export function findNearest(charKey, quoi, zoneName) {
  const q = sp(quoi).trim();
  const me = playerWorld(charKey);
  const who_ = who(charKey);
  const prof = PROF.find(([re]) => re.test(q));
  let cat = ASK.find(([re]) => re.test(q))?.[1];
  if (!cat && prof && /maître|entraîneur|apprendre|former/i.test(q)) cat = "prof";
  if (!cat && prof && /fourniture|vendeur|marchand/i.test(q)) cat = "v-trade";
  if (!cat && /maître|entraîneur/i.test(q) && prof) cat = "prof";
  const { G } = dbs();
  const uimapOf = new Map(G.prepare("SELECT area_id, uimap_id FROM uimap_area").all().map((r) => [r.area_id, r.uimap_id]));
  let zoneFilter = null;
  if (zoneName) zoneFilter = zoneByName(zoneName);
  const horsZone = zoneName && !zoneFilter ? `Zone « ${zoneName} » inconnue : recherche faite dans tout le jeu. ` : "";
  const cands = [];
  if (cat) {
    const mine = CLASS_WORD[who_.classFile];
    for (const [area, list] of cat === "flight" ? flightMasters() : index()) {
      const um = uimapOf.get(area);
      if (!um || (zoneFilter && um !== zoneFilter)) continue;
      for (const e of list) {
        if (!e.cats.includes(cat === "weapon" ? "class" : cat)) continue;
        if (cat === "weapon" && !/maître d'armes/i.test(sp(e.sub))) continue;
        if (e.type === "npc" && cat !== "rare" && !friendlyOK(e.friendly, who_.classFile ? who_.horde : null)) continue;
        if (cat === "class" && (/maître d'armes/i.test(sp(e.sub)) || (mine && !mine.test(sp(e.sub))))) continue;
        if ((cat === "prof" || cat === "v-trade") && prof && e.label !== prof[1] && !prof[0].test(sp(e.sub))) continue;
        for (const [x, y] of e.pts.slice(0, 40)) cands.push({ id: e.id, type: e.type, nom: e.name, sous_titre: e.sub || undefined, detail: e.label || undefined, niveau: cat === "rare" ? e.lvl : undefined, uimap: um, x, y });
      }
    }
  } else {
    for (const r of mapSearch(q, charKey).results.slice(0, 15)) {
      for (const z of r.zones) {
        if (zoneFilter && z.uimap !== zoneFilter) continue;
        for (const [x, y] of z.pts.slice(0, 40)) cands.push({ id: r.id, type: r.type, nom: r.name, sous_titre: r.sub || undefined, niveau: r.lvl ? `${r.lvl}${r.rank ? ` ${r.rank}` : ""}` : undefined, uimap: z.uimap, x, y });
      }
    }
  }
  if (!cands.length) return { quoi: q, categorie: cat || null, resultats: [], note: `${horsZone}Rien trouvé (essayer un autre mot, ou le nom exact du PNJ).` };
  for (const c of cands) {
    const w = toWorld({ uimap: c.uimap, x: c.x, y: c.y });
    c.zone = w?.zone;
    c.dist = me && w && w.cont === me.cont ? Math.round(Math.hypot(w.wx - me.wx, w.wy - me.wy)) : null;
  }
  const side = (c) => (cat === "class" && /portail|familier/i.test(sp(c.sous_titre)) ? 1 : 0); // maîtres des portails et des familiers après ceux qui enseignent la classe
  cands.sort((a, b) => side(a) - side(b) || (a.dist ?? 1e9) - (b.dist ?? 1e9));
  // un seul point par PNJ et par zone (le plus proche)
  const seen = new Set(), out = [];
  for (const c of cands) {
    const k = `${c.nom}|${c.uimap}`;
    if (seen.has(k) && !["ore", "herb", "fire", "anvil", "forge", "mail"].includes(cat)) continue;
    seen.add(k);
    out.push({ nom: c.nom, sous_titre: c.sous_titre, id: c.id, type: c.type, uimap: c.uimap, detail: c.detail, niveau: c.niveau, zone: c.zone, x: +c.x.toFixed(1), y: +c.y.toFixed(1),
      distance: c.dist != null ? `${c.dist} m` : "autre continent", lien: `wow:map/${String(c.zone || "").replace(/ /g, "_")}/${c.x.toFixed(1)}/${c.y.toFixed(1)}` });
    if (out.length >= 8) break;
  }
  return { quoi: q, categorie: cat ? { flight: "Maîtres de vol", weapon: "Maîtres d'armes" }[cat] || CATS.find((c) => c.key === cat)?.label : "recherche par nom", depuis: me ? `${me.zone} ${me.x}, ${me.y}` : "position inconnue (pas de /reload récent)", note: horsZone.trim() || undefined, resultats: out };
}
