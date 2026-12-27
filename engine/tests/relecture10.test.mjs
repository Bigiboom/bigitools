// Défauts trouvés à la dixième relecture : chaque essai échoue sur le code d'avant la correction. Faux jeu, réseau simulé, personnages inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { spawnSync } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { TMP, cleanup } from "./env.mjs";
const WOW = path.join(TMP, "monde10", "_forever_"), AD = path.join(WOW, "Interface", "AddOns"), SV = path.join(WOW, "WTF/Account/UN/SavedVariables");
process.env.BIGITOOLS_WOW_DIR = WOW; process.env.BIGITOOLS_BACKUPS = path.join(TMP, "sauvegardes10");
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
for (const d of [AD, SV, path.join(WOW, "Logs"), process.env.BIGITOOLS_BACKUPS]) fs.mkdirSync(d, { recursive: true });
const RACINE = new URL("../../", import.meta.url), lit = (f) => fs.readFileSync(new URL(f, RACINE), "utf8").replace(/\r/g, "");
const imp = (f) => import(`../src/${f}.js`), I = await imp("bigiui"), KN = await imp("knowledge"), INV = await imp("inventory"), ING = await imp("ingest"), { toLua } = await imp("guideplan"), LO = await imp("liveoverlay"), LOGS = await imp("logs"), A = await imp("addons"), RS = await imp("resume"), { P, G } = KN.dbs();
after(cleanup);
const now = Math.floor(Date.now() / 1000), D = "Kiara-Deux", U = "Kiara-Un";
const perso = (cle, o = {}) => ({ name: cle.split("-")[0], realm: cle.split("-")[1], class: "Mage", classFile: "MAGE", race: "Orc", raceFile: "Orc", faction: "Horde", level: 30, money: 100, updated: now - 100, ts: { identity: now - 100, bags: now - 100, quests: now - 100, completed: now - 100 }, quests: [], completedQuests: [], events: [], ...o });
const releve = (chars, force = false) => { ecrit(path.join(SV, "BigiTools.lua"), `BigiToolsDB = ${toLua({ chars })}\n`); for (const x of Object.values(ING.ingestAll({ log: null, force }))) assert.equal(x.error, undefined); INV.invalidateHoldings(); LOGS.attributeAll(); };
const vide = () => { P.exec("DELETE FROM character; DELETE FROM whisper; DELETE FROM retire; DELETE FROM ingest_state; DELETE FROM section_history; DELETE FROM char_event; DELETE FROM play_session"); fs.rmSync(path.join(SV, "WIM.lua"), { force: true }); fs.rmSync(path.join(WOW, "WTF/Account/UN/93"), { recursive: true, force: true }); };
const joueurs = (...l) => { for (const n of l) fs.mkdirSync(path.join(WOW, "WTF/Account/UN/93", n), { recursive: true }); };
const wim = (...l) => ecrit(path.join(SV, "WIM.lua"), `WIM3_History = { [""] = { ["Kiara"] = { ["Voisin"] = { ${l.map(([t, m]) => `{ ["type"] = 1, ["time"] = ${t}, ["msg"] = "${m}", ["inbound"] = true, ["from"] = "Voisin" }`).join(", ")} } } } }`);
const chez = (m) => P.prepare("SELECT char_key k FROM whisper WHERE msg = ?").get(m)?.k, joue = (t) => ({ events: [{ t, kind: "levelup" }] });
const toc = (v) => `## Interface: 16001\n## Title: X\n## Version: ${v}\n`;
const addon = (b, n, v = "1.0", plus = "") => { ecrit(path.join(b, n, `${n}.toc`), `${toc(v)}${plus}A.lua\n`); ecrit(path.join(b, n, "A.lua"), `-- ${v}\n`); };
const LIV = path.join(TMP, "paquet10"); addon(LIV, "BigiTools", "1.0.7"); addon(LIV, "BIGILUA");
const paquet = { bigitools: path.join(LIV, "BigiTools"), bigiui: path.join(LIV, "BIGILUA") }, ferme = { ouvert: async () => false };
const jeu = (n) => { const w = path.join(TMP, `jeu10-${n}`, "_forever_"); ecrit(path.join(w, ".flavor.info"), "Product Flavor!STRING:0\nwowf\n"); fs.mkdirSync(path.join(w, "Interface/AddOns"), { recursive: true }); return w; };

