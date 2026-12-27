// « Comment obtenir X » : pour un objet, toutes les façons de l'avoir, vues depuis l'état réel du perso.
//  - déjà possédé (sur quel perso, où) ;
//  - récompense de quête : la chaîne complète à faire avant, étape par étape (faite, en cours, à prendre, niveau requis), avec le GPS ;
//  - butin : quels monstres, où (zone ou instance), et l'état des accès de l'instance ;
//  - marchand : qui le vend, où, pour combien ;
//  - fabrication : quel métier, la recette est-elle connue, combien coûtent les composants ;
//  - coffre ou objet au sol, contenu d'un autre objet ;
//  - hôtel des ventes : prix actuel s'il n'est pas lié.
import fs from "node:fs";
import { dbs, resolveChar, currentProfessions, money } from "./knowledge.js";
import { charState, questInfo, statusOf, placeOf, chainOf, raceOK, classOK, by, dungeonList } from "./dungeons.js";
import { accountHoldings } from "./inventory.js";
import { itemPrice, marketOf } from "./prices.js";
import { reagentCost } from "./market.js";
import { recipesData } from "./professions.js";
import { accessFor } from "./acces.js";
import { toWorld } from "./travel.js";
import { journal } from "./dungeon-journal.js";

const INST = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8")).instances;
// butin des boss d'après Dungeon Journal : objet -> [{ page, boss }] (les objets des nouveaux raids manquent à la base du jeu)
let LOOT = null, lootSrc = null;
function journalLoot() {
  const j = journal();
  if (LOOT && lootSrc === j) return LOOT;
  LOOT = new Map(); lootSrc = j;
  for (const [page, p] of Object.entries(j?.pages || {})) for (const b of p.bosses || []) for (const id of b.loot || []) LOOT.set(id, [...(LOOT.get(id) || []), { page, boss: b.name, npc: b.npc }]);
  return LOOT;
}

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const PROF_NAMES = { 171: "Alchimie", 164: "Forge", 333: "Enchantement", 202: "Ingénierie", 165: "Travail du cuir", 197: "Couture", 185: "Cuisine", 129: "Secourisme", 186: "Minage" };

// zone (ou instance) d'un PNJ / objet au sol, d'après ses apparitions
function whereIs(kind, id) {
  const { G } = dbs();
  const row = G.prepare(`SELECT id, name, data${kind === "npc" ? ", friendly" : ""} FROM ${kind} WHERE id = ?`).get(id);
  if (!row) return null;
  const d = jparse(row.data) || {};
  const zones = Object.keys(d.spawns || {}).map(Number);
  const inst = zones.length ? dungeonList().find((g) => g.zones?.some((z) => zones.includes(z))) : null;
  const p = placeOf(kind, [id]);
  return { id, name: row.name, kind, friendly: row.friendly || null, place: p?.zone ? p : null, instance: inst ? { name: inst.name, name_en: inst.name_en } : null,
    zone: p?.zone || (zones[0] ? G.prepare("SELECT name FROM area WHERE id = ?").get(zones[0])?.name : null) || null };
}

// le marchand vend certains objets par lot : le prix affiché est celui du lot, comme en jeu
const prixLot = (it) => { const lot = jparse(it.sparse)?.lot || 1; return money(it.buy_price * lot) + (lot > 1 ? ` les ${lot}` : ""); };

