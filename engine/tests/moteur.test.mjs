// Fiabilité du moteur : écritures, addons, prix, races, dates, listes d'achats. Personnages et prix inventés.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { TMP, loadChars, cleanup } from "./env.mjs";

const WOW = path.join(TMP, "wow-moteur"), AD = path.join(WOW, "Interface", "AddOns"), BK = path.join(TMP, "sauvegardes");
fs.mkdirSync(path.join(AD, "TradeSkillMaster_AppHelper"), { recursive: true });
fs.mkdirSync(BK, { recursive: true });
process.env.BIGITOOLS_WOW_DIR = WOW;
process.env.BIGITOOLS_BACKUPS = BK;
const b32 = (n) => n.toString(32).toUpperCase();
const set = (kind, scope, fields, rows) => `select(2, ...).LoadData("${kind}","${scope}",[[return {downloadTime=1700000000,fields={${fields.map((f) => `"${f}"`).join(",")}},data={${rows.map((r) => `{${r[0]},${r.slice(1).map(b32).join(",")}}`).join(",")}}}]])`;
// 2589 : prix isolé (1 enchère à 100 fois la région) ; 2592 : prix normal. Horde seulement.
fs.writeFileSync(path.join(AD, "TradeSkillMaster_AppHelper", "AppData.lua"), [
  set("AUCTIONDB_NON_COMMODITY_DATA", "PvP-Horde", ["itemString", "minBuyout", "numAuctions", "marketValueRecent"], [[2589, 100000, 1, 100000], [2592, 900, 40, 1000]]),
  set("AUCTIONDB_REGION_STAT", "Forever-EU", ["itemString", "regionMarketValue"], [[2589, 1000], [2592, 1100]]),
].join("\n"));

await loadChars("persos-2026-12-18.json", {
  "Testeur-Alpha": (d) => { d.skills = [{ id: 197, name: "Couture", rank: 1, max: 75 }]; d.professions = {}; d.bags = {}; d.bank = { "-1": { size: 32, items: [{ id: 5175, count: 1 }] } }; return d; },
});
const [G, D, P, K, INV, A, F, L, S, PF] = await Promise.all(["guides", "dungeons", "prices", "knowledge", "inventory", "addons", "files", "logs", "savoir", "professions"].map((m) => import(`../src/${m}.js`)));
after(cleanup);

test("Races : Skyborne reconnus par faction, races classiques inchangées", () => {
  const H = 8589934592, AL = 4294967296, sky = (side) => ({ skyborne: true, side, race: 0 });
  assert.equal(D.raceOK({ requiredRaces: H + 178 }, sky("H")), true);
  assert.equal(D.raceOK({ requiredRaces: H + 178 }, sky("A")), false);
  assert.equal(D.raceOK({ requiredRaces: AL + 77 }, sky("A")), true);
  assert.equal(D.raceOK({ requiredRaces: 178 }, sky("H")), false);
  assert.equal(D.raceOK({ requiredRaces: 178 }, { race: 2 }), true);
  assert.equal(D.raceOK({ requiredRaces: 178 }, { race: 1 }), false);
  assert.equal(D.raceOK({}, { race: 1 }), true);
});

test("Prix : jamais ceux de l'autre faction, enchère isolée remplacée par la région", () => {
  assert.equal(P.marketOf("Horde"), "PvP Horde");
  assert.equal(P.itemPrice(2592, { market: "PvP Horde" }).tsm.recent, 1000);
  assert.equal(P.itemPrice(2592, { market: "PvP Alliance" }).tsm, null);
  assert.equal(P.itemPrice(2592, { market: "PvP Alliance" }).ah.value, 1100);
  assert.equal(P.itemPrice(2589, { market: "PvP Horde" }).ah.value, 1000);
  assert.equal(P.itemPrice(2589, { market: "PvP Horde" }).listAt, 1000);
});

test("Marge d'une recette : une enchère absurde et seule ne fait pas le prix", async () => {
  const MK = await import("../src/market.js");
  assert.equal(MK.reagentCost(2589, "PvP Horde", new Map()).cost, 1000);
  assert.equal(MK.reagentCost(2592, "PvP Horde", new Map()).cost, 1000);
});

test("Quêtes de donjon : aucune étape d'une autre faction ou d'une autre classe", () => {
  let vues = 0;
  for (const [side, race] of [["A", 1], ["H", 2]]) for (const dg of D.dungeonList()) {
    const st = { level: 60, side, race, skyborne: false, cls: 1, done: new Set(), log: new Map() };
    for (const q of D.dungeonQuests("x", dg, { light: true, state: st }).quests) for (const c of q.chain) {
      const qd = D.questInfo(c.id).qd; vues++;
      assert.ok(D.raceOK(qd, st) && !(qd.requiredClasses && !(qd.requiredClasses & 1)), `${side} ${dg.name} ${q.id} : ${c.id}`);
    }
  }
  assert.ok(vues > 100);
});

