// Sacs, banque et courrier d'un perso, objet par objet : quantités (ici et sur les autres persos), prix marchand et HV,
// ventes par jour, et un conseil (garder, vendre au PNJ, vendre à l'HV) toujours accompagné de sa raison.
import fs from "node:fs";
import { dbs, parseLink, resolveChar, currentProfessions } from "./knowledge.js";
import { itemPrice, marketOf, tsmRealm } from "./prices.js";
import { questObjectives } from "./lua.js";
import { profLine, recipesData } from "./professions.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const ACCESS = (() => {
  try {
    const A = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8"));
    const m = new Map();
    for (const a of A.acces) {
      const inst = A.instances.find((i) => i.key === a.inst)?.nom;
      for (const id of [a.objet, ...a.etapes.flatMap((s) => [].concat(s.o ?? []))].filter(Boolean)) m.set(id, `${a.nom} (${inst})`);
    }
    return m;
  } catch { return new Map(); }
})();
const PLACE = { bags: "sacs", bank: "banque", mail: "courrier" };

// addon jusqu'à 0.16 : le trousseau (sac -1) était enregistré à la place de la banque
export const bankOf = (d) => Object.fromEntries(Object.entries(d.bank || {}).filter(([bag]) => Number(bag) !== -1));
// contenu d'un perso : [{ id, count, where, link }]
function contents(d) {
  const out = [];
  const push = (it, where) => { const p = parseLink(it?.link); const id = it?.id || p?.id; if (id) out.push({ id, count: it.count || 1, where, link: it.link, lie: it.bound === true }); };
  for (const [bag, b] of Object.entries(d.bags || {})) for (const it of Object.values(b?.items || {})) push(it, Number(bag) === -2 ? "trousseau" : "sacs");
  for (const b of Object.values(bankOf(d))) for (const it of Object.values(b?.items || {})) push(it, "banque");
  for (const ml of Array.isArray(d.mail) ? d.mail : []) if (!(ml.cod > 0)) for (const it of ml.items || []) push(it, "courrier"); // contre remboursement : pas encore payé
  return out;
}
function slots(src) {
  let size = 0, used = 0;
  for (const [bag, b] of Object.entries(src || {})) {
    if (Number(bag) === -2) continue; // le trousseau ne compte pas dans la place
    size += b?.size || 0; used += Object.values(b?.items || {}).length;
  }
  return { size, used, free: Math.max(0, size - used) };
}

// toutes les possessions du compte : id -> [{ char, where, count }]
export function accountHoldings() {
  const m = new Map();
  for (const c of dbs().P.prepare("SELECT key, data FROM character").all()) {
    const d = jparse(c.data) || {};
    for (const it of contents(d)) {
      const list = m.get(it.id) || [];
      const same = list.find((x) => x.char === c.key && x.where === it.where);
      if (same) same.count += it.count; else list.push({ char: c.key, where: it.where, count: it.count });
      if (it.lie) { const x = same || list.at(-1); x.lies = (x.lies || 0) + it.count; }
      m.set(it.id, list);
    }
    for (const link of Object.values(d.equipment || {})) {
      const p = parseLink(link);
      if (p) m.set(p.id, [...(m.get(p.id) || []), { char: c.key, where: "équipé", count: 1 }]);
    }
  }
  return m;
}

// raisons de garder un objet, propres à ce perso
export function keepReasons(d) {
  const { G } = dbs();
  const reasons = new Map();
  const add = (id, r) => { if (!reasons.has(id)) reasons.set(id, r); };
  // objets demandés par une quête du journal
  for (const q of d.quests || []) {
    const row = q.id && G.prepare("SELECT data FROM quest WHERE id = ?").get(q.id);
    const qd = jparse(row?.data);
    const items = questObjectives(qd?.objectives)[2];
    for (const it of items) if (Array.isArray(it) && it[0]) add(it[0], `objectif de la quête « ${q.title} »`);
    for (const id of qd?.requiredSourceItems || []) add(id, `nécessaire à la quête « ${q.title} »`);
  }
  // composants des recettes que le perso connaît
  try {
    const profs = currentProfessions(d);
    const known = new Set(Object.values(profs).flatMap((p) => (p.recipes || []).map((r) => r.id)));
    for (const r of recipesData().recipes) {
      if (!known.has(r.spell)) continue;
      const name = Object.values(profs).flatMap((p) => p.recipes || []).find((x) => x.id === r.spell)?.name;
      for (const x of r.reagents) add(x.id, `composant de la recette « ${name || "?"} »`);
    }
    // métier appris mais recettes pas encore relevées : composants des recettes de son niveau
    for (const s of d.skills || []) {
      const line = profLine(s.name);
      if (!line || profs[s.name]?.recipes?.length) continue;
      for (const r of recipesData().recipes) if (r.line === line && r.min <= s.rank + 40 && r.grey > s.rank) for (const x of r.reagents) add(x.id, `composant de métier : ${s.name}`);
    }
  } catch {}
  for (const [id, label] of ACCESS) add(id, `sert à l'accès : ${label}`);
  return reasons;
}

