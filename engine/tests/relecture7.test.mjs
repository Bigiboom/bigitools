// Défauts trouvés à la relecture d'ensemble : chaque essai échoue sur le code d'avant la correction.
// Les fonctions de l'app (main.js, app.js) sont prises dans leur fichier et jouées avec des dépendances factices.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { TMP, loadChars, showChar, cleanup } from "./env.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url)), RACINE = path.resolve(ICI, "..", "..");
const WOW = path.join(TMP, "monde", "_forever_"), ADDONS = path.join(WOW, "Interface", "AddOns"), SAUVE = path.join(TMP, "sauvegardes-addons");
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
fs.mkdirSync(ADDONS, { recursive: true }); fs.mkdirSync(SAUVE, { recursive: true });
process.env.BIGITOOLS_WOW_DIR = WOW; // jamais le vrai jeu
process.env.BIGITOOLS_BACKUPS = SAUVE;
await loadChars();
const K = await import("../src/knowledge.js"), G = await import("../src/guides.js"), A = await import("../src/addons.js"), I = await import("../src/bigiui.js");
const { ingestAll } = await import("../src/ingest.js"), { attributeAll } = await import("../src/logs.js"), { liveOverlay } = await import("../src/liveoverlay.js");
const { AddonUI } = await import("./sim/addon.mjs");
after(cleanup);
const lit = (f) => fs.readFileSync(path.join(RACINE, f), "utf8").replace(/\r/g, "");
const MAIN = lit("app/main.js"), APP = lit("app/renderer/app.js");
const prend = (src, re) => { const m = re.exec(src); assert.ok(m, `introuvable : ${re}`); return m[0]; };
const fonction = (src, nom) => prend(src, new RegExp(`^(?:async )?function ${nom}\\([\\s\\S]*?\\n\\}`, "m"));
const joue = (deps, corps) => new Function(...Object.keys(deps), corps)(...Object.values(deps));
const plein = () => { throw Object.assign(new Error("ENOSPC: no space left on device"), { code: "ENOSPC" }); };
const perso = (key, plus = {}) => {
  const [name, realm] = [key.split("-")[0], key.split("-").slice(1).join("-")], { P } = K.dbs();
  const base = JSON.parse(P.prepare("SELECT data FROM character WHERE key = 'Testeur-Alpha'").get().data), d = { ...base, name, realm, ...plus };
  P.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run(key, name, realm, d.class, d.race, d.faction, d.level, 1, JSON.stringify(d));
};
const oublie = (...cles) => cles.forEach((k) => K.dbs().P.prepare("DELETE FROM character WHERE key = ?").run(k));
const GUIDE = "a--11-13-loch-modan-hunter";

