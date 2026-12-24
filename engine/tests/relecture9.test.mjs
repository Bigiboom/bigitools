// Défauts trouvés à la neuvième relecture : chaque essai échoue sur le code d'avant la correction. Faux jeu, réseau simulé, personnages inventés.
import test, { after, before } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { TMP, cleanup } from "./env.mjs";
const WOW = path.join(TMP, "monde9", "_forever_"), AD = path.join(WOW, "Interface", "AddOns"), SV = path.join(WOW, "WTF/Account/UN/SavedVariables");
process.env.BIGITOOLS_WOW_DIR = WOW; process.env.BIGITOOLS_BACKUPS = path.join(TMP, "sauvegardes9");
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
for (const d of [AD, SV, path.join(WOW, "Logs"), process.env.BIGITOOLS_BACKUPS]) fs.mkdirSync(d, { recursive: true });
const RACINE = new URL("../../", import.meta.url), lit = (f) => fs.readFileSync(new URL(f, RACINE), "utf8").replace(/\r/g, "");
const prend = (src, re) => { const m = re.exec(src); assert.ok(m, `introuvable : ${re}`); return m[0]; }, joue = (deps, corps) => new Function(...Object.keys(deps), corps)(...Object.values(deps));
const erreur = (code) => Object.assign(new Error(code), { code, syscall: "write" });
// écritures dont le chemin correspond : refusées le temps de fn
const bloque = async (re, code, fn) => { const o = {}; for (const k of ["copyFileSync", "writeFileSync", "renameSync"]) { o[k] = fs[k]; fs[k] = (...x) => { if (x.slice(0, 2).some((y) => re.test(String(y)))) throw erreur(code); return o[k](...x); }; } try { return await fn(); } finally { Object.assign(fs, o); } };
const imp = (f) => import(`../src/${f}.js`), I = await imp("bigiui"), KN = await imp("knowledge"), INV = await imp("inventory"), { ingestAll } = await imp("ingest"), { toLua } = await imp("guideplan"), LO = await imp("liveoverlay"), { ingestLogs, attributeAll } = await imp("logs"), { P, G } = KN.dbs();
const MASQUE = await import("../../app/renderer/masque.js"), CODEC = await import("../../app/renderer/livecodec.js");
after(cleanup);
const now = Math.floor(Date.now() / 1000);
const perso = (cle, o = {}) => ({ name: cle.split("-")[0], realm: cle.split("-")[1], class: "Mage", classFile: "MAGE", race: "Orc", raceFile: "Orc", faction: "Horde", level: 30, money: 100, updated: now - 100, ts: { identity: now - 100, bags: now - 100, quests: now - 100, completed: now - 100 }, quests: [], completedQuests: [], events: [], ...o });
const releve = (chars) => { ecrit(path.join(SV, "BigiTools.lua"), `BigiToolsDB = ${toLua({ chars })}\n`); for (const x of Object.values(ingestAll({ log: null, force: false }))) assert.equal(x.error, undefined); INV.invalidateHoldings(); };
const vide = () => { P.exec("DELETE FROM character; DELETE FROM whisper; DELETE FROM retire; DELETE FROM log_file; DELETE FROM ingest_state; DELETE FROM section_history; DELETE FROM char_event; DELETE FROM play_session"); try { P.exec("DELETE FROM renomme"); } catch { /* absente avant */ } for (const f of ["WIM.lua", "BIGILUA.lua"]) fs.rmSync(path.join(SV, f), { force: true }); };
const EPEE = G.prepare("SELECT id FROM item WHERE bonding = 2 AND quality = 2 AND class = 2 AND sell_price BETWEEN 100 AND 5000 ORDER BY id LIMIT 1").get().id;
const prix = (ah, v) => P.prepare("INSERT OR REPLACE INTO ah_latest (ah, item_key, item_id, price, last_day) VALUES (?, ?, ?, ?, ?)").run(ah, String(EPEE), EPEE, v, KN.today());
before(() => { prix("PvP Horde", 500000); prix("PvE Horde", 10000); });