// potions, élixirs, flacons, parchemins, nourriture et boissons, bandages (catégorie 0 du client) ; pas les gadgets ni les explosifs
const isConsumable = (it) => it?.class === 0 && [1, 2, 3, 4, 5, 7].includes(it.subclass);
function staticReason(it, level, cls) {
  if (!it) return null;
  if (it.class === 6 && /^(Chasse|Hunter)/.test(cls || "")) return "munitions";
  // consommables (potions, élixirs, flacons, nourriture, bandages…) : à garder s'ils sont du niveau du joueur
  if (isConsumable(it) && (it.req_level || 0) >= level - 15) return (it.req_level || 0) > level ? `consommable utilisable au niveau ${it.req_level}` : "consommable adapté au niveau";
  if (it.id === 6948) return "pierre de foyer";
  if (it.class === 13) return "clé";
  if (it.class === 12) return "objet de quête";
  if (it.class === 2 && (it.subclass === 14 || it.subclass === 20)) return "outil de métier";
  if (it.class === 1) return "sac";
  if (it.class === 5 || (it.class === 15 && it.subclass === 1)) return "composant de sort";
  return null;
}

// exemplaire déjà lié (porté puis remplacé) : invendable à l'HV, quel que soit le prix de l'objet
const prixDe = (id, market, lie) => { const p = itemPrice(id, { market }); return lie && !p.bound ? { ...p, bound: true, verdict: p.vendorSell ? "pnj" : "aucune valeur" } : p; };

// marché TSM du personnage, ou null : l'âge affiché est celui de ses prix
export function marcheTsm(charKey) {
  const key = resolveChar(charKey), row = key && dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key);
  return tsmRealm(row ? marketOf(jparse(row.data) || {}) : undefined);
}

export function inventoryView(charKey, where = "bags") {
  const key = resolveChar(charKey);
  const row = key && dbs().P.prepare("SELECT key, data FROM character WHERE key = ?").get(key);
  if (!row) return { error: "Personnage introuvable." };
  const d = jparse(row.data) || {};
  const { G } = dbs();
  const itemRow = G.prepare("SELECT id, name, quality, class, subclass, inv_type, bonding, ilvl, req_level FROM item WHERE id = ?");
  const market = marketOf(d); // nom de marché Auctionator (« PvP Horde »)
  const holdings = accountHoldings();
  const reasons = keepReasons(d);
  const wanted = where === "all" ? null : where === "bags" ? new Set(["sacs", "trousseau"]) : new Set([PLACE[where]]);
  const agg = new Map();
  for (const it of contents(d)) {
    if (wanted && !wanted.has(it.where)) continue;
    const k = `${it.id}${it.lie ? " lié" : ""}`, a = agg.get(k) || { id: it.id, lie: it.lie, count: 0, places: {} };
    a.count += it.count; a.places[it.where] = (a.places[it.where] || 0) + it.count;
    agg.set(k, a);
  }
  const rows = [];
  const totals = { vendor: 0, ah: 0, sellPnj: 0, sellHv: 0, keep: 0 };
  for (const a of agg.values()) {
    const it = itemRow.get(a.id);
    const p = prixDe(a.id, market, a.lie);
    const others = (holdings.get(a.id) || []).filter((h) => h.char !== key);
    const keep = staticReason(it, d.level || 1, d.class) || reasons.get(a.id) || null;
    let verdict = keep ? "garder" : p.verdict === "hv" ? "hv" : p.verdict === "pnj" ? "pnj" : "aucune valeur";
    let why = keep;
    if (!keep) {
      if (isConsumable(it)) why = "consommable de niveau trop bas : ";
      if (verdict === "hv") why = (why || "") + `${fmt(p.net)} net à l'HV contre ${fmt(p.vendorSell)} au PNJ${p.region?.soldPerDay != null ? `, ${Math.round(p.region.soldPerDay)} vente${Math.round(p.region.soldPerDay) > 1 ? "s" : ""}/jour` : ""}`;
      else if (verdict === "pnj") why = (why || "") + (p.bound ? "lié, invendable à l'HV" : !p.ah ? "pas de prix HV connu" : p.liquidity === "très faible" ? "se vend très rarement à l'HV" : "l'HV ne rapporte pas plus");
      else if (p.vendorSell > 0) why = (why || "") + "pas de prix HV connu : à vérifier avant de vendre au PNJ";
      else why = "pas de prix connu (ni PNJ ni HV) : peut servir ailleurs, à vérifier avant de s'en séparer";
    }
    const vendorTotal = p.vendorSell * a.count, ahTotal = (p.ah?.value || 0) * a.count;
    totals.vendor += vendorTotal; totals.ah += p.bound ? vendorTotal : Math.max(ahTotal, vendorTotal);
    if (verdict === "pnj") totals.sellPnj += vendorTotal;
    if (verdict === "hv") totals.sellHv += Math.round(p.net * a.count);
    if (verdict === "garder") totals.keep++;
    rows.push({ id: a.id, name: it?.name || p.name || `#${a.id}`, quality: it?.quality ?? p.quality ?? 1, count: a.count, places: a.places,
      others: others.map((o) => ({ char: o.char, where: o.where, count: o.count })), othersTotal: others.reduce((s, o) => s + o.count, 0),
      vendor: p.vendorSell, ah: p.ah, soldPerDay: p.region?.soldPerDay ?? null, saleRate: p.region?.saleRate ?? null, liquidity: p.liquidity,
      bound: p.bound, lie: a.lie, verdict, why, vendorTotal, ahTotal });
  }
  rows.sort((x, y) => Math.max(y.ahTotal, y.vendorTotal) - Math.max(x.ahTotal, x.vendorTotal));
  const ts = d.ts || {};
  return { key, where, rows, totals,
    space: { bags: slots(d.bags), bank: Object.keys(bankOf(d)).length ? slots(bankOf(d)) : null },
    recorded: { bags: ts.bags ? new Date(ts.bags * 1000).toISOString() : null, bank: ts.bank ? new Date(ts.bank * 1000).toISOString() : null, mail: ts.mail ? new Date(ts.mail * 1000).toISOString() : null } };
}

