// Cohérence entre les pages : même conseil et même prix partout, recherche par nom, équipement portable, lieux des quêtes. Persos inventés.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, loadChars, cleanup } from "./env.mjs";

process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow-coherence");
fs.mkdirSync(process.env.BIGITOOLS_WOW_DIR, { recursive: true });
const link = (id, n) => `|cffffffff|Hitem:${id}::::::::38:::::|h[${n}]|h|r`;
await loadChars("persos-2026-12-18.json", {
  "Testeur-Alpha": (d) => ({ ...d, class: "Chasseur", classFile: "HUNTER", level: 38, faction: "Horde", quests: [], reputations: [{ id: 729, name: "Clan Loup-de-Givre", reaction: 4, value: 100 }],
    skills: [{ id: 165, name: "Travail du cuir", rank: 169, max: 225 }, { id: 333, name: "Enchantement", rank: 90, max: 150 }],
    professions: { Couture: { rank: 200, max: 225, recipes: [{ id: 3914, name: "Pantalon en tisse-brun" }] } },
    xp: { max: 80800, cur: 100, rested: 145440 }, ts: { identity: Math.floor(Date.now() / 1000) },
    bags: { 0: { size: 16, items: [[4234, "Cuir lourd", 40], [3030, "Flèche rasoir", 200], [2772, "Minerai de fer", 3], [10620, "Minerai de thorium", 2], [11176, "Poussière de rêve", 5]].map(([id, n, count], i) => ({ slot: i + 1, id, count, link: link(id, n) })) } } }),
});
const [K, INV, MK, PF, BIS, MAP, POI, ACC] = await Promise.all(["knowledge", "inventory", "market", "professions", "bis", "maps", "pois", "account"].map((m) => import(`../src/${m}.js`)));
const KEY = "Testeur-Alpha";
const day = Math.floor((Date.now() - Date.UTC(2020, 0, 1)) / 86400e3);
{ const { P } = K.dbs();
  const cols = P.prepare("PRAGMA table_info(ah_price)").all().map((c) => c.name);
  const today = K.today?.() ?? day;
  for (const [id, low] of [[4234, 400], [3030, 5], [2772, 390], [10620, 1300], [11176, 2600], [159, 20]]) {
    const row = { ah: "PvP Horde", item_key: String(id), item_id: id, day: today - 1, low, high: low, available: 10 };
    const use = cols.filter((c) => c in row);
    P.prepare(`INSERT OR REPLACE INTO ah_price (${use.join(",")}) VALUES (${use.map(() => "?").join(",")})`).run(...use.map((c) => row[c]));
    P.prepare("INSERT OR REPLACE INTO ah_latest (ah, item_key, item_id, price, last_day) VALUES (?,?,?,?,?)").run("PvP Horde", String(id), id, low, today - 1);
  }
  P.prepare("INSERT OR REPLACE INTO ah_price (ah, item_key, item_id, day, low, high, available) VALUES (?,?,?,?,?,?,?)").run("PvE Horde", "4234", 4234, today - 20, 100, 100, 5); }
after(cleanup);

test("Un objet : même prix et même conseil dans Sacs, infobulle et fiche HV, sans panne", () => {
  const rows = INV.inventoryView(KEY, "bags").rows;
  assert.equal(rows.length, 5);
  for (const r of rows) for (const o of [INV.itemMarket(r.id, KEY), MK.itemCard(r.id, { key: KEY })]) {
    assert.equal(o.verdict, r.verdict, r.name);
    assert.equal(o.ah?.value, r.ah?.value, r.name);
  }
  for (const u of MK.itemCard(11176, { key: KEY }).usedIn) assert.ok(u.name, JSON.stringify(u));
});

test("Munitions du chasseur et composants d'un métier sans recettes relevées : à garder", () => {
  const v = new Map(INV.inventoryView(KEY, "bags").rows.map((r) => [r.id, r]));
  assert.equal(v.get(3030).verdict, "garder");
  assert.match(v.get(4234).why, /Travail du cuir/);
  assert.equal(v.get(10620).verdict, "hv", v.get(10620).why);
});

