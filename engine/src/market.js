// Hôtel des ventes : de quoi gagner de l'or, à partir des prix TSM (serveur et région), des relevés en jeu et des recettes.
//  - deals   : objets en vente nettement sous leur valeur habituelle, ET qui se revendent (ventes par jour), faux bons plans signalés ;
//  - vendor  : objets en vente moins cher que ce que le PNJ en donne (gain garanti) ;
//  - crafts  : rentabilité des recettes connues par le perso ;
//  - learn   : recettes des métiers du perso qu'il ne connaît pas encore, classées par marge ;
//  - item    : fiche complète d'un objet.
import { dbs, resolveChar, priceSummary, currentProfessions } from "./knowledge.js";
import { itemPrice, marketOf, tsmRealm, tsmStatus } from "./prices.js";
import { recipesData } from "./professions.js";
import { accountHoldings, inventoryView, keepFor } from "./inventory.js";
import fs from "node:fs";
import path from "node:path";
import { WOW_DIR } from "./paths.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const PROFS = { Alchimie: 171, Forge: 164, Enchantement: 333, "Ingénierie": 202, "Travail du cuir": 165, Couture: 197, Cuisine: 185, Secourisme: 129, Minage: 186 };

function charOf(key) {
  const k = resolveChar(key);
  const d = k ? jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(k)?.data) || {} : {};
  return { key: k, d, market: marketOf(d) };
}

// toutes les lignes TSM du serveur du perso (id -> données) ; la fraîcheur va avec
function realmRows(market) {
  const st = tsmStatus();
  if (!st.installed) return null;
  return { status: st, realm: tsmRealm(market) };
}

// ---------------------------------------------------------------- bonnes affaires et revente PNJ
export function opportunities({ key, kind = "deals", limit = 60, minProfit = 10000 } = {}) {
  const { market } = charOf(key);
  const R = realmRows(market);
  if (!R) return { error: "Prix TSM absents : cette page compare les enchères en cours à leur valeur habituelle, ce que seule l'application TradeSkillMaster fournit. Installation : Réglages, « Vérifier l'installation »." };
  const at = R.status.realms.find((x) => x.name === R.realm)?.at || null, ck = `${kind}|${market}|${minProfit}|${at}`;
  const view = (rows) => ({ kind, realm: R.realm, at, count: rows.length, rows: rows.slice(0, limit) });
  if (OPP.has(ck) && Date.now() - OPP.get(ck).t < 5 * 60e3) return view(OPP.get(ck).rows); // tous les objets du jeu : gardé tant que TSM n'a pas bougé
  const { G } = dbs();
  // les objets que TSM connaît sur le serveur
  const ids = G.prepare("SELECT id FROM item WHERE bonding IS NULL OR bonding NOT IN (1, 4)").all().map((r) => r.id);
  const out = [];
  for (const id of ids) {
    const p = itemPrice(id, { market });
    const t = p.tsm;
    if (!t?.min || !t.auctions) continue;
    if (kind === "vendor") {
      const gain = p.vendorSell - t.min;
      if (gain < Math.max(50, minProfit / 20)) continue;
      // un écart énorme sur un objet très présent à l'HV est suspect : les autres joueurs l'auraient déjà raflé
      const risk = t.auctions >= 20 && p.vendorSell > 2 * t.min ? ["trop beau : vendre 1 exemplaire au PNJ pour vérifier le prix avant d'en acheter plus"] : [];
      out.push(row(p, { buy: t.min, value: p.vendorSell, gain, why: "moins cher à l'HV que ce que le PNJ en donne", risk }));
      continue;
    }
    // valeur de référence prudente : la plus basse des valeurs « normales » connues
    const refs = [t.market, t.historical, p.region?.sale || p.region?.market].filter((v) => v > 0);
    if (refs.length < 2) continue;
    const ref = Math.min(...refs);
    const gain = Math.round(ref * 0.95) - t.min;
    if (gain < minProfit || t.min > ref * 0.75) continue;
    const perDay = p.region?.soldPerDay ?? 0;
    if (perDay < 1) continue;
    const risk = [];
    if (t.auctions <= 2) risk.push("très peu d'exemplaires en vente : le prix bas peut être une erreur isolée");
    if (p.region?.market && t.market > p.region.market * 2) risk.push("le serveur est bien plus cher que la région : prix local peut-être gonflé");
    if ((p.region?.saleRate ?? 1) < 0.1) risk.push("moins de 10 % des enchères se vendent");
    if (perDay < 5) risk.push("se vend peu (moins de 5 par jour sur la région)");
    out.push(row(p, { buy: t.min, value: Math.round(ref * 0.95), gain, why: `en vente à ${pct(t.min, ref)} de sa valeur habituelle`, risk, perDay }));
  }
  // classement : gain pondéré par la facilité de revente
  const score = (r) => r.gain * Math.min(1, Math.log10(1 + (kind === "vendor" ? 100 : r.perDay ?? 0)) / 2) * (r.risk.length ? 0.5 : 1);
  out.sort((a, b) => score(b) - score(a));
  if (OPP.size > 8) OPP.clear();
  OPP.set(ck, { t: Date.now(), rows: out });
  return view(out);
}
const OPP = new Map();
const pct = (a, b) => `${Math.round((a / b) * 100)} %`;
function row(p, extra) {
  return { id: p.id, name: p.name, quality: p.quality, auctions: p.tsm?.auctions ?? 0, perDay: p.region?.soldPerDay ?? null,
    saleRate: p.region?.saleRate ?? null, ...extra };
}