// pour l'infobulle de n'importe quel objet : prix et possessions sur le compte
export function itemMarket(id, charKey) {
  const key = resolveChar(charKey);
  const d = key ? jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) : null;
  const p = itemPrice(Number(id), { market: marketOf(d) });
  const held = accountHoldingsCached().get(Number(id)) || [];
  return { ...p, ...keepFor(Number(id), key, held), held };
}
// même conseil que la page Sacs & banque : un objet à garder n'est jamais « à vendre » ailleurs
let KEEP = null, keepAt = 0;
export function keepFor(id, key, held) {
  if (!key || !held.some((h) => h.char === key && h.where !== "équipé")) return {};
  if (KEEP?.key !== key || Date.now() - keepAt > 30000) {
    const d = jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {};
    KEEP = { key, level: d.level || 1, cls: d.class, reasons: keepReasons(d) }; keepAt = Date.now();
  }
  const it = dbs().G.prepare("SELECT id, class, subclass, req_level, sell_price FROM item WHERE id = ?").get(id);
  const keep = staticReason(it, KEEP.level, KEEP.cls) || KEEP.reasons.get(id);
  if (keep) return { verdict: "garder", keep };
  const miens = held.filter((h) => h.char === key && h.where !== "équipé"); // tous déjà liés : l'HV n'est pas possible
  return miens.every((h) => h.lies === h.count) ? { lie: true, verdict: it?.sell_price ? "pnj" : "aucune valeur" } : {};
}
let HOLD = null, holdAt = 0;
function accountHoldingsCached() {
  if (!HOLD || Date.now() - holdAt > 30000) { HOLD = accountHoldings(); holdAt = Date.now(); }
  return HOLD;
}
export function invalidateHoldings() { HOLD = KEEP = null; }

const fmt = (c) => { if (!c) return "0"; const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), b = c % 100; return [g && `${g} po`, s && `${s} pa`, !g && b && `${b} pc`].filter(Boolean).join(" ") || "0"; };

// tous les persos d'un coup d'œil : or, valeur des sacs et de la banque, place libre, fraîcheur
export function accountOverview() {
  const out = [];
  for (const c of dbs().P.prepare("SELECT key, name, class, level, faction, updated, data FROM character ORDER BY level DESC").all()) {
    const d = jparse(c.data) || {};
    const market = marketOf(d);
    let bags = 0, bank = 0, mail = 0;
    for (const it of contents(d)) {
      const p = prixDe(it.id, market, it.lie);
      const unit = p.bound ? p.vendorSell : Math.max(p.vendorSell, p.ah ? Math.round(p.ah.value * 0.95) : 0);
      if (it.where === "banque") bank += unit * it.count; else if (it.where === "courrier") mail += unit * it.count; else bags += unit * it.count;
    }
    out.push({ key: c.key, name: c.name, cls: c.class, level: c.level, money: d.money || 0, bags, bank, mail,
      space: { bags: slots(d.bags), bank: Object.keys(bankOf(d)).length ? slots(bankOf(d)) : null },
      updated: c.updated ? new Date(c.updated * 1000).toISOString() : null, bankSeen: d.ts?.bank ? new Date(d.ts.bank * 1000).toISOString() : null });
  }
  return { chars: out, total: out.reduce((s, c) => s + c.money + c.bags + c.bank + c.mail, 0), money: out.reduce((s, c) => s + c.money, 0) };
}
