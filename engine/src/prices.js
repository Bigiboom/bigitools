// Prix d'un objet, toutes sources réunies :
//  - TSM (appli de bureau) : Interface\AddOns\TradeSkillMaster_AppHelper\AppData.lua, mis à jour toutes les heures sans
//    passer à l'HV. Par serveur (« PvP-Horde » : prix minimum, nombre d'enchères, valeur de marché récente, historique)
//    et pour la région (« Forever-EU » : valeur de marché, prix de vente réel, ventes par jour, taux de vente).
//  - Auctionator : scans du joueur (tables ah_price, ah_latest).
//  - prix marchand (base du jeu).
// Valeurs en cuivre. Encodage TSM : base 32 (0-9 puis A-V) ; regionSoldPerDay et regionSalePercent en millièmes.
import fs from "node:fs";
import path from "node:path";
import { WOW_DIR } from "./paths.js";
import { dbs, today, dayToDate } from "./knowledge.js";

let TSM = null, tsmMtime = 0;
// L'application TSM n'écrit que dans les clients qu'elle connaît. Pour un autre client Forever (test, PTR), ses prix sont lus à côté.
const TSM_REL = ["Interface", "AddOns", "TradeSkillMaster_AppHelper", "AppData.lua"];
let fichier = null, cherche = 0;
function tsmFile() {
  if (fichier && Date.now() - cherche < 60000) return fichier;
  const plein = (f) => { try { const s = fs.statSync(f); return s.size > 200 ? s.mtimeMs : 0; } catch { return 0; } };
  const ici = path.join(WOW_DIR, ...TSM_REL); let choix = ici;
  if (!plein(ici)) {
    let l = [];
    try { l = fs.readdirSync(path.dirname(WOW_DIR)).filter((n) => /^_forever/i.test(n)).map((n) => path.join(path.dirname(WOW_DIR), n, ...TSM_REL)).filter(plein).sort((a, b) => plein(b) - plein(a)); } catch { /* dossier illisible */ }
    choix = l[0] || ici;
  }
  if (choix !== fichier) TSM = null;
  fichier = choix; cherche = Date.now();
  return fichier;
}

function loadTSM() {
  const TSM_FILE = tsmFile();
  let st;
  try { st = fs.statSync(TSM_FILE); } catch { TSM = null; return null; }
  if (TSM && st.mtimeMs === tsmMtime) return TSM;
  let src;
  try { src = fs.readFileSync(TSM_FILE, "utf8"); } catch { return TSM; } // fichier en cours d'écriture par l'appli TSM : on garde la version précédente
  const out = { file: TSM_FILE, mtime: st.mtimeMs, realms: {}, region: null };
  const re = /LoadData\("([^"]+)","([^"]+)",\[\[return (.*?)\]\]\)/gs;
  let m;
  while ((m = re.exec(src))) {
    const [, kind, scope, body] = m;
    const at = Number(/downloadTime=(\d+)/.exec(body)?.[1]) || null;
    let fields;
    try { fields = JSON.parse("[" + (/fields=\{([^}]*)\}/.exec(body)?.[1] || "") + "]"); } catch { continue; }
    if (!fields.length) continue;
    const rows = new Map();
    const data = body.slice(body.indexOf("data="));
    for (const r of data.matchAll(/\{([^{}]+)\}/g)) {
      const p = r[1].split(",");
      // « i:12345 » ou « 12345 » : objets simples ; les variantes (suffixes « i:123:456 ») sont ignorées
      const key = p[0].replace(/^i:/, "");
      if (!/^\d+$/.test(key)) continue;
      const o = {};
      fields.slice(1).forEach((f, k) => { const v = parseInt(p[k + 1], 32); if (Number.isFinite(v)) o[f] = v; });
      rows.set(Number(key), o);
    }
    if (!rows.size) continue;
    const isRegion = /^AUCTIONDB_REGION/.test(kind);
    if (!isRegion && !/^AUCTIONDB_NON_COMMODITY/.test(kind)) continue;
    const bucket = isRegion ? (out.region ||= { scope, at: 0, sets: {} }) : (out.realms[scope] ||= { scope, at: 0, sets: {} });
    bucket.sets[kind] = { at, rows };
    if (kind === "AUCTIONDB_NON_COMMODITY_DATA" || kind === "AUCTIONDB_REGION_STAT") bucket.at = Math.max(bucket.at, at || 0);
  }
  // fichier lu pendant que l'appli TSM l'écrit : les prix précédents restent, il sera relu
  if (TSM && (!Object.keys(out.realms).length || (TSM.region && !out.region))) { tsmMtime = st.mtimeMs; return TSM; }
  TSM = out; tsmMtime = st.mtimeMs;
  return TSM;
}

