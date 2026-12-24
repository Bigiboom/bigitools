// Chiffres et conseils justes : objet lié, personnage renommé ou retiré, XP, quête abandonnée, butins simultanés. Personnages inventés.
import test, { before } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { TMP } from "./env.mjs";
const WOW = path.join(TMP, "jeu-comptes", "_forever_"); process.env.BIGITOOLS_WOW_DIR = WOW; process.env.BIGITOOLS_BACKUPS = path.join(TMP, "sauve-comptes");
const SV = path.join(WOW, "WTF/Account/UN/SavedVariables/BigiTools.lua"), now = Math.floor(Date.now() / 1000), T0 = now - 7200, K = "Alpha-Essai";
for (const d of [path.dirname(SV), path.join(WOW, "Logs")]) fs.mkdirSync(d, { recursive: true });
const imp = (f) => import(`../src/${f}.js`), { toLua } = await imp("guideplan"), { ingestAll } = await imp("ingest"), KN = await imp("knowledge"), INV = await imp("inventory"), { P, G } = KN.dbs();
const EPEE = G.prepare("SELECT id, sell_price FROM item WHERE bonding = 2 AND quality = 2 AND class = 2 AND sell_price > 100 ORDER BY id LIMIT 1").get(), LIN = G.prepare("SELECT name FROM item WHERE id = 2589").get().name;
const objet = (o = {}) => ({ id: EPEE.id, count: 1, link: `|Hitem:${EPEE.id}::|h[x]|h`, ...o }), sac = (...l) => ({ 0: { size: 16, items: l.map((x, i) => ({ slot: i + 1, ...x })) } });
const perso = (t, o) => ({ name: "Alpha", realm: "Essai", class: "Mage", classFile: "MAGE", race: "Orc", raceFile: "Orc", faction: "Horde", level: 10, money: 100000, updated: t, ts: { identity: t, bags: t, quests: t, completed: t }, quests: [], completedQuests: [1], bags: sac(objet()), xp: { cur: 0, max: 7600 }, ...o });
const releve = (chars) => { fs.writeFileSync(SV, `BigiToolsDB = ${toLua({ chars })}\n`); ingestAll({ force: true, log: null }); INV.invalidateHoldings(); };
const cles = () => P.prepare("SELECT key FROM character ORDER BY key").all().map((r) => r.key);
before(() => P.prepare("INSERT OR REPLACE INTO ah_latest (ah, item_key, item_id, price, last_day) VALUES ('PvP Horde', ?, ?, 500000, ?)").run(String(EPEE.id), EPEE.id, KN.today()));

