// BiS (meilleur équipement) par spé, plusieurs sources fusionnées :
//  - « Method » : la fiche knowledge/equipement/bis.md (tableaux pré-raid de Method ; tableaux raid déduits des statistiques) ;
//  - « Wowhead », « Icy Veins » : listes relevées sur les guides (emplacement + identifiant d'objet, lien et date du guide),
//    livrées dans engine/data/bis/<spé>.json ; une copie locale plus récente dans <DATA_DIR>/bis-raw/<spé>.json passe devant.
// Chaque objet garde la liste de ses sources ; ceux recommandés par plusieurs sites passent devant. Tout identifiant absent
// de la base du jeu est écarté (objet mal recopié ou inventé).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dbs, resolveChar, parseLink, money } from "./knowledge.js";
import { DATA_DIR } from "./paths.js";
import { accountHoldings } from "./inventory.js";
import { howToGet } from "./obtain.js";
import { tooltip } from "./wowhead.js";
import { dungeonList, questInfo } from "./dungeons.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const KNOW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "knowledge", "equipement", "bis.md");
const RAW = path.join(DATA_DIR, "bis-raw");
export const BIS_SHIPPED = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "bis");

export const SLOTS = ["head", "neck", "shoulder", "back", "chest", "wrist", "hands", "waist", "legs", "feet", "finger1", "finger2", "trinket1", "trinket2", "mainhand", "offhand", "ranged"];
export const SLOT_FR = { head: "Tête", neck: "Cou", shoulder: "Épaules", back: "Dos", chest: "Torse", wrist: "Poignets", hands: "Mains", waist: "Taille", legs: "Jambes",
  feet: "Pieds", finger1: "Anneau 1", finger2: "Anneau 2", trinket1: "Bijou 1", trinket2: "Bijou 2", mainhand: "Arme", offhand: "Main gauche", ranged: "Distance / relique" };
// emplacement d'équipement du jeu (1 = tête…) pour chaque case
const EQUIP_SLOT = { head: 1, neck: 2, shoulder: 3, back: 15, chest: 5, wrist: 9, hands: 10, waist: 6, legs: 7, feet: 8, finger1: 11, finger2: 12, trinket1: 13, trinket2: 14, mainhand: 16, offhand: 17, ranged: 18 };
const PAIRS = { finger1: "finger", finger2: "finger", trinket1: "trinket", trinket2: "trinket" };