// marché TSM pour un nom de marché Auctionator (« PvP Horde ») ou une faction (« Horde »)
// identifiants de tous les objets qui ont un prix connu sur ce marché (TSM serveur et région, Auctionator)
export function pricedItemIds(market) {
  const ids = new Set();
  const t = loadTSM();
  const rn = t && tsmRealm(market);
  if (rn && t.realms[rn]) for (const set of Object.values(t.realms[rn].sets || {})) for (const id of set.rows?.keys?.() || []) ids.add(Number(id));
  if (t?.region) for (const set of Object.values(t.region.sets || {})) for (const id of set.rows?.keys?.() || []) ids.add(Number(id));
  const { P } = dbs();
  for (const r of (market ? P.prepare("SELECT DISTINCT item_id FROM ah_latest WHERE ah = ?").all(market) : P.prepare("SELECT DISTINCT item_id FROM ah_latest").all())) ids.add(r.item_id);
  return ids;
}

export function tsmRealm(hint) {
  const t = loadTSM();
  if (!t) return null;
  const names = Object.keys(t.realms);
  const h = String(hint || "").replace(/\s+/g, "-").toLowerCase();
  if (!h) return names[0] || null;
  // jamais les prix de l'autre faction ni, si le marché est nommé en entier, ceux d'un autre serveur
  return names.find((n) => n.toLowerCase() === h) || (h.includes("-") ? null : names.find((n) => n.toLowerCase().endsWith(h))) || null;
}
// Marché d'un personnage (« PvP Horde ») : son type de serveur et sa faction, parmi les marchés connus sur ce poste (Auctionator, TSM).
// perso : ses données (faction ; regles et serveur, relevés par l'addon ; realm), ou une faction seule. Sans type connu : le marché PvP.
let AHS = null, ahsAt = 0;
const REGLES = /^(pvp|pve|rp|rppvp|rppve|hc)$/;
export function marketOf(perso) {
  const d = typeof perso === "string" ? { faction: perso } : perso || {}, { faction } = d;
  if (!faction) return undefined;
  if (!AHS || Date.now() - ahsAt > 60000) {
    AHS = dbs().P.prepare("SELECT ah FROM ah_latest GROUP BY ah ORDER BY max(last_day) DESC").all().map((r) => r.ah);
    ahsAt = Date.now();
  }
  const known = [...AHS, ...Object.keys(loadTSM()?.realms || {}).map((n) => n.replace(/-/g, " "))].filter((n) => n.toLowerCase().endsWith(faction.toLowerCase()));
  const plat = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\d]+/gu, ""), f = plat(faction), type = (s) => { const x = plat(s); return x.endsWith(f) ? x.slice(0, -f.length) : x; };
  for (const s of [d.regles, d.serveur, d.realm]) {
    const t = type(s); if (!t) continue;
    const sien = known.find((n) => type(n) === t); if (sien) return sien;
    if (REGLES.test(t)) return `${String(s).replace(new RegExp(`[\\s-]*${faction}$`, "i"), "")} ${faction}`; // aucun prix relevé sur ce serveur : jamais ceux d'un autre
  }
  return known.includes(`PvP ${faction}`) ? `PvP ${faction}` : known[0] || `PvP ${faction}`;
}

export function tsmStatus() {
  const t = loadTSM();
  if (!t) return { installed: false };
  return { installed: true, realms: Object.values(t.realms).map((r) => ({ name: r.scope, at: r.at ? new Date(r.at * 1000).toISOString() : null, items: r.sets.AUCTIONDB_NON_COMMODITY_DATA?.rows.size || 0 })),
    region: t.region && { name: t.region.scope, at: t.region.at ? new Date(t.region.at * 1000).toISOString() : null, items: t.region.sets.AUCTIONDB_REGION_STAT?.rows.size || 0 } };
}

const iso = (s) => (s ? new Date(s * 1000).toISOString() : null);