// ---------------------------------------------------------------- métiers : recettes connues ou à apprendre
// une enchère absurde et seule ne fait pas le prix : la valeur corrigée par itemPrice la remplace
const venteHV = (p) => (p.isole ? p.ah?.value : p.tsm?.recent || p.tsm?.market || p.ah?.value) || null;
export function reagentCost(id, market, cache) {
  if (cache.has(id)) return cache.get(id);
  const { G } = dbs();
  const it = G.prepare("SELECT name, buy_price, data FROM item WHERE id = ?").get(id);
  const vendor = it && it.buy_price > 0 && (jparse(it.data)?.vendors || []).length ? it.buy_price : null;
  const p = itemPrice(id, { market });
  const ah = venteHV(p);
  const best = vendor != null && (ah == null || vendor <= ah) ? { cost: vendor, from: "PNJ" } : ah != null ? { cost: ah, from: "HV" } : { cost: null, from: "aucun prix" };
  const out = { id, name: it?.name || `#${id}`, ...best };
  cache.set(id, out);
  return out;
}

export function crafts({ key, mode = "known", limit = 80 } = {}) {
  const { key: k, d, market } = charOf(key);
  if (!k) return { error: "Personnage introuvable." };
  const profs = Object.entries(currentProfessions(d));
  // métiers appris dont l'addon n'a pas encore lu la liste de recettes (fenêtre jamais ouverte)
  const unread = [...new Set((d.skills || []).map((s) => s.name))].filter((n) => PROFS[n] && !currentProfessions(d)[n]?.recipes?.length);
  const known = new Set(profs.flatMap(([, p]) => (p.recipes || []).map((r) => r.id)));
  const lines = new Set(profs.map(([n]) => PROFS[n]).filter(Boolean));
  const rankOf = Object.fromEntries(profs.map(([n, p]) => [PROFS[n], p.rank]));
  const holdings = accountHoldings();
  const mine = (id) => (holdings.get(id) || []).filter((h) => h.char === k && h.where !== "équipé").reduce((s, h) => s + h.count, 0);
  const cache = new Map();
  const { G } = dbs();
  const out = [];
  for (const r of recipesData().recipes) {
    if (!r.creates || !lines.has(r.line)) continue;
    const isKnown = known.has(r.spell);
    if (mode === "known" ? !isKnown : isKnown) continue;
    const prod = itemPrice(r.creates, { market });
    if (prod.bound) continue;
    const sale = venteHV(prod);
    if (!sale) continue;
    const parts = r.reagents.map((x) => ({ ...reagentCost(x.id, market, cache), n: x.n, have: mine(x.id) }));
    if (parts.some((x) => x.cost == null)) continue;
    const cost = parts.reduce((s, x) => s + x.cost * x.n, 0);
    const makes = r.makes || 1;
    const revenue = Math.round(sale * makes * 0.95);
    const margin = revenue - cost;
    // combien d'exemplaires possibles avec ce que le perso a déjà dans ses sacs et sa banque
    const fromStock = Math.min(...parts.map((x) => Math.floor(x.have / x.n)));
    const entry = { spell: r.spell, item: r.creates, name: prod.name, quality: prod.quality, makes, cost, revenue, margin, marginPct: cost ? Math.round((margin / cost) * 100) : null,
      perDay: prod.region?.soldPerDay ?? null, saleRate: prod.region?.saleRate ?? null, color: colorOf(r, rankOf[r.line]), fromStock,
      reagents: parts.map((x) => ({ id: x.id, name: x.name, n: x.n, cost: x.cost, from: x.from, have: x.have })), at: prod.tsm?.at || prod.ah?.at || null };
    if (mode === "learn") {
      entry.learnFrom = (r.items || []).map((id) => {
        const it = G.prepare("SELECT name, data FROM item WHERE id = ?").get(id);
        const dd = jparse(it?.data) || {};
        const p = itemPrice(id, { market });
        return { id, name: it?.name || `#${id}`, vendors: (dd.vendors || []).length, drops: (dd.npcDrops || dd.droppedBy || []).length, ah: p.tsm?.min || p.ah?.value || null };
      });
      if (!entry.learnFrom.length) entry.learnFrom = [{ name: "maître de métier", trainer: true }];
      entry.minSkill = r.min;
    }
    out.push(entry);
  }
  // recette hors de portée (rouge : compétence trop basse) : reléguée, sans être cachée
  const score = (e) => (e.margin <= 0 ? e.margin : e.margin * Math.min(1, Math.log10(1 + (e.perDay ?? 0)) / 2) * (e.color === "rouge" ? 0.25 : 1)); // à perte : du moins mauvais au pire, sans pondération
  out.sort((a, b) => score(b) - score(a));
  return { key: k, mode, unread, count: out.length, rows: out.slice(0, limit), professions: profs.map(([n, p]) => ({ name: n, rank: p.rank, max: p.max })) };
}
function colorOf(r, rank) {
  if (rank == null) return null;
  if (rank < r.min) return "rouge";
  if (rank < r.yellow) return "orange";
  if (rank < r.green) return "jaune";
  if (rank < r.grey) return "vert";
  return "gris";
}