test("base du jeu, jeu mis à jour hors ligne : jamais de reconstruction en boucle, une seule si le format change", () => {
  const joueMaj = (nom, schema) => {
    const racine = path.join(TMP, nom), data = path.join(racine, "data"), stub = path.join(racine, "gamedata-factice.mjs");
    ecrit(path.join(racine, "jeu", ".build.info"), "Branch!STRING:0|Version!STRING:0|Product!STRING:0\neu|1.60.2|wowf\n");
    fs.mkdirSync(path.join(racine, "jeu", "_forever_"), { recursive: true });
    ecrit(path.join(data, "updates.json"), JSON.stringify({ sources: { client: "1.60.1", questiedb: null, schema: 5 }, gameDataAt: 1 }));
    ecrit(stub, `export const GAMEDATA_SCHEMA = ${schema}; export const sourcesCompletes = () => true; export const swapGameDB = () => {};
export async function downloadSources() { if (!globalThis.EN_LIGNE) throw new Error("hors ligne"); } export function buildGameDB() { globalThis.N = (globalThis.N || 0) + 1; }`);
    const u = (f) => JSON.stringify(new URL(`../src/${f}`, import.meta.url).href);
    const code = `import { registerHooks } from "node:module"; import { DatabaseSync } from "node:sqlite"; import { pathToFileURL } from "node:url";
registerHooks({ resolve: (s, c, n) => (s === "./gamedata.js" ? { url: pathToFileURL(process.env.STUB).href, shortCircuit: true } : n(s, c)) });
globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
const f = process.env.BIGITOOLS_DATA + "/game.db", d = new DatabaseSync(f); d.exec("CREATE TABLE meta (k, v); CREATE TABLE quest (id); CREATE TABLE r (b); INSERT INTO meta VALUES ('built_at', 1); INSERT INTO r VALUES (zeroblob(1200000))"); d.close();
const U = await import(${u("updates.js")}); const vus = []; for (let i = 0; i < 4; i++) vus.push((await U.checkGameData({})).changed);
const n = globalThis.N || 0, client = U.gameDataState().client; globalThis.EN_LIGNE = true; const r = await U.checkGameData({});
console.log(JSON.stringify({ vus, n, client, ensuite: r.changed, fin: U.gameDataState().client, total: globalThis.N }));`;
    const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", code], { encoding: "utf8", env: { ...process.env, BIGITOOLS_DATA: data, BIGITOOLS_WOW_DIR: path.join(racine, "jeu", "_forever_"), STUB: stub } });
    assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout.trim().split("\n").pop());
  };
  assert.deepEqual(joueMaj("maj-hors-ligne", 5), { vus: [false, false, false, false], n: 0, client: "1.60.1", ensuite: true, fin: "1.60.2", total: 1 });
  assert.deepEqual(joueMaj("maj-format", 6), { vus: [true, false, false, false], n: 1, client: "1.60.1", ensuite: true, fin: "1.60.2", total: 2 });
});

test("disque plein au lancement : la fenêtre s'ouvre, le Conseiller dit pourquoi il ne répond pas", async () => {
  const bout = MAIN.slice(MAIN.indexOf('const MCP_FILE = '), MAIN.indexOf("// ---------------------------------------------------------------- service de données"));
  let casse = true; const ecrits = [];
  const deps = { path, USER: TMP, NODE: "node", ENGINE: "engine", NODE_ENV: {}, DATA: TMP, WOW_DIR: "", readJSON: () => null, writeJSON: (f, v) => (casse ? plein() : ecrits.push(v)), disque: (e) => e.code, console: { error() {} } };
  const pret = joue(deps, `${bout}\nreturn typeof mcpPret === "function" ? mcpPret : null;`);
  assert.match(pret(), /Conseiller indisponible.*ENOSPC/);
  casse = false; assert.equal(pret(), null); assert.ok(ecrits[0].mcpServers.bigitools, "réessayé, puis écrit");
  const envoi = /ipcMain\.handle\("chat:send", (async \([\s\S]*?\n\})\);/.exec(MAIN)[1];
  const r = await joue({ mcpPret: () => "Conseiller indisponible.", pool: {}, writeJSON: plein, SHOWN_FILE: "" }, `let sending = false, stops = 0; return ${envoi}`)({}, { prompt: "?" });
  assert.equal(r.error, "Conseiller indisponible.");
  const dossiers = MAIN.slice(MAIN.indexOf("const SCREENS_DIR = "), MAIN.indexOf("\nlet win;"));
  joue({ fs: { mkdirSync: plein }, path, process: { env: {} }, USER: TMP, DATA: TMP, ICON_CACHE: TMP, console: { error() {} } }, dossiers);
});
test("disque plein : pas de fichier temporaire laissé par l'app, l'ancien fichier est intact", () => {
  const d = path.join(TMP, "ecriture"), f = path.join(d, "a.json"); ecrit(f, "ancien");
  const save = joue({ fs: { ...fs, writeFileSync: (g) => { fs.writeFileSync(g, "mor"); plein(); } }, process }, `${fonction(MAIN, "saveFile")}\nreturn saveFile;`);
  assert.throws(() => save(f, "nouveau"), /ENOSPC/); assert.deepEqual(fs.readdirSync(d), ["a.json"]); assert.equal(fs.readFileSync(f, "utf8"), "ancien");
});