// Tous les prix connus d'un objet. market : nom de marché Auctionator (« PvP Horde ») ; sans : le plus récent.
let ST = null, stG = null;
function stmts() {
  const { G, P } = dbs();
  if (ST && stG === G) return ST;
  stG = G;
  ST = { item: G.prepare("SELECT id, name, quality, sell_price, buy_price, bonding, class FROM item WHERE id = ?"),
    ahM: P.prepare("SELECT ah, item_key, price, last_day FROM ah_latest WHERE item_id = ? AND ah = ? ORDER BY last_day DESC"),
    ah: P.prepare("SELECT ah, item_key, price, last_day FROM ah_latest WHERE item_id = ? ORDER BY last_day DESC") };
  return ST;
}
export function itemPrice(id, { market } = {}) {
  const S = stmts();
  const it = S.item.get(id);
  const t = loadTSM();
  const out = { id, name: it?.name || null, quality: it?.quality ?? null, vendorSell: it?.sell_price || 0, vendorBuy: it?.buy_price || 0,
    bound: it?.bonding === 1 || it?.bonding === 4, tsm: null, region: null, auctionator: null };
  if (t) {
    const rn = tsmRealm(market);
    const R = rn && t.realms[rn];
    if (R) {
      const d = R.sets.AUCTIONDB_NON_COMMODITY_DATA?.rows.get(id), s = R.sets.AUCTIONDB_NON_COMMODITY_SCAN_STAT?.rows.get(id), h = R.sets.AUCTIONDB_NON_COMMODITY_HISTORICAL?.rows.get(id);
      if (d || s || h) out.tsm = { realm: rn, min: d?.minBuyout ?? null, auctions: d?.numAuctions ?? 0, recent: d?.marketValueRecent ?? null,
        market: s?.marketValue ?? null, historical: h?.historical ?? null, at: iso(R.sets.AUCTIONDB_NON_COMMODITY_DATA?.at || R.at) };
    }
    const g = t.region;
    if (g) {
      const st = g.sets.AUCTIONDB_REGION_STAT?.rows.get(id), sa = g.sets.AUCTIONDB_REGION_SALE?.rows.get(id), hi = g.sets.AUCTIONDB_REGION_HISTORICAL?.rows.get(id);
      if (st || sa || hi) out.region = { name: g.scope, market: st?.regionMarketValue ?? null, historical: hi?.regionHistorical ?? null,
        sale: sa?.regionSale ?? null, soldPerDay: sa?.regionSoldPerDay != null ? sa.regionSoldPerDay / 1000 : null,
        saleRate: sa?.regionSalePercent != null ? sa.regionSalePercent / 1000 : null, at: iso(g.at) };
    }
  }
  // Auctionator : une ligne par variante (suffixe aléatoire « de l'aigle »…). On prend l'objet de base s'il a un prix ce jour-là,
  // sinon la médiane des variantes du dernier jour (jamais une variante au hasard).
  const a = (() => {
    const all = market ? S.ahM.all(id, market) : S.ah.all(id);
    if (!all.length) return null;
    const day = all[0].last_day, same = all.filter((r) => r.last_day === day && (!market || r.ah === all[0].ah));
    const base = same.find((r) => r.item_key === String(id));
    if (base) return base;
    const p = same.map((r) => r.price).sort((x, y) => x - y);
    return { ...same[0], price: p[Math.floor((p.length - 1) / 2)] };
  })();
  if (a) out.auctionator = { ah: a.ah, price: a.price, date: dayToDate(a.last_day), ageDays: today() - a.last_day };
  // valeur retenue : TSM d'abord (mis à jour toutes les heures par l'appli TSM, sans passer à l'HV), Auctionator en dernier recours
  // une ou deux enchères très au-dessus de la région : prix isolé, pas une valeur
  const alone = out.tsm && out.tsm.auctions <= 2 && out.region?.market > 0 && Math.max(out.tsm.recent || 0, out.tsm.market || 0, out.tsm.min || 0) > out.region.market * 5;
  const pick = [
    [alone ? out.region.market : null, "TSM région", out.region?.at],
    [out.tsm?.recent, "TSM serveur", out.tsm?.at],
    [out.tsm?.market, "TSM serveur (moyenne)", out.tsm?.at],
    [out.region?.market, "TSM région", out.region?.at],
    [out.auctionator && out.auctionator.ageDays <= 7 ? out.auctionator.price : null, "Auctionator", out.auctionator?.date],
    [out.auctionator?.price, "Auctionator (ancien)", out.auctionator?.date],
  ].find(([v]) => v > 0);
  out.ah = pick ? { value: pick[0], source: pick[1], at: pick[2] } : null;
  // liquidité : ventes par jour sur la région (TSM), et taux de vente (part des enchères qui se vendent)
  out.liquidity = out.region?.soldPerDay == null ? "inconnue" : out.region.soldPerDay >= 50 ? "forte" : out.region.soldPerDay >= 5 ? "moyenne" : out.region.soldPerDay >= 0.5 ? "faible" : "très faible";
  // meilleure façon de s'en défaire : PNJ si l'HV ne rapporte pas nettement plus (commission de 5 %, risque d'invendu)
  // ce que le joueur touche vraiment : le joueur se met sous la moins chère en vente (TSM) si elle existe, commission de 5 % déduite
  out.listAt = !alone && out.tsm?.min && out.tsm.auctions > 0 ? out.tsm.min : out.ah?.value || null;
  const net = out.listAt ? Math.round(out.listAt * 0.95) : 0;
  // sans prix HV : PNJ pour les objets blancs ou gris ; à partir des verts, valeur inconnue (on ne conseille pas de brader)
  out.verdict = out.bound ? (out.vendorSell ? "pnj" : "aucune valeur")
    : !out.ah ? (out.vendorSell && (out.quality ?? 1) < 2 ? "pnj" : "aucune valeur")
    : net > out.vendorSell * 1.3 && net - out.vendorSell >= 20 && out.liquidity !== "très faible" ? "hv" : out.vendorSell ? "pnj" : "hv";
  out.net = net;
  out.isole = !!alone;
  return out;
}

export function itemPrices(ids, opts) {
  const out = {};
  for (const id of [...new Set(ids)].filter(Number.isFinite)) out[id] = itemPrice(id, opts);
  return out;
}
