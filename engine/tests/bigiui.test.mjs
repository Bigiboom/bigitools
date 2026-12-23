// Raccord avec BigiUI (addon BIGILUA) : chemin envoyé à sa carte, messages privés de sa messagerie, places à l'écran.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TMP, loadChars, cleanup } from "./env.mjs";

const WOW = path.join(TMP, "faux-wow"), SV = path.join(WOW, "WTF", "Account", "1", "SavedVariables");
fs.mkdirSync(SV, { recursive: true });
process.env.BIGITOOLS_WOW_DIR = WOW; // jamais le vrai dossier du jeu
await loadChars();
const { AddonUI } = await import("./sim/addon.mjs");
const { ingestAll } = await import("../src/ingest.js");
const { openPlayerDB } = await import("../src/db.js");
const { toLua } = await import("../src/guideplan.js");
after(cleanup);
const ADDON = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "addon", "BigiTools");

// ---------------------------------------------------------------- carte
const T = { c: 1, X: 300, Y: -4700 }, Q = 99951;
// BigiUI factice, conforme au contrat : garde le dernier tracé et compte les envois
const PONT = `ENVOIS, EFFACES, CARTE = 0, 0, nil
BigiUI = { api = 1, CarteVisible = function() return CARTE end,
  Trace = function(nom, t) assert(nom == "bigitools") if t then ENVOIS = ENVOIS + 1 assert(t ~= TRACE, "table réutilisée") TRACE = t else EFFACES = EFFACES + 1 TRACE = nil end return true end }`;
const TICK = `function Carte() SIM.now = SIM.now + 0.5 for _, f in ipairs(FRAMES) do if f.scripts.OnUpdate and f ~= BigiToolsGuideFrame then f.scripts.OnUpdate(f, 0.5) end end end`;
function scene(pont = PONT) {
  const U = new AddonUI();
  const plan = { v: 1, key: "Testeur-Essai", t: 1, cur: { id: "test-carte", title: "Guide test", quests: {}, ek: [], steps: [
    { i: 1, a: [{ t: "complete", x: "Tuer : Mob test", q: Q, at: { ...T }, mz: [{ n: "Mob test", p: [T.X + 300, T.Y, T.X + 600, T.Y] }] }], g: { ...T }, z: "Durotar" }] } };
  U.run(`SIM = { now = 1000, log = {}, done = {}, bag = {}, equip = {}, level = 10, xp = 0, xpMax = 100, money = 0, free = 10, map = 1411, bind = "" }
    BigiToolsDB = { chars = { ["Testeur-Essai"] = {} } } BigiToolsKey = "Testeur-Essai"
    BigiToolsPlans = { ["Testeur-Essai"] = function() return ${toLua(plan)} end }
    SIM.log[${Q}] = { complete = false, objectives = { { text = "Mob test : 0/8", finished = false, numFulfilled = 0, numRequired = 8 } } }
    ${pont} ${TICK}`);
  U.at({ cont: T.c, X: T.X + 100, Y: T.Y });
  U.run('Fire("PLAYER_LOGIN")'); U.frame(); U.frame();
  return U;
}

test("carte BigiUI : rien tant qu'elle est fermée, puis chemin, zone de chasse et arrivée", () => {
  const U = scene();
  U.run("Carte()"); assert.equal(U.run("return ENVOIS"), 0);
  U.run('CARTE = "petite" Carte()');
  assert.equal(U.run("return ENVOIS"), 1);
  assert.equal(U.run("return TRACE.c"), T.c);
  assert.ok(U.run("return #TRACE.pts") >= 2);
  assert.equal(U.run("return TRACE.pts[1][1]"), T.X + 100, "part de la position du joueur");
  assert.equal(U.run("return table.concat(TRACE.points, ':')"), [T.X + 300, T.Y, T.X + 600, T.Y].join(":"));
  assert.equal(U.run("local p = TRACE.pts[#TRACE.pts] return TRACE.but[1] == p[1] and TRACE.but[2] == p[2]"), true, "le chemin finit à l'arrivée");
  assert.match(U.run("return TRACE.but[3]"), /Mob test/);
});

test("carte BigiUI : renvoyé seulement si quelque chose change", () => {
  const U = scene();
  U.run('CARTE = "grande" Carte() Carte() Carte()'); assert.equal(U.run("return ENVOIS"), 1);
  U.at({ cont: T.c, X: T.X + 140, Y: T.Y }); U.run("Carte()");
  assert.equal(U.run("return ENVOIS"), 2); assert.equal(U.run("return TRACE.pts[1][1]"), T.X + 140);
});