test("dossier du jeu : seul Forever est accepté, le bon voisin est repris, le choix reste modifiable", async () => {
  const r = path.join(TMP, "versions"), forever = joue({ fs, path }, `${prend(MAIN, /^const isWowDir = [\s\S]*?\n(?=function|const|\/\/)/m)}\nreturn isWowDir;`);
  for (const [n, f] of [["_retail_", "wow"], ["_classic_era_", "wow_classic_era"], ["_forever_", "wowf"], ["_forever_test_", "wowf"]]) { ecrit(path.join(r, n, ".flavor.info"), `Product Flavor!STRING:0\n${f}\n`); fs.mkdirSync(path.join(r, n, "Interface/AddOns"), { recursive: true }); }
  for (const n of ["_classic_", "copie"]) fs.mkdirSync(path.join(r, "sans", n, "Interface/AddOns"), { recursive: true });
  assert.deepEqual(["_retail_", "_classic_era_", "_forever_", "_forever_test_", "sans/_classic_", "sans/copie", "absent"].map((n) => forever(path.join(r, n))), [false, false, true, true, false, true, false]);
  const f = /ipcMain\.handle\("setup:chooseWow", async \(\) => \{([\s\S]*?)\n\}\);/.exec(MAIN)[1], AF = Object.getPrototypeOf(async () => {}).constructor;
  const choisit = (d) => new AF("bigiui", "dialog", "win", "isWowDir", "path", "settings", "writeJSON", "SETTINGS_FILE", "app", "setTimeout", f)({ occupe: () => false }, { showOpenDialog: async () => ({ filePaths: [d] }) }, null, forever, path, {}, () => {}, "", {}, () => {});
  for (const d of [r, path.join(r, "_retail_"), path.join(r, "_forever_")]) assert.equal((await choisit(d)).wowDir, path.join(r, "_forever_").replace(/\\/g, "/"));
  const refus = await choisit(path.join(r, "sans", "_classic_")); assert.equal(refus.ok, false); assert.match(refus.error, /Forever/);
  assert.match(prend(APP, /\{ key: "wow", title: "Dossier du jeu"[\s\S]*?\} \},/), /toujours: "Changer"/);
});

test("addons : installation par nom court de toute la liste des plus téléchargés", async () => {
  const top = JSON.parse(lit("engine/src/addons-top.json")).filter((x) => x.id), vrai = globalThis.fetch;
  assert.ok(top.length > 3);
  globalThis.fetch = async () => { throw new Error("réseau coupé pour l'essai"); };
  try { for (const x of top) await assert.rejects(A.install(x.slug), /réseau coupé/, x.slug); } finally { globalThis.fetch = vrai; }
});