// ------------------------------------------------------------------ BigiUI et addon
const toc = (v) => `## Interface: 16001\n## Title: X\n## Version: ${v}\n`;
const addon = (b, n, v = "1.0", plus = "") => { ecrit(path.join(b, n, `${n}.toc`), `${toc(v)}A.lua\n${plus}`); ecrit(path.join(b, n, "A.lua"), `-- ${v}\n`); };
const LIV = path.join(TMP, "paquet9"); addon(LIV, "BigiTools", "1.0.7", "Neuf.lua\n"); ecrit(path.join(LIV, "BigiTools/Neuf.lua"), "--\n"); addon(LIV, "BIGILUA");
const paquet = { bigitools: path.join(LIV, "BigiTools"), bigiui: path.join(LIV, "BIGILUA") }, ferme = { ouvert: async () => false };
const jeu = (n) => { const w = path.join(TMP, `jeu9-${n}`, "_forever_"); ecrit(path.join(w, ".flavor.info"), "Product Flavor!STRING:0\nwowf\n"); fs.mkdirSync(path.join(w, "Interface/AddOns"), { recursive: true }); return w; };

test("1. mise à jour de l'addon coupée entre les deux renommages : l'ancien revient au lancement, sinon l'app le dit", async () => {
  const w = jeu("addon"), f = path.join(w, "Interface"), main = lit("app/main.js"), remet = joue({ fs, path }, `${prend(main, /^function remetAddon\([\s\S]*?\n\}/m)}\nreturn remetAddon;`);
  addon(f, "BigiTools", "1.0.6"); fs.renameSync(path.join(f, "BigiTools"), path.join(f, ".BigiTools.remplace"));
  await bloque(/BigiTools\.remplace/, "EBUSY", () => assert.equal(remet(w), false)); assert.equal(remet(w), true);
  assert.ok(fs.existsSync(path.join(f, "AddOns/BigiTools/A.lua"))); assert.equal(remet(w), false); assert.equal(remet(null), false);
  fs.renameSync(path.join(f, "AddOns"), path.join(f, "AddOns.old")); fs.mkdirSync(path.join(f, ".BigiTools.remplace")); assert.equal(remet(w), false, "dossier AddOns absent : une autre reprise s'en charge");
  assert.match(main, /remetAddon\(WOW_DIR\);[^\n]*\n\s*startService\(\)/); assert.match(lit("app/renderer/app.js"), /s\.addon\?\.have \|\| s\.addon\?\.coupe/);
});

test("2. retour à l'ancienne interface : l'addon BigiTools récent reste en entier, jamais un ancien avec des fichiers neufs", async () => {
  const pret = async (n) => { const w = jeu(n); addon(path.join(w, "Interface/AddOns"), "BigiTools", "1.0.6"); addon(path.join(w, "Interface/AddOns"), "Details"); await I.installe(w, paquet, ferme); ecrit(path.join(w, "Interface/AddOns/BigiTools/Plan.lua"), "-- plan récent\n"); return w; };
  const la = (w, f) => fs.existsSync(path.join(w, "Interface/AddOns/BigiTools", f)), restes = (w) => fs.readdirSync(path.join(w, "Interface")).filter((n) => /^BigiTools/.test(n));
  for (const collecte of [true, false]) {
    const w = await pret(`retour-${collecte}`), r = await I.revient(w, { ...ferme, collecte });
    assert.equal(I.versionDe(path.join(w, "Interface/AddOns/BigiTools")), "1.0.7"); assert.ok(la(w, "Neuf.lua") && la(w, "Plan.lua")); assert.equal(r.partiel, undefined); assert.deepEqual(restes(w), []);
  }
  // copie impossible : l'ancien addon reste tel quel, sans fichier neuf, et l'essai suivant finit le travail
  const w = await pret("retour-bloque"), cf = fs.promises.copyFile; fs.promises.copyFile = async (a, b) => { if (/BigiTools\.nouveau-/.test(b)) throw erreur("ENOSPC"); return cf(a, b); };
  let r; try { r = await I.revient(w, { ...ferme, collecte: true }); } finally { fs.promises.copyFile = cf; }
  assert.equal(r.partiel, true); assert.equal(r.collecte, false); assert.equal(la(w, "Plan.lua"), false);
  assert.equal((await I.repare(w, ferme)).resultat, "terminee"); assert.equal(I.versionDe(path.join(w, "Interface/AddOns/BigiTools")), "1.0.7"); assert.match(fs.readFileSync(path.join(w, "Interface/AddOns/BigiTools/Plan.lua"), "utf8"), /récent/);
});