test("carte BigiUI : chemin effacé si le guide est coupé ou le tracé désactivé, même carte fermée", () => {
  for (const [on, off] of [["BigiToolsDB.noGuide = true", "BigiToolsDB.noGuide = nil"], ["BigiToolsDB.guideNoMapPath = true", "BigiToolsDB.guideNoMapPath = nil"]]) {
    const U = scene();
    U.run(`CARTE = "petite" Carte() CARTE = nil ${on} Carte() Carte()`);
    assert.equal(U.run("return TRACE == nil and EFFACES"), 1, on);
    U.run(`${off} CARTE = "petite" Carte()`); assert.equal(U.run("return ENVOIS"), 2, off);
  }
});

test("carte BigiUI : autre version du contrat, tracé refusé ou erreur, la flèche continue", () => {
  let U = scene(PONT.replace("api = 1", "api = 2"));
  U.run('CARTE = "petite" Carte()'); assert.equal(U.run("return ENVOIS"), 0);
  U = scene(PONT.replace("return true end }", "return false end }"));
  U.run('CARTE = "petite" Carte() Carte()'); assert.equal(U.run("return ENVOIS"), 2, "un tracé refusé est retenté");
  U = scene(PONT.replace('CarteVisible = function() return CARTE end', 'CarteVisible = function() error("panne") end'));
  U.run("Carte() Carte()"); U.frame(); assert.equal(U.arrow().shown, true);
  assert.equal(U.run('local n = 0 for _, l in ipairs(BigiToolsDB.navLog) do if l:find("erreur carte BigiUI", 1, true) then n = n + 1 end end return n'), 1, "notée une seule fois");
  scene("BigiUI = nil").run("Carte()"); // sans BigiUI : aucun effet
});

// ---------------------------------------------------------------- places à l'écran
test("radar : à gauche si la flèche est à sa place d'origine, au centre sinon", () => {
  const U = scene("");
  U.run(`local cf = CreateFrame CreateFrame = function(k, n, p) local o = cf(k, n, p) if n == "BigiToolsRadarAlert" then o.SetPoint = function(_, _, _, _, x) RX = x end end return o end
    BigiToolsNeeds = { chars = {} } function UnitName() return "Testeur" end`);
  U.run(fs.readFileSync(path.join(ADDON, "Radar.lua"), "utf8"), "Radar.lua");
  const show = () => U.run(`for i = 1, 20 do local n, v = debug.getupvalue(BigiToolsRadar.Test, i) if n == "show" then v("Inconnu", { name = "Donjon" }, "LFM") end end return RX`);
  assert.equal(show(), -360);
  U.run("BigiToolsDB.guidePos = { x = 1, top = 1 }"); assert.equal(show(), 0);
  U.run("BigiToolsDB.guidePos = nil BigiToolsGuideFrame:Hide()"); assert.equal(show(), 0);
});

// ---------------------------------------------------------------- messages privés
const write = (name, text) => fs.writeFileSync(path.join(SV, name), text);
const rows = () => { const d = openPlayerDB(); try { return d.prepare("SELECT contact, t, inbound, sender, msg, char_key FROM whisper ORDER BY t, msg").all().map((r) => ({ ...r })); } finally { d.close(); } };
const read = () => { const r = ingestAll({ force: true, log: null }); for (const x of Object.values(r)) assert.equal(x.error, undefined); return r["BIGILUA.lua"].newMessages; };