// ---------------------------------------------------------------- fiche d'un objet
export function itemCard(id, { key } = {}) {
  const { key: k, market } = charOf(key);
  id = Number(id);
  const p = itemPrice(id, { market });
  const hist = (priceSummary(id, { days: 90, ah: market }) || [])[0] || null;
  const held = (accountHoldings().get(id) || []);
  const recs = recipesData().recipes;
  const madeBy = recs.filter((r) => r.creates === id).map((r) => ({ spell: r.spell, line: Object.keys(PROFS).find((n) => PROFS[n] === r.line), min: r.min }));
  const usedIn = recs.filter((r) => r.reagents.some((x) => x.id === id)).slice(0, 12).map((r) => ({ spell: r.spell, item: r.creates, name: dbs().G.prepare(`SELECT name FROM ${r.creates ? "item" : "spell"} WHERE id = ?`).get(r.creates || r.spell)?.name, // enchantement : aucun objet créé
     line: Object.keys(PROFS).find((n) => PROFS[n] === r.line) }));
  // le client donne un prix d'achat à tous les objets, même ceux qu'aucun marchand ne vend
  const sold = (jparse(dbs().G.prepare("SELECT data FROM item WHERE id = ?").get(id)?.data)?.vendors || []).length > 0;
  return { ...p, vendorBuy: sold ? p.vendorBuy : 0, vendorLot: jparse(dbs().G.prepare('SELECT sparse FROM item WHERE id = ?').get(id)?.sparse)?.lot || 1, ...keepFor(id, k, held), history: hist, held, madeBy, usedIn };
}