// clé de spé <- (classe du jeu, en-tête de la fiche) ; arbres de talents FR -> spé
export const SPEC_LIST = [
  ["warrior-fury", "WARRIOR", "Fureur", "Fureur"], ["warrior-arms", "WARRIOR", "Armes", "Armes"], ["warrior-protection", "WARRIOR", "Protection", "Protection"],
  ["paladin-retribution", "PALADIN", "Vindicte", "Vindicte"], ["paladin-holy", "PALADIN", "Sacré", "Sacré"], ["paladin-protection", "PALADIN", "Protection", "Protection"],
  ["hunter-beast-mastery", "HUNTER", "Maîtrise des bêtes", "Maîtrise des bêtes"], ["hunter-marksmanship", "HUNTER", "Précision", "Précision"], ["hunter-survival", "HUNTER", "Survie", "Survie"],
  ["rogue-combat", "ROGUE", "Combat", "Combat"], ["rogue-assassination", "ROGUE", "Assassinat", "Assassinat"], ["rogue-subtlety", "ROGUE", "Finesse", "Finesse"],
  ["priest-holy", "PRIEST", "Sacré", "Sacré"], ["priest-discipline", "PRIEST", "Discipline", "Discipline"], ["priest-shadow", "PRIEST", "Ombre", "Ombre"],
  ["shaman-elemental", "SHAMAN", "Élémentaire", "Élémentaire"], ["shaman-enhancement", "SHAMAN", "Amélioration", "Amélioration"], ["shaman-restoration", "SHAMAN", "Restauration", "Restauration"],
  ["mage-arcane", "MAGE", "Arcanes", "Arcanes"], ["mage-fire", "MAGE", "Feu", "Feu"], ["mage-frost", "MAGE", "Givre", "Givre"],
  ["warlock-affliction", "WARLOCK", "Affliction", "Affliction"], ["warlock-demonology", "WARLOCK", "Démonologie", "Démonologie"], ["warlock-destruction", "WARLOCK", "Destruction", "Destruction"],
  ["druid-balance", "DRUID", "Équilibre", "Équilibre"], ["druid-feral-cat", "DRUID", "Combat farouche, félin", "Combat farouche"], ["druid-feral-bear", "DRUID", "Combat farouche, ours", null], ["druid-restoration", "DRUID", "Restauration", "Restauration"],
];
const SECTION = { "Guerrier": "WARRIOR", "Paladin": "PALADIN", "Chasseur": "HUNTER", "Voleur": "ROGUE", "Prêtre": "PRIEST", "Chaman": "SHAMAN", "Mage": "MAGE", "Démoniste": "WARLOCK", "Druide": "DRUID" };
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function slotKeys(fr) {
  const n = norm(fr);
  if (/^tete/.test(n)) return ["head"]; if (/^cou/.test(n)) return ["neck"]; if (/^epaule/.test(n)) return ["shoulder"]; if (/^dos/.test(n)) return ["back"];
  if (/^torse/.test(n)) return ["chest"]; if (/^poignet/.test(n)) return ["wrist"]; if (/^mains?$/.test(n)) return ["hands"]; if (/^taille/.test(n)) return ["waist"];
  if (/^jambe/.test(n)) return ["legs"]; if (/^pied/.test(n)) return ["feet"]; if (/^anneau 1/.test(n)) return ["finger1"]; if (/^anneau 2/.test(n)) return ["finger2"];
  if (/^anneaux/.test(n)) return ["finger1", "finger2"]; if (/^bijou 1/.test(n)) return ["trinket1"]; if (/^bijou 2/.test(n)) return ["trinket2"]; if (/^bijoux/.test(n)) return ["trinket1", "trinket2"];
  if (/^main gauche|^bouclier/.test(n)) return ["offhand"]; if (/^distance|^relique|^baguette|^idole|^libram|^totem/.test(n)) return ["ranged"];
  if (/^arme/.test(n)) return ["mainhand"];
  return [];
}