test("3. reprise après une coupure, liste d'addons occupée : la copie des choix est gardée jusqu'à ce qu'elle serve", async () => {
  const w = jeu("liste"), d = path.join(TMP, "jeu9-liste-coupe", "_forever_"), f = "WTF/Account/1/Royaume/Lea-Un/AddOns.txt", choix = path.join(d, f);
  addon(path.join(w, "Interface/AddOns"), "Details"); ecrit(path.join(w, f), "Details: disabled\r\n");
  await I.installe(w, paquet, { ...ferme, crochet: (q, de) => { if (q === "renomme" && /AddOns\.nouveau-/.test(de) && !fs.existsSync(d)) fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } });
  ecrit(choix, "BigiTools: enabled\r\n"); const occupe = (o = {}) => bloque(/Lea-Un[\\/]AddOns\.txt/, "EBUSY", () => I.repare(d, { ...ferme, ...o })), copies = () => fs.readdirSync(d).filter((n) => /^WTF\.(encours|ecarte)/.test(n));
  const r = await occupe(); assert.equal(r.resultat, "annulee"); assert.deepEqual(r.restes, [f.toLowerCase()]); assert.equal(copies().length, 1); assert.equal(I.etat(d).interrompu, true);
  assert.equal((await occupe({ compte: false })).resultat, "partielle"); assert.equal(copies().length, 1);
  assert.equal((await I.repare(d, ferme)).resultat, "terminee"); assert.equal(fs.readFileSync(choix, "utf8"), "BigiTools: enabled\r\nDetails: disabled\r\n"); assert.deepEqual(copies(), []); assert.equal(I.etat(d).interrompu, false); assert.equal(await I.repare(d, ferme), null);
});

// ------------------------------------------------------------------ personnages
test("4. deux mages du même niveau : la position en direct n'est jamais celle de l'autre, et reste juste après deux niveaux", async () => {
  vide(); const T = await imp("travel"), A = "Alpha-Essai", B = "Beta-Essai", f = path.join(TMP, "live.json");
  const pos = (x) => ({ position: { mapID: 1411, x, y: 50 } }); releve({ [A]: perso(A, pos(10)), [B]: perso(B, pos(20)) });
  const direct = (o) => fs.writeFileSync(f, JSON.stringify({ mapID: 1411, x: 60, y: 50, classFile: "MAGE", level: 30, quest: 0, savedAt: Date.now(), ...o })), page = (k) => ({ pages: { 8: { who: CODEC.liveHash(k), plan: 0 } }, identite: true });
  fs.rmSync(f, { force: true }); const repos = T.playerWorld(A); assert.ok(repos);
  direct(page(B)); assert.deepEqual(T.playerWorld(A), repos); assert.notDeepEqual(T.playerWorld(B), T.playerWorld(A));
  direct({ ...page(A), level: 33 }); assert.notDeepEqual(T.playerWorld(A), repos);
  direct({}); assert.deepEqual(T.playerWorld(A), repos, "addon d'avant, deux personnages possibles"); direct({ identite: true, pages: {} }); assert.deepEqual(T.playerWorld(A), repos, "pas encore annoncé");
  releve({ [A]: perso(A, { ...pos(10), updated: now }), [B]: perso(B, { ...pos(20), level: 5, updated: now }) }); direct({}); assert.notDeepEqual(T.playerWorld(A), repos, "un seul possible"); fs.rmSync(f);
});