test("Recherche par nom : nom exact d'abord, marché le plus récent en premier", () => {
  assert.equal(K.search("Eau de source", "item", 5)[0].id, 159);
  assert.equal(K.priceLookup("Eau de source").item.id, 159);
  assert.equal(K.priceLookup("Cuir lourd").markets[0].ah, "PvP Horde");
});

test("Métier abandonné : absent de la fiche du perso", () => {
  assert.deepEqual(Object.keys(K.getCharacter(KEY, ["professions"]).professions), []);
});

test("Améliorations : rien au-dessus du niveau du perso, même quand le niveau requis manque", async () => {
  for (const u of (await BIS.upgradesForChar(KEY)).upgrades) assert.ok(u.item.ilvl <= 50, `${u.item.name} (${u.item.ilvl})`);
});

test("Plan d'Enchantement : bâtonnet manquant compté, recette introuvable évitée", () => {
  const p = PF.skillPlan(KEY, "Enchantement", 150);
  assert.ok(p.shopping.some((x) => /^Bâtonnet runique/.test(x.name)), JSON.stringify(p.shopping.map((x) => x.name)));
  for (const s of p.steps) if (s.recipe?.source?.type === "objet") assert.ok(s.recipe.source.vendors.length || s.recipe.source.ah, s.recipe.name);
});

test("Le plus proche : maître de vol, maître de classe, maître d'armes", () => {
  const f = (q) => POI.findNearest(KEY, q);
  assert.equal(f("maître de vol").categorie, "Maîtres de vol");
  assert.ok(f("maître de vol").resultats.every((r) => !/voleur/i.test(r.sous_titre || "")));
  assert.match(f("maître de classe").resultats[0].sous_titre, /chasseur/i);
  assert.ok(f("maître d'armes").resultats.every((r) => /armes/i.test(r.sous_titre)));
});

test("Quête de donjon : la carte s'ouvre sur l'entrée, jamais sur rien", () => {
  for (const id of [1014, 4867, 4134]) assert.ok(MAP.questMap(id), String(id));
});

test("Repos : le relevé du jeu fait foi au-delà de 150 %", () => {
  assert.equal(ACC.accountDashboard().chars.find((c) => c.key === KEY).rested.pctOfLevel, 180);
});

test("Prix d'achat au PNJ : affiché seulement si un marchand vend l'objet", () => {
  assert.equal(MK.itemCard(2772, { key: KEY }).vendorBuy, 0);
  assert.equal(K.itemInfo(2772).buyFromVendor, undefined);
  assert.equal(MK.itemCard(159, { key: KEY }).vendorBuy, 25);
});

test("Fabrication : métier appris sans recettes relevées signalé", () => {
  const r = MK.crafts({ key: KEY, mode: "known" });
  assert.deepEqual([...r.unread].sort(), ["Enchantement", "Travail du cuir"]);
});

test("Accès : quête absente de la base, l'étape reste lisible", async () => {
  const [A, D] = await Promise.all([import("../src/acces.js"), import("../src/dungeons.js")]);
  const c = { st: { done: new Set(), log: new Map(), level: 60 }, own: new Map(), reps: new Map(), side: "H", level: 60 };
  const a = A.evalAccess({ id: "x", inst: "?", etapes: [{ q: 999999 }, { q: 4241 }] }, c);
  assert.match(a.etapes[0].texte, /999999/);
  assert.equal(D.statusOf({ id: 1 }, c.st), "à prendre");
});

test("Donjons : liste livrée identique à celle de l'addon, disponible sans lui", async () => {
  const D = await import("../src/dungeons.js");
  assert.ok(D.dungeonList().length >= 39);
  assert.ok(D.findDungeon("Gnomeregan").entrances.length);
});