// ---------------------------------------------------------------- fiche Method (markdown)
let METHOD = null, methodMtime = 0;
function methodLists() {
  let st; try { st = fs.statSync(KNOW); } catch { return {}; }
  if (METHOD && st.mtimeMs === methodMtime) return METHOD;
  const lines = fs.readFileSync(KNOW, "utf8").split(/\r?\n/);
  const out = {};
  let cls = null, spec = null, phase = null;
  for (const l of lines) {
    const c = /^## \d+\. ([^/]+?)(?: \/|$)/.exec(l);
    if (c) { cls = SECTION[c[1].trim()] || null; spec = null; continue; }
    const s = /^### (.+)$/.exec(l);
    if (s && cls) { const fr = s[1].split(" / ")[0].trim(); spec = SPEC_LIST.find(([, k, h]) => k === cls && norm(h) === norm(fr))?.[0] || null; phase = null; continue; }
    if (/^\*\*Pré-raid/i.test(l)) { phase = "preraid"; continue; }
    if (/^\*\*Raid/i.test(l)) { phase = "raid"; continue; }
    if (!spec || !phase || !l.startsWith("|") || /^\|\s*(Emplacement|---)/.test(l)) continue;
    const cells = l.split("|").slice(1, -1).map((x) => x.trim());
    const keys = slotKeys(cells[0]);
    if (!keys.length) continue;
    const main = [...(cells[1] || "").matchAll(/#(\d{3,7})/g)].map((m) => Number(m[1]));
    const alt = [...(cells[3] || "").matchAll(/#(\d{3,7})/g)].map((m) => Number(m[1]));
    const src = (cells[2] || "").replace(/\*\*/g, "");
    const L = ((out[spec] ||= { preraid: {}, raid: {} })[phase]);
    keys.forEach((k, i) => {
      const id = keys.length > 1 && main[i] ? main[i] : main[0];
      if (id) (L[k] ||= []).push({ id, source: src, from: "Method" });
      for (const a of alt) (L[k] ||= []).push({ id: a, source: "", from: "Method (alternative)" });
    });
  }
  METHOD = out; methodMtime = st.mtimeMs;
  return out;
}

// ---------------------------------------------------------------- Wowhead / Icy Veins (relevés dans data/bis-raw)
function rawLists(spec) {
  const read = (dir) => { try { return fs.readFileSync(path.join(dir, `${spec}.json`), "utf8"); } catch { return null; } };
  const j = jparse(read(RAW)) || jparse(read(BIS_SHIPPED));
  if (!j) return null;
  const out = { preraid: {}, raid: {}, meta: { fetched: j.fetched || j["relevé"] || null, notes: j.notes || null, sites: {} } };
  for (const [site, label] of [["wowhead", "Wowhead"], ["icyveins", "Icy Veins"]]) {
    const s = j[site];
    if (!s) continue;
    out.meta.sites[label] = { url: s.url || null, updated: s.updated || null };
    for (const phase of ["preraid", "raid"]) for (const r of s[phase] || []) {
      if (!SLOTS.includes(r.slot)) continue;
      (out[phase][r.slot] ||= []).push({ id: Number(r.id) || null, name: r.name || null, source: r.source || "", from: label });
    }
  }
  return out;
}

// liste fusionnée d'une spé : phase -> case -> candidats [{ id, name, sources: [...], rank }]
// objets absents de la base (butin des nouveaux raids, absent des tables publiques du client) : confirmés par Wowhead
const WH = new Map();
async function wowheadItem(id) {
  if (WH.has(id)) return WH.get(id);
  let v = null;
  try {
    const t = await tooltip("item", id);
    if (t?.name) {
      const nm = String(t.name).replace(/^\[|\]$/g, "");
      v = { id, name: nm, name_en: nm, quality: t.quality ?? null, ilvl: Number(/Niveau d.objet (\d+)/.exec(t.text || "")?.[1]) || null, wowhead: true };
    }
  } catch { return null; } // hors ligne : retenté à la prochaine demande
  WH.set(id, v);
  return v;
}
export async function bisFor(spec) {
  const { G } = dbs();
  const dbItem = G.prepare("SELECT id, name, name_en, quality, ilvl, inv_type FROM item WHERE id = ?");
  const extra = new Map();
  const item = { get: (id) => dbItem.get(id) || extra.get(id) };
  // d'abord, faire confirmer par Wowhead les identifiants inconnus de la base
  const listsPre = [methodLists()[spec], rawLists(spec)].filter(Boolean);
  const unknown = new Set(listsPre.flatMap((L) => ["preraid", "raid"].flatMap((p) => Object.values(L[p] || {}).flat().map((c) => c.id))).filter((id) => id && !dbItem.get(id)));
  for (const id of unknown) { const w = await wowheadItem(id); if (w) extra.set(id, w); }
  const byName = G.prepare("SELECT id FROM item WHERE name_en = ? COLLATE NOCASE ORDER BY ilvl DESC LIMIT 1");
  const lists = [methodLists()[spec], rawLists(spec)].filter(Boolean);
  const out = { spec, phases: { preraid: {}, raid: {} }, rejected: [], meta: rawLists(spec)?.meta || null };
  for (const phase of ["preraid", "raid"]) {
    for (const slot of SLOTS) {
      const cands = new Map();
      for (const L of lists) for (const c of L[phase]?.[slot] || []) {
        let id = c.id;
        if (id && !item.get(id) && c.name) id = byName.get(c.name)?.id || null; // ID mal recopié : on retente par le nom anglais
        if (!id && c.name) id = byName.get(c.name)?.id || null;
        if (!id || !item.get(id)) { out.rejected.push({ phase, slot, ...c }); continue; }
        const e = cands.get(id) || { id, sources: [] };
        if (!e.sources.some((s) => s.from === c.from)) e.sources.push({ from: c.from, note: c.source });
        cands.set(id, e);
      }
      const arr = [...cands.values()].map((e) => { const r = item.get(e.id); return { ...e, name: r.name || r.name_en, quality: r.quality, ilvl: r.ilvl,
        votes: e.sources.filter((s) => !/alternative/.test(s.from)).length }; });
      // plus de sources d'abord ; à égalité, le choix principal avant l'alternative, puis le niveau d'objet
      arr.sort((a, b) => b.votes - a.votes || (b.ilvl || 0) - (a.ilvl || 0));
      if (arr.length) out.phases[phase][slot] = arr;
    }
  }
  out.sources = [...new Set(lists.flatMap((L) => Object.values(L.preraid || {}).concat(Object.values(L.raid || {})).flat().map((c) => c.from.replace(" (alternative)", ""))))];
  return out;
}

// spé d'un perso d'après ses talents (arbre le plus rempli)
export function specOf(d) {
  const cls = d.classFile;
  const groups = (d.talents?.groups || []).map((g) => ({ id: g.id, name: g.name, points: 0 }));
  for (const n of d.talents?.nodes || []) { const g = groups.find((x) => x.id === n.group); if (g && n.rank) g.points += n.rank; }
  groups.sort((a, b) => b.points - a.points);
  const top = groups[0];
  const cands = SPEC_LIST.filter(([, c]) => c === cls);
  const hit = top && cands.find(([, , , tree]) => tree && norm(tree) === norm(top.name));
  return { spec: hit?.[0] || cands[0]?.[0] || null, trees: groups.map((g) => ({ name: g.name, points: g.points })), choices: cands.map(([k, , h]) => ({ key: k, label: h })) };
}

const PAS_RELEVE = "Personnage pas encore enregistré : rester connecté quelques secondes, puis se déconnecter ou taper /reload.";
// BiS d'un perso : pour chaque case, ce qu'il porte, le meilleur choix, ce qu'il possède déjà, et comment l'obtenir
export async function bisForChar(charKey, { spec, phase = "preraid" } = {}) {
  const key = resolveChar(charKey);
  const row = key && dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key);
  if (!row) return { error: "Perso introuvable." };
  const d = jparse(row.data) || {};
  if (!d.classFile) return { error: PAS_RELEVE };
  const auto = specOf(d);
  const s = spec || auto.spec;
  const B = await bisFor(s);
  const holdings = accountHoldings();
  const equipped = Object.fromEntries(Object.entries(d.equipment || {}).map(([k, link]) => [Number(k), parseLink(link)?.id]));
  const { G } = dbs();
  const itemRow = G.prepare("SELECT id, name, quality, ilvl, req_level, inv_type FROM item WHERE id = ?");
  // niveau requis absent des données : règle du jeu, niveau d'objet moins 5, 60 au plus
  const reqOf = (r) => r?.req_level || (r && r.req_level == null && r.ilvl > 10 ? Math.min(60, r.ilvl - 5) : null);
  const anyItem = (id) => itemRow.get(id) || WH.get(id) || null;
  // Cases jumelles : anneaux, bijoux, et les deux mains (une arme à une main peut être portée de l'un ou l'autre côté).
  // La 2e case d'anneau ou de bijou ne recommande pas le même objet que la 1re (objets uniques).
  const TWIN = { finger1: "finger2", finger2: "finger1", trinket1: "trinket2", trinket2: "trinket1", mainhand: "offhand", offhand: "mainhand" };
  const candsOf = {};
  for (const slot of SLOTS) candsOf[slot] = [...(B.phases[phase][slot] || [])];
  for (const [a, b] of [["finger1", "finger2"], ["trinket1", "trinket2"]]) {
    const top = candsOf[a][0]?.id;
    const rest = top ? candsOf[b].filter((c) => c.id !== top) : [];
    if (rest.length) candsOf[b] = rest;
  }
  // meilleure arme à deux mains : la main gauche reste vide
  const twoHanded = (id) => !!id && itemRow.get(id)?.inv_type === 17;
  const noOff = twoHanded(candsOf.mainhand[0]?.id);
  if (noOff) candsOf.offhand = [];
  const slots = SLOTS.map((slot) => {
    const cands = candsOf[slot];
    const eqId = equipped[EQUIP_SLOT[slot]] || null;
    const eq = eqId ? anyItem(eqId) : null;
    // un objet porté dans la case jumelle compte pour cette case seulement s'il n'est pas déjà le meilleur choix de la jumelle
    const twin = TWIN[slot], twinEq = twin ? equipped[EQUIP_SLOT[twin]] : null;
    const wornIds = new Set([eqId, twinEq && twinEq !== candsOf[twin]?.[0]?.id ? twinEq : null].filter(Boolean));
    const list = cands.map((c, i) => {
      const held = (holdings.get(c.id) || []).filter((h) => h.char === key);
      return { ...c, rank: i + 1, worn: wornIds.has(c.id), owned: held.length > 0 && !wornIds.has(c.id), ownedWhere: held.map((h) => h.where), reqLevel: reqOf(itemRow.get(c.id)) };
    });
    const best = list[0] || null;
    const state = !best ? (noOff && slot === "offhand" ? "deux mains" : "aucune donnée") : list.some((x) => x.worn && x.rank === 1) ? "BiS" : list.some((x) => x.worn) ? "proche" : list.some((x) => x.owned) ? "en sac" : "à obtenir";
    return { slot, label: SLOT_FR[slot], equipped: eq ? { id: eq.id, name: eq.name, quality: eq.quality, ilvl: eq.ilvl, twoHand: eq.inv_type === 17 } : null, state, twoHand: noOff && slot === "offhand", best, list: list.slice(0, 6) };
  });
  const done = slots.filter((x) => x.state === "BiS").length;
  return { key, spec: s, auto: auto.spec, choices: auto.choices, trees: auto.trees, phase, sources: B.sources, meta: B.meta, rejected: B.rejected.length,
    summary: { bis: done, close: slots.filter((x) => x.state === "proche").length, bag: slots.filter((x) => x.state === "en sac").length,
      todo: slots.filter((x) => x.state === "à obtenir").length, total: slots.filter((x) => x.best).length }, slots };
}

export function bisItemPath(charKey, itemId) { return howToGet(itemId, charKey); }

// ---------------------------------------------------------------- améliorations à portée de main
// Pour chaque case pas encore au BiS : le meilleur objet de la liste (pré-raid puis raid) que le perso peut obtenir
// MAINTENANT, avec la facilité et l'obstacle. Facile : achetable avec son or, quête prenable, recette connue, déjà en sac.
// Moyen : donjon à son niveau et accessible. Difficile : raid, accès manquant, niveau trop bas, recette à apprendre.
// réputation exigée par un objet de marchand : absente des tables du client, lue dans l'infobulle ; null = acquise ou aucune
const STANDING = [[/^neutre/i, 4, "Neutre"], [/^amical/i, 5, "Amical"], [/^honor/i, 6, "Honoré"], [/^révér/i, 7, "Révéré"], [/^exalt/i, 8, "Exalté"]];
async function repMissing(id, d) {
  const t = await tooltip("item", id).catch(() => null);
  // une ligne par faction pour les objets vendus des deux côtés : une seule suffit
  const asks = [...String(t?.text || "").matchAll(/réputation (\p{L}+) auprès (?:de l['’]|de la |des |du |de )([^\n]+)/giu)].map((m) => ({ st: STANDING.find(([re]) => re.test(m[1])), who: m[2].trim() })).filter((a) => a.st);
  if (!asks.length) return null;
  const norm = (s) => String(s).toLowerCase().replace(/’/g, "'").replace(/^(l'|la |le |les )/, "");
  for (const a of asks) a.have = (d.reputations || []).find((r) => norm(r.name) === norm(a.who));
  if (asks.some((a) => (a.have?.reaction || 0) >= a.st[1])) return null;
  const a = asks.find((x) => x.have) || asks[0];
  return `${a.have?.name || a.who}, ${a.st[2]}`;
}
export async function upgradesForChar(charKey, { spec } = {}) {
  const key = resolveChar(charKey);
  const row = key && dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key);
  if (!row) return { error: "Perso introuvable." };
  const d = jparse(row.data) || {};
  if (!d.classFile) return { error: PAS_RELEVE };
  const lvl = d.level || 1, gold = d.money || 0;
  const pre = await bisForChar(key, { spec, phase: "preraid" });
  const raid = lvl >= 58 ? await bisForChar(key, { spec: pre.spec, phase: "raid" }) : null;
  const out = [];
  for (const slot of SLOTS) {
    const s1 = pre.slots.find((x) => x.slot === slot), s2 = raid?.slots.find((x) => x.slot === slot);
    if (!s1 && !s2) continue;
    if ((s1?.state === "BiS") || (s2 && s2.state === "BiS")) continue;
    const cands = [...(s1?.list || []), ...(s2?.list || [])].filter((c) => !c.worn);
    let best = null;
    for (const c of cands) {
      if (c.reqLevel && c.reqLevel > lvl + 1) continue;
      if (c.owned) { best = { ...c, ease: "facile", how: `déjà en ${c.ownedWhere.join(", ")} : à équiper${c.reqLevel > lvl ? ` au niveau ${c.reqLevel}` : ""}`, cost: 0 }; break; }
      const h = howToGet(c.id, key);
      h.sources ||= [];
      let ease = null, how = null, cost = null;
      for (const src of h.sources) {
        if (src.type === "hv" && src.min && src.min <= gold) { ease = "facile"; how = `à l'HV pour ${money(src.min)}`; cost = src.min; break; }
        if (src.type === "quête" && src.next && src.next.status !== "niveau trop bas") {
          // quête dont les objectifs sont dans un donjon : il faut un groupe, ce n'est pas « facile »
          const zone = questInfo(src.quest.id)?.zone;
          const dg = zone && dungeonList().find((g) => g.zones?.includes(zone));
          if (dg) { if (!ease || ease === "difficile") { ease = "moyen"; how = `${src.summary} (${src.done}/${src.total}), objectifs dans ${dg.name}`; } continue; }
          // champs de bataille (Vallée d'Alterac, Goulet des Chanteguerres, Bassin d'Arathi) : JcJ en groupe
          if ([2597, 3277, 3358].includes(zone)) { if (!ease || ease === "difficile") { ease = "moyen"; how = `${src.summary} (${src.done}/${src.total}), en champ de bataille`; } continue; }
          ease = "facile"; how = `${src.summary} (${src.done}/${src.total})`; break;
        }
        if (src.type === "fabrication" && src.known) { ease = "facile"; how = `recette connue (${src.profession})`; cost = src.cost; break; }
        if (src.type === "marchand" && src.vendors?.length && src.price && src.price <= gold) {
          const rep = await repMissing(c.id, d);
          if (rep) { ease = "difficile"; how = `${src.summary}, réputation requise : ${rep}`; continue; }
          ease = "facile"; how = src.summary; cost = src.price; break; }
        // marchand sans prix : échange au bout d'une chaîne (Tier 0.5, réputation…) ; la liste BiS dit laquelle
        if (src.type === "marchand" && src.vendors?.length && !src.price && !ease) {
          const note = (c.sources || []).map((x) => x.note).find(Boolean);
          ease = "difficile"; how = `${src.summary}, après une chaîne${note ? ` (${note})` : ""}`;
        }
        if (src.type === "donjon") {
          const blocked = (src.access || []).some((a) => a.obligatoire && a.statut !== "acquis");
          const e = blocked ? "difficile" : "moyen";
          if (!ease || e === "moyen") { ease = e; how = `${src.summary}${blocked ? ` · accès à finir : ${src.access.filter((a) => a.obligatoire && a.statut !== "acquis").map((a) => a.nom).join(", ")}` : ""}`; }
        }
      }
      if (!ease) continue;
      if (!best || (best.ease !== "facile" && ease === "facile") || (best.ease === "difficile" && ease === "moyen")) best = { ...c, ease, how, cost };
      if (best.ease === "facile") break;
    }
    if (best) out.push({ slot, label: SLOT_FR[slot], equipped: (s1 || s2).equipped, item: { id: best.id, name: best.name, quality: best.quality, ilvl: best.ilvl, rank: best.rank, sources: best.sources }, ease: best.ease, how: best.how, cost: best.cost });
  }
  // main gauche : rien si l'arme proposée se tient à deux mains ; à dire si c'est l'arme portée qui en prend deux
  const off = out.findIndex((x) => x.slot === "offhand"), main = out.find((x) => x.slot === "mainhand");
  if (off >= 0) {
    const two = (id) => id && dbs().G.prepare("SELECT inv_type FROM item WHERE id = ?").get(id)?.inv_type === 17;
    if (two(main?.item.id)) out.splice(off, 1);
    else if (pre.slots.find((x) => x.slot === "mainhand")?.equipped?.twoHand) { if (main) out[off].how += " (avec une arme à une main)"; else out.splice(off, 1); }
  }
  const order = { facile: 0, moyen: 1, difficile: 2 };
  out.sort((a, b) => order[a.ease] - order[b.ease] || (a.item.rank || 9) - (b.item.rank || 9));
  return { key, spec: pre.spec, gold, upgrades: out };
}