test("messages BigiUI : reçus, envoyés, Battle.net ; ni doublon ni perso deviné", () => {
  const d = openPlayerDB();
  const key = d.prepare("SELECT key FROM character LIMIT 1").get().key;
  // déjà connu par le journal du jeu, à 2 s près
  d.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg) VALUES ('journal', '', 'Voisin Test', 5002, 1, 'Voisin Test', 'du journal')").run();
  d.close();
  write("WIM.lua", 'WIM3_History = { ["Essai"] = { ["Testeur"] = { ["Voisin"] = { { ["type"] = 1, ["time"] = 4000, ["msg"] = "de WIM", ["inbound"] = true, ["from"] = "Voisin" } } } } }');
  write("BIGILUA.lua", `BIGILUA_DB = { ["royaume"] = "Essai", ["messages"] = {
    ["voisin"] = { ["nom"] = "Voisin", ["l"] = {
      { ["t"] = 4000, ["s"] = "de WIM", ["p"] = "Testeur" }, { ["t"] = 5000, ["s"] = "du journal", ["p"] = "Testeur" },
      { ["t"] = 6000, ["s"] = "salut", ["p"] = "Testeur", ["k"] = ${JSON.stringify(key)} }, { ["t"] = 6001, ["m"] = 1, ["s"] = "salut", ["p"] = "Testeur" },
      { ["t"] = 6002, ["i"] = 1, ["s"] = "Ce joueur n'est pas connecté." }, { ["t"] = 6003, ["s"] = "ancien format" }, { ["t"] = 6004, ["s"] = "clé inconnue", ["k"] = "Personne-Ici" }, { ["s"] = "sans date" } } },
    ["bn:Ami#1234"] = { ["nom"] = "Ami", ["bnet"] = true, ["l"] = { { ["t"] = 7000, ["s"] = "bnet", ["p"] = "Testeur" } } } } }`);
  assert.equal(read(), 5);
  assert.deepEqual(rows().filter((r) => r.t >= 6000), [
    { contact: "Voisin", t: 6000, inbound: 1, sender: "Voisin", msg: "salut", char_key: key },
    { contact: "Voisin", t: 6001, inbound: 0, sender: "moi", msg: "salut", char_key: null },
    { contact: "Voisin", t: 6003, inbound: 1, sender: "Voisin", msg: "ancien format", char_key: null },
    { contact: "Voisin", t: 6004, inbound: 1, sender: "Voisin", msg: "clé inconnue", char_key: null },
    { contact: "Ami#1234", t: 7000, inbound: 1, sender: "Ami#1234", msg: "bnet", char_key: null }]);
  assert.equal(rows().length, 7);
  assert.equal(read(), 0, "relu sans rien ajouter");
  write("BIGILUA.lua", 'BIGILUA_DB = { ["royaume"] = "Essai" }'); assert.equal(read(), 0, "messagerie coupée");
});

test("thème de BigiUI repris pour le personnage affiché", async () => {
  const { themeDuJeu } = await import("../src/ingest.js");
  const f = path.join(SV, "BIGILUA.lua"), avant = fs.existsSync(f) ? fs.readFileSync(f) : null;
  if (avant) fs.rmSync(f);
  try {
    assert.equal(themeDuJeu("A-Royaume"), null, "BigiUI absent");
    fs.writeFileSync(f, `BIGILUA_DB = { ["profils"] = { ["Général"] = { ["theme"] = "braise" }, ["Soin"] = { ["theme"] = "encre" }, ["Nu"] = {}, ["Faux"] = { ["theme"] = "x" } }, ["attribue"] = { ["A-Royaume"] = "Soin", ["B-Royaume"] = "Nu", ["C-Royaume"] = "Faux", ["D-Royaume"] = "Perdu" } }`);
    assert.deepEqual(["A-Royaume", "B-Royaume", "C-Royaume", "D-Royaume", "Inconnu-Royaume", undefined].map(themeDuJeu), ["encre", "givre", "givre", "braise", "braise", "braise"]);
    // deux comptes : le plus récent n'impose pas son thème au personnage de l'autre
    const autre = path.join(path.dirname(path.dirname(SV)), "AUTRE"), sien = path.join(path.dirname(SV), "Royaume", "A-Royaume");
    try {
      fs.mkdirSync(path.join(autre, "SavedVariables"), { recursive: true }); fs.mkdirSync(sien, { recursive: true });
      const g = path.join(autre, "SavedVariables", "BIGILUA.lua"); fs.writeFileSync(g, 'BIGILUA_DB = { ["profils"] = { ["Général"] = { ["theme"] = "brume" } } }'); fs.utimesSync(g, new Date(), new Date(Date.now() + 60e3));
      assert.equal(themeDuJeu("A-Royaume"), "encre"); assert.equal(themeDuJeu("Inconnu-Royaume"), "brume");
    } finally { fs.rmSync(autre, { recursive: true, force: true }); fs.rmSync(sien, { recursive: true, force: true }); }
    fs.writeFileSync(f, "BIGILUA_DB = {"); // fichier coupé
    assert.ok([null, "givre"].includes(themeDuJeu("A-Royaume")));
  } finally { if (avant) fs.writeFileSync(f, avant); else fs.rmSync(f, { force: true }); }
});