export function howToGet(itemId, charKey) {
  itemId = Number(itemId);
  const key = resolveChar(charKey);
  const { G, P } = dbs();
  let it = G.prepare("SELECT id, name, quality, ilvl, req_level, bonding, buy_price, sparse, data FROM item WHERE id = ?").get(itemId);
  if (!it) {
    // objet absent de la base (butin des nouveaux raids) : nom et qualité tirés du cache Wowhead
    const wh = jparse(P.prepare("SELECT json FROM wh_cache WHERE kind = 'item' AND id = ?").get(itemId)?.json);
    if (!wh?.name) return { error: `Objet inconnu : ${itemId}` };
    it = { id: itemId, name: String(wh.name).replace(/^\[|\]$/g, ""), quality: wh.quality ?? null, ilvl: Number(/Niveau d.objet (\d+)/.exec(wh.text || "")?.[1]) || null, req_level: null, bonding: null, buy_price: 0, data: null };
  }
  const d = jparse(it.data) || {};
  const st = key ? charState(key) : null;
  const fac = key ? P.prepare("SELECT faction FROM character WHERE key = ?").get(key)?.faction : null;
  const marche = marketOf(key ? jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) : null);
  const out = { id: itemId, name: it.name, quality: it.quality, ilvl: it.ilvl, reqLevel: it.req_level, bound: it.bonding === 1, sources: [] };

  // déjà possédé
  const held = accountHoldings().get(itemId) || [];
  if (held.length) out.held = held;

  // quêtes
  for (const qid of d.questRewards || []) {
    const q = questInfo(qid);
    if (!q) continue;
    if (st && (!raceOK(q.qd, st) || !classOK(q.qd, st))) continue;
    const ids = st ? chainOf(qid, st) : [qid];
    const steps = ids.map(questInfo).filter(Boolean).map((c) => {
      const status = st ? statusOf(c, st) : "à prendre";
      const [sN, sO] = by(c.qd.startedBy), [eN, eO] = by(c.qd.finishedBy);
      const place = status === "à rendre" || status === "en cours" ? placeOf("npc", eN) || placeOf("object", eO) : placeOf("npc", sN) || placeOf("object", sO);
      return { id: c.id, name: c.name, level: c.level, req: c.req, status, place: status === "faite" ? null : place };
    });
    const todo = steps.filter((s) => s.status !== "faite");
    out.sources.push({ type: "quête", quest: { id: qid, name: q.name, level: q.level, req: q.req }, steps, done: steps.length - todo.length, total: steps.length,
      next: todo[0] || null, summary: steps.length > 1 ? `récompense de « ${q.name} », au bout d'une chaîne de ${steps.length} quêtes` : `récompense de la quête « ${q.name} »` });
  }

  // butin de monstres
  const drops = (d.npcDrops || []).slice(0, 12).map((n) => whereIs("npc", n)).filter(Boolean);
  if (drops.length) {
    const byInst = new Map();
    for (const x of drops) { const k = x.instance?.name || x.zone || "?"; byInst.set(k, [...(byInst.get(k) || []), x]); }
    for (const [where, mobs] of byInst) {
      const inst = mobs[0].instance;
      let access = null;
      if (inst && key) {
        try {
          const a = accessFor(key, inst.name_en);
          access = (a.instances?.[0]?.acces || []).map((x) => ({ nom: x.nom, obligatoire: x.obligatoire, statut: x.persos?.[0]?.statut, prochaine: x.persos?.[0]?.prochaine })).filter((x) => x.statut);
        } catch { /* instance hors du fichier des accès */ }
      }
      out.sources.push({ type: inst ? "donjon" : "butin", where, instance: inst?.name || null, mobs: mobs.map((m) => ({ id: m.id, name: m.name, place: m.place })), access,
        summary: inst ? `butin de ${mobs.map((m) => m.name).join(", ")} (${inst.name})` : `butin de ${mobs.map((m) => m.name).join(", ")}${where !== "?" ? ` (${where})` : ""}` });
    }
  }

  // marchands
  // pas de butin connu de la base : les tables de boss de Dungeon Journal (raids et donjons de Forever)
  if (!drops.length) {
    const hits = journalLoot().get(itemId) || [];
    for (const h of hits.slice(0, 3)) {
      const base = h.page.split(":")[0].replace(/^(Upper|Lower) /, "").trim();
      const inst = INST.find((i) => i.en === h.page || i.en === base || i.en === `The ${base}` || i.en.replace(/^The /, "") === base);
      const bossFr = h.npc ? G.prepare("SELECT name FROM npc WHERE id = ?").get(h.npc)?.name : null;
      let access = null;
      if (inst && key) { try { const a = accessFor(key, inst.en); access = (a.instances?.[0]?.acces || []).map((x) => ({ nom: x.nom, obligatoire: x.obligatoire, statut: x.persos?.[0]?.statut, prochaine: x.persos?.[0]?.prochaine })).filter((x) => x.statut); } catch {} }
      out.sources.push({ type: "donjon", where: inst?.nom || h.page, instance: inst?.nom || h.page, mobs: [{ id: h.npc, name: bossFr || h.boss, place: null }], access,
        summary: `butin de ${bossFr || h.boss} (${inst?.nom || h.page})` });
    }
  }

  // marchands de sa faction (ou neutres) seulement
  const side = fac === "Horde" ? "H" : fac === "Alliance" ? "A" : null;
  const vendors = (d.vendors || []).filter((n) => { const f = side && G.prepare("SELECT friendly FROM npc WHERE id = ?").get(n)?.friendly; return !f || !/^(A|H|AH)$/.test(f) || f.includes(side); })
    .slice(0, 12).map((n) => whereIs("npc", n)).filter(Boolean);
  if (vendors.length) out.sources.push({ type: "marchand", price: it.buy_price || null, priceText: it.buy_price ? prixLot(it) : null, vendors: vendors.map((v) => ({ id: v.id, name: v.name, place: v.place, zone: v.zone })),
    summary: `vendu par ${vendors.map((v) => v.name).slice(0, 3).join(", ")}${it.buy_price ? ` (${prixLot(it)})` : ""}` });

  // fabrication : composant au moins cher du marchand et de l'HV, comme dans l'onglet HV
  const couts = new Map();
  for (const r of recipesData().recipes.filter((x) => x.creates === itemId)) {
    const charD = key ? jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {} : {};
    const prof = PROF_NAMES[r.line];
    const mine = currentProfessions(charD)[prof];
    const known = (mine?.recipes || []).some((x) => x.id === r.spell);
    const parts = r.reagents.map((x) => { const c = reagentCost(x.id, marche, couts); return { id: x.id, name: c.name, n: x.n, unit: c.cost }; });
    out.sources.push({ type: "fabrication", profession: prof, minSkill: r.min, known, yourRank: mine?.rank ?? null, reagents: parts,
      cost: parts.every((x) => x.unit) ? parts.reduce((s, x) => s + x.unit * x.n, 0) : null, recipeItems: (r.items || []).map((id) => ({ id, name: G.prepare("SELECT name FROM item WHERE id = ?").get(id)?.name })),
      summary: `${prof} (dès ${r.min} environ)${known ? " : recette connue" : mine ? ` : rang actuel ${mine.rank}, recette à apprendre` : ""}` });
  }

  // coffres et objets au sol, contenants
  const objs = (d.objectDrops || []).slice(0, 6).map((o) => whereIs("object", o)).filter(Boolean);
  if (objs.length) out.sources.push({ type: "coffre", objects: objs.map((o) => ({ id: o.id, name: o.name, place: o.place, instance: o.instance?.name || null, zone: o.zone })),
    summary: `dans ${objs.map((o) => o.name).slice(0, 3).join(", ")}${objs[0].instance ? ` (${objs[0].instance.name})` : objs[0].zone ? ` (${objs[0].zone})` : ""}` });
  for (const c of (d.itemDrops || []).slice(0, 4)) {
    const ci = G.prepare("SELECT name FROM item WHERE id = ?").get(c);
    if (ci) out.sources.push({ type: "contenant", item: { id: c, name: ci.name }, summary: `contenu dans « ${ci.name} »` });
  }

  // hôtel des ventes
  if (!out.bound) {
    const p = itemPrice(itemId, { market: marche });
    if (p.tsm?.min || p.ah) out.sources.push({ type: "hv", min: p.tsm?.min || null, auctions: p.tsm?.auctions || 0, value: p.ah?.value || null, at: p.ah?.at || p.tsm?.at || null,
      summary: p.tsm?.min ? `en vente à l'HV dès ${money(p.tsm.min)} (${p.tsm.auctions} enchères)` : `prix HV connu : ${money(p.ah?.value || 0)}` });
  }
  if (!out.sources.length) out.sources.push({ type: "inconnu", summary: "origine inconnue dans la base (objet trop récent ?) : voir la source indiquée par la liste BiS ou Wowhead" });
  return out;
}