test("retour à l'ancienne interface, listes d'addons occupées : annoncé partiel, repris au lancement suivant", async () => {
  const w = path.join(TMP, "retour", "_forever_"), a = path.join(w, "Interface/AddOns"), p = path.join(TMP, "retour-paquet"), ferme = { ouvert: async () => false };
  const addon = (d, n, v = "1.0") => { ecrit(path.join(d, n, `${n}.toc`), `## Interface: 16001\n## Title: ${n}\n## Version: ${v}\nCode.lua\n`); ecrit(path.join(d, n, "Code.lua"), "--\n"); };
  ecrit(path.join(w, ".flavor.info"), "Product Flavor!STRING:0\nwowf\n");
  const liste = path.join(w, "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt"), origine = "Questie: enabled\nTradeSkillMaster: enabled\n"; ecrit(liste, origine);
  for (const n of ["Questie", "TradeSkillMaster", "TradeSkillMaster_AppHelper"]) addon(a, n);
  addon(p, "BigiTools", "2.0"); addon(p, "BIGILUA", "1.0");
  await I.installe(w, { bigitools: path.join(p, "BigiTools"), bigiui: path.join(p, "BIGILUA") }, ferme);
  fs.writeFileSync(liste, "Questie: disabled\nTradeSkillMaster: disabled\n"); fs.utimesSync(liste, new Date(Date.now() - 60e3), new Date(Date.now() - 60e3)); // écrite par le jeu avant le retour
  const vrais = { copyFileSync: fs.copyFileSync, writeFileSync: fs.writeFileSync, renameSync: fs.renameSync };
  for (const [n, f] of Object.entries(vrais)) fs[n] = (...x) => { if (x.slice(0, 2).some((y) => /AddOns\.txt/i.test(String(y)) && String(y).includes("COMPTE1") && !/WTF\.|WTF-/.test(String(y)))) throw Object.assign(new Error("EBUSY"), { code: "EBUSY", path: liste }); return f(...x); };
  let r; try { r = await I.revient(w, ferme); } finally { Object.assign(fs, vrais); }
  assert.equal(r.ok, true); assert.equal(r.partiel, true); assert.ok(r.restes.some((x) => /AddOns\.txt/i.test(x)));
  assert.equal(I.etat(w).interrompu, true, "à reprendre"); assert.match(fs.readFileSync(liste, "utf8"), /Questie: disabled/);
  const s = await I.repare(w, ferme); assert.equal(s.resultat, "terminee"); assert.equal(fs.readFileSync(liste, "utf8"), origine); assert.equal(I.etat(w).interrompu, false);
  assert.match(lit("app/renderer/bigiui.js"), /revient[\s\S]*partiel\(r\)/);
});

test("direct : personnage reconnu par son empreinte, même après plusieurs niveaux ; jamais un autre de même classe", async () => {
  const pos = (LIVE, state) => joue({ LIVE, state }, `${fonction(APP, "livePos")}\nreturn livePos();`), S = { x: 5, y: 5, classFile: "MAGE", level: 14 };
  const state = { key: "Kiara-Un", raw: { classFile: "MAGE", level: 10 } }, L = (sur, plus = {}) => ({ state: S, at: Date.now(), whoPage: true, sur, ...plus });
  assert.equal(pos(L("Kiara-Un"), state), S, "quatre niveaux depuis le dernier relevé");
  assert.equal(pos(L("Lioren-Deux"), { ...state, raw: { classFile: "MAGE", level: 14 } }), null, "autre mage du même niveau");
  assert.equal(pos(L(undefined), state), null, "pas encore reconnu"); assert.equal(pos(L(undefined, { whoPage: false }), { ...state, raw: { classFile: "MAGE", level: 14 } }), S, "addon ancien");
  const vus = [], inv = { dirty: true, bags: {}, delta: {}, removed: new Set(), spells: new Set(), turned: new Set(), quests: new Map(), skills: new Map() };
  await joue({ LIVE: { ...L("Kiara-Un"), inv, invKey: "Kiara-Un" }, state, call: async (m, p) => { vus.push(p); return {}; }, liveInvReset: () => vus.push("vidé"), loadChar() {}, setTimeout() {} }, `${fonction(APP, "liveOverlaySend")}\nreturn liveOverlaySend();`);
  assert.equal(vus.length, 1); assert.equal(vus[0].key, "Kiara-Un"); assert.equal(vus[0].identite, true);
  const c = K.getCharacter("Testeur-Alpha", []), cf = JSON.parse(K.dbs().P.prepare("SELECT data FROM character WHERE key = 'Testeur-Alpha'").get().data);
  assert.equal(liveOverlay({ key: "Testeur-Alpha", level: cf.level - 5, classFile: cf.classFile, identite: true }).skipped, undefined); assert.ok(c);
  assert.equal(liveOverlay({ key: "Testeur-Alpha", level: cf.level - 5, classFile: cf.classFile }).skipped, "autre perso");
});