test("1. même prénom, royaume vide : un message n'est donné qu'au vu des personnages du jeu ou de l'heure de jeu", () => {
  vide(); joueurs(D, U); wim([700000, "pour Un"], [now - 100, "pour Deux"]);
  releve({ [D]: perso(D, joue(now - 100)) }); assert.equal(chez("pour Un"), null, "Kiara-Un existe dans le jeu, pas encore dans l'app"); assert.equal(chez("pour Deux"), D);
  releve({ [D]: perso(D, joue(now - 100)), [U]: perso(U, joue(700000)) }); assert.equal(chez("pour Un"), U); assert.equal(chez("pour Deux"), D);
  // un seul personnage de ce prénom dans le jeu : c'est lui, même sans session connue
  vide(); joueurs(D, "Lioren-Un"); wim([700000, "seul"]); releve({ [D]: perso(D) }); assert.equal(chez("seul"), D);
  // rien dans le jeu pour le prouver : non rattaché
  vide(); wim([700000, "sans preuve"]); releve({ [D]: perso(D) }); assert.equal(chez("sans preuve"), null);
});

test("2. personnage retiré de l'app : ses messages restent les siens, avant et après son retour", () => {
  vide(); wim([700000, "pour Un"], [now - 100, "pour Deux"]); const un = perso(U, { ...joue(700000), updated: now - 9000 }), deux = perso(D, joue(now - 100));
  releve({ [D]: deux, [U]: un }); assert.equal(chez("pour Un"), U); assert.equal(chez("pour Deux"), D);
  assert.equal(ING.retirePerso(P, U), true); wim([700000, "pour Un"], [now - 100, "pour Deux"], [900000, "nouveau"]);
  releve({ [D]: { ...deux, updated: now }, [U]: un }); assert.equal(chez("pour Un"), U); assert.equal(chez("nouveau"), null);
  releve({ [D]: { ...deux, updated: now }, [U]: { ...un, updated: now + 5 } }); assert.equal(chez("pour Un"), U); assert.equal(chez("pour Deux"), D);
});

const lien = (id, n) => `|cnIQ1:|Hitem:${id}::::::::20:::::|h[${n}]|h|r`;
const sacs = () => KN.getCharacter(U, ["bags"]).bags.map((x) => [x.id, x.count]);
test("3. sacs triés et objet ramassé en direct : le Conseiller les voit, et une relecture forcée ne ramène pas les anciens", () => {
  vide(); releve({ [U]: perso(U, { bags: { 0: { size: 16, items: [{ slot: 1, id: 2589, count: 10, link: lien(2589, "Étoffe de lin") }, { slot: 2, id: 6948, count: 1, link: lien(6948, "Pierre de foyer") }] } } }) });
  assert.equal(LO.liveOverlay({ key: U, level: 30, classFile: "MAGE", bags: { 0: { size: 16, full: true, slots: { 1: [6948, 1, 1], 2: [2589, 20, 0], 3: [929, 3, 0] } } } }).changed, true);
  const vus = [[6948, 1], [2589, 20], [929, 3]]; assert.deepEqual(sacs(), vus); assert.ok(KN.getCharacter(U, ["bags"]).bags.every((x) => x.name));
  ING.ingestAll({ log: null, force: true }); assert.deepEqual(sacs(), vus, "relecture forcée du même relevé");
  releve({ [U]: perso(U, { updated: now + 9, bags: { 0: { size: 16, items: [{ slot: 1, id: 2589, count: 4, link: lien(2589, "Étoffe de lin") }] } } }) }); assert.deepEqual(sacs(), [[2589, 4]], "un relevé plus récent remplace tout");
});