const wim = (realm, qui, ...l) => ecrit(path.join(SV, "WIM.lua"), `WIM3_History = { ["${realm}"] = { ["${qui}"] = { ["Voisin"] = { ${l.map(([t, m]) => `{ ["type"] = 1, ["time"] = ${t}, ["msg"] = "${m}", ["inbound"] = true, ["from"] = "Voisin" }`).join(", ")} } } } }`);
const chez = (m) => P.prepare("SELECT char_key k FROM whisper WHERE msg = ?").all(m).map((r) => r.k);
test("6. message d'un personnage pas encore relevé : jamais chez son homonyme, puis chez lui dès qu'il arrive", () => {
  const D = "Kiara-Deux", U = "Kiara-Un", joueD = { events: [{ t: 700000, kind: "x" }] };
  vide(); wim("Serveur", U, [700000, "nom complet"]); releve({ [D]: perso(D, joueD) }); attributeAll(); assert.deepEqual(chez("nom complet"), [null]);
  releve({ [D]: perso(D, joueD), [U]: perso(U) }); attributeAll(); assert.deepEqual(chez("nom complet"), [U]);
  // royaume porté par un autre personnage connu, puis serveur relevé par l'addon et différent
  vide(); wim("Un", "Kiara", [700000, "royaume"]); releve({ [D]: perso(D, joueD), "Lioren-Un": perso("Lioren-Un") }); attributeAll(); assert.deepEqual(chez("royaume"), [null]);
  vide(); wim("Bleu", "Kiara", [700000, "serveur"]); releve({ [D]: perso(D, { ...joueD, serveur: "Rouge" }) }); attributeAll(); assert.deepEqual(chez("serveur"), [null]);
  // rangé chez l'homonyme faute de mieux : revu à l'arrivée du bon, fichier de WIM inchangé
  vide(); wim("Un", "Kiara", [700000, "revu"]); releve({ [D]: perso(D, joueD) }); attributeAll(); releve({ [D]: perso(D, joueD), [U]: perso(U) }); attributeAll(); assert.deepEqual(chez("revu"), [U]);
  // messagerie BigiUI : la clé complète est retenue en attendant
  vide(); ecrit(path.join(SV, "BIGILUA.lua"), `BIGILUA_DB = { ["royaume"] = "Serveur", ["messages"] = { ["voisin"] = { ["nom"] = "Voisin", ["l"] = { { ["t"] = 700000, ["s"] = "bigiui", ["p"] = "Kiara", ["k"] = "${U}" } } } } }`);
  releve({ [D]: perso(D, joueD) }); attributeAll(); assert.deepEqual(chez("bigiui"), [null]); releve({ [D]: perso(D, joueD), [U]: perso(U) }); attributeAll(); assert.deepEqual(chez("bigiui"), [U]);
});

