// Assistant de métiers : le chemin le moins cher pour monter un métier, d'après les recettes du client Forever
// (SkillLineAbility, SpellReagents, SpellEffect de wago.tools), les prix des marchands et l'historique de l'HV.
//
// Couleurs d'une recette (vérifié sur Rouleau d'étoffe en lin 1/25/37/50 et Potion de soins mineure 1/55/75/95) :
//   orange dès MinSkillLineRank, jaune dès TrivialSkillLineRankLow, gris à TrivialSkillLineRankHigh, vert au milieu.
// Chance de gagner un point (règle de Classic) : 100 % en orange, puis (gris − niveau) / (gris − jaune).
import fs from "node:fs";
import path from "node:path";
import { RAW_DIR } from "./paths.js";
import { dbs, money, today } from "./knowledge.js";
import { itemPrice, marketOf } from "./prices.js";
import { accountHoldings } from "./inventory.js";

const WAGO = path.join(RAW_DIR, "wago");
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

function readCSV(file) {
  const s = fs.readFileSync(file, "utf8");
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const head = rows.shift();
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

// Métiers : nom français (comme dans les compétences du perso) -> SkillLine du client
const PROFS = { Alchimie: 171, Forge: 164, Enchantement: 333, "Ingénierie": 202, "Travail du cuir": 165, Couture: 197, Cuisine: 185, Secourisme: 129, Minage: 186 };

let DATA = null;
function data() {
  if (DATA) return DATA;
  const lines = new Set(Object.values(PROFS));
  const recipes = new Map(); // spell -> recette
  for (const r of readCSV(path.join(WAGO, "SkillLineAbility.csv"))) {
    const line = Number(r.SkillLine);
    if (!lines.has(line)) continue;
    const spell = Number(r.Spell), min = Number(r.MinSkillLineRank), yellow = Number(r.TrivialSkillLineRankLow), grey = Number(r.TrivialSkillLineRankHigh);
    if (spell === 818) continue; // feu de camp : ne fait pas monter la Cuisine
    if (!grey || grey <= min) continue; // pas de montée possible avec elle (ex. sort de métier, rang)
    // Niveau requis pour apprendre : absent du client (MinSkillLineRank vaut 1 partout ; il est chez les maîtres).
    // Estimation : orange sur autant de points que l'écart jaune -> gris (Classic : Kit d'armure léger 1/30/60,
    // Cuir robuste 250/250/260 : la règle redonne ces seuils à quelques points près).
    const y = Math.max(min, yellow);
    const req = Math.max(min, y - (grey - y));
    recipes.set(spell, { spell, line, min: req, yellow: y, grey, green: Math.floor((y + grey) / 2),
      skillUps: Number(r.NumSkillUps) || 1, auto: Number(r.AcquireMethod) === 1 });
  }
  for (const r of readCSV(path.join(WAGO, "SpellReagents.csv"))) {
    const rec = recipes.get(Number(r.SpellID));
    if (!rec) continue;
    rec.reagents = [];
    for (let i = 0; i < 8; i++) {
      const id = Number(r[`Reagent_${i}`]), n = Number(r[`ReagentCount_${i}`]);
      if (id > 0 && n > 0) rec.reagents.push({ id, n });
    }
  }
  for (const r of readCSV(path.join(WAGO, "SpellEffect.csv"))) {
    if (r.Effect !== "24") continue; // créer un objet
    const rec = recipes.get(Number(r.SpellID));
    if (rec && !rec.creates) { rec.creates = Number(r.EffectItemType); rec.makes = Math.max(1, Math.round(Number(r.EffectBasePointsF) || 1)); }
  }
  // Recettes apprises par un objet (TriggerType 6 = « apprendre ») : sort -> objets-recettes
  const effSpell = new Map();
  for (const r of readCSV(path.join(WAGO, "ItemEffect.csv"))) if (r.TriggerType === "6" && recipes.has(Number(r.SpellID))) effSpell.set(r.ID, Number(r.SpellID));
  for (const r of readCSV(path.join(WAGO, "ItemXItemEffect.csv"))) {
    const sp = effSpell.get(r.ItemEffectID);
    if (sp) (recipes.get(sp).items ||= []).push(Number(r.ItemID));
  }
  DATA = { recipes: [...recipes.values()].filter((r) => r.reagents?.length) };
  return DATA;
}

export const profLine = (name) => PROFS[name] ?? null;
export function recipesData() { return data(); }

// outil exigé par une recette (SpellTotems du client : bâtonnets, marteau, clé plate…) : sort -> objets
let TOOLS = null;
function toolsOf(spell) {
  if (!TOOLS) {
    TOOLS = new Map();
    for (const [item, spells] of Object.entries(JSON.parse(fs.readFileSync(new URL("../data/outils-metiers.json", import.meta.url), "utf8")))) for (const s of spells) TOOLS.set(s, [...(TOOLS.get(s) || []), Number(item)]);
  }
  return TOOLS.get(spell) || [];
}
const RODS = [6218, 6339, 11130, 11145, 16207]; // un bâtonnet remplace tous les précédents

// ---------------------------------------------------------------- prix d'un composant
// Marchand si un PNJ le vend (prix fixe), sinon HV : médiane des plus bas prix sur 14 jours (HV le plus récent)
function priceOf(itemId, ah, cache) {
  if (cache.has(itemId)) return cache.get(itemId);
  const { G, P } = dbs();
  const it = G.prepare("SELECT name, buy_price, data FROM item WHERE id = ?").get(itemId);
  const vendor = it && it.buy_price > 0 && (jparse(it.data)?.vendors || []).length ? it.buy_price : null;
  const lows = ah ? P.prepare("SELECT low FROM ah_price WHERE item_id = ? AND ah = ? AND day >= ? AND low > 0").all(itemId, ah, today() - 14).map((r) => r.low).sort((a, b) => a - b) : [];
  const auction = lows.length ? lows[Math.floor(lows.length / 2)] : itemPrice(itemId, { market: ah || undefined }).ah?.value ?? null; // pas scanné : TSM
  const best = vendor != null && (auction == null || vendor <= auction) ? { copper: vendor, from: "marchand" } : auction != null ? { copper: auction, from: "HV" } : { copper: null, from: "aucun prix" };
  const out = { id: itemId, name: it?.name || `#${itemId}`, ...best };
  cache.set(itemId, out);
  return out;
}

// ---------------------------------------------------------------- plan de montée
// key : perso ; prof : nom du métier ; to : niveau visé (défaut : le maximum actuel de la compétence)
export function skillPlan(key, prof, to) {
  const { G, P } = dbs();
  const line = PROFS[prof] ?? PROFS[Object.keys(PROFS).find((p) => p.toLowerCase() === String(prof).toLowerCase())];
  if (!line) return { error: `Métier inconnu : ${prof}. Métiers : ${Object.keys(PROFS).join(", ")}.` };
  const name = Object.keys(PROFS).find((p) => PROFS[p] === line);
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {};
  const skill = (d.skills || []).filter((s) => s.name === name).sort((a, b) => b.rank - a.rank)[0];
  if (!skill) return { error: `${key} n'a pas ${name}.` };
  const from = skill.rank, target = Math.min(Number(to) || skill.max, 300);
  if (from >= target) return { prof: name, from, to: target, steps: [], note: `Déjà ${from}/${skill.max} : apprendre le rang suivant chez le maître pour continuer.` };
  const rec = (d.professions || {})[name];
  const known = new Set((rec?.recipes || []).map((r) => r.id));
  // Couleur vue en jeu au moment de l'enregistrement (Enum.TradeskillRelativeDifficulty : 0 orange, 1 jaune, 2 vert, 3 gris)
  const seenColor = new Map((rec?.recipes || []).map((r) => [r.id, r.difficulty]));
  const knownListed = known.size > 0;
  const ah = marketOf(d) ?? P.prepare("SELECT ah FROM ah_price GROUP BY ah ORDER BY MAX(day) DESC LIMIT 1").get()?.ah ?? null;
  const side = d.faction === "Horde" ? "H" : d.faction === "Alliance" ? "A" : null;
  const cache = new Map();
  const recipes = data().recipes.filter((r) => r.line === line).map((r) => {
    const parts = r.reagents.map((x) => ({ ...priceOf(x.id, ah, cache), n: x.n }));
    const missing = parts.filter((p) => p.copper == null);
    const cost = parts.reduce((s, p) => s + (p.copper ?? 0) * p.n, 0);
    const spellName = G.prepare("SELECT name FROM spell WHERE id = ?").get(r.spell)?.name;
    const made = r.creates ? G.prepare("SELECT name FROM item WHERE id = ?").get(r.creates)?.name : null;
    // Connue et pas grise au niveau enregistré : réalisable dès ce niveau (ça corrige l'estimation du seuil)
    const c = seenColor.get(r.spell);
    const min = c != null && c < 3 && rec?.rank ? Math.min(r.min, rec.rank) : r.min;
    return { ...r, min, parts, cost, missing: missing.length, name: made || spellName || `Recette ${r.spell}`, known: known.has(r.spell) };
  });

  // Point par point : la recette qui coûte le moins par point gagné (inconnue : +25 %, à apprendre d'abord)
  const steps = [];
  for (let lv = from; lv < target; lv++) {
    let best = null;
    for (const r of recipes) {
      if (r.min > lv || lv >= r.grey) continue;
      const chance = lv < r.yellow ? 1 : (r.grey - lv) / (r.grey - r.yellow);
      if (chance <= 0.05) continue;
      const crafts = 1 / chance / r.skillUps;
      // Recette à obtenir par objet : un peu plus chère (vendue), nettement (source inconnue : quête, butin rare)
      if (!r.known && r.items?.length && !r.src) r.src = recipeSource(r, side, ah);
      const hard = r.known ? 1 : r.src?.type === "objet" ? (r.src.vendors.length ? 1.15 : r.src.ah ? 1.3 : 8) : 1; // introuvable chez un marchand ou à l'HV : dernier recours
      // patron à payer : réparti sur les points qu'il peut encore donner, une seule fois
      const learn = r.known || r.bought ? 0 : (r.src?.buy || 0) / Math.max(1, Math.min(20, target - lv, r.grey - lv)); // 20 : une recette sert rarement plus longtemps
      const score = learn + (r.missing ? r.cost * 4 + 1e6 : r.cost) * crafts * (knownListed && !r.known ? 1.25 : 1) * hard;
      if (!best || score < best.score) best = { r, crafts, score };
    }
    if (!best) { steps.push({ from: lv, to: target, none: true }); break; }
    if (best.r.src?.buy) best.r.bought = true;
    const last = steps[steps.length - 1];
    if (last && !last.none && last.r === best.r) { last.to = lv + 1; last.crafts += best.crafts; }
    else steps.push({ from: lv, to: lv + 1, r: best.r, crafts: best.crafts });
  }

  // Liste de courses et coût total
  const shop = new Map();
  let total = 0;
  const out = steps.map((s) => {
    if (s.none) return { from: s.from, to: s.to, recipe: null, note: "Aucune recette connue du jeu ne fait monter ici : voir le maître ou une recette à acheter." };
    const crafts = Math.ceil(s.crafts);
    for (const p of s.r.parts) {
      const e = shop.get(p.id) || { ...p, n: 0 };
      e.n += p.n * crafts;
      shop.set(p.id, e);
    }
    total += s.r.cost * crafts;
    return { from: s.from, to: s.to, crafts, recipe: { spell: s.r.spell, name: s.r.name, item: s.r.creates || null, known: knownListed ? s.r.known : null,
      colors: [s.r.min, s.r.yellow, s.r.green, s.r.grey], source: s.r.known ? null : (s.r.src || recipeSource(s.r, side, ah)) }, costEach: money(s.r.cost), missingPrices: s.r.missing };
  });
  const patterns = [...new Set(steps.filter((s) => !s.none && !s.r.known && s.r.src?.buy).map((s) => s.r))].map((r) => {
    total += r.src.buy;
    return { id: r.src.item.id, name: r.src.item.name, n: 1, unit: money(r.src.buy), total: money(r.src.buy), from: `recette, ${r.src.ah ? "HV" : "marchand"}` };
  });
  // outils manquants : ni dans les sacs, ni en banque, ni équipés
  const own = new Set([...accountHoldings()].filter(([, h]) => h.some((x) => x.char === key)).map(([id]) => id));
  const need = new Set(steps.flatMap((s) => (s.none ? [] : toolsOf(s.r.spell))));
  const tools = [...need].filter((id) => !own.has(id) && !(RODS.includes(id) && RODS.slice(RODS.indexOf(id)).some((x) => own.has(x)))).map((id) => {
    const p = priceOf(id, ah, cache), made = data().recipes.find((r) => r.creates === id);
    const parts = p.copper == null && made ? made.reagents.map((x) => ({ ...priceOf(x.id, ah, cache), n: x.n })) : null;
    const copper = p.copper ?? (parts?.every((x) => x.copper != null) ? parts.reduce((s, x) => s + x.copper * x.n, 0) : null);
    total += copper || 0;
    return { id, name: p.name, n: 1, unit: copper != null ? money(copper) : null, total: copper != null ? money(copper) : null, from: parts ? "outil à fabriquer" : `outil, ${p.from}`, tool: true };
  });
  const list = [...shop.values()].sort((a, b) => (b.copper ?? 0) * b.n - (a.copper ?? 0) * a.n)
    .map((p) => ({ id: p.id, name: p.name, n: p.n, unit: p.copper != null ? money(p.copper) : null, total: p.copper != null ? money(p.copper * p.n) : null, from: p.from })).concat(patterns, tools);
  return {
    prof: name, from, to: target, max: skill.max, ah, knownListed,
    totalCost: money(total), totalCopper: total, steps: out, shopping: list,
    notes: [
      knownListed ? null : `Recettes connues pas encore enregistrées : ouvrir la fenêtre ${name} en jeu puis /reload (le plan les suppose toutes apprenables).`,
      list.some((p) => p.unit == null) ? "Certains composants n'ont aucun prix (ni marchand ni HV récent) : leur coût n'est pas compté." : null,
      "Coût estimé : prix marchand si un PNJ vend le composant, sinon médiane HV des 14 derniers jours, ou prix TSM. Les points en jaune/vert peuvent demander plus d'essais.",
    ].filter(Boolean),
  };
}

// D'où vient une recette : objet-recette (vendu par tel PNJ, ou butin) sinon maître de métier
function recipeSource(r, side, marche) {
  if (!r.items?.length) return { type: "maître", text: r.auto ? "apprise avec le métier" : "maître de métier" };
  const { G } = dbs();
  const it = G.prepare("SELECT id, name, buy_price, data FROM item WHERE id = ?").get(r.items[0]);
  const d = jparse(it?.data) || {};
  const vendors = (d.vendors || []).map((id) => G.prepare("SELECT id, name, friendly, data FROM npc WHERE id = ?").get(id)).filter(Boolean)
    .filter((n) => !side || !n.friendly || n.friendly.includes(side))
    .slice(0, 3).map((n) => {
      const sp = jparse(n.data)?.spawns || {};
      const z = Object.keys(sp)[0], p = z && sp[z]?.[0];
      return { id: n.id, name: n.name, zone: z ? G.prepare("SELECT name FROM area WHERE id = ?").get(Number(z))?.name : null, coords: p ? `${p[0]}, ${p[1]}` : null };
    });
  const drops = (d.npcDrops || []).length + (d.objectDrops || []).length;
  const ah = vendors.length ? null : itemPrice(r.items[0], { market: marche || undefined }).ah?.value || null;
  return { type: "objet", ah, buy: vendors.length ? it?.buy_price || 0 : ah || 0, item: { id: it?.id ?? r.items[0], name: it?.name || `#${r.items[0]}` },
    vendors, price: vendors.length && it?.buy_price ? money(it.buy_price) : null, drops,
    text: vendors.length ? `recette vendue par ${vendors.map((v) => `${v.name}${v.zone ? ` (${v.zone}${v.coords ? ` ${v.coords}` : ""})` : ""}`).join(", ")}`
      : ah ? `recette vue à l'HV (${money(ah)})` : drops ? `recette en butin (${drops} sources)` : "recette à obtenir (quête ou autre : voir Wowhead)" };
}

export function professionsOf(key) {
  const d = jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {};
  const seen = new Map();
  for (const s of d.skills || []) if (PROFS[s.name] && (!seen.has(s.name) || seen.get(s.name).rank < s.rank)) seen.set(s.name, { name: s.name, rank: s.rank, max: s.max });
  return [...seen.values()];
}
