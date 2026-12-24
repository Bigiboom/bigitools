// Défauts trouvés à la treizième relecture (carte, équipement conseillé, métiers, récolte) : chaque essai échoue sur le code d'avant. Personnages inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path";
import { TMP, cleanup } from "./env.mjs"; after(cleanup);
const W = process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow13"); fs.mkdirSync(W, { recursive: true });
const { openPlayerDB } = await import("../src/db.js"), { DatabaseSync } = await import("node:sqlite"), G = new DatabaseSync(path.join(TMP, "game.db"), { readOnly: true });
const [B, GA, GU, MP, PR] = await Promise.all(["bis", "gather", "guides", "maps", "professions"].map((m) => import(`../src/${m}.js`)));
const perso = (nom, o) => { const db = openPlayerDB(), key = `${nom}-Essai`; db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run(key, nom, "Essai", o.classFile, o.race, o.faction, o.level, Math.floor(Date.now() / 1000),
  JSON.stringify({ name: nom, realm: "Essai", class: o.classFile, raceFile: o.race, quests: [], skills: [], professions: {}, reputations: [], ts: { identity: 1 }, bags: {}, equipment: {}, ...o })); db.close(); return key; };
const deuxMains = (id) => G.prepare("SELECT inv_type t FROM item WHERE id = ?").get(id ?? 0)?.t === 17, lien = (id) => `|cff1eff00|Hitem:${id}::::::::60:::::|h[x]|h|r`;