test("4. une quête prise et rendue compte pour une ; une variante exclusive d'une quête rendue n'est plus proposée", () => {
  vide(); releve({ [U]: perso(U, { events: [{ t: now - 2900, kind: "quest_accepted", questID: 16 }, { t: now - 2000, kind: "quest_turned_in", questID: 16, xp: 100 }] }) });
  P.prepare("INSERT INTO play_session VALUES (?, ?, ?, 'combat', 'x', '{\"combatMs\":0}')").run(U, now - 3000, now - 1000);
  assert.equal(LOGS.sessions(U, { limit: 5 })[0].quests, 1);
  let essais = 0; for (const q of G.prepare("SELECT id, level, zone_id, data FROM quest WHERE zone_id > 0 AND level BETWEEN 1 AND 60").all()) {
    const d = JSON.parse(q.data || "{}"); if (!d.exclusiveTo?.length || essais >= 5) continue;
    const propose = (faites) => { P.prepare("UPDATE character SET data = ? WHERE key = ?").run(JSON.stringify(perso(U, { level: q.level, completedQuests: faites })), U); return RS.pickableQuests(U, [q.zone_id], 999).some((x) => x.id === q.id); };
    if (!propose([])) continue; essais++; assert.equal(propose([d.exclusiveTo[0]]), false, `quête ${q.id}`);
  }
  assert.ok(essais >= 3, `${essais} quêtes essayées`);
});

test("5. « Mon addon 2.1.0 (1.60.1) » : la version du jeu n'est pas celle de l'addon", () => {
  const f = (display, versions = ["1.60.1"]) => ({ display, name: "x.zip", versions, uploaded: "2026-12-22T00:00:00Z" }), s = (toc, x) => A.sameVersion({ tocVersion: toc, installedAt: "2026-12-23T00:00:00Z" }, x);
  assert.equal(s("2.0.0", f("Haute 2.1.0 (1.60.1)")), false); assert.equal(s("2.1.0", f("Haute 2.1.0 (1.60.1)")), true); assert.equal(s("1.2.0", f("Basse 1.1.0 (1.60.1)")), true, "installée plus récente");
  assert.equal(s("2.1.0", f("2.1.0 (11.2.7, 1.60.1)", ["1.60.1", "11.2.7"])), true); assert.equal(s("r274", f("DBM r274 (1.60.1)")), true); assert.equal(s("1.60.1", f("1.60.1")), true, "seul numéro présent"); assert.equal(s("2.0.0", f("v2.1")), false);
});