// ---------------------------------------------------------------- vendre mon stock : tous les persos
// Tout ce qui est conseillé « vendre à l'HV » dans les sacs et banques de tous les persos, regroupé par objet,
// avec un prix de mise en vente prudent : 1 pc sous l'enchère la moins chère si elle est proche de la valeur habituelle ;
// sinon (quelqu'un brade), la valeur habituelle, en conseillant d'attendre que les bradeurs soient partis.
export function stockToSell() {
  const rows = new Map(), keepIds = new Set();
  let pnj = 0, pnjCount = 0;
  for (const c of dbs().P.prepare("SELECT key FROM character").all()) {
    let v;
    try { v = inventoryView(c.key, "all"); } catch { continue; }
    const perso = jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(c.key)?.data);
    for (const r of v.rows) {
      if (r.verdict === "garder") { keepIds.add(r.id); continue; }
      if (r.verdict === "pnj") { pnj += r.vendorTotal; pnjCount += r.count; continue; }
      if (r.verdict !== "hv") continue;
      const ou = marketOf(perso), rang = `${r.id} ${ou}`; // un prix par hôtel des ventes
      const e = rows.get(rang) || { id: r.id, name: r.name, quality: r.quality, count: 0, where: [], ah: r.ah, perDay: r.soldPerDay, saleRate: r.saleRate, vendor: r.vendor, market: ou };
      e.count += r.count;
      e.where.push({ char: c.key, count: r.count, places: r.places });
      rows.set(rang, e);
    }
  }
  const out = [];
  for (const e of rows.values()) {
    if (keepIds.has(e.id)) continue; // un autre perso du compte en a besoin (quête, recette, accès)
    const p = itemPrice(e.id, { market: e.market });
    // prix isolé (une ou deux enchères très au-dessus de la région) : la moyenne du serveur ne vaut rien non plus
    const market = (p.isole ? p.ah?.value : p.tsm?.market || p.tsm?.recent || p.ah?.value) || 0;
    const plafond = Math.max(market, !p.isole && p.tsm?.auctions > 2 ? p.tsm.recent || 0 : 0) * 1.5; // cours du jour en hausse : suivi s'il repose sur plusieurs enchères
    const min = p.tsm?.min || null;
    let price, note;
    if (min && market && min > plafond) { price = Math.round(plafond / 1.5); note = "la moins chère est bien au-dessus : prix habituel"; }
    else if (min && market && min >= market * 0.8) { price = Math.max(1, min - 1); note = "1 pc sous la moins chère"; }
    else if (min && market) { price = market; note = `quelqu'un brade à ${Math.round((min / market) * 100)} % : vendre à la valeur, ou attendre`; }
    else { price = market || e.ah?.value || 0; note = "pas d'enchère en cours : prix habituel"; }
    if (price < e.vendor * 1.1) continue; // plus intéressant au PNJ au bout du compte
    out.push({ ...e, price, total: Math.round(price * e.count * 0.95), note, auctions: p.tsm?.auctions ?? null });
  }
  out.sort((a, b) => b.total - a.total);
  return { rows: out, total: out.reduce((s, r) => s + r.total, 0), pnj: { total: pnj, count: pnjCount } };
}