const p2 = (n) => String(n).padStart(2, "0"), ligneChat = (t, s) => { const d = new Date(t * 1000); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.100  ${s}\n`; };
test("7. « ok » reçu puis envoyé : les deux comptent ; un doublon se reconnaît au sens, au contact et à la source", async () => {
  vide(); const t = now - 5000, f = path.join(WOW, "Logs/WoWChatLog.txt"), n = () => P.prepare("SELECT COUNT(*) n FROM whisper").get().n;
  fs.writeFileSync(f, [ligneChat(t, "Li chuchote : ok"), ligneChat(t + 1, "À Li : ok"), ligneChat(t + 2, "Liora chuchote : ok"), ligneChat(t + 3, "Li chuchote : ok"), ligneChat(t + 4, "À Liora : ok"), ligneChat(t + 5, "À Li : ok")].join(""));
  await ingestLogs(); assert.equal(n(), 6); P.exec("DELETE FROM log_file"); await ingestLogs(); assert.equal(n(), 6, "relu");
  // déjà dans WIM : pas doublé, mais seulement le même message
  vide(); const w = P.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg) VALUES ('Serveur', 'Alpha', ?, ?, 1, 'x', 'ok')"); w.run("Li-Un", t + 1);
  await ingestLogs(); assert.equal(n(), 6); fs.rmSync(f);
});

const sac = (...l) => ({ 0: { size: 16, items: l.map((x, i) => ({ slot: i + 1, id: EPEE, count: 1, link: `|Hitem:${EPEE}::|h[x]|h`, ...x })) } });
test("8. deux personnages de la Horde, serveurs PvP et PvE : chacun son hôtel des ventes", async () => {
  vide(); const A = "Alpha-Essai", B = "Beta-Essai", C = "Gamma-PvE", valeur = (k) => INV.inventoryView(k).rows[0].ah.value, PR = await imp("prices");
  releve({ [A]: perso(A, { regles: "PvP", bags: sac({}) }), [B]: perso(B, { regles: "PvE", bags: sac({}) }), [C]: perso(C, { bags: sac({}) }) });
  assert.deepEqual([valeur(A), valeur(B), valeur(C)], [500000, 10000, 10000]); assert.equal(INV.itemMarket(EPEE, B).ah.value, 10000);
  assert.deepEqual((await imp("market")).stockToSell().rows.filter((r) => r.id === EPEE).map((r) => r.market).sort(), ["PvE Horde", "PvP Horde"]);
  assert.equal(PR.marketOf({ faction: "Horde", regles: "RP" }), "RP Horde", "aucun prix relevé : jamais ceux d'un autre serveur"); assert.equal(PR.itemPrice(EPEE, { market: "RP Horde" }).auctionator, null);
  assert.equal(PR.marketOf("Horde"), "PvP Horde");
});

test("9. deux exemplaires, un lié et un vendable : le bon reste lié quand il change de case", () => {
  vide(); const K = "Alpha-Essai", etat = () => { INV.invalidateHoldings(); return INV.inventoryView(K).rows.map((r) => `${r.verdict} ${r.count}`).sort(); };
  const direct = (slots, plus = {}) => LO.liveOverlay({ key: K, classFile: "MAGE", level: 30, bags: { 0: { size: 16, slots, ...plus } } }), neuf = () => { vide(); releve({ [K]: perso(K, { bags: sac({ bound: true }, {}) }) }); };
  neuf(); assert.deepEqual(etat(), ["hv 1", "pnj 1"]); direct({ 1: [0, 0], 9: [EPEE, 1] }); assert.deepEqual(etat(), ["hv 1", "pnj 1"], "addon d'avant : jamais annoncé à vendre sans certitude");
  neuf(); direct({ 1: [0, 0], 9: [EPEE, 1, 1] }); assert.deepEqual(etat(), ["hv 1", "pnj 1"]);
  neuf(); direct({ 1: [0, 0], 2: [EPEE, 1, 0], 9: [EPEE, 1, 0] }); assert.deepEqual(etat(), ["hv 2"], "le jeu les dit vendables tous les deux");
  neuf(); direct({ 4: [EPEE, 1, 0], 5: [EPEE, 1, 1] }, { full: true }); direct({ 5: [0, 0] }); assert.deepEqual(etat(), ["hv 1"], "l'exemplaire lié est parti");
  // décodage : nouveau type et ancien type, dans la même page
  const bits = (l) => l.map(([v, n]) => v.toString(2).padStart(n, "0")).join(""), tete = CODEC.LIVE_HEAD.map(([k, n]) => [k === "version" ? 4 : k === "page" ? 5 : 1, n]);
  const recs = [[7, 3], [3, 2], [0, 2], [2, 2], [0, 4], [9, 6], [EPEE, 20], [3, 10], [1, 1], [1, 3], [0, 4], [4, 6], [EPEE, 20], [2, 10]], somme = [...tete, ...recs].reduce((s, [v]) => s + v, 7) % 65536;
  const st = CODEC.liveParse([...bits(tete), ...bits(recs).padEnd(480, "0"), ...bits([[7, 8], [somme, 16]])].map(Number), 4); assert.ok(st, "page lue");
  assert.deepEqual(st.records.map((r) => [r.type, r.bag, r.slot, r.item, r.count, r.lie]), [[1, 0, 9, EPEE, 3, 1], [1, 0, 4, EPEE, 2, undefined]]);
});

test("10. version de numéro inférieur publiée plus tard : jamais installée d'office", async () => {
  const vrai = globalThis.fetch, jour = (n) => new Date(Date.now() + n * 864e5).toISOString(), fichier = (id, v, le) => ({ id, name: `n9-${v}.zip`, display: v, type: "release", versions: ["1.60.1"], uploaded_at: le });
  const files = [fichier(1, "1.1", jour(1))]; let telecharge = 0;
  globalThis.fetch = async (u) => { if (String(u).startsWith("https://api.cfwidget.com/")) return new Response(JSON.stringify({ id: 9009, title: "n9", urls: { curseforge: "https://www.curseforge.com/wow/addons/n9" }, files })); telecharge++; throw new TypeError("fetch failed"); };
  try {
    ecrit(path.join(AD, "Neuf9/Neuf9.toc"), `${toc("1.2")}## X-Curse-Project-ID: 9009\n`); const A = await import(`../src/addons.js?essai=${Math.random()}`), ligne = (c) => c.addons.find((x) => x.folders.includes("Neuf9"));
    const c = await A.checkUpdates(); assert.match(ligne(c).note || "", /numéro inférieur/); assert.equal(ligne(c).status, "update", "toujours proposée au clic");
    for (const auto of [true, false]) await A.updateAll({ check: c, auto }); assert.equal(telecharge, 0);
    files.push(fichier(2, "1.3", jour(2))); const B = await import(`../src/addons.js?essai=${Math.random()}`), d = ligne(await B.checkUpdates()); assert.equal(d.status, "update"); assert.ok(!d.inferieure);
  } finally { globalThis.fetch = vrai; fs.rmSync(path.join(AD, "Neuf9"), { recursive: true, force: true }); }
});