test("guide : deux noms accentués proches ont chacun leur progression ; l'ancien fichier est repris", () => {
  const [a, b] = ["Aléa-Essai", "Alèa-Essai"], g = GUIDE; [a, b].forEach((k) => perso(k));
  assert.notEqual(G.progressFile(a).toLowerCase(), G.progressFile(b).toLowerCase());
  G.guideStart({ key: a, guide: g }); G.guideMark({ key: a, guide: g, step: 3 }); G.guideStart({ key: b, guide: g });
  assert.deepEqual([a, b].map((k) => JSON.parse(fs.readFileSync(G.progressFile(k), "utf8")).completed), [[`${g}:3`], []]);
  const dir = path.dirname(G.progressFile(a));
  perso("Noémie-Essai"); ecrit(path.join(dir, "No_mie-Essai.json"), JSON.stringify({ completed: [`${g}:7`], current: g }));
  assert.deepEqual(JSON.parse(fs.readFileSync(G.progressFile("Noémie-Essai"), "utf8")).completed, [`${g}:7`]); assert.ok(!fs.existsSync(path.join(dir, "No_mie-Essai.json")));
  assert.equal(path.basename(G.progressFile("Testeur-Alpha")), "Testeur-Alpha.json", "nom simple : inchangé");
  oublie(a, b, "Noémie-Essai");
});