// archive zip sans compression, noms en UTF-8 déclaré ou non
const archive = (l, drapeau = 0x800) => { const L = [], C = []; let o = 0; for (const [n, t] of Object.entries(l)) { const nm = Buffer.from(n), brut = Buffer.from(t), d = zlib.deflateRawSync(brut), h = Buffer.alloc(30), c = Buffer.alloc(46), crc = zlib.crc32(brut);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(drapeau, 6); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(d.length, 18); h.writeUInt32LE(brut.length, 22); h.writeUInt16LE(nm.length, 26);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(drapeau, 8); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(brut.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(o, 42); L.push(h, nm, d); C.push(c, nm); o += 30 + nm.length + d.length; }
  const cd = Buffer.concat(C), e = Buffer.alloc(22), n = C.length / 2; e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(n, 8); e.writeUInt16LE(n, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(o, 16); return Buffer.concat([...L, cd, e]); };
test("6. archive : dossier temporaire et fichiers en toutes langues, dossier parent du même nom, archive abîmée ou piégée refusée", async () => {
  const z = { accent: archive({ "Accent/Accent.toc": toc("2.0"), "Accent/é日.lua": "x" }), double: archive({ "Double/Double/Double.toc": toc("2.0") }), abime: archive({ "Abime/Abime.toc": toc("2.0") }).subarray(0, 60), piege: archive({ "Piege/Piege.toc": toc("2.0"), "../../dehors.lua": "x" }) }, noms = Object.keys(z);
  const o = { f: globalThis.fetch, T: process.env.TEMP, P: process.env.TMP }, t = path.join(TMP, "Usagé日", "Temp"); fs.mkdirSync(t, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = t;
  globalThis.fetch = async (u) => { u = String(u); if (/cfwidget/.test(u)) { const k = u.split("/").pop(), id = noms.indexOf(k) + 1000; return new Response(JSON.stringify({ id, title: k, urls: { curseforge: `https://x/wow/addons/${k}` }, files: [{ id: id * 10, name: `${k}.zip`, display: "v2.0", type: "release", versions: ["1.60.1"], uploaded_at: "2026-12-22T00:00:00Z" }] })); } return new Response(z[u.split("/").pop().replace(".zip", "")]); };
  try {
    assert.deepEqual((await A.install("accent")).folders, ["Accent"]); assert.ok(fs.existsSync(path.join(AD, "Accent/é日.lua")));
    assert.deepEqual((await A.install("double")).folders, ["Double"]); await assert.rejects(A.install("abime"), /Archive illisible/); await assert.rejects(A.install("piege"), /chemin interdit/);
    assert.deepEqual(fs.readdirSync(AD).sort(), ["Accent", "Double"]); const sonde = path.join(t, "sonde"); fs.mkdirSync(sonde); fs.rmSync(sonde, { recursive: true, force: true }); if (!fs.existsSync(sonde)) assert.deepEqual(fs.readdirSync(t), []); // Node 24.13 ne supprime rien sous un chemin accentué ; celui de l'app, si
  } finally { globalThis.fetch = o.f; process.env.TEMP = o.T; process.env.TMP = o.P; delete process.env.TMPDIR; }
});

test("7. addon coupé en plein échange dans un jeu : changer de dossier de jeu ne l'oublie pas", () => {
  const a = jeu("un"), b = jeu("deux"), jour = path.join(process.env.BIGITOOLS_BACKUPS, "WoW-addons-backup-2026-12-01"), la = (w) => path.join(w, "Interface/AddOns"); addon(la(a), "Mon"); addon(la(b), "Autre"); addon(jour, "Mon", "0.9"); addon(jour, "Autre", "0.9");
  const go = (w, corps) => { const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", `import fs from "node:fs"; const A = await import(${JSON.stringify(new URL("../src/addons.js", import.meta.url).href)}); ${corps}`], { env: { ...process.env, BIGITOOLS_WOW_DIR: w }, encoding: "utf8" }); return [r.status, r.stderr]; }, q = (n) => JSON.stringify(path.join(jour, n));
  assert.equal(go(a, `const r = fs.renameSync; fs.renameSync = (x, y) => { if (/\\.restauration$/.test(x)) process.exit(9); return r(x, y); }; A.restoreBackup(${q("Mon")});`)[0], 9); assert.ok(!fs.existsSync(path.join(la(a), "Mon")));
  assert.deepEqual(go(b, `A.restoreBackup(${q("Autre")});`), [0, ""]); assert.deepEqual(go(a, "A.repareEchange();"), [0, ""]); assert.match(fs.readFileSync(path.join(la(a), "Mon/A.lua"), "utf8"), /1\.0/); assert.deepEqual(fs.readdirSync(TMP).filter((n) => /^addons-echange/.test(n)), []);
});

const coupe = async (n) => { const w = jeu(n), c = path.join(TMP, `jeu10-${n}-coupe`, "_forever_"); addon(path.join(w, "Interface/AddOns"), "Vieux"); await I.installe(w, paquet, { ...ferme, crochet: (q, de) => { if (q === "renomme" && /AddOns\.nouveau/.test(de) && !fs.existsSync(c)) fs.cpSync(w, c, { recursive: true }); } }); return c; };
test("8. installation de BigiUI interrompue : aucun addon posé avant la reprise ; fichier occupé, nouvel essai tout seul", async () => {
  const j = path.join(AD, "..", "BigiUI-installation.json"), jour = path.join(process.env.BIGITOOLS_BACKUPS, "WoW-addons-backup-2026-12-01"); addon(jour, "Neuf"); ecrit(j, JSON.stringify({ encours: { le: "x" } }));
  assert.throws(() => A.restoreBackup(path.join(jour, "Neuf")), /interrompue/); await assert.rejects(A.install("accent"), /interrompue/); assert.ok(!fs.existsSync(path.join(AD, "Neuf"))); fs.rmSync(j); assert.equal(A.restoreBackup(path.join(jour, "Neuf")).ok, true);
  const c = await coupe("occupe"), info = [], H = {}, mod = createRequire(import.meta.url)("../../app/bigiui-ipc.js"), ren = fs.promises.rename; fs.promises.rename = async (a, b) => { if (String(a).startsWith(c)) throw Object.assign(new Error("EBUSY: resource busy or locked"), { code: "EBUSY" }); return ren(a, b); };
  const attends = async (f) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((r) => setTimeout(r, 50)); };
  try {
    mod({ app: { on() {}, quit() {} }, ipcMain: { handle: (k, g) => (H[k] = g) }, shell: {}, root: fileURLToPath(RACINE), wowDir: c, candidats: [], send: (k, x) => info.push(x), pause: async () => () => {}, attente: 0, relance: 300 });
    await attends(() => info.length); assert.equal(info[0].type, "reprise"); assert.match(info[0].resultat.error, /utilisé par un autre programme.*Nouvel essai/); assert.doesNotMatch(info[0].resultat.error, /resource busy/);
  } finally { fs.promises.rename = ren; }
  await attends(() => fs.existsSync(path.join(c, "Interface/AddOns/Vieux")) && info.length > 1); assert.ok(fs.existsSync(path.join(c, "Interface/AddOns/Vieux")), "repris sans rien demander"); assert.equal(info[1].resultat.resultat, "annulee");
});

test("9. dossier BIGILUA effacé à la main : TSM n'est plus dit désactivé, et l'ancienne interface peut revenir", async () => {
  const w = jeu("efface"), la = path.join(w, "Interface/AddOns"); for (const n of ["Vieux", "TradeSkillMaster", "TradeSkillMaster_AppHelper"]) addon(la, n); await I.installe(w, paquet, ferme); fs.rmSync(path.join(la, "BIGILUA"), { recursive: true });
  assert.equal(I.etat(w).installe, false); assert.equal(I.etat(w).retour, true); assert.ok(!I.liste(w).find((x) => x.cle === "TradeSkillMaster")?.desactive);
  const r = await I.revient(w, ferme); assert.equal(r.ok, true); assert.ok(fs.existsSync(path.join(la, "Vieux"))); assert.equal(I.etat(w).retour, false); assert.match(lit("app/renderer/bigiui.js"), /function vueAvant[\s\S]*?P\.retour \?[\s\S]*?\n\}/);
});

test("10. jeu en version ARM reconnu ouvert ; même numéro de version partout", async () => {
  const w = jeu("arm"); for (const e of ["Wow.exe", "Wow-64.exe", "Wow-ARM64.exe", "WowClassic-arm64.exe"]) assert.equal(await I.jeuOuvert(w, { pause: 1, programmes: async () => [[e, path.join(w, e)]] }), true, e);
  assert.equal(JSON.parse(lit("package.json")).version, JSON.parse(lit("app/package.json")).version);
});

test("11. quête répétable reprise : son ancien rendu n'est plus renvoyé ; infos de l'addon refaites si un relevé arrive pendant l'écriture ; prix d'une recette pris sur le bon marché", async () => {
  const live = lit("addon/BigiTools/Live.lua"), bloc = /local function ForwardAll\(full\)[\s\S]*?\nend\n/.exec(live)[0]; assert.ok(bloc.indexOf("IsOnQuest, myTurned[i]") > 0 && bloc.indexOf("IsOnQuest, myTurned[i]") < bloc.indexOf("ipairs(myTurned)"));
  const src = lit("engine/src/service.js"), corps = /let needsBusy[\s\S]*?async function writeNeedsAndTips\(\) \{[\s\S]*?\n\}\n/.exec(src)[0]; let n = 0, lache; const premier = new Promise((r) => (lache = r));
  const f = new Function("send", "PAUSE", "NEEDS", "TIPS", `${corps}\nreturn runNeeds;`)(() => {}, { differe: () => false, suit: (_, p) => p }, { writeNeeds: async () => { if (++n === 1) await premier; } }, { writeItemTips: async () => {} });
  const a = f(); f(); f(); lache(); await a; assert.equal(n, 2);
  assert.match(lit("engine/src/professions.js"), /itemPrice\(r\.items\[0\], \{ market: marche/);
});

test("12. bouton BigiTools placé au même endroit que celui de BigiUI : il s'écarte, l'angle choisi ne change pas", async () => {
  const { AddonUI } = await import("./sim/addon.mjs"), a = new AddonUI(), src = lit("addon/BigiTools/Screen.lua"), code = src.slice(src.indexOf("local SHAPES = {"), src.indexOf('btn = CreateFrame("Button", "BigiToolsScreenButton"'));
  const angle = (n, bigiui) => a.run(`local X, Y local btn = { ClearAllPoints = function() end, SetPoint = function(_, _, _, _, x, y) X, Y = x, y end } GetMinimapShape, BigiToolsRing = nil, nil Minimap = { GetWidth = function() return 140 end, GetHeight = function() return 140 end }
    BIGILUALanceur = ${bigiui ? "{ IsShown = function() return true end }" : "nil"} ${code} PlaceButton(${n}) return math.floor(math.deg((math.atan2 or math.atan)(Y, X)) % 360 + .5)`);
  assert.equal(angle(235, true), 250); assert.equal(angle(225, true), 210); assert.equal(angle(-125, true), 250); assert.equal(angle(235, false), 235); assert.equal(angle(90, true), 90); assert.equal(angle("nil", true), 200);
  assert.match(src, /PLAYER_ENTERING_WORLD" then\s+C_Timer\.After\(3, BigiToolsPlaceScreenButton\)/);
});

test("13. nouveau joueur sans dossier Logs : les messages de WIM sont rattachés quand même", async () => {
  vide(); joueurs(D, U); wim([700000, "ancien"], [now - 100, "récent"]);
  ecrit(path.join(SV, "BigiTools.lua"), `BigiToolsDB = ${toLua({ chars: { [D]: perso(D, joue(now - 100)) } })}\n`); ING.ingestAll({ log: null });
  const journaux = path.join(WOW, "Logs"); fs.renameSync(journaux, journaux + ".absent");
  try { await LOGS.ingestLogs(); assert.equal(chez("récent"), D); assert.equal(chez("ancien"), null); } finally { fs.renameSync(journaux + ".absent", journaux); }
});
test("14. coordonnées de la minicarte : au centre, à côté d'un bouton d'addon rangé en bas, jamais sur le suivi des quêtes", async () => {
  const { AddonUI } = await import("./sim/addon.mjs"), a = new AddonUI(), src = lit("addon/BigiTools/Ring.lua");
  const code = src.slice(src.indexOf("        local mx, my = Minimap:GetCenter()"), src.indexOf("        coords:ClearAllPoints()\n".replace("\n", src.includes("\r\n") ? "\r\n" : "\n")));
  const place = (...bs) => a.run(`local outer, Pixels = 110, function() return 1 end local Minimap = { GetCenter = function() return 0, 0 end } local coords = { CoordText = { GetStringWidth = function() return 40 end } }
    local L = { ${bs.map(([x, y]) => `{ ${x}, ${y} }`).join(",")} } local lib = { GetButtonList = function() local o = {} for i in ipairs(L) do o[i] = i end return o end, GetMinimapButton = function(_, i) return { IsShown = function() return true end, GetCenter = function() return L[i][1], L[i][2] end, GetHeight = function() return 26 end } end }
    ${code} return math.floor(px + .5) .. "," .. math.floor(py + .5)`).split(",").map(Number);
  const autre = place([8, -124]); a.run("BigiToolsScreenButton = { IsShown = function() return true end, GetCenter = function() return -45, -117 end, GetHeight = function() return 26 end }");
  assert.ok(place([8, -124])[0] > 40, "le bouton de BigiTools compte aussi"); assert.ok(autre[0] < 0); a.run("BigiToolsScreenButton = nil");
  assert.deepEqual(place(), [0, 123]); assert.deepEqual(place([0, 124]), [0, 123], "bouton en haut");
  for (const bs of [[[0, -124]], [[8, -124]], [[-44, -117], [8, -124]], [[-8, -124], [40, -118]]]) { const [x, y] = place(...bs); assert.ok(y <= 124, `trop bas : ${y}`); for (const b of bs) assert.ok(Math.abs(x - b[0]) >= 41 || Math.abs(y + b[1]) >= 20, `${x},${y} sur ${b}`); }
});