test("objet déjà lié : jamais « à vendre à l'HV », même à côté d'un exemplaire vendable", async () => {
  releve({ [K]: perso(T0, { bags: sac(objet({ bound: true }), objet()) }) });
  assert.deepEqual(INV.inventoryView(K).rows.map((r) => [r.verdict, r.count]).sort(), [["hv", 1], ["pnj", 1]]);
  assert.equal((await imp("market")).stockToSell().rows.find((r) => r.id === EPEE.id).total, 475000); // un seul des deux
  const total = INV.accountOverview().total; releve({ [K]: perso(T0 + 1, { bags: sac(objet({ bound: true }), objet({ bound: true })) }) });
  assert.ok(INV.accountOverview().total < total); assert.deepEqual(INV.inventoryView(K).rows.map((r) => [r.verdict, r.count]), [["pnj", 2]]);
  (await imp("liveoverlay")).liveOverlay({ key: K, classFile: "MAGE", level: 10, bags: { 0: { size: 16, full: true, slots: { 9: [EPEE.id, 1] } } } }); // rangé ailleurs, vu en direct
  INV.invalidateHoldings(); assert.deepEqual(INV.inventoryView(K).rows.map((r) => r.verdict), ["pnj"]);
});
test("XP de session : niveaux franchis compris", async () => {
  const { sessions, xpGagnee } = await imp("logs");
  releve({ [K]: perso(T0 + 500, { xp: { cur: 7000, max: 7600 } }) }); releve({ [K]: perso(T0 + 3600, { level: 11, xp: { cur: 500, max: 8800 } }) });
  P.prepare("INSERT OR REPLACE INTO play_session VALUES (?, ?, ?, ?, ?, ?)").run(K, T0 + 700, T0 + 3600, "combat", "faux.txt", "{}");
  assert.equal(sessions(K)[0].xpGain, 1100);
  assert.equal(xpGagnee([{ cur: 7000, max: 7600 }, { cur: 100, max: 10100 }]), 600 + 8800 + 100); assert.equal(xpGagnee([{ cur: 5, max: 400 }, { cur: 0, max: 0 }, { cur: 25, max: 400 }]), 20);
});
test("butins identiques dans la même seconde : tous comptés, relus sans rien ajouter", async () => {
  const { ingestLogs } = await imp("logs"), d = new Date((T0 + 600) * 1000), p = (n) => String(n).padStart(2, "0"), f = path.join(WOW, "Logs/WoWChatLog.txt");
  const lignes = [100, 200, 300].map((ms) => `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${ms}  Vous recevez le butin : [${LIN}].`).join("\n") + "\n";
  const n = () => P.prepare("SELECT SUM(count) n FROM loot WHERE name = ?").get(LIN).n; fs.writeFileSync(f, lignes); await ingestLogs(); assert.equal(n(), 3);
  P.exec("DELETE FROM log_file"); await ingestLogs(); assert.equal(n(), 3);
});
test("base d'avant : la table des butins est refaite sans perte", async () => {
  const { DatabaseSync } = await import("node:sqlite"), { PLAYER_DB } = await imp("paths"), { openPlayerDB } = await imp("db"), d = new DatabaseSync(PLAYER_DB, { timeout: 8000 });
  const avant = d.prepare("SELECT COUNT(DISTINCT name || t || count) n FROM loot").get().n;
  d.exec("CREATE TABLE vieux (char_key TEXT, t INTEGER, item_id INTEGER, name TEXT, count INTEGER, UNIQUE (t, name, count)); INSERT OR IGNORE INTO vieux SELECT char_key, t, item_id, name, count FROM loot; DROP TABLE loot; ALTER TABLE vieux RENAME TO loot"); d.close();
  const e = openPlayerDB(); assert.equal(e.prepare("SELECT COUNT(*) n FROM loot").get().n, avant); assert.ok(e.prepare("PRAGMA table_info(loot)").all().some((c) => c.name === "rang")); e.close(); openPlayerDB().close();
});
test("personnage renommé : compté une fois, historique et guide suivis ; retiré : revient s'il est rejoué", async () => {
  const prog = path.join(TMP, "guides-progress"); fs.mkdirSync(prog, { recursive: true }); fs.writeFileSync(path.join(prog, `${K}.json`), '{"completed":["x"]}');
  const vieux = perso(now - 900, { guid: "Player-1-A" }), neuf = perso(now - 600, { name: "Beta", guid: "Player-1-A", money: 5 }); releve({ [K]: vieux }); assert.deepEqual(cles(), [K]);
  releve({ [K]: vieux, "Beta-Essai": neuf }); releve({ [K]: vieux, "Beta-Essai": neuf });
  assert.deepEqual(cles(), ["Beta-Essai"]); assert.equal(INV.accountOverview().money, 5); assert.ok(P.prepare("SELECT COUNT(*) n FROM play_session WHERE char_key = 'Beta-Essai'").get().n);
  assert.equal(JSON.parse(fs.readFileSync(path.join(prog, "Beta-Essai.json"), "utf8")).completed[0], "x");
  const { retirePerso } = await imp("ingest"); releve({ "Beta-Essai": neuf, "Gamma-Essai": perso(now - 500, { name: "Gamma" }) }); assert.equal(retirePerso(P, "Gamma-Essai"), true);
  releve({ "Beta-Essai": neuf, "Gamma-Essai": perso(now - 500, { name: "Gamma" }) }); assert.deepEqual(cles(), ["Beta-Essai"]);
  releve({ "Beta-Essai": neuf, "Gamma-Essai": perso(now - 100, { name: "Gamma" }) }); assert.deepEqual(cles(), ["Beta-Essai", "Gamma-Essai"]);
});
test("quête terminée puis abandonnée : le guide la repropose ; rendue ou répétable : non", async () => {
  const GU = await imp("guides"), D = "Delta-Essai", id = 4641, q = [{ id, title: "Votre place dans le monde", level: 1, complete: true, objectives: [] }];
  const dl = (t, quests, completedQuests = [], events = []) => releve({ [D]: perso(t, { name: "Delta", level: 1, classFile: "WARRIOR", class: "Guerrier", xp: { cur: 0, max: 400 }, quests, completedQuests, events }) });
  const etape = async () => (await GU.guideState({ key: D, guide: "h--1-6-durotar", noRoute: true })).step;
  dl(now - 90, []); const debut = await etape(); dl(now - 80, q); const prise = await etape(); assert.notEqual(prise, debut);
  dl(now - 70, []); assert.equal(await etape(), debut); dl(now - 60, []); assert.equal(await etape(), debut);
  dl(now - 50, q); await etape(); dl(now - 40, [], [id]); assert.notEqual(await etape(), debut); // rendue
  dl(now - 30, q); await etape(); dl(now - 20, [], [], [{ t: now - 25, kind: "quest_turned_in", questID: id }]); assert.notEqual(await etape(), debut); // absente de la liste du jeu, mais rendue
});