test("disque plein pendant un guide : échec annoncé, gardé en mémoire, enregistré dès que possible", async () => {
  const key = "Testeur-Alpha", g = GUIDE, f = G.progressFile(key), vrai = fs.writeFileSync; G.guideStart({ key, guide: g }); G.guideReset({ key, guide: g });
  fs.writeFileSync = (x, ...r) => (String(x).includes("guides-progress") ? plein() : vrai(x, ...r));
  try { for (const r of [G.guideMark({ key, guide: g, step: 2 }), G.guideSkip({ key, guide: g, step: 3 }), await G.guideBack({ key }), G.guideSettings({ key, settings: { noDeathSkip: true } }), G.guideStart({ key, guide: g })]) { assert.equal(r.ok, false); assert.match(r.erreur, /non enregistrée.*disque plein/); } }
  finally { fs.writeFileSync = vrai; }
  assert.deepEqual(fs.readdirSync(path.dirname(f)).filter((n) => /tmp$/.test(n)), []);
  assert.equal(G.guideSave({ key }).ok, true); assert.ok(JSON.parse(fs.readFileSync(f, "utf8")).completed.includes(`${g}:2`), "rien de perdu");
  const vus = [], fait = joue({ call: async () => ({ ok: false, erreur: "disque plein" }), state: { key }, toast: (m) => vus.push(m), esc: String }, `${fonction(APP, "guideFait")}\nreturn guideFait;`);
  await fait("guideMark", {}); assert.match(vus[0], /disque plein/);
  assert.equal(/call\("guide(Mark|Skip|Back|Reset|Start|ProfStart)"/.test(APP), false, "toutes les actions passent par guideFait");
});

test("Conseiller : un personnage mal écrit ou ambigu est refusé, jamais remplacé par celui affiché", async () => {
  const cle = "Testeur-Alpha", g = GUIDE; showChar(cle); G.guideStart({ key: cle, guide: g });
  const avant = fs.readFileSync(G.progressFile(cle), "utf8");
  const s = spawn(process.execPath, ["--no-warnings", path.join(RACINE, "engine", "src", "mcp.js")], { env: { ...process.env }, stdio: ["pipe", "pipe", "ignore"] });
  const att = new Map(); let reste = "", n = 0;
  s.stdout.on("data", (d) => { const l = (reste + d).split("\n"); reste = l.pop(); for (const x of l) { try { const m = JSON.parse(x); att.get(m.id)?.(m); } catch { /* autre sortie */ } } });
  const dem = (method, params) => new Promise((ok) => { const id = ++n; att.set(id, ok); s.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`); });
  const outil = async (name, args) => JSON.stringify((await dem("tools/call", { name, arguments: args })).result);
  try {
    await dem("initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "essai", version: "1" } }); s.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
    assert.match(await outil("guide_ajuster", { perso: "Testeurre", action: "passer_etape" }), /Aucun personnage/);
    assert.match(await outil("guide_ajuster", { perso: "Testeur", action: "passer_etape" }), /Plusieurs personnages/);
    assert.match(await outil("perso", { perso: "Testeurre" }), /Aucun personnage/);
    assert.equal(fs.readFileSync(G.progressFile(cle), "utf8"), avant, "progression affichée intacte");
    const e = await outil("guide_ajuster", { perso: "alpha", action: "aller_a", etape: 4 }); assert.match(e, /etape\W+4\b/, "le numéro demandé est celui affiché"); assert.match(await outil("guide_etat", { perso: "alpha" }), /etape\W+4\b/);
    assert.doesNotMatch(await outil("perso", { perso: "alpha", sections: ["xp"] }), /personnage/i, "morceau de nom sans ambiguïté");
  } finally { s.stdin.end(); s.kill(); }
  assert.throws(() => K.addNote({ text: "Note pour un inconnu", perso: "Testeurre" }), /Aucun personnage/);
});

const compte = (n, f, t) => ecrit(path.join(WOW, "WTF/Account", n, "SavedVariables", f), t);
const lus = (w, ...a) => K.dbs().P.prepare(`SELECT char_key, character FROM whisper WHERE ${w} ORDER BY char_key`).all(...a).map((r) => r.char_key);
const relit = () => { for (const x of Object.values(ingestAll({ force: true, log: null }))) assert.equal(x?.error, undefined); };
test("messages privés : le personnage noté par WIM fait foi, pas l'heure", () => {
  perso("Kiara-Essai", { serveur: "Royaume" }); perso("Lioren-Essai", { serveur: "Royaume" }); const { P } = K.dbs();
  P.prepare("INSERT INTO char_event (char_key, t, kind, data) VALUES ('Lioren-Essai', 500000, 'x', '{}')").run();
  // déjà en base et rangé chez l'autre par une version précédente
  P.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg, char_key) VALUES ('Royaume', 'Kiara', 'Voisin', 500000, 1, 'Voisin', 'de WIM', 'Lioren-Essai')").run();
  const l = (m) => `{ ["type"] = 1, ["time"] = 500000, ["msg"] = "${m}", ["inbound"] = true, ["from"] = "Voisin" }`;
  compte("1", "WIM.lua", `WIM3_History = { ["Royaume"] = { ["Kiara"] = { ["Voisin"] = { ${l("de WIM")}, ${l("autre")} } }, ["Inconnue"] = { ["Voisin"] = { ${l("à personne")} } } } }`);
  relit(); attributeAll();
  assert.deepEqual([lus("msg = 'de WIM'"), lus("msg = 'autre'"), lus("msg = 'à personne'")], [["Kiara-Essai"], ["Kiara-Essai"], [null]]);
});
test("messages privés : même texte au même instant sur deux comptes, chacun garde le sien", () => {
  perso("Kiara-Autre"); const { P } = K.dbs();
  P.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg, char_key) VALUES ('journal', '', 'Meneur', 600000, 1, 'Meneur', 'Départ', NULL)").run();
  const sv = (k) => `BIGILUA_DB = { ["royaume"] = "Essai", ["messages"] = { ["meneur"] = { ["nom"] = "Meneur", ["l"] = { { ["t"] = 600000, ["s"] = "Départ", ["p"] = "${k.split("-")[0]}", ["k"] = "${k}" } } } } }`;
  const cles = ["Kiara-Autre", "Kiara-Essai", "Lioren-Essai"]; cles.forEach((k, i) => compte(String(i + 1), "BIGILUA.lua", sv(k)));
  relit(); assert.deepEqual(lus("msg = 'Départ'"), cles); relit(); assert.deepEqual(lus("msg = 'Départ'"), cles, "relu : rien en double");
  oublie("Kiara-Essai", "Lioren-Essai", "Kiara-Autre"); fs.rmSync(path.join(WOW, "WTF"), { recursive: true, force: true });
});

test("rapport de bug : prénoms et noms du groupe masqués, dans le texte et la capture", async () => {
  const { nameMask } = await import("../../app/renderer/masque.js");
  const masque = await joue({ call: async () => ({ contacts: [] }), state: { raw: {}, chars: [] }, nameMask, LIVE: { groupNames: { 0: "Calyra Dorsan", 1: "Bromir-Royaume" }, groupVus: new Set(["Ysolde Parti"]) }, liveGroup: () => [] },
    `let bugMask, bugConnus; ${fonction(APP, "bugNames")}\nreturn bugNames().then(() => bugMask);`);
  for (const n of ["Calyra", "Calyra Dorsan", "Bromir", "Ysolde"]) assert.ok(!masque(`Avec ${n} : 3/8`).includes(n), n);
});

test("question en jeu : même numéro après un /reload = nouvelle question, un envoi répété n'est posé qu'une fois", () => {
  const LIVE = {}, screenQueue = [], pose = joue({ LIVE, screenQueue, nextScreen() {}, quiJoue: () => null }, `${fonction(APP, "liveMessage")}\nreturn liveMessage;`);
  const envoie = (id, t) => { const o = [...Buffer.from(t)], total = Math.ceil(o.length / 9); for (let tour = 0; tour < 2; tour++) for (let p = 0; p < total; p++) pose({ mId: id, mTotal: total, mPart: p, ...Object.fromEntries(Array.from({ length: 9 }, (_, k) => [`b${k}`, o[p * 9 + k] || 0])) }); };
  envoie(1, "Où est la banque ?"); envoie(1, "Où est la forge ??"); envoie(2, "Où est la forge ??");
  assert.deepEqual(screenQueue.map((x) => x.text), ["Où est la banque ?", "Où est la forge ??", "Où est la forge ??"]);
  assert.doesNotMatch(lit("addon/BigiTools/Live.lua"), /MSG_MAX, msgId, msg = 279, 0, nil/);
});

test("messages privés affichés : le contact de l'ancien personnage n'est pas demandé pour le nouveau", async () => {
  const ligne = /whispers: \(\) => ([\s\S]*?), settings: renderSettings/.exec(APP)[1]; let contact = "Ancien"; const vus = [];
  await joue({ renderWhispers: async () => { await null; contact = null; }, loadWhispers: async () => { vus.push(contact); } }, `return ${ligne};`);
  assert.deepEqual(vus, [null]);
});

test("mise à jour, Mac ou archive : sans réseau, « vérification impossible » et non « à jour »", async () => {
  const bout = MAIN.slice(MAIN.indexOf("let appUpdate = null;"), MAIN.indexOf('ipcMain.handle("app:update:get"'));
  let rep = async () => { throw new TypeError("fetch failed"); };
  const v = joue({ send() {}, process: { env: {}, platform: "darwin" }, INSTALLED: true, RELEASES: {}, currentVersion: () => "1.0.0", newer: (a) => a === "v1.1.0", fetch: () => rep(), setTimeout() {}, setInterval() {}, AbortSignal },
    `${bout}\nstartAppUpdates(); return () => appUpdateCheck();`);
  assert.equal((await v()).state, "error"); rep = async () => ({ ok: false, status: 403 }); assert.equal((await v()).state, "error");
  rep = async () => ({ ok: true, json: async () => ({ tag_name: "v1.0.0" }) }); assert.equal((await v()).state, "uptodate");
  rep = async () => ({ ok: true, json: async () => ({ tag_name: "v1.1.0", html_url: "u" }) }); assert.equal((await v()).state, "available");
  rep = async () => ({ ok: false, status: 500 }); assert.equal((await v()).state, "error"); // la mise à jour trouvée reste proposée
  const clic = prend(APP, /\$\("#ver-check"\)[\s\S]*?\n\}\);/); assert.match(clic, /verRefresh\(true\);\n\s*if \(u\?\.state === "error"/, "l'échec n'est pas effacé par le rafraîchissement");
  const bulle = joue({ document: { createElement: () => ({ querySelector: () => null, remove() {} }) }, $: () => ({ appendChild: () => bulle.n++ }), esc: String }, `let updBox = null; ${fonction(APP, "showAppUpdate")}\nreturn showAppUpdate;`); bulle.n = 0;
  bulle({ state: "uptodate", version: "1.0.0" }); assert.equal(bulle.n, 0, "à jour : pas de bulle « échec »");
});

test("infobulle : prénom porté par deux personnages, ses propres sacs ne comptent pas comme « ailleurs »", async () => {
  const src = lit("engine/src/itemtips.js"), lignes = src.split("\n"), i = lignes.findIndex((l) => /const label = \(key\)/.test(l)), j = lignes.findIndex((l) => /const court = \(key\)/.test(l));
  const label = joue({ chars: [{ key: "Kiara-Un" }, { key: "Kiara-Deux" }, { key: "Lioren-Un" }] }, `${lignes.slice(j < 0 ? i : j, i + 1).join("\n")}\nreturn label;`);
  assert.deepEqual(["Kiara-Un", "Kiara-Deux", "Lioren-Un"].map(label), ["Un", "Deux", "Lioren"]);
  const U = new AddonUI();
  const infobulle = (moi, n, held) => { U.run(`TT = { l = {}, GetItem = function() return nil end, AddDoubleLine = function(s, a, b) s.l[#s.l+1] = tostring(a) .. tostring(b) end, AddLine = function(s, a) s.l[#s.l+1] = tostring(a) end, Show = function() end }
    BigiToolsKey = "${moi}" UnitName = function() return "${moi.split("-")[0]}" end UnitFullName = function() return "${moi.split("-")[0]}", "${moi.split("-")[1]}" end GetRealmName = function() return "${moi.split("-")[1]}" end
    BigiToolsItems = { c = { ["${moi}"] = { n = "${n}", m = "x" } }, m = { x = { [42] = { 100, 1, 17, 90, 12 } } }, held = { [42] = "${held}" } }`); return U; };
  const code = lit("addon/BigiTools/Tooltip.lua");
  const montre = (moi, n, held) => { infobulle(moi, n, held); U.run(`strtrim = strtrim or function(s) return (s:gsub("^%s+", ""):gsub("%s+$", "")) end TooltipDataProcessor = { AddTooltipPostCall = function(_, f) POSTE = f end } Enum = Enum or {} Enum.TooltipDataType = { Item = 0 }`); U.run(code); U.run('Fire("PLAYER_LOGIN") POSTE(TT, { id = 42 })'); return U.run('return table.concat(TT.l, "\\n")'); };
  const t = montre("Lioren-Un", "Lioren", "Lioren 3 (sacs), Deux 1 (banque)"); assert.doesNotMatch(t, /Lioren 3/); assert.match(t, /Deux 1 \(banque\)/);
  assert.match(t, /HV \(12 en vente, 1,7 vendus\/j\), dès/);
  assert.match(src, /n = \$\{q\(c\.nom\)\}/);
});

test("addon remis à une ancienne sauvegarde : version affichée et mise à jour proposée suivent", () => {
  const toc = (d, v) => ecrit(path.join(d, "Essai.toc"), `## Interface: 16001\n## Title: Essai\n## Version: ${v}\n`);
  toc(path.join(ADDONS, "Essai"), "2.0"); const vieux = path.join(SAUVE, "WoW-addons-backup-2026-12-01", "Essai"); toc(vieux, "1.0");
  ecrit(path.join(TMP, "addons-registry.json"), JSON.stringify({ essai: { key: "essai", slug: "essai", projectId: 1, title: "Essai", folders: ["Essai"], fileId: 200, fileName: "Essai-2.0.zip", display: "Essai 2.0", toc: "2.0", installedAt: "2026-12-20T00:00:00Z" } }));
  const r = A.restoreBackup(vieux); assert.equal(r.ok, true); assert.equal(r.restored, "1.0");
  const p = A.installed().find((x) => x.key === "essai"); assert.equal(p.version, "1.0"); assert.equal(p.fileId, null);
  assert.equal(A.sameVersion(p, { display: "Essai 2.0", uploaded: "2026-12-19T00:00:00Z" }), false, "la version 2.0 est de nouveau proposée");
});