test("équipement conseillé : jamais une main gauche avec une arme à deux mains", async () => {
  let vus = 0;
  for (const [spec, cls] of B.SPEC_LIST) for (const phase of ["preraid", "raid"]) {
    const key = perso("Bis", { classFile: cls, race: "Human", faction: "Alliance", level: 60 }), r = await B.bisForChar(key, { spec, phase }), de = (s) => r.slots.find((x) => x.slot === s);
    if (!deuxMains(de("mainhand").best?.id)) continue;
    vus++; assert.equal(de("offhand").best, null, `${spec} ${phase}`); assert.equal(de("offhand").state, "deux mains");
  }
  assert.ok(vus > 3);
});
test("équipement conseillé : objet en sac d'un niveau trop haut, le niveau est dit", async () => {
  const o = { classFile: "PRIEST", race: "Troll", faction: "Horde", level: 60 }, r = await B.bisForChar(perso("Haut", o), { spec: "priest-shadow" });
  const c = r.slots.filter((s) => !/hand/.test(s.slot)).map((s) => s.best).find((x) => x?.reqLevel > 30 && x.reqLevel < 60);
  const u = await B.upgradesForChar(perso("Bas", { ...o, level: c.reqLevel - 1, bags: { 0: { size: 16, items: { 1: { link: lien(c.id), count: 1 } } } } }), { spec: "priest-shadow" });
  assert.match(u.upgrades.find((x) => x.item.id === c.id).how, new RegExp(`à équiper au niveau ${c.reqLevel}$`));
});
test("plan de métier : une fonte qui rend deux barres en compte deux, et rien à 300", () => {
  const key = perso("Forge", { classFile: "WARRIOR", race: "Orc", faction: "Horde", level: 60, skills: [{ id: 164, name: "Forge", rank: 1, max: 75 }, { id: 186, name: "Minage", rank: 1, max: 75 }] });
  const f = GU.__plan.guide("ps-professions-mining-blacksmithing"), bronze = f.steps.flatMap((s) => s.actions).find((a) => a.t === "craft" && a.item === 2841);
  assert.equal(PR.recipesData().recipes.find((r) => r.spell === bronze.spell).makes, 2);
  assert.equal(GU.profPlan({ key, guide: f.id, target: 300 }).buy.find((l) => l.item === 2841), undefined);
  const max = perso("Maitre", { classFile: "WARRIOR", race: "Orc", faction: "Horde", level: 60, skills: [{ id: 185, name: "Cuisine", rank: 300, max: 300 }] }), q = GU.profPlan({ key: max, guide: "ps-professions-camping", target: 300 });
  assert.equal(q.target, 300); assert.deepEqual(q.buy, []); assert.deepEqual(q.recipes, []);
});
test("récolte : zones de départ de l'autre camp en dernier, danger signalé, zone trouvée sans accent", () => {
  const de = (faction, level, rank, metier = "Minage", o = {}) => GA.gatherPlan(perso("Recolte", { classFile: "WARRIOR", race: "Orc", faction, level, skills: [{ id: 1, name: metier, rank, max: 300 }] }), metier, o);
  for (const [f, chez] of [["Horde", [12, 1, 141, 40, 38, 148, 44, 10]], ["Alliance", [14, 215, 85, 130, 17]]]) { const z = de(f, 12, 20).zones; assert.equal(chez.includes(z[0].area), false, z[0].zone); assert.equal(z[0].dangereuse, false); }
  const haut = de("Horde", 12, 250).zones; assert.ok(haut.length && haut.every((z) => z.dangereuse && /^\d+-\d+$/.test(z.niveau)));
  assert.equal(de("Horde", 30, 120, "Herboristerie", { zone: "penombre" }).zones[0]?.area, 10);
});
test("quête sur la carte : la zone de la quête quand tout s'y fait", () => {
  assert.equal(G.prepare("SELECT area_id a FROM uimap_area WHERE uimap_id = ?").get(MP.questMap(92))?.a, 44);
});
test("guide : l'étape d'une quête au choix revient quand l'autre est abandonnée, et reste fermée quand elle est rendue", async () => {
  const id = "a--1-6-shadowglen", i = GU.__plan.guide(id).steps.findIndex((s) => s.actions.some((a) => a.t === "accept" && a.id === 96630)), autre = 96627, o = { classFile: "WARRIOR", race: "NightElf", faction: "Alliance", level: 10 };
  const etape = async (x) => { const key = perso("Choix", { ...o, ...x }); return (await GU.guideState({ key, guide: id, noRoute: true })).step; };
  const key = perso("Choix", o); GU.guideStart({ key, guide: id }); GU.guideGoto({ key, guide: id, step: i });
  assert.equal(await etape({}), i);
  assert.notEqual(await etape({ quests: [{ id: autre, title: "x", level: 6, objectives: [] }] }), i);
  assert.equal(await etape({ quests: [] }), i);
  assert.notEqual(await etape({ completedQuests: [autre] }), i); assert.notEqual(await etape({ completedQuests: [] }), i);
});
// ---- l'addon, code réel dans le faux jeu
const { Addon, AddonUI } = await import("./sim/addon.mjs");
test("en jeu : l'autre quête du choix au journal cache l'étape ; abandonnée, l'étape revient ; rendue, elle est fermée", () => {
  const plan = { v: 1, key: "Choix-Essai", t: 1, cur: { id: "choix", title: "Choix", quests: { 91001: { n: "La force", cl: [91002] }, 91003: { n: "La suite" } }, ek: [], steps: [{ i: 1, a: [{ t: "accept", x: "Prendre « La force »", q: 91001 }] }, { i: 2, a: [{ t: "accept", x: "Prendre « La suite »", q: 91003 }] }] } };
  const voit = (A, log, done) => { A.run(`SIM.log = ${log} SIM.done = ${done}`); return A.tick(1e12, null).i; };
  const neuf = () => { const A = new Addon(); A.run(`SIM = { now = 1e9, level = 20, xp = 0, xpMax = 100, money = 0, bind = "", log = {}, bag = {}, equip = {}, done = {}, free = 9 } BigiToolsDB = { chars = { ["Choix-Essai"] = {} } } BigiToolsKey = "Choix-Essai"`); assert.ok(A.load(plan)); return A; };
  let A = neuf(); assert.equal(voit(A, "{}", "{}"), 1); assert.equal(voit(A, "{ [91002] = { complete = false, objectives = {} } }", "{}"), 2); assert.equal(voit(A, "{}", "{}"), 1);
  A = neuf(); assert.equal(voit(A, "{}", "{ [91002] = true }"), 2); assert.equal(voit(A, "{}", "{}"), 2);
});
test("en jeu, radar : un mot courant n'alerte pas, une vraie recherche de groupe si", () => {
  const U = new AddonUI(); U.run(`SIM = { now = 1000 } UnitName = function() return "Testeur" end UnitFullName = function() return "Testeur", "Essai" end time = time or os.time PRINTS = {} print = function(...) PRINTS[#PRINTS + 1] = tostring((...)) end IsInInstance = nil Ambiguate = nil
    BigiToolsDB = {} BigiToolsNeeds = { chars = { ["Testeur-Essai"] = { { key = "a", name = "Mortemines", tags = { "deadmines", "dm" } }, { key = "b", name = "Dalaran", tags = { "cod" } }, { key = "c", name = "Prison", tags = { "stocks" } }, { key = "d", name = "Thanes", tags = { "hot" } } } } }`);
  U.run(fs.readFileSync(new URL("../../addon/BigiTools/Radar.lua", import.meta.url), "utf8"), "Radar.lua"); U.run('Fire("PLAYER_ENTERING_WORLD")');
  const dit = (m, qui) => U.run(`PRINTS = {} Fire("CHAT_MSG_CHANNEL", "${m}", "${qui}") return #PRINTS`);
  ["need enchanter, dm me", "cherche cuir, cod possible", "need 3 stocks of ore", "need hot deals"].forEach((m, i) => assert.equal(dit(m, `Muet${i}`), 0, m));
  ["LFM dm need tank", "LF1M stocks", "lf dm", "cherche heal pour cod", "need dps hot 4/5", "need deadmines"].forEach((m, i) => assert.equal(dit(m, `Groupe${i}`), 1, m));
});