test("Étape « Achats » d'un guide de métier : liste affichée sans erreur, avec sa cible", async () => {
  const list = G.guideList({ key: "Testeur-Alpha" }), all = JSON.stringify(list);
  const ids = [...new Set([...all.matchAll(/"id":"([^"]+)"/g)].map((m) => m[1]))];
  const id = ids.find((x) => { const p = G.profPlan({ key: "Testeur-Alpha", guide: x }); return p?.craft && p.skillLine === 197 && p.buy.some((l) => l.src !== "unknown" && l.at); });
  assert.ok(id, "aucun guide de couture avec achats");
  G.guideProfStart({ key: "Testeur-Alpha", guide: id });
  const st = await G.guideState({ key: "Testeur-Alpha", pos: { cont: 1, bx: 40.2, by: 28.9 } });
  assert.ok(st.shopping, JSON.stringify(st).slice(0, 300));
  assert.ok(st.target, "pas de cible");
});

test("Prix TSM : client inconnu de l'application TSM, prix lus dans le client Forever voisin", () => {
  const racine = fs.mkdtempSync(path.join(TMP, "clients-")), rel = "Interface/AddOns/TradeSkillMaster_AppHelper/AppData.lua", test = path.join(racine, "_forever_test_");
  for (const [d, t] of [["_forever_", fs.readFileSync(path.join(AD, "TradeSkillMaster_AppHelper", "AppData.lua"), "utf8")], ["_forever_test_", ""], ["_classic_era_", "x".repeat(500)]]) { fs.mkdirSync(path.dirname(path.join(racine, d, rel)), { recursive: true }); fs.writeFileSync(path.join(racine, d, rel), t); }
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", `const P = await import(${JSON.stringify(new URL("../src/prices.js", import.meta.url).href)}); console.log(JSON.stringify(P.tsmStatus()))`], { encoding: "utf8", env: { ...process.env, BIGITOOLS_WOW_DIR: test } });
  assert.ok(JSON.parse(r.stdout.trim().split("\n").pop()).realms.length > 0, r.stderr);
});
test("Client anglais : classe et métiers rangés en français, client français inchangé", async () => {
  const { enFrancais } = await import("../src/ingest.js");
  const r = enFrancais({ class: "Warlock", classFile: "WARLOCK", skills: [{ id: 171, name: "Alchemy", rank: 80, max: 150 }, { id: 95, name: "Defense", rank: 5 }], professions: { Alchemy: { rank: 80, recipes: [] } } });
  assert.equal(r.class, "Démoniste"); assert.deepEqual(r.skills.map((s) => s.name), ["Alchimie", "Defense"]); assert.deepEqual(Object.keys(r.professions), ["Alchimie"]);
  const fr = { class: "Guerrière", classFile: "WARRIOR", skills: [{ id: 164, name: "Forge" }], professions: { Forge: {} } }; assert.deepEqual(enFrancais(fr), fr);
});
test("Journal de chat : client anglais", async () => {
  const L = await import("../src/logs.js"), r = L.parseChat("12/22 10:00:00.000  Ami-Realm whispers: hello\n12/22 10:00:01.000  To Ami-Realm: hi\n12/22 10:00:02.000  You receive loot: [Linen Cloth]x2.", new Date(2026, 11, 22, 12).getTime());
  assert.deepEqual(r.whispers.map((w) => [w.contact, w.inbound, w.msg]), [["Ami-Realm", 1, "hello"], ["Ami-Realm", 0, "hi"]]); assert.deepEqual([r.loot[0].name, r.loot[0].count], ["Linen Cloth", 2]);
});
test("Plan de métier : prix TSM quand Auctionator n'a rien relevé", () => {
  const p = PF.skillPlan("Testeur-Alpha", "Couture", 40);
  assert.equal(p.ah, "PvP Horde");
  assert.equal(p.shopping.find((x) => x.id === 2589)?.unit, K.money(1000));
});

test("Banque : un trousseau enregistré à la place ne compte pas", () => {
  assert.deepEqual(INV.bankOf({ bank: { "-1": { items: [] } } }), {});
  assert.deepEqual(Object.keys(INV.bankOf({ bank: { "-1": {}, 6: {} } })), ["6"]);
  assert.equal(INV.inventoryView("Testeur-Alpha", "bank").rows.length, 0);
});

test("Dates : jour de scan en heure locale, bonnes affaires sans relevé", () => {
  const n = new Date(), iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  assert.equal(K.dayToDate(K.today()), iso);
  assert.deepEqual(K.deals().deals, []);
});

test("Journal de chat : au Nouvel An, les lignes de décembre restent dans l'année d'avant", () => {
  const r = L.parseChat("12/31 23:59:58.000  Ami-Royaume chuchote : bonne année\n1/1 00:00:05.000  Ami-Royaume chuchote : à toi", new Date(2027, 0, 1, 0, 1).getTime());
  assert.deepEqual(r.whispers.map((w) => new Date(w.t).getFullYear()), [2026, 2027]);
});

test("Fichiers : remplacement complet, pas de reste, vide = absent", () => {
  const f = path.join(TMP, "essai.json");
  F.saveFile(f, "un"); F.saveFile(f, "deux");
  assert.equal(fs.readFileSync(f, "utf8"), "deux");
  assert.equal(fs.readdirSync(TMP).filter((x) => x.startsWith("essai.json")).length, 1);
  fs.writeFileSync(f, ""); assert.equal(F.hasFile(f), false);
});

test("Fiches : sections ajoutées sur le poste gardées après une mise à jour, sans doublon", () => {
  const main = "# Titre\n## 0. Règles\nx\n## 12 décembre\na", extra = "# Titre\n## 0. Règles\ny\n## 20 décembre\nneuf\n## 12 décembre\nvieux";
  const m = S.mergeFiche(main, extra);
  assert.equal(m.match(/^## /gm).length, 3);
  assert.ok(m.includes("neuf") && !m.includes("vieux") && !m.includes("\ny\n"));
});

const addon = (dir, v) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "Essai.toc"), `## Interface: 16001\n## Title: Essai\n## Version: ${v}\n`); };
test("Addons : « Retirer » déplace tous les dossiers d'un addon dans la sauvegarde", () => {
  for (const n of ["DBM-Core", "DBM-GUI", "DBM-StatusBarTimers"]) { fs.mkdirSync(path.join(AD, n), { recursive: true }); fs.writeFileSync(path.join(AD, n, `${n}.toc`), `## Interface: 16001\n## Title: ${n}\n`); }
  const r = A.uninstall("deadly-boss-mods");
  assert.equal(r.movedToBackup.length, 3); assert.ok(r.movedToBackup.every((d) => fs.existsSync(d))); assert.ok(!fs.readdirSync(AD).some((n) => /^DBM/.test(n)));
  for (const d of r.movedToBackup) fs.rmSync(d, { recursive: true });
});
test("Addons : « Retirer » avec un dossier bloqué, l'addon reste entier et aucune sauvegarde partielle ne reste", { skip: process.platform !== "win32" }, async () => {
  for (const n of ["DBM-Core", "DBM-GUI", "DBM-StatusBarTimers"]) { fs.mkdirSync(path.join(AD, n), { recursive: true }); fs.writeFileSync(path.join(AD, n, `${n}.toc`), `## Interface: 16001\n## Title: ${n}\n`); }
  const avant = A.listBackups().length, f = path.join(AD, "DBM-StatusBarTimers", "Code.lua"); fs.writeFileSync(f, "-- code");
  const ps = spawn("powershell.exe", ["-NoProfile", "-Command", `$h=[IO.File]::Open('${f}','Open','ReadWrite','None'); 'pris'; [Console]::In.ReadLine() | Out-Null; $h.Close()`], { stdio: ["pipe", "pipe", "ignore"] });
  await new Promise((ok) => ps.stdout.once("data", ok));
  try { assert.throws(() => A.uninstall("deadly-boss-mods"), /Fermer le jeu et réessayer/); } finally { const fin = new Promise((ok) => ps.once("exit", ok)); ps.stdin.end("\n"); await fin; }
  assert.equal(fs.readdirSync(AD).filter((n) => /^DBM/.test(n)).length, 3); assert.equal(A.listBackups().length, avant);
  for (const d of A.uninstall("deadly-boss-mods").movedToBackup) fs.rmSync(d, { recursive: true });
});
test("Addons : restauration avec sauvegarde de la version en place, puis nettoyage", async () => {
  addon(path.join(AD, "Essai"), "2.0");
  for (const [i, v] of ["1.0", "1.1", "1.2", "1.3"].entries()) addon(path.join(BK, `WoW-addons-backup-2026-01-0${i + 1}`, "Essai"), v);
  const r = A.restoreBackup(path.join(BK, "WoW-addons-backup-2026-01-02", "Essai"));
  assert.equal(r.folder, "Essai");
  assert.match(fs.readFileSync(path.join(AD, "Essai", "Essai.toc"), "utf8"), /Version: 1\.1/);
  assert.equal(fs.readdirSync(AD).filter((x) => x !== "TradeSkillMaster_AppHelper").join(), "Essai");
  const n = A.listBackups().filter((b) => b.folder === "Essai").length;
  assert.equal(n, 5);
  assert.equal((await A.cleanBackups({ dry: true })).count, 2);
  assert.equal(A.listBackups().length, n);
  await A.cleanBackups({ dry: false });
  assert.equal(A.listBackups().filter((b) => b.folder === "Essai").length, 3);
});

test("Addons : plusieurs sauvegardes le même jour, le nettoyage garde les plus récentes", async () => {
  const day = path.join(BK, "WoW-addons-backup-2026-02-01"), of = () => A.listBackups().filter((b) => b.folder === "Jour").map((b) => b.version);
  for (const [i, f] of ["Jour", "Jour-1797750000000", "Jour-1797760000000", "Jour-1797770000000", "Jour-1797780000000"].entries()) addon(path.join(day, f), `${i + 1}.0`);
  assert.deepEqual(of(), ["5.0", "4.0", "3.0", "2.0", "1.0"]);
  await A.cleanBackups({ dry: false });
  assert.deepEqual(of(), ["5.0", "4.0", "3.0"]);
});

test("Addons : « Tout mettre à jour » saute les guides d'une version payante", async () => {
  const row = { key: "rxp", title: "RXPGuides", folders: ["RXPGuides"], status: "update" };
  for (const auto of [true, false]) { const r = await A.updateAll({ check: { addons: [row] }, auto }); assert.equal(r.updated[0].skipped, true); }
});

test("Addons : jamais de retour à une version plus ancienne", () => {
  const pkg = { tocVersion: "1.10.2", installedAt: "2026-12-01T00:00:00Z" };
  assert.equal(A.sameVersion(pkg, { display: "1.9.0", uploaded: "2026-11-01T00:00:00Z" }), true);
  assert.equal(A.sameVersion(pkg, { display: "1.11.0", uploaded: "2026-12-10T00:00:00Z" }), false);
  assert.equal(A.sameVersion(pkg, { display: "1.10.2", uploaded: "2026-12-10T00:00:00Z" }), true);
});

test("Métiers : langue du jeu changée, le relevé le plus récent compte quel que soit l'ordre", async () => {
  const { enFrancais } = await import("../src/ingest.js"), vieux = { t: 10, rank: 1, recipes: [] }, neuf = { t: 20, rank: 50, recipes: [] }, skills = [{ id: 171, name: "Alchemy", rank: 50, max: 75 }];
  for (const professions of [{ Alchimie: vieux, Alchemy: neuf }, { Alchemy: neuf, Alchimie: vieux }]) assert.deepEqual(enFrancais({ name: "X", skills, professions }).professions, { Alchimie: neuf });
  assert.deepEqual(enFrancais({ name: "X", skills: [{ id: 171, name: "Alchimie" }], professions: { Alchimie: vieux, Alchemie: neuf } }).professions, { Alchimie: neuf }, "revenu au français");
});

test("Base du jeu en attente : ses sources ne sont annoncées qu'une fois en place", () => {
  const data = path.join(TMP, "attente"); fs.mkdirSync(data); fs.writeFileSync(path.join(data, "updates.json"), JSON.stringify({ sources: { client: "1" }, gameDataAt: 1, attente: { sources: { client: "2" }, at: 2 } }));
  const u = (f) => JSON.stringify(new URL(`../src/${f}`, import.meta.url).href), code = `import { DatabaseSync } from "node:sqlite"; const f = process.env.BIGITOOLS_DATA + "/game.db";
for (const n of [f, f + ".tmp"]) { const d = new DatabaseSync(n); d.exec("CREATE TABLE meta (k, v); CREATE TABLE quest (id); CREATE TABLE r (b); INSERT INTO meta VALUES ('built_at', 1); INSERT INTO r VALUES (zeroblob(1200000))"); d.close(); }
const U = await import(${u("updates.js")}); const a = U.gameDataState().client, ok = U.swapPendingGameDB(), s = U.gameDataState(); console.log(a, ok, s.client, s.at);`;
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", code], { encoding: "utf8", env: { ...process.env, BIGITOOLS_DATA: data } });
  assert.equal(r.stdout.trim(), "1 true 2 2", r.stderr);
});