// ------------------------------------------------------------------ app
test("11. personnage affiché impossible à enregistrer : question refusée, jamais posée pour le personnage d'avant", async () => {
  const main = lit("app/main.js"), f = path.join(TMP, "shown9.json"), bloc = prend(main, /ipcMain\.handle\("chat:send"[\s\S]*?\n  let route = null;/);
  const lance = (ecritJSON) => { let h; joue({ ipcMain: { handle: (_, g) => (h = g) }, pool: {}, mcpPret: () => null, writeJSON: ecritJSON, readJSON: (x, d) => { try { return JSON.parse(fs.readFileSync(x, "utf8")); } catch { return d; } }, SHOWN_FILE: f, disque: () => "Disque plein." }, `let sending = false, stops = 0;\n${bloc}\nreturn { parti: true }; });`); return (k) => h(null, { prompt: "?", charKey: k }); };
  const plein = lance(() => { throw erreur("ENOSPC"); });
  assert.equal((await lance((x, v) => fs.writeFileSync(x, JSON.stringify(v)))("Alpha-Essai")).parti, true);
  assert.match((await plein("Beta-Essai")).error || "", /non envoyée.*Disque plein/); assert.equal((await plein("Alpha-Essai")).parti, true, "déjà le bon");
});

test("12. rapport de bug : noms courts et sans majuscule masqués dans une phrase, mots courants gardés", () => {
  const m = MASQUE.nameMask(["Li", "Calyra", "Le", "Éloïse"]);
  assert.equal(m("Avec Li, calyra", "X"), "Avec X, X"); assert.equal(m("CALYRA et li, éloïse", "X"), "X et X, X");
  assert.equal(m("le guide de Le : la lisière", "X"), "le guide de X : la lisière"); assert.equal(m("le", "X"), "X");
});

test("13. jeu mis à jour, tables impossibles à télécharger : l'état dit quelle version est vraiment en place", async () => {
  const src = lit("engine/src/updates.js"), f = path.join(TMP, "etat-maj.json");
  // la vraie fonction, avec un téléchargement en échec et une construction sans effet
  const corps = src.slice(src.indexOf("export function gameDataState"), src.indexOf("// ---------------------------------------------------------------- 2. notes")).replace(/^export /gm, "");
  let st = { sources: { client: "1.60.1", questiedb: "a", schema: 3 } }; let enLigne = false, construit = 0; const lu = () => JSON.parse(JSON.stringify(st));
  const o = joue({ load: lu, save: (s) => { st = JSON.parse(JSON.stringify(s)); }, GAMEDATA_SCHEMA: 3, GAME_DB: f, fs: { existsSync: (x) => x === f }, gameDBSaine: () => true, swapPendingGameDB: () => false, sourcesCompletes: () => true, packDir: () => "x", refreshPack: async () => ({}), sourcesSignature: () => ({ client: "1.60.2", questiedb: "a", schema: 3 }), downloadSources: async () => { if (!enLigne) throw new Error("hors ligne"); }, closeGameDB() {}, buildGameDB: () => construit++ }, `${corps}\nreturn { checkGameData, gameDataState };`);
  assert.equal((await o.checkGameData()).differe, true); assert.deepEqual(o.gameDataState().retard, { de: "1.60.1", vers: "1.60.2" }); assert.equal(construit, 0);
  const r = await o.checkGameData({ force: true }); assert.equal(construit, 1); assert.equal(r.client, "1.60.1"); assert.deepEqual(o.gameDataState().retard, { de: "1.60.1", vers: "1.60.2" });
  enLigne = true; assert.equal((await o.checkGameData()).client, "1.60.2"); assert.equal(o.gameDataState().retard, null);
});

test("14. personnage renommé : objectif et notes suivent", async () => {
  vide(); const GO = await imp("goal"), A = "Alpha-Essai", B = "Beta-Essai", guid = "Player-9-A"; releve({ [A]: perso(A, { guid }) });
  GO.setGoal(A, { kind: "niveau", target: 40, label: "Niveau 40" }); KN.addNote({ text: "Note de personnage 9", perso: A }); KN.addNote({ text: "Note commune 9" });
  releve({ [A]: perso(A, { guid }), [B]: perso(B, { guid, updated: now }) });
  assert.equal(GO.getGoal(B)?.label, "Niveau 40"); assert.deepEqual(KN.notes(B).filter((n) => / 9$/.test(n.text)).map((n) => n.perso).sort(), [B, "tous"]);
  // messagerie d'avant le changement de nom, relue ensuite : toujours à lui
  wim("Essai", "Alpha", [800000, "avant"]); releve({ [A]: perso(A, { guid }), [B]: perso(B, { guid, updated: now + 1 }) }); assert.deepEqual(chez("avant"), [B]);
  P.exec("DELETE FROM goal; DELETE FROM player_note WHERE text LIKE '% 9'");
});

test("15. exemplaires lié et non lié : l'infobulle dit les deux conseils, quel que soit l'ordre des sacs", async () => {
  const T = await imp("itemtips"), K = "Alpha-Essai", dit = [];
  for (const l of [[{ bound: true }, {}], [{}, { bound: true }]]) { vide(); releve({ [K]: perso(K, { regles: "PvP", bags: sac(...l) }) }); dit.push((await T.computeItemTips()).chars[K].v.get(EPEE)); }
  assert.equal(dit[0], dit[1]); assert.match(dit[0], /^m:lié, marchand ; non lié, HV \(.* net\)$/);
  vide(); releve({ [K]: perso(K, { regles: "PvP", bags: sac({ bound: true }, { bound: true }) }) }); assert.match((await T.computeItemTips()).chars[K].v.get(EPEE), /^p/);
});

test("18. disque plein pendant l'écriture des fichiers de l'addon : l'ancien reste entier, l'échec est dit", async () => {
  vide(); const K = "Alpha-Essai", dir = path.join(AD, "BigiTools"); releve({ [K]: perso(K, { regles: "PvP", bags: sac({}) }) }); fs.mkdirSync(dir, { recursive: true });
  const N = await imp("needs"), T = await imp("itemtips"), ecrire = fs.writeFileSync, deja = "-- fichier d'avant, entier\n";
  for (const [nom, fn] of [["Needs.lua", N.writeNeeds], ["ItemTips.lua", T.writeItemTips]]) {
    const f = path.join(dir, nom); ecrire(f, deja); fs.writeFileSync = (x, t, ...r) => { if (!String(x).startsWith(dir)) return ecrire(x, t, ...r); ecrire(x, String(t).slice(0, 20)); throw erreur("ENOSPC"); };
    try { await assert.rejects(fn(), { code: "ENOSPC" }); } finally { fs.writeFileSync = ecrire; }
    assert.equal(fs.readFileSync(f, "utf8"), deja); assert.equal(await fn(), true); assert.notEqual(fs.readFileSync(f, "utf8"), deja); assert.deepEqual(fs.readdirSync(dir).filter((n) => /tmp$/.test(n)), []);
  }
  const envois = [], rate = joue({ send: (e) => envois.push(e) }, `${prend(lit("engine/src/service.js"), /^const rate = .*$/m)}\nreturn rate;`); rate("infobulle d'objet", erreur("ENOSPC")); assert.deepEqual(envois[1], { event: "ecriture", data: { quoi: "infobulle d'objet", plein: true, code: "ENOSPC" } });
});
